"use client";

import { useEffect, useRef, useState } from "react";
import type { Brick } from "@/lib/bricks/types";
import { Doodle, DoodleStrip, PinkDoodle, StoryPicture } from "./art";
import { play } from "@/lib/sfx";
import { log } from "@/lib/log";
import { Cta, HearIt, MissionHead, SparkSays } from "./ui";

const SKIP_AFTER_MS = 30_000;

// Move 1 of 4: the case file. A short story that ends on a question,
// then the kid makes a first guess. "Listen" uses the browser's own voice.
export default function CaseFile({ brick, onDone }: { brick: Brick; onDone: () => void }) {
  const c = brick.caseFile;
  const [pick, setPick] = useState<number | null>(null);
  // The first guess is required before the build.
  const guessRef = useRef<HTMLDivElement | null>(null);
  const [nudge, setNudge] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  // Story length at a slow-to-medium reading pace (about 115 words a minute,
  // with short pauses). The video is made to the same length.
  const storyWords = [...c.paragraphs, c.question].join(" ").split(/\s+/).length;
  const storySecs = Math.round((storyWords / 115) * 60 + c.paragraphs.length * 1.2 + 2.5);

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
    log("listen_story", { brickId: brick.id });
  }

  function go() {
    if (pick === null) {
      // No guess yet: take the kid to the question instead of moving on.
      setNudge(true);
      guessRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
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

      <div className="picture" style={{ position: "relative" }}>
        {c.video ? (
          <video
            controls
            playsInline
            preload="metadata"
            poster={c.video.poster}
            style={{ display: "block", width: "100%", background: "#222222" }}
            onPlay={() => {
              window.speechSynthesis?.cancel();
              log("play_story_video", { brickId: brick.id });
            }}
          >
            <source src={c.video.src} type="video/mp4" />
            {c.video.captions && <track kind="captions" src={c.video.captions} srcLang="en" label="English" default />}
          </video>
        ) : (
          <>
            <StoryPicture kind={c.picture} />
            <PinkDoodle kind="x" size={30} style={{ position: "absolute", right: 10, bottom: 8 }} />
            <PinkDoodle kind="squiggle" size={34} style={{ position: "absolute", left: 10, top: 6 }} />
          </>
        )}
      </div>

      {/* With a video, the video is the audio. No second "Listen" button. */}
      {canSpeak && !c.video && (
        <button className="listen" onClick={listen} aria-pressed={speaking}>
          <span className="dot">
            {speaking ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" rx="2" fill="#FFFFFF" /></svg>
            ) : (
              <Doodle kind="play" ink="#FFFFFF" size={14} />
            )}
          </span>
          {speaking ? "Stop" : "Listen to the case"}
          <span className="muted" style={{ marginLeft: "auto", fontWeight: 500, fontSize: 14 }}>{storySecs} sec</span>
        </button>
      )}

      {c.video && (
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>Watch the video or read below. The words are the same.</p>
      )}
      <div className="story">
        {c.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p style={{ fontWeight: 600 }}>{c.question}</p>
      </div>

      <DoodleStrip kinds={["question", "bulb", "lens", "stars"]} />

      <div ref={guessRef} className="card lilac" style={{ display: "flex", flexDirection: "column", gap: 10, outline: nudge && pick === null ? "2px solid #8B5CF6" : undefined }}>
        <div className="doodle-row">
          <span className="label" style={{ color: "#5B33C9" }}>YOUR FIRST GUESS</span>
          <PinkDoodle kind="loop" size={36} />
        </div>
        <span className="serif" style={{ fontWeight: 600, fontSize: 19 }}>{c.guessTitle}</span>
        <div className="row" style={{ gap: 8 }}>
          {c.guesses.map((g, i) => (
            <button key={g} className={`guess ${pick === i ? "on" : ""}`} aria-pressed={pick === i} onClick={() => { play("tap"); setPick(i); setNudge(false); log("first_guess", { brickId: brick.id, choice: g, step: i }); }}>
              {g}
            </button>
          ))}
        </div>
        {pick !== null && <span className="pop" style={{ fontSize: 14 }}>{c.guessReply}</span>}
      </div>

      {/* After the guess: a small card that names what the app was doing, before the build. */}
      {pick !== null && c.explain && (
        <div className="card pop" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="doodle-row" style={{ alignItems: "center", gap: 8 }}>
            <PinkDoodle kind="bulb" size={28} />
            <span className="serif" style={{ fontWeight: 600, fontSize: 19, flex: 1 }}>{c.explain.title}</span>
            <HearIt text={[c.explain.title, ...c.explain.lines].join(" ")} label="Hear what the app was doing" />
          </div>
          {c.explain.lines.map((l, i) => (
            <p key={l} style={{ margin: 0, fontWeight: i === c.explain!.lines.length - 1 ? 600 : 400 }}>
              {withHighlight(l, c.explain!.highlight)}
            </p>
          ))}
        </div>
      )}

      {pick === null && (
        <p className={nudge ? "pop" : undefined} style={{ margin: "0 0 -4px", textAlign: "center", fontSize: 14, fontWeight: nudge ? 700 : 500, color: nudge ? "#5B33C9" : "#57534E" }}>
          Pick your first guess to continue.
        </p>
      )}
      <Cta push onClick={go} aria-disabled={pick === null} style={pick === null ? { opacity: 0.45 } : undefined}>Let&apos;s build and explore</Cta>
    </div>
  );
}

// Marks one word (the new word the kid learns) with a soft highlight.
function withHighlight(line: string, word?: string) {
  if (!word) return line;
  const at = line.indexOf(word);
  if (at < 0) return line;
  return (
    <>
      {line.slice(0, at)}
      <mark style={{ background: "#E4F4A8", color: "inherit", fontWeight: 700, padding: "0 4px", borderRadius: 4 }}>{word}</mark>
      {line.slice(at + word.length)}
    </>
  );
}
