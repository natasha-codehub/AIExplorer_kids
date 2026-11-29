import { NextResponse } from "next/server";
import { parentLoginEnabled, supabaseAuthUrl, supabaseKey } from "@/lib/grownup-server";

export const dynamic = "force-dynamic";

// Swaps an old sign-in for a fresh one, so a grown-up stays signed in on this phone.
export async function POST(req: Request) {
  const sb = supabaseAuthUrl();
  const key = supabaseKey();
  if (!parentLoginEnabled() || !sb || !key) return NextResponse.json({ ok: false }, { status: 404 });

  let refresh = "";
  try {
    const body = (await req.json()) as { refresh_token?: unknown };
    refresh = typeof body.refresh_token === "string" ? body.refresh_token : "";
  } catch {
    /* fall through */
  }
  if (!refresh || refresh.length > 500) return NextResponse.json({ ok: false }, { status: 400 });

  const res = await fetch(`${sb}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
    cache: "no-store",
  });
  if (!res.ok) return NextResponse.json({ ok: false }, { status: 401 });
  const s = (await res.json()) as { access_token: string; refresh_token: string; expires_in: number };
  return NextResponse.json({ ok: true, access_token: s.access_token, refresh_token: s.refresh_token, expires_in: s.expires_in });
}
