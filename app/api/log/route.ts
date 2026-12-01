import { NextResponse } from "next/server";
import { saveEvent, type StoredEvent } from "@/lib/store";
import { BRICKS } from "@/lib/bricks";

export const dynamic = "force-dynamic";

const EVENTS = new Set([
  "welcome_step", "map_view", "mission_tap", "brick_started", "screen_time", "first_guess", "listen_story", "play_story_video",
  "hear_tap", "rating_done", "family_mode", "fave_pick", "count_tap", "match_pick", "tie_shown", "tie_choice", "fail_answer", "fix_rule",
  "teach_input", "brick_finished", "share_click", "sound_toggle",
  // Landing page (/welcome)
  "landing_page_viewed", "section_viewed", "page_scrolled", "explore_clicked", "whatsapp_clicked",
  "sneak_peek_answered", "nav_clicked", "landing_page_exited",
  // Grown-up sign-in and feedback (case file 02)
  "gate_shown", "signin_started", "parent_signed_in", "consent_given", "feedback_shown", "feedback_enjoy", "feedback_submitted",
  "app_opened", "feedback_case1", "next_case_tap", "feedback_learned", "continue_intent", "price_pick", "ask_grownup_tap", "info_page_viewed", "feedback_required_tap",
  // AI coach and hint ladder
  "ai_nudge_shown", "hint_shown", "ai_nudge_feedback",
]);
const BRICK_IDS = new Set(BRICKS.map((b) => b.id));

const str = (v: unknown, max = 40) => (typeof v === "string" && v.length ? v.slice(0, max) : undefined);
const code = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : undefined);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e9 ? Math.round(v) : undefined);
const bool = (v: unknown) => (typeof v === "boolean" ? v : undefined);

// Accept only known events and known fields, so nothing personal can sneak in.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const event = str(body.event);
  const brickId = str(body.brickId);
  if (!event || !EVENTS.has(event) || (brickId && !BRICK_IDS.has(brickId))) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const clean: StoredEvent = {
    event,
    brickId,
    week: code(body.week),
    src: code(body.src),
    family: code(body.family),
    deviceId: code(body.deviceId),
    ts: new Date().toISOString(),
    screen: num(body.screen),
    screenName: code(body.screenName),
    ms: num(body.ms),
    totalMs: num(body.totalMs),
    shelfMs: num(body.shelfMs),
    step: num(body.step),
    choice: str(body.choice),
    attempt: num(body.attempt),
    correct: bool(body.correct),
    value: num(body.value),
    fixed: bool(body.fixed),
    mode: code(body.mode),
    rated: num(body.rated),
    notSeen: num(body.notSeen),
    count: num(body.count),
    on: bool(body.on),
    target: code(body.target),
    firstAnswer: code(body.firstAnswer),
    failFirstAnswer: code(body.failFirstAnswer),
    failFirstCorrect: bool(body.failFirstCorrect),
  };
  for (const k of Object.keys(clean) as (keyof StoredEvent)[]) if (clean[k] === undefined) delete clean[k];

  try {
    await saveEvent(clean);
  } catch (err) {
    console.error("[kidsai] save failed", err);
  }
  return NextResponse.json({ ok: true });
}
