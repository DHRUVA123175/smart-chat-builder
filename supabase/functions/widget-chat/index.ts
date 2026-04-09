import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Input validation helpers
function sanitizeString(str: unknown, maxLen: number): string | null {
  if (typeof str !== "string") return null;
  return str.trim().slice(0, maxLen);
}

function isValidUUID(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Parse and validate body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { chatbot_id, session_id, messages, conversation_id } = body as Record<string, unknown>;

    // Validate chatbot_id
    const cleanChatbotId = sanitizeString(chatbot_id, 36);
    if (!cleanChatbotId || !isValidUUID(cleanChatbotId)) {
      return new Response(JSON.stringify({ error: "Invalid chatbot_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate session_id
    const cleanSessionId = sanitizeString(session_id, 128);
    if (!cleanSessionId || cleanSessionId.length < 8) {
      return new Response(JSON.stringify({ error: "Invalid session_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate conversation_id if provided
    const cleanConvId = conversation_id ? sanitizeString(conversation_id, 36) : null;
    if (cleanConvId && !isValidUUID(cleanConvId)) {
      return new Response(JSON.stringify({ error: "Invalid conversation_id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate messages array
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 50) {
      return new Response(JSON.stringify({ error: "Invalid messages array" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Sanitize each message
    const validRoles = new Set(["user", "assistant"]);
    const sanitizedMessages = messages
      .filter((m: unknown) => {
        if (typeof m !== "object" || m === null) return false;
        const msg = m as Record<string, unknown>;
        return validRoles.has(String(msg.role)) && typeof msg.content === "string" && msg.content.length > 0;
      })
      .map((m: unknown) => {
        const msg = m as Record<string, string>;
        return { role: msg.role, content: msg.content.slice(0, 4000) };
      });

    if (sanitizedMessages.length === 0) {
      return new Response(JSON.stringify({ error: "No valid messages" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Rate limit: max 10 conversations per session per hour
    const { data: rateOk } = await supabase.rpc("check_conversation_rate_limit", { p_session_id: cleanSessionId });
    if (rateOk === false) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch chatbot
    const { data: bot, error: botErr } = await supabase
      .from("chatbots")
      .select("name, system_prompt, tone, is_live")
      .eq("id", cleanChatbotId)
      .single();

    if (botErr || !bot || !bot.is_live) {
      return new Response(JSON.stringify({ error: "Chatbot not found or offline" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create or validate conversation
    let convId = cleanConvId;
    if (!convId) {
      const { data: conv, error: convErr } = await supabase
        .from("conversations")
        .insert({ chatbot_id: cleanChatbotId, session_id: cleanSessionId, status: "active" })
        .select("id")
        .single();
      if (convErr) {
        console.error("Conv insert error:", convErr);
        return new Response(JSON.stringify({ error: "Failed to create conversation" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      convId = conv.id;
    } else {
      // Verify conversation belongs to this chatbot + session
      const { data: existing } = await supabase
        .from("conversations")
        .select("id")
        .eq("id", convId)
        .eq("chatbot_id", cleanChatbotId)
        .eq("session_id", cleanSessionId)
        .single();
      if (!existing) {
        return new Response(JSON.stringify({ error: "Conversation not found" }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Rate limit: max 20 messages per minute per conversation
    const { data: msgRateOk } = await supabase.rpc("check_message_rate_limit", { p_conversation_id: convId });
    if (msgRateOk === false) {
      return new Response(JSON.stringify({ error: "Too many messages. Please slow down." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Save user message
    const lastUserMsg = sanitizedMessages[sanitizedMessages.length - 1];
    if (lastUserMsg?.role === "user") {
      await supabase.from("messages").insert({
        conversation_id: convId, role: "user", content: lastUserMsg.content,
      });
    }

    // Fetch knowledge
    const { data: chunks } = await supabase
      .from("knowledge_chunks")
      .select("content")
      .eq("chatbot_id", cleanChatbotId)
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
          ...sanitizedMessages.slice(-10),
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
            conversation_id: convId, role: "assistant", content: cleanContent.slice(0, 10000), confidence_score: confidenceScore,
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
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
