"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Aibit, Contours, Doodle, Spark, type DoodleKind } from "./art";
import { deviceId, log, rememberFamily, rememberSource, rememberWeek } from "@/lib/log";
import { hasWelcomed, markWelcomed } from "@/lib/progress";
import { gateEnabled, isUnlocked } from "@/lib/grownup";

const MOVES: { icon: DoodleKind; title: string; sub: string; bg: string }[] = [
  { icon: "magnifier", title: "Open the case file", sub: "A short story from your own life", bg: "#FFF4CC" },
  { icon: "telescope", title: "Build a prototype", sub: "Make the AI idea yourself", bg: "#EFE9FF" },
  { icon: "compass", title: "Test it", sub: "Find where it goes wrong", bg: "#F3FAD9" },
  { icon: "sparkle", title: "Teach Spark", sub: "Say what you found out", bg: "#FDE8F2" },
];

const WORLDS: [string, string, boolean][] = [
  ["AI Foundations", "How AI learns from examples. Free to start.", true],
  ["Prompting", "How to talk to AI", false],
  ["Creative AI", "How AI makes pictures and music", false],
  ["AI Agents", "AI that does jobs for you", false],
];

export default function Welcome({ weekParam, from, family, landingSrc = null }: { weekParam: string | null; from: string | null; family: string | null; landingSrc?: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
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
      if (landingSrc) {
        const signedIn = await isUnlocked();
        log("app_opened", { target: landingSrc, on: signedIn });
        if (signedIn) router.replace("/map");
        else setReady(true);
        return;
      }
      // Other links: kids who have already met Aibit go straight to the map.
      if (hasWelcomed()) router.replace("/map");
      else setReady(true);
    })();
  }, [weekParam, from, family, landingSrc, router]);

  function openMap() {
    log("welcome_step", { step, target: step < 3 ? "skip" : "map" });
    markWelcomed();
    router.push("/map");
  }

  if (!ready) return <div className="screen" />;

  return (
    <div className="screen" style={{ padding: "48px 22px 28px", gap: 18 }}>
      <Contours variant="welcome" />
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row" style={{ gap: 6 }} aria-label={`Step ${step + 1} of 4`}>
          {[0, 1, 2, 3].map((i) => (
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
        <div key="s1" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 className="pop" style={{ fontSize: 32, lineHeight: 1.15 }}>One mission, four moves</h1>
          <p className="pop muted" style={{ margin: "0 0 4px" }}>About 20 minutes. No tests. No marks.</p>
          {MOVES.map((m, i) => (
            <div key={m.title} className={`card pop d${i + 1} row`} style={{ gap: 14, borderRadius: 18 }}>
              <div style={{ width: 46, height: 46, flex: "none", borderRadius: "50%", background: m.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Doodle kind={m.icon} size={24} />
              </div>
              <div>
                <div className="serif" style={{ fontWeight: 600, fontSize: 19 }}>{m.title}</div>
                <div className="muted" style={{ fontSize: 14 }}>{m.sub}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {step === 2 && (
        <div key="s2" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 className="pop" style={{ fontSize: 32, lineHeight: 1.15 }}>A map with four worlds</h1>
          <p className="pop muted" style={{ margin: "0 0 4px", lineHeight: 1.45 }}>Each world opens up as you explore. Spark changes in every one.</p>
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14, paddingLeft: 4 }}>
            <svg width="40" height="230" viewBox="0 0 40 230" aria-hidden="true" style={{ position: "absolute", left: 4, top: 20 }}>
              <path d="M20 0 V210" stroke="#222222" strokeWidth="1.8" strokeDasharray="1 9" strokeLinecap="round" fill="none" />
            </svg>
            {WORLDS.map(([name, sub, open], i) => (
              <div key={name} className={`pop d${i + 1} row`} style={{ gap: 14 }}>
                <div className="num" style={{ background: open ? "#FFBF00" : "#FFFFFF", borderStyle: open ? "solid" : "dashed", borderColor: open ? "#222222" : "#A8A29E", color: open ? "#222222" : "#57534E", fontSize: 15 }}>
                  0{i + 1}
                </div>
                <div style={{ flex: 1, background: "#FFFFFF", border: `1px solid ${open ? "#D4D3CE" : "#E6E5E0"}`, borderRadius: 16, padding: "10px 14px" }}>
                  <div className="serif" style={{ fontWeight: 600, fontSize: 18, color: open ? "#222222" : "#57534E" }}>{name}</div>
                  <div className="muted" style={{ fontSize: 13 }}>{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div key="s3" className="center" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, paddingTop: 30 }}>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: -30, top: 6 }}><Doodle kind="sparkle" accent="#8B5CF6" size={20} /></div>
            <div style={{ position: "absolute", right: -34, top: 40 }}><Doodle kind="flag" accent="#FFBF00" size={26} /></div>
            <div className="float"><Doodle kind="compass" accent="#FFBF00" size={110} /></div>
          </div>
          <h1 className="pop" style={{ fontSize: 34, lineHeight: 1.15 }}>Ready, explorer?</h1>
          <div className="pop d1 chips" style={{ justifyContent: "center" }}>
            {["Free to start", "No sign-up", "About 20 min"].map((t) => (
              <span key={t} style={{ border: "1px solid #D4D3CE", borderRadius: 10, padding: "7px 14px", fontSize: 14, fontWeight: 600 }}>{t}</span>
            ))}
          </div>
          <p className="pop d2 muted" style={{ margin: 0, lineHeight: 1.5, maxWidth: 300 }}>
            {gateOn
              ? "Start with case file 01. For case file 02, a grown-up signs in for one minute."
              : "Your first world is free. Pick a mission on the map and start."}
          </p>
        </div>
      )}

      <div className="push">
        {step < 3 ? (
          <button className="cta" onClick={() => { log("welcome_step", { step }); setStep(step + 1); }}>{step === 0 ? "Show me" : "Next"}</button>
        ) : (
          <button className="cta" onClick={openMap}>Open the map</button>
        )}
      </div>
    </div>
  );
}
