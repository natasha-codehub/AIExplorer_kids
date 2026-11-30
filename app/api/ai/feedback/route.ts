import { NextResponse } from "next/server";
import { isUuid, rest } from "@/lib/grownup-server";
import { supabaseConfig } from "@/lib/store";

export const dynamic = "force-dynamic";

// POST { callId, helpful: true | false }: the kid's "That helped" or "Huh?" on one nudge.
// Only the first answer counts. Every "Huh?" lands in the weekly review (see supabase/ai.sql).
export async function POST(req: Request) {
  let b: Record<string, unknown> = {};
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!isUuid(b.callId) || typeof b.helpful !== "boolean") return NextResponse.json({ ok: false }, { status: 400 });
  if (!supabaseConfig()) return NextResponse.json({ ok: true });
  const r = await rest(`ai_calls?id=eq.${b.callId}&helpful=is.null`, {
    method: "PATCH",
    prefer: "return=minimal",
    body: JSON.stringify({ helpful: b.helpful }),
  }).catch(() => null);
  return NextResponse.json({ ok: Boolean(r?.ok) });
}
