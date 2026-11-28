"use client";

// Tiny sound effects made in the browser (no audio files to download).
// Kids can turn sound off with the speaker button; the choice is remembered.

type Sfx = "tap" | "count" | "right" | "wrong" | "win" | "slide";
const KEY = "kidsai_sound";
let ctx: AudioContext | null = null;

export function soundOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}
export function setSoundOn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain = 0.06) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function play(s: Sfx) {
  if (typeof window === "undefined" || !soundOn()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    if (s === "tap") tone(620, 0, 0.07, "sine", 0.04);
    if (s === "count") tone(880, 0, 0.06, "triangle", 0.05);
    if (s === "slide") tone(520, 0, 0.05, "sine", 0.03);
    if (s === "right") {
      tone(784, 0, 0.12, "triangle");
      tone(1047, 0.1, 0.2, "triangle");
    }
    if (s === "wrong") {
      tone(240, 0, 0.12, "sine", 0.05);
      tone(196, 0.1, 0.18, "sine", 0.05);
    }
    if (s === "win") [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.22, "triangle", 0.06));
  } catch {
    /* sound is a nice-to-have */
  }
}
