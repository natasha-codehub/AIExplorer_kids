"use client";

import { useEffect, useRef, useState } from "react";
import type { Brick } from "@/lib/bricks/types";
import { Doodle, DoodleStrip, PinkDoodle, Spark } from "./art";
import { play } from "@/lib/sfx";
import { deviceId, log } from "@/lib/log";
import { Cta, HearIt, MissionHead } from "./ui";
import { getChild, getToken } from "@/lib/grownup";

type Nudge = { reply: string; verdict: string | null; confidence?: string | null; source: string; callId?: string | null };
type Turn = { who: "kid" | "spark"; text: string; nudge?: Nudge };
const MAX_TRIES = 2; // same as the server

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
  // Spark's coach: on when this brick has a coach card and AI_ENABLED is on.
  // The server still decides (limits, checks) and falls back to a fixed line.
  const [coachOn, setCoachOn] = useState(false);
  const [tries, setTries] = useState(0);
  const [nudge, setNudge] = useState<Nudge | null>(null);
  const [asking, setAsking] = useState(false);
  const lastAsked = useRef(""); // his on-topic answers so far, as one line
  const baseRef = useRef("");
  const boxRef = useRef<HTMLTextAreaElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const [thread, setThread] = useState<Turn[]>([]);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  // First line needs 3 words. Answering Spark's question can be short ("my cousin").
  const heard = words >= (nudge ? 2 : 3);

  useEffect(() => () => recRef.current?.stop(), []);
  const [rated, setRated] = useState<boolean | null>(null);
  useEffect(() => {
    if (!brick.coach) return;
    (async () => {
      try {
        const r = await fetch("/api/ai/nudge", { cache: "no-store" });
        const { mode } = (await r.json()) as { mode: "off" | "on" };
        setCoachOn(mode === "on");
      } catch {
        /* offline: fixed lines, as before */
      }
    })();
  }, [brick.coach]);

  // "Say it another way" (low confidence) leaves him a try; everything else ends after MAX_TRIES.
  const done = nudge && (nudge.verdict === "got_it" || nudge.source !== "ai" || tries >= MAX_TRIES);
  // Keep the newest message and the next step in view.
  useEffect(() => {
    if (thread.length || asking) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [thread.length, asking]);

  function rate(helpful: boolean) {
    if (rated !== null) return;
    setRated(helpful);
    log("ai_nudge_feedback", { brickId: brick.id, attempt: tries, choice: helpful ? "helped" : "huh" });
    if (nudge?.callId) {
      fetch("/api/ai/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ callId: nudge.callId, helpful }) }).catch(() => {});
    }
  }

  async function tellSpark() {
    recRef.current?.stop();
    const said = text.trim();
    if (!said) return;
    // His answer to Spark's question adds to what he said before, so Spark sees the
    // whole explanation. After "say it another way", the new line replaces the old one.
    // Spark checks the new answer on its own; earlier on-topic answers go along
    // as context so they still count. (After "say it another way" there is none.)
    const line = said.slice(0, 300);
    const context = nudge && nudge.confidence !== "low" ? lastAsked.current : "";
    const tryNo = tries + 1;
    setThread((t) => [...t, { who: "kid", text: said }]);
    setText("");
    setAsking(true);
    let n: Nudge = { reply: brick.coach?.fallback ?? "Nice work, explorer.", verdict: null, source: "fallback" };
    try {
      const token = await getToken();
      const r = await fetch("/api/ai/nudge", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ brickId: brick.id, line, context, tryNo, childId: getChild()?.id, deviceId: deviceId() }),
      });
      if (r.ok) {
        const j = (await r.json()) as Nudge;
        if (j.reply) n = j;
      }
    } catch {
      /* offline: keep the fixed line */
    }
    // Only answers about the case count toward what he has explained.
    const counted = n.source === "ai" && n.verdict !== "off_topic" && n.confidence !== "low";
    if (counted) lastAsked.current = [context, line].filter(Boolean).join(" ").slice(0, 300);
    setTries(tryNo);
    setNudge(n);
    setThread((t) => [...t, { who: "spark", text: n.reply, nudge: n }]);
    setRated(null);
    setAsking(false);
    // Not finished: put him straight back in the box to answer Spark.
    const finished = n.verdict === "got_it" || n.source !== "ai" || tryNo >= MAX_TRIES;
    if (!finished) setTimeout(() => boxRef.current?.focus(), 50);
    play(n.verdict === "got_it" ? "right" : "tap");
    log("ai_nudge_shown", { brickId: brick.id, attempt: tryNo, choice: n.verdict ?? "none", mode: n.source, target: n.confidence ?? "none" });
  }

  function complete() {
    recRef.current?.stop();
    // Everything he told Spark, plus anything still in the box.
    const full = [lastAsked.current, text.trim()].filter(Boolean).join(" ").slice(0, 300);
    const count = full.split(/\s+/).filter(Boolean).length;
    log("teach_input", { brickId: brick.id, mode: usedMic ? "mic" : "typed", count, on: hint, attempt: tries });
    onFinish(full);
  }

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
        {coachOn ? null : !hint ? (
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
      {heard && !listening && !coachOn && (
        <div className="card mint pop row" style={{ alignItems: "flex-start", borderRadius: 18, padding: "12px 14px", fontSize: 15, lineHeight: 1.4 }}>
          <div style={{ flex: "none", paddingTop: 2 }}><Doodle kind="sparkle" accent="#FFBF00" size={18} /></div>
          <span><b>Spark says:</b> You explained it like a real explorer.</span>
        </div>
      )}
      {coachOn && (thread.length > 0 || asking) && (
        <div className="thread" aria-live="polite">
          {thread.map((m, i) =>
            m.who === "kid" ? (
              <div key={i} className="bubble kid pop">{m.text}</div>
            ) : (
              <div key={i} className={`bubble spark pop ${m.nudge?.verdict === "got_it" ? "mint" : ""}`}>
                <div style={{ flex: "none", paddingTop: 2 }}><Doodle kind="sparkle" accent="#FFBF00" size={18} /></div>
                <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <span><b>Spark:</b> {m.text}</span>
                  {i === thread.length - 1 && m.nudge?.source === "ai" && (
                    <span className="row" style={{ gap: 8 }}>
                      {rated === null ? (
                        <>
                          <button className="chip" onClick={() => rate(true)} style={{ border: "1px solid #E5E5E0", background: "#fff", borderRadius: 10, padding: "4px 10px", fontSize: 14, cursor: "pointer" }}>That helped</button>
                          <button className="chip" onClick={() => rate(false)} style={{ border: "1px solid #E5E5E0", background: "#fff", borderRadius: 10, padding: "4px 10px", fontSize: 14, cursor: "pointer" }}>Huh?</button>
                        </>
                      ) : (
                        <span className="muted" style={{ fontSize: 13 }}>{rated ? "Thanks, explorer!" : "Thanks. That helps Spark get better."}</span>
                      )}
                    </span>
                  )}
                </span>
              </div>
            )
          )}
          {asking && (
            <div className="bubble spark pop" aria-label="Spark is thinking">
              <div style={{ flex: "none", paddingTop: 2 }}><Doodle kind="sparkle" accent="#FFBF00" size={18} /></div>
              <span className="typing" aria-hidden="true"><i></i><i></i><i></i></span>
            </div>
          )}
        </div>
      )}
      {micMsg && <div className="note">{micMsg}</div>}

      <div className="push" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {!(coachOn && done) && (
        <div className="composer">
          <label style={{ flex: 1, minWidth: 0, display: "flex" }}>
            <span className="sr">Your answer for Spark</span>
            <textarea ref={boxRef} rows={2} value={text} maxLength={300} placeholder={coachOn && nudge && !done ? "Answer Spark here, or tap the mic" : "Type it, or tap the mic"} onChange={(e) => setText(e.target.value)} />
          </label>
          <button className={`iconbtn ${listening ? "live" : ""}`} onClick={toggleMic} aria-pressed={listening} aria-label={listening ? "Stop the mic" : "Say it into the mic"}>
            <Doodle kind="mic" size={22} />
          </button>
        </div>
        )}
{!coachOn ? (
          <Cta disabled={!heard} onClick={complete}>Exploration Complete</Cta>
        ) : done ? (
          <Cta className="glow" onClick={complete}>Exploration Complete</Cta>
        ) : (
          <>
            <Cta disabled={!heard || asking} onClick={tellSpark}>
              {asking ? "Spark is thinking..." : nudge ? "Answer Spark" : "Tell Spark"}
            </Cta>
            {/* Never blocks: once he has told Spark something, he can always move on. */}
            {nudge && !asking && (
              <Cta className="outline" onClick={complete}>Next: I&apos;m done exploring</Cta>
            )}
          </>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
