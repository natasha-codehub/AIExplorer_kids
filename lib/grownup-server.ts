// Server-only helpers for the grown-up sign-in (before case file 02) and feedback.
// Uses the same SUPABASE_URL + SUPABASE_SECRET_KEY the event log already uses.
// The sign-in itself is Supabase Auth with Google. We never see or store a password.
import { supabaseConfig, sbHeaders } from "./store";

// The gate is off until PARENT_LOGIN=on is set in Vercel (after Google sign-in
// is switched on in Supabase). Until then case file 02 stays open, as before.
export function parentLoginEnabled(): boolean {
  return process.env.PARENT_LOGIN === "on" && Boolean(supabaseConfig());
}

// Google sign-in shows only when GOOGLE_LOGIN=on (after the Google consent screen is published).
export function googleLoginEnabled(): boolean {
  return parentLoginEnabled() && process.env.GOOGLE_LOGIN === "on";
}

export const CONSENT_VERSION = "v2-2026-11-29";

export type SbUser = { id: string; email: string | null };

// Checks the grown-up's access token with Supabase and returns their user id.
export async function userFromRequest(req: Request): Promise<SbUser | null> {
  const cfg = supabaseConfig();
  if (!cfg) return null;
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || token.length > 4000) return null;
  const res = await fetch(`${cfg.url}/auth/v1/user`, {
    headers: { apikey: cfg.key, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const u = (await res.json()) as { id?: string; email?: string };
  return u.id ? { id: u.id, email: typeof u.email === "string" ? u.email.toLowerCase() : null } : null;
}

// Small PostgREST helper (server only, secret key).
export async function rest(path: string, init: RequestInit & { prefer?: string } = {}) {
  const cfg = supabaseConfig();
  if (!cfg) throw new Error("Supabase is not set up");
  const { prefer, headers, ...rest } = init;
  return fetch(`${cfg.url}/rest/v1/${path}`, {
    ...rest,
    headers: {
      ...sbHeaders(cfg.key),
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
      ...(headers as Record<string, string> | undefined),
    },
    cache: "no-store",
  });
}

export function supabaseAuthUrl(): string | null {
  return supabaseConfig()?.url ?? null;
}
export function supabaseKey(): string | null {
  return supabaseConfig()?.key ?? null;
}

// A nickname: 2 to 20 letters, numbers, spaces, dots, dashes or underscores.
export function cleanNickname(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const n = v.trim().replace(/\s+/g, " ");
  return /^[\p{L}\p{N} ._-]{2,20}$/u.test(n) ? n : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
