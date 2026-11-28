"use client";

// Read text aloud with the browser's own voice. Nothing is recorded or sent.
let current: SpeechSynthesisUtterance | null = null;

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, onEnd?: () => void) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices();
  const v = voices.find((x) => x.lang === "en-IN") || voices.find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v;
  u.rate = 0.95;
  u.onend = () => {
    current = null;
    onEnd?.();
  };
  u.onerror = () => {
    current = null;
    onEnd?.();
  };
  current = u;
  synth.speak(u);
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
  current = null;
}
