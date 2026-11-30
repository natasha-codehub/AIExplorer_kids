import { NextResponse } from "next/server";
import { getBrick } from "@/lib/bricks";
import { aiMode, coach, fallback, PROMPT_VERSION, providerAllowedForKids, type CoachResult } from "@/lib/ai/coach";
import { isUuid, parentLoginEnabled, rest, userFromRequest } from "@/lib/grownup-server";
import { supabaseConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

// AI calls per grown-up account (or per device in mock mode) per day.
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 20);
const DEVICE = /^[A-Za-z0-9_-]{1,40}$/;

// GET: which mode the coach is in, so the screen knows whether to show "Tell Spark".
//   off  = fixed lines only (as before)
//   mock = rule-based stand-in, no key, nothing leaves our server, works without sign-in
//   live = the real model, only for a signed-in grown-up who gave consent
export async function GET() {
  const mode = aiMode();
  const live = mode === "live" && providerAllowedForKids() && parentLoginEnabled();
  return NextResponse.json({ mode: mode === "mock" ? "mock" : live ? "live" : "off", needsSignIn: mode !== "mock" });
}

// POST { brickId, line, tryNo, childId?, deviceId? } (+ the grown-up's Bearer token in live mode).
export async function POST(req: Request) {
  let b: Record<string, unknown> = {};
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const brick = typeof b.brickId === "string" ? getBrick(b.brickId) : undefined;
  if (!brick) return NextResponse.json({ ok: false }, { status: 400 });
  const tryNo = typeof b.tryNo === "number" && b.tryNo >= 1 && b.tryNo <= 10 ? Math.round(b.tryNo) : 1;
  const childId = isUuid(b.childId) ? b.childId : null;
  const deviceId = typeof b.deviceId === "string" && DEVICE.test(b.deviceId) ? b.deviceId : null;
  const mode = aiMode();

  const send = (r: CoachResult, callId: string | null = null) =>
    NextResponse.json({ ok: true, callId, verdict: r.verdict, confidence: r.confidence ?? null, reply: r.reply, source: r.source, reason: r.reason ?? null });

  if (!brick.coach) return send(fallback(undefined, "no_card"));
  if (mode === "off") return send(fallback(brick.coach, "ai_off"));
  if (!providerAllowedForKids()) return send(fallback(brick.coach, "provider_not_for_kids"));

  // Consent. Live mode needs a signed-in grown-up with a parents row.
  // Mock mode runs for everyone, but saves the kid's words only with consent.
  const user = parentLoginEnabled() ? await userFromRequest(req) : null;
  let consented = false;
  if (user) {
    const p = await rest(`parents?id=eq.${user.id}&select=id`);
    consented = p.ok && ((await p.json()) as unknown[]).length > 0;
  }
  if (mode === "live" && !consented) return send(fallback(brick.coach, "no_consent"));
  const owner = consented && user ? `parent_id=eq.${user.id}` : deviceId ? `device_id=eq.${deviceId}` : null;
  const db = Boolean(supabaseConfig());

  // Daily limit per grown-up (or per device in mock mode).
  let used = 0;
  if (db && owner) {
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    const c = await rest(`ai_calls?${owner}&ts=gte.${since.toISOString()}&source=eq.ai&select=id`, { method: "HEAD", prefer: "count=exact" }).catch(() => null);
    used = Number((c?.headers.get("content-range") || "").split("/")[1] || 0);
  }
  const r = used >= DAILY_LIMIT ? fallback(brick.coach, "daily_limit") : await coach(brick, b.line, tryNo);

  // One row per call: cost, quality review, alerts. Kid words only with consent, kept 30 days.
  let callId: string | null = null;
  if (db) {
    const res = await rest("ai_calls?select=id", {
      method: "POST",
      prefer: "return=representation",
      body: JSON.stringify({
        parent_id: consented && user ? user.id : null,
        child_id: consented ? childId : null,
        device_id: deviceId,
        brick_id: brick.id,
        step: "teach",
        try_no: tryNo,
        prompt_version: PROMPT_VERSION,
        model: r.model ?? null,
        source: r.source,
        verdict: r.verdict,
        confidence: r.confidence ?? null,
        gap: r.gap,
        flags: r.flags,
        fallback_reason: r.reason ?? null,
        input_tokens: r.usage?.input ?? null,
        output_tokens: r.usage?.output ?? null,
        cached_tokens: r.usage?.cacheRead ?? null,
        cost_usd: r.usage?.costUsd ?? null,
        latency_ms: r.latencyMs ?? null,
        kid_line: consented && typeof b.line === "string" ? b.line.slice(0, 300) : null,
        reply: consented ? r.reply : null,
      }),
    }).catch((e) => {
      console.error("[kidsai] ai_calls save failed", e);
      return null;
    });
    if (res?.ok) callId = ((await res.json()) as { id: string }[])[0]?.id ?? null;
  }

  // Right-away alerts: worrying words, or an answer leak caught by the checks.
  if (r.source === "safety" || r.flags.includes("answer_leak")) {
    const what = r.source === "safety" ? "SAFETY: a child wrote worrying words" : "ANSWER LEAK caught (fixed line shown)";
    console.error(`[kidsai-alert] ${what} | brick=${brick.id} call=${callId ?? "-"} mode=${mode}`);
    const hook = process.env.AI_ALERT_WEBHOOK_URL;
    if (hook) {
      await fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `${what}. Brick: ${brick.id}. Call: ${callId ?? "not saved"}. Check ai_calls in Supabase.` }),
      }).catch(() => {});
    }
  }

  return send(r, callId);
}
