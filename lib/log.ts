"use client";

// Logs only what the spec allows: brick started, brick finished, time per
// screen, fail-step answer, anonymous device id. No names, no typed text.

export type LogEvent =
  | { event: "brick_started"; brickId: string; shelfMs?: number }
  | { event: "screen_time"; brickId: string; screen: number; screenName: string; ms: number }
  | { event: "fail_answer"; brickId: string; firstAnswer: string; correct: boolean }
  | { event: "brick_finished"; brickId: string; totalMs: number; failFirstAnswer: string; failFirstCorrect: boolean };

const DEVICE_KEY = "kidsai_device_id";
const WEEK_KEY = "kidsai_week";

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* private mode etc. */
  }
}

// A random id kept on this browser so week-1 and week-2 starts can be matched.
// It is not progress; the brick itself always starts fresh.
export function deviceId(): string {
  let id = safeGet(DEVICE_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    safeSet(DEVICE_KEY, id);
  }
  return id;
}

// The week comes from the WhatsApp link (?w=1 or ?w=2). We keep it in
// sessionStorage so it survives the move from shelf to brick page.
export function rememberWeek(w: string | null) {
  if (!w) return;
  try {
    window.sessionStorage.setItem(WEEK_KEY, w);
  } catch {
    /* ignore */
  }
}
export function currentWeek(): string {
  try {
    return window.sessionStorage.getItem(WEEK_KEY) || "1";
  } catch {
    return "1";
  }
}

// Where the visit came from: "friend" when opened from a shared link.
const SRC_KEY = "kidsai_src";
export function rememberSource(src: string) {
  try {
    window.sessionStorage.setItem(SRC_KEY, src);
  } catch {
    /* ignore */
  }
}
function currentSource(): string | undefined {
  try {
    return window.sessionStorage.getItem(SRC_KEY) || undefined;
  } catch {
    return undefined;
  }
}

export function log(e: LogEvent) {
  const body = JSON.stringify({ ...e, week: currentWeek(), src: currentSource(), deviceId: deviceId(), ts: new Date().toISOString() });
  try {
    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon("/api/log", new Blob([body], { type: "application/json" }));
      if (ok) return;
    }
  } catch {
    /* fall through */
  }
  fetch("/api/log", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}
