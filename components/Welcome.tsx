"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Aibit, Contours, Doodle, Spark, type DoodleKind } from "./art";
import { deviceId, log, rememberFamily, rememberSource, rememberWeek } from "@/lib/log";
import { hasWelcomed, markWelcomed } from "@/lib/progress";
import { gateEnabled, isUnlocked } from "@/lib/grownup";

// Screen 2 is a short reel: one big picture at a time, about a second each.
const SLIDE_MS = 1000;
const MAP_MS = 1800; // the map slide has a little more to look at
const MOVES: { icon: DoodleKind; title: string; bg: string; accent: string }[] = [
  { icon: "magnifier", title: "Open a case file", bg: "#FFF4CC", accent: "#FFBF00" },
  { icon: "telescope", title: "Build it yourself", bg: "#EFE9FF", accent: "#8B5CF6" },
  { icon: "compass", title: "Test it. Try to break it.", bg: "#F3FAD9", accent: "#C4E538" },
  { icon: "sparkle", title: "Teach Spark", bg: "#FDE8F2", accent: "#E83E8C" },
];
const WORLDS = ["Foundations", "Prompting", "Creative AI", "AI Agents"];
const SLIDES = MOVES.length + 1;
const SHOW_WELCOME = false;

export default function Welcome({ weekParam, from, family, landingSrc = null }: { weekParam: string | null; from: string | null; family: string | null; landingSrc?: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  const [gateOn, setGateOn] = useState(false);

  useEffect(() => {
    if (weekParam) rememberWeek(weekParam);
    if (from) rememberSource(from);
    rememberFamily(family);
    deviceId();
    gateEnabled().then(setGateOn);
    (async () => {
      // From the landing page: always meet Aibit and Spark again,
      // unless a grown-up has already signed in on this phone.
      // The two welcome screens are switched off for now: everyone lands on the
      // map, where "Start here" points at case file 01. (Kept below to bring back.)
      if (landingSrc) {
        const signedIn = await isUnlocked();
        log("app_opened", { target: landingSrc, on: signedIn });
      }
      if (SHOW_WELCOME && !landingSrc && !hasWelcomed()) setReady(true);
      else router.replace("/map");
    })();
  }, [weekParam, from, family, landingSrc, router]);

  // Auto-play the reel on screen 2. Stops if the kid asks for less motion,
  // pauses for a moment when they tap or swipe.
  useEffect(() => {
    if (step !== 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setSlide((n) => (n + 1) % SLIDES), slide === SLIDES - 1 ? MAP_MS : SLIDE_MS);
    return () => clearTimeout(t);
  }, [step, slide, paused]);

  useEffect(() => {
    if (!paused) return;
    const t = setTimeout(() => setPaused(false), 4000);
    return () => clearTimeout(t);
  }, [paused, slide]);

  function goTo(n: number) {
    setPaused(true);
    setSlide((n + SLIDES) % SLIDES);
  }

  function openMap() {
    log("welcome_step", { step, target: step < 1 ? "skip" : "map", mode: "w2" });
    markWelcomed();
    router.push("/map");
  }

  if (!ready) return <div className="screen" />;

  return (
    <div className="screen" style={{ padding: "48px 22px 28px", gap: 18 }}>
      <Contours variant="welcome" />
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row" style={{ gap: 6 }} aria-label={`Step ${step + 1} of 2`}>
          {[0, 1].map((i) => (
            <div key={i} style={{ height: 4, borderRadius: 2, width: i === step ? 28 : 12, background: i <= step ? "#222222" : "#D6D5D0" }} />
          ))}
        </div>
        <button onClick={openMap} style={{ background: "none", border: 0, fontSize: 15, fontWeight: 600, color: "#57534E", padding: "10px 4px", cursor: "pointer" }}>
          Skip
        </button>
      </div>

      {step === 0 && (
        <div key="s0" className="center" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, paddingTop: 34 }}>
          <div className="row" style={{ alignItems: "flex-end", gap: 4 }}>
            <div className="float"><Aibit size={120} /></div>
            <div className="float" style={{ animationDelay: ".8s" }}><Spark stage={0} size={96} /></div>
          </div>
          <h1 className="pop" style={{ fontSize: 36, lineHeight: 1.1 }}>Meet Aibit and Spark</h1>
          <p className="pop d1" style={{ margin: 0, fontSize: 17, lineHeight: 1.55, maxWidth: 320, color: "#3D3A36" }}>
            Aibit walks the discovery map with you. Spark is a tiny spark for now. It grows every time you discover something.
          </p>
          <p className="pop d2 serif" style={{ margin: 0, fontStyle: "italic", fontSize: 18 }}>Your job? Find the hidden AI.</p>
        </div>
      )}

      {step === 1 && (
        <div key="s1" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h1 className="pop" style={{ fontSize: 32, lineHeight: 1.15 }}>Your adventure</h1>

          <div
            className="reel"
            aria-roledescription="carousel"
            aria-label="What you will do"
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(dx) > 40) goTo(slide + (dx < 0 ? 1 : -1));
            }}
          >
            {slide < MOVES.length ? (
              <div key={`m${slide}`} className="reel-slide pop" style={{ background: MOVES[slide].bg }}>
                <div className="reel-step">Move {slide + 1} of 4</div>
                <div className="float"><Doodle kind={MOVES[slide].icon} accent={MOVES[slide].accent} size={96} /></div>
                <div className="serif reel-title">{MOVES[slide].title}</div>
              </div>
            ) : (
              <div key="map" className="reel-slide pop" style={{ background: "#FFFFFF" }}>
                <div className="reel-step">The map</div>
                <div className="serif reel-title" style={{ marginTop: 0 }}>4 worlds to explore</div>
                <div className="worlds">
                  <svg className="worlds-path" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M20 10 H280" stroke="#222222" strokeWidth="1.8" strokeDasharray="1 8" strokeLinecap="round" fill="none" />
                  </svg>
                  {WORLDS.map((w, i) => (
                    <div key={w} className={`world pop d${i + 1}`}>
                      <div className={i === 0 ? "world-dot open" : "world-dot"}>
                        {i === 0 ? <Doodle kind="flag" accent="#FFBF00" size={22} /> : <Doodle kind="lock" ink="#A8A29E" size={18} />}
                      </div>
                      <div className="world-name" style={{ color: i === 0 ? "#222222" : "#78716C" }}>{w}</div>
                    </div>
                  ))}
                </div>
                <div className="reel-note">World 1 is free. Start there!</div>
              </div>
            )}
          </div>

          <div className="row" style={{ justifyContent: "center", gap: 8 }}>
            {Array.from({ length: SLIDES }, (_, i) => (
              <button
                key={i}
                aria-label={i < MOVES.length ? `Move ${i + 1}` : "The map"}
                aria-current={i === slide}
                onClick={() => goTo(i)}
                className="reel-dot"
                style={{ width: i === slide ? 22 : 8, background: i === slide ? "#222222" : "#D6D5D0" }}
              />
            ))}
          </div>

          <p className="center muted" style={{ margin: 0, fontSize: 14 }}>
            Free to start · No sign-up
            {gateOn && <><br />Case file 02 needs a parent to log in for a minute.</>}
          </p>
        </div>
      )}

      <div className="push">
        {step === 0 ? (
          <button className="cta" onClick={() => { log("welcome_step", { step, mode: "w2" }); setStep(1); setSlide(0); }}>Show me</button>
        ) : (
          <button className="cta marigold ready-cta" onClick={openMap}>Ready, explorer? Let&apos;s go →</button>
        )}
      </div>
    </div>
  );
}
