// Server-side event store. Every backend is optional.
//  - Always: one JSON line in Vercel Runtime Logs, prefixed [kidsai].
//  - If Redis env vars exist (Upstash or Vercel KV): saved to a list for /admin.
//  - If LOG_WEBHOOK_URL exists: forwarded (e.g. to a Google Sheet).

const LIST_KEY = "kidsai:events";
const MAX_EVENTS = 20000;

export type StoredEvent = {
  event: string;
  brickId?: string;
  week?: string;
  src?: string;
  deviceId?: string;
  ts?: string;
  screen?: number;
  screenName?: string;
  ms?: number;
  totalMs?: number;
  shelfMs?: number;
  firstAnswer?: string;
  correct?: boolean;
  failFirstAnswer?: string;
  failFirstCorrect?: boolean;
};

function redisConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function storageStatus() {
  return {
    redis: Boolean(redisConfig()),
    webhook: Boolean(process.env.LOG_WEBHOOK_URL),
    admin: Boolean(process.env.ADMIN_KEY),
  };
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

export async function saveEvent(e: StoredEvent) {
  console.log("[kidsai]", JSON.stringify(e));

  const jobs: Promise<unknown>[] = [];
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
    jobs.push(
      fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(e),
        redirect: "follow",
      })
    );
  }
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error("[kidsai] store failed", String(r.reason));
}

export async function readEvents(): Promise<StoredEvent[] | null> {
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
  return out.reverse(); // oldest first
}
