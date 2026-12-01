"use client";

// Client event logger. Sends small, anonymous events to /api/log, which
// checks every field and forwards them to Supabase and Mixpanel.
// Never sent: names, typed answers, voice, or anything a kid writes.

export type EventName =
  | "welcome_step"
  | "map_view"
  | "mission_tap"
  | "brick_started"
  | "screen_time"
  | "first_guess"
  | "listen_story"
  | "play_story_video"
  | "hear_tap"
  | "rating_done"
  | "family_mode"
  | "fave_pick"
  | "count_tap"
  | "match_pick"
  | "tie_shown"
  | "tie_choice"
  | "fail_answer"
  | "fix_rule"
  | "teach_input"
  | "brick_finished"
  | "share_click"
  | "sound_toggle"
  | "gate_shown"
  | "signin_started"
  | "parent_signed_in"
  | "consent_given"
  | "feedback_shown"
  | "feedback_enjoy"
  | "feedback_submitted"
  | "app_opened"
  | "feedback_case1"
  | "next_case_tap"
  | "feedback_learned"
  | "continue_intent"
  | "price_pick"
  | "ask_grownup_tap"
  | "info_page_viewed" | "feedback_required_tap"
  | "ai_nudge_shown"
  | "hint_shown"
  | "ai_nudge_feedback";

export type LogProps = {
  brickId?: string;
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

const DEVICE_KEY = "kidsai_device_id";
const WEEK_KEY = "kidsai_week";
const SRC_KEY = "kidsai_src";
const FAMILY_KEY = "kidsai_family";

function safeGet(store: "local" | "session", key: string): string | null {
  try {
    return (store === "local" ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}
function safeSet(store: "local" | "session", key: string, value: string) {
  try {
    (store === "local" ? window.localStorage : window.sessionStorage).setItem(key, value);
  } catch {
    /* private mode etc. */
  }
}

// A random id kept on this browser so week-1 and week-2 visits can be matched.
export function deviceId(): string {
  let id = safeGet("local", DEVICE_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    safeSet("local", DEVICE_KEY, id);
  }
  return id;
}

// The week comes from the WhatsApp link (?w=1 or ?w=2), kept for this visit.
export function rememberWeek(w: string | null) {
  if (w) safeSet("session", WEEK_KEY, w);
}
export function currentWeek(): string {
  return safeGet("session", WEEK_KEY) || "1";
}

// "friend" when opened from a shared link.
export function rememberSource(src: string) {
  safeSet("session", SRC_KEY, src);
}

// Family code from the link (?f=fam01). Kept on the phone so week 2 matches.
export function rememberFamily(code: string | null) {
  if (code && /^[A-Za-z0-9_-]{1,20}$/.test(code)) safeSet("local", FAMILY_KEY, code.toLowerCase());
}

export function log(event: EventName, props: LogProps = {}) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({
    event,
    ...props,
    week: currentWeek(),
    src: safeGet("session", SRC_KEY) || undefined,
    family: safeGet("local", FAMILY_KEY) || undefined,
    deviceId: deviceId(),
    ts: new Date().toISOString(),
  });
  try {
    if (navigator.sendBeacon && navigator.sendBeacon("/api/log", new Blob([body], { type: "application/json" }))) return;
  } catch {
    /* fall through */
  }
  fetch("/api/log", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}
