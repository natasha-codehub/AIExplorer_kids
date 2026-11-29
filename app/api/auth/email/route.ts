import { NextResponse } from "next/server";
import { parentLoginEnabled, supabaseAuthUrl, supabaseKey } from "@/lib/grownup-server";

export const dynamic = "force-dynamic";

// Grown-up sign-in with email and password, through Supabase Auth.
// Supabase keeps the password (hashed). This app never stores it.
export async function POST(req: Request) {
  const sb = supabaseAuthUrl();
  const key = supabaseKey();
  if (!parentLoginEnabled() || !sb || !key) return NextResponse.json({ ok: false }, { status: 404 });

  let b: Record<string, unknown> = {};
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_input" }, { status: 400 });
  }
  const mode = b.mode === "signup" ? "signup" : "signin";
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const password = typeof b.password === "string" ? b.password : "";
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, error: "bad_email" }, { status: 400 });
  if (password.length < 8 || password.length > 72) return NextResponse.json({ ok: false, error: "bad_password" }, { status: 400 });

  const url = mode === "signup" ? `${sb}/auth/v1/signup` : `${sb}/auth/v1/token?grant_type=password`;
  const res = await fetch(url, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });
  const j = (await res.json().catch(() => ({}))) as {
    access_token?: string; refresh_token?: string; expires_in?: number; msg?: string; error_code?: string; code?: string | number; message?: string;
  };
  // Account made but Supabase wants the email confirmed first (when "Confirm email" is on).
  if (res.ok && mode === "signup" && !j.access_token) return NextResponse.json({ ok: false, error: "check_email" }, { status: 400 });
  if (!res.ok || !j.access_token || !j.refresh_token) {
    const why = `${j.error_code ?? ""} ${j.msg ?? ""} ${j.message ?? ""}`.toLowerCase();
    const error = why.includes("already") ? "exists"
      : why.includes("invalid") && mode === "signin" ? "wrong"
      : why.includes("confirm") ? "confirm"
      : why.includes("rate") ? "slow_down"
      : "failed";
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, access_token: j.access_token, refresh_token: j.refresh_token, expires_in: j.expires_in ?? 3600 });
}
