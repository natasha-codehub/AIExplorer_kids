"use client";

import { useEffect, useRef, useState } from "react";
import type { Brick } from "@/lib/bricks/types";
import { Doodle, DoodleStrip, PinkDoodle, Spark } from "./art";
import { play } from "@/lib/sfx";
import { log } from "@/lib/log";
import { Cta, HearIt, MissionHead } from "./ui";

// Minimal types for the browser speech-to-text API (Chrome, Edge, Safari).
type Recog = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

// Move 4 of 4: say it out loud, then type it or say it into the mic.
// Speech is turned into text by the browser. No audio is saved or sent,
// and the typed line never leaves the phone.
export default function Teach({ brick, onFinish }: { brick: Brick; onFinish: (line: string) => void }) {
  const t = brick.teach;
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [listening, setListening] = useState(false);
  const [micMsg, setMicMsg] = useState<string | null>(null);
  const [usedMic, setUsedMic] = useState(false);
  const recRef = useRef<Recog | null>(null);
  const baseRef = useRef("");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const heard = words >= 3;

  useEffect(() => () => recRef.current?.stop(), []);

  function toggleMic() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => Recog; webkitSpeechRecognition?: new () => Recog };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setMicMsg("The mic doesn't work in this browser. Please type your answer instead.");
      return;
    }
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    baseRef.current = text.trim() ? text.trim() + " " : "";
    rec.onresult = (e) => {
      let said = "";
      for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript;
      setText((baseRef.current + said).slice(0, 300));
    };
    rec.onerror = (e) => {
      setMicMsg(
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "The mic is blocked. Allow the mic in your browser, or type instead."
          : "Spark couldn't hear that. Try again, or type instead."
      );
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setMicMsg(null);
    try {
      rec.start();
      play("tap");
      setUsedMic(true);
      setListening(true);
    } catch {
      setMicMsg("The mic couldn't start. Please type instead.");
    }
  }

  return (
    <div className="screen">
      <MissionHead title="TEACH SPARK" step={4} />
      <div className="center" style={{ paddingTop: 8 }}>
        <div className="float" style={{ display: "inline-block" }}>
          <Spark stage={1} mood={heard ? "love" : listening ? "wow" : "happy"} size={130} />
        </div>
      </div>

      <DoodleStrip kinds={["brain", "stars", "bulb"]} size={22} />

      <div className="card" style={{ borderRadius: 22, padding: 18, display: "flex", flexDirection: "column", gap: 8 }}>
        <div className="doodle-row">
          <span className="label" style={{ color: "#5B33C9" }}>SPARK ASKS</span>
          <span className="row" style={{ gap: 6 }}>
            <PinkDoodle kind="burst" size={28} />
            <HearIt text={t.prompt} label="Hear Spark's question" />
          </span>
        </div>
        <span className="serif" style={{ fontWeight: 600, fontSize: 23, lineHeight: 1.25 }}>{t.prompt}</span>
        <span className="muted" style={{ fontSize: 15, lineHeight: 1.4 }}>{t.sub}</span>
        {!hint ? (
          <button onClick={() => setHint(true)} style={{ alignSelf: "flex-start", background: "none", border: 0, padding: "4px 0", fontWeight: 600, fontSize: 15, textDecoration: "underline", cursor: "pointer" }}>
            Need a hint?
          </button>
        ) : (
          <span className="pop" style={{ fontSize: 15 }}>Something like: <i>&ldquo;{t.hint}&rdquo;</i></span>
        )}
      </div>

      {listening && (
        <div className="row pop" style={{ justifyContent: "center", gap: 12 }}>
          <div className="bars-anim" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <span className="serif" style={{ fontSize: 17 }}>Spark is listening...</span>
        </div>
      )}
      {heard && !listening && (
        <div className="card mint pop row" style={{ alignItems: "flex-start", borderRadius: 18, padding: "12px 14px", fontSize: 15, lineHeight: 1.4 }}>
          <div style={{ flex: "none", paddingTop: 2 }}><Doodle kind="sparkle" accent="#FFBF00" size={18} /></div>
          <span><b>Spark says:</b> You explained it like a real explorer.</span>
        </div>
      )}
      {micMsg && <div className="note">{micMsg}</div>}

      <div className="push" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="composer">
          <label style={{ flex: 1, minWidth: 0, display: "flex" }}>
            <span className="sr">Your answer for Spark</span>
            <textarea rows={2} value={text} maxLength={300} placeholder="Type it, or tap the mic" onChange={(e) => setText(e.target.value)} />
          </label>
          <button className={`iconbtn ${listening ? "live" : ""}`} onClick={toggleMic} aria-pressed={listening} aria-label={listening ? "Stop the mic" : "Say it into the mic"}>
            <Doodle kind="mic" size={22} />
          </button>
        </div>
        <Cta disabled={!heard} onClick={() => { recRef.current?.stop(); log("teach_input", { brickId: brick.id, mode: usedMic ? "mic" : "typed", count: words, on: hint }); onFinish(text.trim()); }}>
          Exploration Complete
        </Cta>
      </div>
    </div>
  );
}
