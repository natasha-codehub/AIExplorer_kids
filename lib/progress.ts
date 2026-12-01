"use client";

// Tiny on-device memory: has the kid seen the welcome, which missions are done.
// A mission itself always starts fresh (no saved mid-mission progress).

const WELCOMED = "kidsai_welcomed";
const DONE = "kidsai_done";

function get(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function set(key: string, v: string) {
  try {
    window.localStorage.setItem(key, v);
  } catch {
    /* private mode */
  }
}

export const hasWelcomed = () => get(WELCOMED) === "1";
export const markWelcomed = () => set(WELCOMED, "1");

export function doneMissions(): string[] {
  try {
    const v = JSON.parse(get(DONE) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
// Demo helper: /map?fresh=1 forgets this phone's solved cases and the welcome.
export function resetProgress() {
  try {
    window.localStorage.removeItem(DONE);
    window.localStorage.removeItem(WELCOMED);
  } catch {
    /* private mode */
  }
}

export function markDone(id: string) {
  const d = new Set(doneMissions());
  d.add(id);
  set(DONE, JSON.stringify([...d]));
}
