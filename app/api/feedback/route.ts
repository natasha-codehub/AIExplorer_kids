import { NextResponse } from "next/server";
import { isUuid, parentLoginEnabled, rest, userFromRequest } from "@/lib/grownup-server";
import { BRICKS } from "@/lib/bricks";

export const dynamic = "force-dynamic";

const ENJOY = new Set(["loving_it", "its_okay", "not_really"]);
const LEARNED = new Set(["yes_explained", "a_little", "not_really"]);
const CONTINUE = new Set(["yes", "maybe", "not_now"]);
const PRICE = new Set(["inr_199", "inr_399", "inr_599", "not_sure"]);
const BRICK_IDS = new Set(BRICKS.map((b) => b.id));

// Saves the feedback after case file 02: enjoyed, learned, wants to continue, fair price.
export async function POST(req: Request) {
  if (!parentLoginEnabled()) return NextResponse.json({ ok: false }, { status: 404 });
  const user = await userFromRequest(req);
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  let b: Record<string, unknown> = {};
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const enjoying = typeof b.enjoying === "string" && ENJOY.has(b.enjoying) ? b.enjoying : null;
  const learned = typeof b.learned === "string" && LEARNED.has(b.learned) ? b.learned : null;
  const wantsMore = typeof b.wantsMore === "string" && CONTINUE.has(b.wantsMore) ? b.wantsMore : null;
  const priceBand = typeof b.priceBand === "string" && PRICE.has(b.priceBand) ? b.priceBand : null;
  const caseFile = typeof b.brickId === "string" && BRICK_IDS.has(b.brickId) ? b.brickId : null;
  const childId = isUuid(b.childId) ? b.childId : null;
  if (!enjoying || !learned || !wantsMore || !caseFile) return NextResponse.json({ ok: false }, { status: 400 });

  // The child must belong to this grown-up.
  if (childId) {
    const c = await rest(`children?id=eq.${childId}&parent_id=eq.${user.id}&select=id`);
    const rows = c.ok ? ((await c.json()) as unknown[]) : [];
    if (!rows.length) return NextResponse.json({ ok: false }, { status: 403 });
  }

  const r = await rest("feedback", {
    method: "POST",
    prefer: "return=minimal",
    body: JSON.stringify({ parent_id: user.id, child_id: childId, case_file: caseFile, enjoying, learned, wants_more: wantsMore, price_band: priceBand }),
  });
  if (!r.ok) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true });
}
