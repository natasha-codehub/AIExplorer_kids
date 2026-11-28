import { timingSafeEqual } from "crypto";
import type { StoredEvent } from "./store";

export function keyOk(given: string | undefined | null): boolean {
  const real = process.env.ADMIN_KEY;
  if (!real || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};

export function summarise(all: StoredEvent[]) {
  // Friends who opened a shared link are counted apart from the test kids.
  const events = all.filter((e) => e.src !== "friend");
  const friendDevices = new Set(all.filter((e) => e.src === "friend" && e.event === "brick_started" && e.deviceId).map((e) => e.deviceId!)).size;
  const byWeek = (w: string) => events.filter((e) => (e.week || "1") === w);
  const devices = (es: StoredEvent[], ev: string) => new Set(es.filter((e) => e.event === ev && e.deviceId).map((e) => e.deviceId!));

  const w1Started = devices(byWeek("1"), "brick_started");
  const w1Finished = devices(byWeek("1"), "brick_finished");
  const w2Started = devices(byWeek("2"), "brick_started");
  const w2Finished = devices(byWeek("2"), "brick_finished");

  // Goal number: week-1 kids who started a brick from the week-2 link.
  const returned = [...w1Started].filter((d) => w2Started.has(d));

  // Which week-1 brick leads to the second brick?
  const firstBrick = new Map<string, string>();
  for (const e of byWeek("1")) if (e.event === "brick_started" && e.deviceId && !firstBrick.has(e.deviceId)) firstBrick.set(e.deviceId, e.brickId || "?");
  const byShelf: Record<string, { kids: number; returned: number }> = {};
  for (const [d, b] of firstBrick) {
    byShelf[b] ??= { kids: 0, returned: 0 };
    byShelf[b].kids++;
    if (w2Started.has(d)) byShelf[b].returned++;
  }

  const bricks = [...new Set(events.map((e) => e.brickId).filter(Boolean))] as string[];
  const perBrick = bricks.map((id) => {
    const es = events.filter((e) => e.brickId === id);
    const fin = es.filter((e) => e.event === "brick_finished");
    const fails = es.filter((e) => e.event === "fail_answer");
    const failCounts: Record<string, number> = {};
    fails.forEach((f) => (failCounts[f.firstAnswer || "?"] = (failCounts[f.firstAnswer || "?"] || 0) + 1));
    const screens: Record<string, number | null> = {};
    for (const s of ["story", "build", "fail", "done"]) {
      screens[s] = median(es.filter((e) => e.event === "screen_time" && e.screenName === s).map((e) => e.ms || 0));
    }
    return {
      id,
      starts: devices(es, "brick_started").size,
      finishes: devices(es, "brick_finished").size,
      medianTotalMs: median(fin.map((e) => e.totalMs || 0)),
      failCounts,
      failRight: fails.filter((f) => f.correct).length,
      failTotal: fails.length,
      screens,
    };
  });

  // Per family (from ?f= in each family's link).
  const fams = [...new Set(events.map((e) => e.family).filter(Boolean))] as string[];
  const perFamily = fams.sort().map((f) => {
    const es = events.filter((e) => e.family === f);
    const started = es.filter((e) => e.event === "brick_started");
    const fin = es.filter((e) => e.event === "brick_finished");
    const fails = es.filter((e) => e.event === "fail_answer");
    return {
      fam: f,
      w1: started.some((e) => (e.week || "1") === "1"),
      w2: started.some((e) => e.week === "2"),
      firstMission: started[0]?.brickId ?? "-",
      started: new Set(started.map((e) => e.brickId)).size,
      finished: new Set(fin.map((e) => e.brickId)).size,
      minutes: fin.length ? Math.round(fin.reduce((a, e) => a + (e.totalMs || 0), 0) / fin.length / 60000) : null,
      failRight: fails.filter((x) => x.correct).length,
      failTotal: fails.length,
      last: es.length ? es[es.length - 1].ts : undefined,
    };
  });

  return {
    perFamily,
    total: all.length,
    friendDevices,
    w1Started: w1Started.size,
    w1Finished: w1Finished.size,
    w2Started: w2Started.size,
    w2Finished: w2Finished.size,
    returned: returned.length,
    byShelf,
    perBrick,
  };
}

export function toCsv(events: StoredEvent[]): string {
  const cols = ["ts", "event", "week", "src", "family", "brickId", "deviceId", "screen", "screenName", "ms", "totalMs", "step", "choice", "attempt", "correct", "value", "fixed", "mode", "rated", "notSeen", "count", "on", "target", "firstAnswer", "failFirstAnswer", "failFirstCorrect"] as const;
  const esc = (v: unknown) => {
    if (v === undefined || v === null) return "";
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...events.map((e) => cols.map((c) => esc(e[c])).join(","))].join("\n");
}
