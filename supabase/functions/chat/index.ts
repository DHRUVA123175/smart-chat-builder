import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { buildSystemPrompt, GatewayError, rankChunks, runAgent, textToSSE } from "../_shared/agent.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) return json({ error: "Invalid token" }, 401);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    const { messages, systemPrompt, knowledgeContext, chatbotId, tone, botName } = body as Record<string, unknown>;

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 50) {
      return json({ error: "Invalid messages" }, 400);
    }

    const validRoles = new Set(["user", "assistant"]);
    const sanitizedMessages = messages
      .filter((m: unknown) => {
        const msg = m as Record<string, unknown>;
        return m && typeof m === "object" && validRoles.has(String(msg.role)) && typeof msg.content === "string";
      })
      .map((m: unknown) => {
        const msg = m as Record<string, string>;
        return { role: msg.role, content: msg.content.slice(0, 4000) };
      });

    if (!sanitizedMessages.length) return json({ error: "No valid messages" }, 400);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const lastUser = [...sanitizedMessages].reverse().find((m) => m.role === "user")?.content ?? "";

    // Knowledge: prefer live chunks (owner-scoped by RLS), fall back to the payload the builder sent.
    let chunks: { content: string; source_name?: string | null }[] = [];
    if (typeof chatbotId === "string" && chatbotId) {
      const { data } = await supabase
        .from("knowledge_chunks")
        .select("content, source_name")
        .eq("chatbot_id", chatbotId)
        .limit(200);
      chunks = data ?? [];
    }
    if (!chunks.length && typeof knowledgeContext === "string" && knowledgeContext.trim()) {
      chunks = knowledgeContext.split(/\n\n+/).map((content) => ({ content }));
    }

    const knowledge = rankChunks(chunks, lastUser)
      .map((c, i) => `[${i + 1}${c.source_name ? ` · ${c.source_name}` : ""}]\n${c.content.slice(0, 3000)}`)
      .join("\n\n");

    const system = buildSystemPrompt({
      botName: typeof botName === "string" ? botName : null,
      systemPrompt: typeof systemPrompt === "string" ? systemPrompt.slice(0, 4000) : null,
      tone: typeof tone === "string" ? tone : null,
      knowledge,
    });

    const result = await runAgent({
      apiKey: LOVABLE_API_KEY,
      system,
      messages: sanitizedMessages,
      searchKnowledge: async (query: string) =>
        rankChunks(chunks, query, 4).map((c) => c.content.slice(0, 2000)).join("\n\n"),
    });

    return new Response(textToSSE(result.content), {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "X-Agent-Confidence": String(result.confidence ?? ""),
        "X-Agent-Escalated": String(result.escalated),
      },
    });
  } catch (e) {
    if (e instanceof GatewayError) {
      if (e.status === 429) return json({ error: "Rate limited. Please try again shortly." }, 429);
      if (e.status === 402) return json({ error: "AI credits exhausted." }, 402);
      console.error("AI gateway error:", e.status, e.message);
      return json({ error: "AI service error" }, 500);
    }
    console.error("chat error:", e);
    return json({ error: "Internal server error" }, 500);
  }
});
