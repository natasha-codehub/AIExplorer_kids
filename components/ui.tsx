"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useState } from "react";
import { Doodle, Spark, type Mood } from "./art";
import { play, setSoundOn, soundOn } from "@/lib/sfx";
import { canSpeak, speak, stopSpeaking } from "@/lib/speak";
import { log } from "@/lib/log";

function SoundToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(soundOn()), []);
  return (
    <button
      className="soundbtn"
      aria-pressed={on}
      aria-label={on ? "Turn sounds off" : "Turn sounds on"}
      onClick={() => {
        const next = !on;
        setSoundOn(next);
        setOn(next);
        log("sound_toggle", { on: next });
        if (next) play("tap");
        else stopSpeaking();
      }}
    >
      <Doodle kind={on ? "speaker" : "mute"} size={20} />
    </button>
  );
}

const STEPS = ["Guess", "Build", "Break", "Explain"];

export function MissionHead({ title, step, right }: { title: string; step: number; right?: React.ReactNode }) {
  return (
    <>
      <div className="mhead">
        <Link href="/map" onClick={stopSpeaking}>← Map</Link>
        <span className="kicker">{title}</span>
        <span className="row" style={{ gap: 6 }}>
          {right ? <span className="count">{right}</span> : <span className="count">Step {step} of 4</span>}
          <SoundToggle />
        </span>
      </div>
      {/* The whole case at a glance: four moves, where you are, how many are left. */}
      <div className="stepbar" aria-label={`Step ${step} of 4: ${STEPS[step - 1]}`} role="img">
        {STEPS.map((name, i) => {
          const n = i + 1;
          return (
            <div key={name} className={`st ${n < step ? "done" : n === step ? "now" : ""}`}>
              <div className="seg" />
              <span>{name}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

// A small "hear it" button: reads a line aloud with the browser's voice.
export function HearIt({ text, label = "Hear it" }: { text: string; label?: string }) {
  const [speaking, setSpeaking] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(canSpeak()), []);
  useEffect(() => () => stopSpeaking(), []);
  if (!ok) return null;
  return (
    <button
      className={`hearbtn ${speaking ? "live" : ""}`}
      aria-label={speaking ? "Stop reading" : label}
      aria-pressed={speaking}
      onClick={() => {
        if (speaking) {
          stopSpeaking();
          setSpeaking(false);
        } else {
          setSpeaking(true);
          speak(text, () => setSpeaking(false));
          log("hear_tap", { target: label.replace(/[^A-Za-z]/g, "").slice(0, 30).toLowerCase() });
        }
      }}
    >
      <Doodle kind="speaker" size={16} />
    </button>
  );
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) return textOf((node as { props: { children?: React.ReactNode } }).props.children);
  return "";
}

export function SparkSays({ mood = "happy", children }: { mood?: Mood; children: React.ReactNode }) {
  return (
    <div className="says">
      <div className="float" style={{ flex: "none" }}>
        <Spark stage={1} mood={mood} size={58} />
      </div>
      <div className="bubble row" style={{ alignItems: "flex-start", gap: 8 }} aria-live="polite">
        <span style={{ flex: 1 }}>{children}</span>
        <HearIt text={textOf(children)} label="Hear what Spark says" />
      </div>
    </div>
  );
}

export function Avatar({ initial, color }: { initial: string; color: string }) {
  return (
    <span className="av" style={{ background: color }} aria-hidden="true">
      {initial}
    </span>
  );
}

// Case-study buttons: Electric Marigold or Ultraviolet, picked at random
// each time a button appears. Picked before the first paint, so no flicker.
const TONES = ["marigold", "violet"] as const;
export function useTone() {
  const [tone, setTone] = useState<(typeof TONES)[number] | "">("");
  useLayoutEffect(() => {
    setTone(TONES[Math.random() < 0.5 ? 0 : 1]);
  }, []);
  return tone;
}

type CtaProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { push?: boolean; href?: string };
export function Cta({ push, href, className = "", children, onClick, ...rest }: CtaProps) {
  const tone = useTone();
  const cls = `cta ${tone} ${push ? "push" : ""} ${className}`.trim();
  if (href)
    return (
      <Link className={cls} href={href} onClick={() => { stopSpeaking(); play("tap"); }}>
        {children}
      </Link>
    );
  return (
    <button
      className={cls}
      onClick={(e) => {
        stopSpeaking();
        play("tap");
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
