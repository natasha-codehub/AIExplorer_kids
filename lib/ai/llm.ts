// Server only. One small door to the model, so the coach can use Claude or Gemini.
// Pick with AI_PROVIDER = "anthropic" (default) or "gemini".

export type Provider = "anthropic" | "gemini";
export type Usage = { input: number; output: number; cacheRead: number; cacheWrite: number };
export type LlmResult = { ok: true; text: string; usage: Usage } | { ok: false; reason: string };

export function provider(): Provider {
  return process.env.AI_PROVIDER === "gemini" ? "gemini" : "anthropic";
}
export function providerKey(p: Provider = provider()): string | undefined {
  return p === "gemini" ? process.env.GEMINI_API_KEY : process.env.ANTHROPIC_API_KEY;
}
export function defaultModel(p: Provider = provider()): string {
  return p === "gemini" ? "gemini-2.5-flash-lite" : "claude-haiku-5-5";
}
export function defaultJudge(p: Provider = provider()): string {
  return p === "gemini" ? "gemini-2.5-flash" : "claude-sonnet-5-5";
}

export async function callModel(opts: {
  model: string;
  system?: string;
  user: string;
  maxTokens: number;
  temperature?: number;
  timeoutMs?: number;
  json?: boolean;
}): Promise<LlmResult> {
  const p = provider();
  const key = providerKey(p);
  if (!key) return { ok: false, reason: "no_key" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 3000);
  try {
    if (p === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(opts.model)}:generateContent`,
        {
          method: "POST",
          signal: ctrl.signal,
          headers: { "x-goog-api-key": key, "content-type": "application/json" },
          body: JSON.stringify({
            ...(opts.system ? { systemInstruction: { parts: [{ text: opts.system }] } } : {}),
            contents: [{ role: "user", parts: [{ text: opts.user }] }],
            generationConfig: {
              maxOutputTokens: opts.maxTokens,
              temperature: opts.temperature ?? 0.4,
              ...(opts.json ? { responseMimeType: "application/json" } : {}),
              // No hidden "thinking" tokens: they would eat the 150-token reply budget.
              ...(opts.model.startsWith("gemini-2.5") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
            },
          }),
        }
      );
      if (!res.ok) return { ok: false, reason: `http_${res.status}` };
      const d = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; cachedContentTokenCount?: number };
      };
      const text = (d.candidates?.[0]?.content?.parts ?? []).map((x) => x.text ?? "").join("");
      const cached = d.usageMetadata?.cachedContentTokenCount ?? 0;
      return {
        ok: true,
        text,
        usage: {
          input: (d.usageMetadata?.promptTokenCount ?? 0) - cached,
          output: d.usageMetadata?.candidatesTokenCount ?? 0,
          cacheRead: cached,
          cacheWrite: 0,
        },
      };
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: opts.model,
        max_tokens: opts.maxTokens,
        temperature: opts.temperature ?? 0.4,
        // The fixed part goes first and is cached, so repeat calls bill at the cached rate.
        ...(opts.system ? { system: [{ type: "text", text: opts.system, cache_control: { type: "ephemeral" } }] } : {}),
        messages: [{ role: "user", content: opts.user }],
      }),
    });
    if (!res.ok) return { ok: false, reason: `http_${res.status}` };
    const d = (await res.json()) as {
      content?: { text?: string }[];
      usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number };
    };
    return {
      ok: true,
      text: (d.content ?? []).map((c) => c.text ?? "").join(""),
      usage: {
        input: d.usage?.input_tokens ?? 0,
        output: d.usage?.output_tokens ?? 0,
        cacheRead: d.usage?.cache_read_input_tokens ?? 0,
        cacheWrite: d.usage?.cache_creation_input_tokens ?? 0,
      },
    };
  } catch (e) {
    return { ok: false, reason: (e as Error)?.name === "AbortError" ? "timeout" : "error" };
  } finally {
    clearTimeout(timer);
  }
}
