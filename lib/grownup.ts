"use client";

// On-device memory for the grown-up sign-in. Keeps the Supabase session and the
// child's nickname on this phone only. No password ever touches the app.

const SESSION = "kidsai_parent_session";
const CHILD = "kidsai_child";

export type Session = { access_token: string; refresh_token: string; expires_at: number };
export type Child = { id: string; nickname: string };

function read<T>(key: string): T | null {
  try {
    const v = window.localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, v: unknown) {
  try {
    if (v === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* private mode */
  }
}

export const getChild = () => read<Child>(CHILD);
export const saveChild = (c: Child) => write(CHILD, c);
export const saveSession = (s: Session) => write(SESSION, s);
export function signOut() {
  write(SESSION, null);
  write(CHILD, null);
}

// Reads the session Supabase puts in the address after Google sign-in.
export function sessionFromHash(): Session | "error" | null {
  if (typeof window === "undefined" || !window.location.hash) return null;
  const h = new URLSearchParams(window.location.hash.slice(1));
  if (h.get("error")) return "error";
  const access = h.get("access_token");
  const refresh = h.get("refresh_token");
  const expiresIn = Number(h.get("expires_in") || "3600");
  if (!access || !refresh) return null;
  return { access_token: access, refresh_token: refresh, expires_at: Date.now() + expiresIn * 1000 };
}

// A valid access token, refreshed if it is about to run out. Null if not signed in.
// Only one refresh runs at a time: Supabase swaps the refresh token on every use,
// so two refreshes racing each other would throw the grown-up out.
let refreshing: Promise<string | null> | null = null;
export async function getToken(): Promise<string | null> {
  const s = read<Session>(SESSION);
  if (!s) return null;
  if (s.expires_at - Date.now() > 60_000) return s.access_token;
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const r = await fetch("/api/auth/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: s.refresh_token }),
        });
        if (r.status === 401 || r.status === 400) {
          // Supabase says this sign-in is no longer valid.
          signOut();
          return null;
        }
        if (!r.ok) return null; // a hiccup: keep the sign-in and try again next time
        const n = (await r.json()) as { access_token: string; refresh_token: string; expires_in: number };
        const fresh = { access_token: n.access_token, refresh_token: n.refresh_token, expires_at: Date.now() + n.expires_in * 1000 };
        saveSession(fresh);
        return fresh.access_token;
      } catch {
        return null; // offline: keep the sign-in
      } finally {
        refreshing = null;
      }
    })();
  }
  return refreshing;
}

// Signed in on this phone before (session and nickname saved), even if the token
// needs a refresh. Used so a hiccup never sends a signed-in family back to sign-in.
export const hasSavedSignIn = () => Boolean(read<Session>(SESSION)) && Boolean(getChild());

// Is the grown-up gate switched on, and is Google sign-in offered? Asked once per visit.
type GateStatus = { enabled: boolean; google: boolean };
let statusCache: Promise<GateStatus> | null = null;
export function gateStatus(): Promise<GateStatus> {
  if (!statusCache) {
    statusCache = fetch("/api/auth/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((j: { enabled?: boolean; google?: boolean }) => ({ enabled: Boolean(j.enabled), google: Boolean(j.google) }))
      .catch(() => ({ enabled: false, google: false }));
  }
  return statusCache;
}
export const gateEnabled = () => gateStatus().then((s) => s.enabled);

// Signed in, consent given and a nickname chosen.
// Stays true across token refreshes and network hiccups; only a rejected sign-in clears it.
export async function isUnlocked(): Promise<boolean> {
  if (!getChild()) return false;
  await getToken(); // refreshes if needed; signs out only if Supabase rejects it
  return hasSavedSignIn();
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<{ ok: boolean; status: number; data: T | null }> {
  const token = await getToken();
  if (!token) return { ok: false, status: 401, data: null };
  const r = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(init.headers as Record<string, string>) },
  });
  let data: T | null = null;
  try {
    data = (await r.json()) as T;
  } catch {
    /* empty */
  }
  return { ok: r.ok, status: r.status, data };
}
