"use client";

import { useEffect, useRef, useState } from "react";
import type { Brick } from "@/lib/bricks/types";
import { Doodle, StoryPicture } from "./art";
import { MissionHead, SparkSays } from "./ui";

const SKIP_AFTER_MS = 30_000;

// Move 1 of 4: the case file. A short story that ends on a question,
// then the kid makes a first guess. "Listen" uses the browser's own voice.
export default function CaseFile({ brick, onDone }: { brick: Brick; onDone: () => void }) {
  const c = brick.caseFile;
  const [pick, setPick] = useState<number | null>(null);
  const [canSkip, setCanSkip] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setCanSkip(true), SKIP_AFTER_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setCanSpeak(true);
    const choose = () => {
      const v = window.speechSynthesis.getVoices();
      voiceRef.current = v.find((x) => x.lang === "en-IN") || v.find((x) => x.lang.startsWith("en")) || null;
    };
    choose();
    window.speechSynthesis.onvoiceschanged = choose;
    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  function listen() {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance([...c.paragraphs, c.question].join(" "));
    if (voiceRef.current) u.voice = voiceRef.current;
    u.rate = 0.92;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  }

  function go() {
    if (canSpeak) window.speechSynthesis.cancel();
    onDone();
  }

  return (
    <div className="screen">
      <MissionHead
        title={`CASE FILE ${brick.caseNo}`}
        step={1}
        right={
          canSkip ? (
            <button onClick={go} style={{ background: "none", border: 0, fontSize: 15, fontWeight: 600, color: "#57534E", cursor: "pointer", padding: "8px 0" }}>
              Skip
            </button>
          ) : (
            "1 of 4"
          )
        }
      />
      <SparkSays>{c.sparkLine}</SparkSays>

      <div className="picture">
        <StoryPicture kind={c.picture} />
      </div>

      {canSpeak && (
        <button className="listen" onClick={listen} aria-pressed={speaking}>
          <span className="dot">
            {speaking ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" rx="2" fill="#FBFAF7" /></svg>
            ) : (
              <Doodle kind="play" ink="#FBFAF7" size={14} />
            )}
          </span>
          {speaking ? "Stop" : "Listen to the case"}
          <span className="muted" style={{ marginLeft: "auto", fontWeight: 500, fontSize: 14 }}>1 min</span>
        </button>
      )}

      <div className="story">
        {c.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p style={{ fontWeight: 600 }}>{c.question}</p>
      </div>

      <div className="card lilac" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <span className="label" style={{ color: "#4C3A9E" }}>YOUR FIRST GUESS</span>
        <span className="serif" style={{ fontWeight: 600, fontSize: 19 }}>{c.guessTitle}</span>
        <div className="row" style={{ gap: 8 }}>
          {c.guesses.map((g, i) => (
            <button key={g} className={`guess ${pick === i ? "on" : ""}`} aria-pressed={pick === i} onClick={() => setPick(i)}>
              {g}
            </button>
          ))}
        </div>
        {pick !== null && <span className="pop" style={{ fontSize: 14 }}>{c.guessReply}</span>}
      </div>

      <button className="cta push" onClick={go}>Let&apos;s build and explore</button>
    </div>
  );
}
