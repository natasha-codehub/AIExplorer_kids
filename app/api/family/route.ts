import { NextResponse } from "next/server";
import { CONSENT_VERSION, cleanNickname, parentLoginEnabled, rest, userFromRequest } from "@/lib/grownup-server";

export const dynamic = "force-dynamic";

type Child = { id: string; nickname: string };

// GET: has this grown-up given consent, and which child nickname do they have?
export async function GET(req: Request) {
  if (!parentLoginEnabled()) return NextResponse.json({ ok: false }, { status: 404 });
  const user = await userFromRequest(req);
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  const [p, c] = await Promise.all([
    rest(`parents?id=eq.${user.id}&select=id`),
    rest(`children?parent_id=eq.${user.id}&select=id,nickname&order=created_at.asc&limit=1`),
  ]);
  if (!p.ok || !c.ok) return NextResponse.json({ ok: false }, { status: 500 });
  const parents = (await p.json()) as unknown[];
  const kids = (await c.json()) as Child[];
  return NextResponse.json({ ok: true, consented: parents.length > 0, child: kids[0] ?? null });
}

// POST: save consent and the child's nickname.
export async function POST(req: Request) {
  if (!parentLoginEnabled()) return NextResponse.json({ ok: false }, { status: 404 });
  const user = await userFromRequest(req);
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const nickname = cleanNickname(body.nickname);
  if (body.consent !== true || !nickname) return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });

  const p = await rest("parents?on_conflict=id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: JSON.stringify({ id: user.id, email: user.email, consent_at: new Date().toISOString(), consent_version: CONSENT_VERSION }),
  });
  if (!p.ok) return NextResponse.json({ ok: false }, { status: 500 });

  // One child per grown-up for the pilot: reuse it and update the nickname.
  const found = await rest(`children?parent_id=eq.${user.id}&select=id&limit=1`);
  const existing = found.ok ? ((await found.json()) as { id: string }[])[0] : undefined;
  let child: Child | undefined;
  if (existing) {
    const u = await rest(`children?id=eq.${existing.id}`, {
      method: "PATCH",
      prefer: "return=representation",
      body: JSON.stringify({ nickname }),
    });
    child = u.ok ? ((await u.json()) as Child[])[0] : undefined;
  } else {
    const i = await rest("children", {
      method: "POST",
      prefer: "return=representation",
      body: JSON.stringify({ parent_id: user.id, nickname }),
    });
    child = i.ok ? ((await i.json()) as Child[])[0] : undefined;
  }
  if (!child) return NextResponse.json({ ok: false }, { status: 500 });
  return NextResponse.json({ ok: true, child: { id: child.id, nickname: child.nickname } });
}
