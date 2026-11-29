// Server-side event store. Every backend is optional and they can be combined.
//  - Always: one JSON line in Vercel Runtime Logs, prefixed [kidsai].
//  - SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY: saved in the Postgres table
//    "events" (free tier). /admin and the CSV read from here.
//  - MIXPANEL_TOKEN: sent to Mixpanel from the server, with IP collection off.
//  - Redis (Upstash / Vercel KV) and LOG_WEBHOOK_URL still work as before.

import { randomUUID } from "crypto";

const LIST_KEY = "kidsai:events";
const MAX_EVENTS = 20000;

export type StoredEvent = {
  event: string;
  brickId?: string;
  week?: string;
  src?: string;
  family?: string;
  deviceId?: string;
  ts?: string;
  screen?: number;
  screenName?: string;
  ms?: number;
  totalMs?: number;
  shelfMs?: number;
  step?: number;
  choice?: string;
  attempt?: number;
  correct?: boolean;
  value?: number;
  fixed?: boolean;
  mode?: string;
  rated?: number;
  notSeen?: number;
  count?: number;
  on?: boolean;
  target?: string;
  firstAnswer?: string;
  failFirstAnswer?: string;
  failFirstCorrect?: boolean;
};

/* ---------- Supabase (Postgres) ---------- */

export function supabaseConfig() {
  // Forgiving clean-up: trims spaces and quotes, adds https:// if missing,
  // and drops a trailing /rest/v1 or slash.
  const clean = (v?: string) => (v ?? "").trim().replace(/^["']|["']$/g, "").trim();
  let url = clean(process.env.SUPABASE_URL);
  // Either the new secret key (sb_secret_...) or the legacy service_role key.
  const key = clean(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) return null;
  // If it is a Supabase address, rebuild it cleanly (fixes typos like "ttps://").
  const host = url.match(/([a-z0-9-]+\.supabase\.(?:co|in))/i);
  if (host) url = `https://${host[1].toLowerCase()}`;
  else if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  url = url.replace(/\/+$/, "").replace(/\/rest\/v1$/, "").replace(/\/+$/, "");
  return { url, key };
}

// New sb_ keys go on the apikey header only. Legacy JWT keys also go on Authorization.
export function sbHeaders(key: string): Record<string, string> {
  return key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
}

const COLUMNS = ["ts", "event", "brickId", "week", "src", "family", "deviceId"] as const;

async function supabaseInsert(e: StoredEvent) {
  const cfg = supabaseConfig();
  if (!cfg) return;
  const props: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(e)) if (!(COLUMNS as readonly string[]).includes(k)) props[k] = v;
  const row = {
    ts: e.ts,
    event: e.event,
    brick_id: e.brickId ?? null,
    week: e.week ?? null,
    src: e.src ?? null,
    family: e.family ?? null,
    device_id: e.deviceId ?? null,
    props,
  };
  const res = await fetch(`${cfg.url}/rest/v1/events`, {
    method: "POST",
    headers: { ...sbHeaders(cfg.key), "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(row),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase insert ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

async function supabaseRead(): Promise<StoredEvent[]> {
  const cfg = supabaseConfig()!;
  const out: StoredEvent[] = [];
  const page = 1000;
  for (let from = 0; from < MAX_EVENTS; from += page) {
    const res = await fetch(`${cfg.url}/rest/v1/events?select=ts,event,brick_id,week,src,family,device_id,props&order=ts.asc`, {
      headers: { ...sbHeaders(cfg.key), Range: `${from}-${from + page - 1}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase read ${res.status}`);
    const rows = (await res.json()) as {
      ts: string; event: string; brick_id: string | null; week: string | null; src: string | null; family: string | null; device_id: string | null; props: Record<string, unknown> | null;
    }[];
    for (const r of rows) {
      out.push({
        ...(r.props ?? {}),
        ts: r.ts,
        event: r.event,
        brickId: r.brick_id ?? undefined,
        week: r.week ?? undefined,
        src: r.src ?? undefined,
        family: r.family ?? undefined,
        deviceId: r.device_id ?? undefined,
      } as StoredEvent);
    }
    if (rows.length < page) break;
  }
  return out;
}

/* ---------- Mixpanel (server-side /track) ---------- */

async function mixpanelTrack(e: StoredEvent) {
  const token = process.env.MIXPANEL_TOKEN;
  if (!token) return;
  const host = process.env.MIXPANEL_API_HOST || "api.mixpanel.com"; // EU projects: api-eu.mixpanel.com
  const { event, deviceId, ts, ...rest } = e;
  const properties: Record<string, unknown> = {
    token,
    distinct_id: deviceId ?? "unknown",
    time: ts ? new Date(ts).getTime() : Date.now(),
    $insert_id: randomUUID(),
    ...rest,
  };
  const base = host.startsWith("http") ? host.replace(/\/$/, "") : `https://${host}`;
  const res = await fetch(`${base}/track?ip=0&verbose=1`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify([{ event, properties }]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Mixpanel ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

/* ---------- Redis (optional, older setup) ---------- */

function redisConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function redis(cmd: (string | number)[]) {
  const cfg = redisConfig();
  if (!cfg) return null;
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

/* ---------- Public API ---------- */

export function storageStatus() {
  return {
    supabase: Boolean(supabaseConfig()),
    mixpanel: Boolean(process.env.MIXPANEL_TOKEN),
    redis: Boolean(redisConfig()),
    webhook: Boolean(process.env.LOG_WEBHOOK_URL),
    admin: Boolean(process.env.ADMIN_KEY),
  };
}

export async function saveEvent(e: StoredEvent) {
  console.log("[kidsai]", JSON.stringify(e));
  const jobs: Promise<unknown>[] = [supabaseInsert(e), mixpanelTrack(e)];
  if (redisConfig()) {
    jobs.push(
      (async () => {
        await redis(["LPUSH", LIST_KEY, JSON.stringify(e)]);
        await redis(["LTRIM", LIST_KEY, 0, MAX_EVENTS - 1]);
      })()
    );
  }
  const hook = process.env.LOG_WEBHOOK_URL;
  if (hook) {
    jobs.push(fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e), redirect: "follow" }));
  }
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error("[kidsai] store failed", String(r.reason), String((r.reason as { cause?: unknown })?.cause ?? ""));
}

// Supabase first, then Redis. null = no readable store configured.
export async function readEvents(): Promise<StoredEvent[] | null> {
  if (supabaseConfig()) return supabaseRead();
  if (!redisConfig()) return null;
  const raw = (await redis(["LRANGE", LIST_KEY, 0, MAX_EVENTS - 1])) as string[] | null;
  if (!raw) return [];
  const out: StoredEvent[] = [];
  for (const s of raw) {
    try {
      out.push(JSON.parse(s));
    } catch {
      /* skip bad row */
    }
  }
  return out.reverse();
}
