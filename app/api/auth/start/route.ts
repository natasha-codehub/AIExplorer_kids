import { NextResponse } from "next/server";
import { parentLoginEnabled, supabaseAuthUrl } from "@/lib/grownup-server";

export const dynamic = "force-dynamic";

// Sends the grown-up to Google through Supabase Auth.
// Supabase sends them back to /grown-up with the session in the address (#access_token=...).
export async function GET(req: Request) {
  const url = new URL(req.url);
  const sb = supabaseAuthUrl();
  if (!parentLoginEnabled() || !sb) return NextResponse.redirect(new URL("/map", url.origin));

  // Only allow going back to a page inside this app.
  const nextRaw = url.searchParams.get("next") || "/map";
  const next = /^\/[A-Za-z0-9/_-]*$/.test(nextRaw) ? nextRaw : "/map";

  const back = new URL("/grown-up", url.origin);
  back.searchParams.set("next", next);

  const go = new URL(`${sb}/auth/v1/authorize`);
  go.searchParams.set("provider", "google");
  go.searchParams.set("redirect_to", back.toString());
  return NextResponse.redirect(go.toString());
}
