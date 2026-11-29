import { NextResponse } from "next/server";
import { googleLoginEnabled, parentLoginEnabled } from "@/lib/grownup-server";

export const dynamic = "force-dynamic";

// Tells the app whether case file 02 needs a grown-up to sign in.
export async function GET() {
  return NextResponse.json({ enabled: parentLoginEnabled(), google: googleLoginEnabled() }, { headers: { "Cache-Control": "no-store" } });
}
