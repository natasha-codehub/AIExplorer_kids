import { NextResponse } from "next/server";
import { saveEvent, type StoredEvent } from "@/lib/store";
import { BRICKS } from "@/lib/bricks";

export const dynamic = "force-dynamic";

const EVENTS = new Set(["brick_started", "screen_time", "fail_answer", "brick_finished"]);
const BRICK_IDS = new Set(BRICKS.map((b) => b.id));

const str = (v: unknown, max = 80) => (typeof v === "string" ? v.slice(0, max) : undefined);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1e9 ? Math.round(v) : undefined);
const bool = (v: unknown) => (typeof v === "boolean" ? v : undefined);

// Accept only the allowed fields, so nothing personal can sneak in.
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const event = str(body.event);
  const brickId = str(body.brickId);
  if (!event || !EVENTS.has(event) || !brickId || !BRICK_IDS.has(brickId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const clean: StoredEvent = {
    event,
    brickId,
    week: str(body.week, 4),
    src: str(body.src, 12),
    deviceId: str(body.deviceId, 64),
    ts: new Date().toISOString(),
    screen: num(body.screen),
    screenName: str(body.screenName, 20),
    ms: num(body.ms),
    totalMs: num(body.totalMs),
    shelfMs: num(body.shelfMs),
    firstAnswer: str(body.firstAnswer, 20),
    correct: bool(body.correct),
    failFirstAnswer: str(body.failFirstAnswer, 20),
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
