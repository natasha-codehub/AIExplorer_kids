"use client";

import { useEffect, useRef, useState } from "react";
import type { Brick } from "@/lib/bricks/types";

const SKIP_AFTER_MS = 30_000;

// Screen 2: a short picture story that ends on a question.
// "Listen" uses the browser's own voice. Nothing is recorded or sent.
export default function Story({ brick, onDone }: { brick: Brick; onDone: () => void }) {
  const { panels, question } = brick.story;
  const [i, setI] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const atQuestion = i === panels.length;

  useEffect(() => {
    const t = setTimeout(() => setCanSkip(true), SKIP_AFTER_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setCanSpeak(true);
    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      voiceRef.current =
        voices.find((v) => v.lang === "en-IN") || voices.find((v) => v.lang.startsWith("en")) || null;
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  function speak(text: string) {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voiceRef.current) u.voice = voiceRef.current;
    u.rate = 0.92;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  }

  function stop() {
    if (canSpeak) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function go(n: number) {
    stop();
    setI(n);
  }

  const currentText = atQuestion ? question : panels[i].text;

  return (
    <div>
      <div className={`card panel ${atQuestion ? "question" : ""}`}>
        <div className="art" aria-hidden>{atQuestion ? "❓" : panels[i].emoji}</div>
        <div className="text">{currentText}</div>
      </div>

      <div className="row" style={{ marginTop: 12 }}>
        {canSpeak && (
          <button className="btn light small" onClick={() => (speaking ? stop() : speak(currentText))}>
            {speaking ? "⏹ Stop" : "🔊 Listen"}
          </button>
        )}
        <div className="spacer" />
        <span className="muted small">
          {Math.min(i + 1, panels.length + 1)} / {panels.length + 1}
        </span>
      </div>

      <div className="actions">
        {atQuestion ? (
          <button className="btn" onClick={() => { stop(); onDone(); }}>
            Let&apos;s build it →
          </button>
        ) : (
          <button className="btn" onClick={() => go(i + 1)}>
            Next →
          </button>
        )}
        <div className="row">
          {i > 0 && (
            <button className="btn ghost small" onClick={() => go(i - 1)}>
              ← Back
            </button>
          )}
          <div className="spacer" />
          {canSkip && !atQuestion && (
            <button className="btn ghost small" onClick={() => go(panels.length)}>
              Skip story
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
