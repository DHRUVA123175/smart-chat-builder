import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { buildSystemPrompt, GatewayError, rankChunks, runAgent, textToSSE } from "../_shared/agent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Expose-Headers": "X-Conversation-Id, X-Agent-Confidence, X-Agent-Escalated",
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

function sanitizeString(str: unknown, maxLen: number): string | null {
  if (typeof str !== "string") return null;
  return str.trim().slice(0, maxLen);
}

function isValidUUID(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

function summarizeFlow(flowData: unknown): string {
  const nodes = (flowData as { nodes?: { type?: string; label?: string; content?: string }[] })?.nodes;
  if (!Array.isArray(nodes) || !nodes.length) return "";
  return nodes
    .filter((n) => (n.label || n.content))
    .slice(0, 12)
    .map((n) => `- (${n.type || "step"}) ${n.label || ""}${n.content ? `: ${n.content}` : ""}`)
    .join("\n")
    .slice(0, 2000);
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    const { chatbot_id, session_id, messages, conversation_id } = body as Record<string, unknown>;

    const cleanChatbotId = sanitizeString(chatbot_id, 36);
    if (!cleanChatbotId || !isValidUUID(cleanChatbotId)) return json({ error: "Invalid chatbot_id" }, 400);

    const cleanSessionId = sanitizeString(session_id, 128);
    if (!cleanSessionId || cleanSessionId.length < 8) return json({ error: "Invalid session_id" }, 400);

    const cleanConvId = conversation_id ? sanitizeString(conversation_id, 36) : null;
    if (cleanConvId && !isValidUUID(cleanConvId)) return json({ error: "Invalid conversation_id" }, 400);

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 50) {
      return json({ error: "Invalid messages array" }, 400);
    }

    const validRoles = new Set(["user", "assistant"]);
    const sanitizedMessages = messages
      .filter((m: unknown) => {
        const msg = m as Record<string, unknown>;
        return m && typeof m === "object" && validRoles.has(String(msg.role)) &&
          typeof msg.content === "string" && msg.content.length > 0;
      })
      .map((m: unknown) => {
        const msg = m as Record<string, string>;
        return { role: msg.role, content: msg.content.slice(0, 4000) };
      });

    if (!sanitizedMessages.length) return json({ error: "No valid messages" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: rateOk } = await supabase.rpc("check_conversation_rate_limit", { p_session_id: cleanSessionId });
    if (rateOk === false) return json({ error: "Rate limit exceeded. Please try again later." }, 429);

    const { data: bot, error: botErr } = await supabase
      .from("chatbots")
      .select("name, system_prompt, tone, is_live, flow_data")
      .eq("id", cleanChatbotId)
      .single();

    if (botErr || !bot || !bot.is_live) return json({ error: "Chatbot not found or offline" }, 404);

    let convId = cleanConvId;
    if (!convId) {
      const { data: conv, error: convErr } = await supabase
        .from("conversations")
        .insert({ chatbot_id: cleanChatbotId, session_id: cleanSessionId, status: "active" })
        .select("id")
        .single();
      if (convErr) {
        console.error("Conv insert error:", convErr);
        return json({ error: "Failed to create conversation" }, 500);
      }
      convId = conv.id;
    } else {
      const { data: existing } = await supabase
        .from("conversations")
        .select("id")
        .eq("id", convId)
        .eq("chatbot_id", cleanChatbotId)
        .eq("session_id", cleanSessionId)
        .single();
      if (!existing) return json({ error: "Conversation not found" }, 404);
    }

    const { data: msgRateOk } = await supabase.rpc("check_message_rate_limit", { p_conversation_id: convId });
    if (msgRateOk === false) return json({ error: "Too many messages. Please slow down." }, 429);

    const lastUserMsg = sanitizedMessages[sanitizedMessages.length - 1];
    if (lastUserMsg?.role === "user") {
      await supabase.from("messages").insert({
        conversation_id: convId, role: "user", content: lastUserMsg.content,
      });
    }

    // Server-side memory: the last 10 turns come from the database, not from the (untrusted) client.
    const { data: history } = await supabase
      .from("messages")
      .select("role, content")
      .eq("conversation_id", convId)
      .order("created_at", { ascending: false })
      .limit(10);
    const memory = (history ?? [])
      .reverse()
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }));

    const { data: chunks } = await supabase
      .from("knowledge_chunks")
      .select("content, source_name")
      .eq("chatbot_id", cleanChatbotId)
      .limit(200);

    const query = lastUserMsg?.content ?? "";
    const knowledge = rankChunks(chunks ?? [], query)
      .map((c, i) => `[${i + 1}${c.source_name ? ` · ${c.source_name}` : ""}]\n${c.content.slice(0, 3000)}`)
      .join("\n\n");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const result = await runAgent({
      apiKey: LOVABLE_API_KEY,
      system: buildSystemPrompt({
        botName: bot.name,
        systemPrompt: bot.system_prompt,
        tone: bot.tone,
        knowledge,
        flowSummary: summarizeFlow(bot.flow_data),
      }),
      messages: memory.length ? memory : sanitizedMessages,
      searchKnowledge: async (q: string) =>
        rankChunks(chunks ?? [], q, 4).map((c) => c.content.slice(0, 2000)).join("\n\n"),
    });

    await supabase.from("messages").insert({
      conversation_id: convId,
      role: "assistant",
      content: result.content.slice(0, 10000),
      confidence_score: result.confidence,
    });

    await supabase
      .from("conversations")
      .update({
        updated_at: new Date().toISOString(),
        ...(result.escalated ? { escalated: true, status: "escalated" } : {}),
      })
      .eq("id", convId);

    return new Response(textToSSE(result.content), {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "X-Conversation-Id": String(convId),
        "X-Agent-Confidence": String(result.confidence ?? ""),
        "X-Agent-Escalated": String(result.escalated),
      },
    });
  } catch (e) {
    if (e instanceof GatewayError) {
      if (e.status === 429) return json({ error: "Rate limit exceeded" }, 429);
      if (e.status === 402) return json({ error: "AI credits exhausted" }, 402);
      console.error("AI error:", e.status, e.message);
      return json({ error: "AI service error" }, 500);
    }
    console.error("widget-chat error:", e);
    return json({ error: "Internal server error" }, 500);
  }
});
