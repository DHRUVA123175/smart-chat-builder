import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { chatbot_id, session_id, messages, conversation_id } = await req.json();
    if (!chatbot_id || !session_id || !messages?.length) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: bot, error: botErr } = await supabase
      .from("chatbots")
      .select("name, system_prompt, tone, is_live")
      .eq("id", chatbot_id)
      .single();

    if (botErr || !bot || !bot.is_live) {
      return new Response(JSON.stringify({ error: "Chatbot not found or offline" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let convId = conversation_id;
    if (!convId) {
      const { data: conv, error: convErr } = await supabase
        .from("conversations")
        .insert({ chatbot_id, session_id, status: "active" })
        .select("id")
        .single();
      if (convErr) {
        console.error("Conv insert error:", convErr);
        return new Response(JSON.stringify({ error: "Failed to create conversation" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      convId = conv.id;
    }

    const lastUserMsg = messages[messages.length - 1];
    if (lastUserMsg?.role === "user") {
      await supabase.from("messages").insert({
        conversation_id: convId, role: "user", content: lastUserMsg.content,
      });
    }

    const { data: chunks } = await supabase
      .from("knowledge_chunks")
      .select("content")
      .eq("chatbot_id", chatbot_id)
      .limit(20);

    const knowledgeContext = chunks?.map((c) => c.content).join("\n\n") || "";

    const toneMap: Record<string, string> = {
      friendly: "Be warm, empathetic, and approachable.",
      professional: "Be formal, precise, and authoritative.",
      concise: "Be brief and to the point.",
    };

    const systemMessage = `${bot.system_prompt || "You are a helpful customer support assistant."}

TONE: ${toneMap[bot.tone || "friendly"] || toneMap.friendly}

${knowledgeContext ? `Use this knowledge base to answer. If the answer isn't there, say you're not sure.\n\nKNOWLEDGE BASE:\n${knowledgeContext}` : ""}

Format responses with markdown when helpful. End with [CONFIDENCE: 0.X] on a new line.`;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemMessage },
          ...messages.slice(-10),
        ],
        stream: true,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiResponse.text();
      console.error("AI error:", aiResponse.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    let fullResponse = "";

    const transformStream = new TransformStream({
      transform(chunk, controller) {
        const text = decoder.decode(chunk, { stream: true });
        fullResponse += text;
        controller.enqueue(chunk);
      },
      async flush() {
        let assistantContent = "";
        for (const line of fullResponse.split("\n")) {
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") continue;
          try {
            const parsed = JSON.parse(json);
            const c = parsed.choices?.[0]?.delta?.content;
            if (c) assistantContent += c;
          } catch {}
        }

        const confidenceMatch = assistantContent.match(/\[CONFIDENCE:\s*(0\.\d+)\]/);
        const confidenceScore = confidenceMatch ? parseFloat(confidenceMatch[1]) : null;
        const cleanContent = assistantContent.replace(/\[CONFIDENCE:.*?\]/g, "").trim();

        if (cleanContent) {
          await supabase.from("messages").insert({
            conversation_id: convId, role: "assistant", content: cleanContent, confidence_score: confidenceScore,
          });
          if (confidenceScore !== null && confidenceScore < 0.7) {
            await supabase.from("conversations").update({ escalated: true, status: "escalated" }).eq("id", convId);
          }
          await supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", convId);
        }
      },
    });

    const responseStream = aiResponse.body!.pipeThrough(transformStream);
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();

    (async () => {
      await writer.write(encoder.encode(`data: ${JSON.stringify({ conversation_id: convId })}\n\n`));
      const reader = responseStream.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        await writer.write(value);
      }
      await writer.close();
    })();

    return new Response(readable, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("widget-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
