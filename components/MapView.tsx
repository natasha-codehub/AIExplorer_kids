"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Aibit, Contours, Doodle, Spark, type DoodleKind } from "./art";
import { BRICKS } from "@/lib/bricks";
import { doneMissions, markWelcomed } from "@/lib/progress";
import { deviceId } from "@/lib/log";

type MState = "done" | "current" | "open" | "soon" | "locked" | "hidden";
type Mission = { kind: string; title: string; brickId?: string; state: MState };
type World = { n: number; name: string; sub: string; doodle: DoodleKind; accent: string; open: boolean; veiled: boolean; reward: string; missions: Mission[] };

const ICON: Record<string, DoodleKind> = { LEARN: "sparkle", "CASE FILE": "magnifier", EXPLORE: "telescope", "FIND THE HIDDEN AI": "compass" };
const POS = [
  { x: 84, y: 150, s: "R" },
  { x: 300, y: 230, s: "L" },
  { x: 84, y: 310, s: "R" },
  { x: 300, y: 390, s: "L" },
];
const pct = (x: number) => `${(x / 390) * 100}%`;

export default function MapView() {
  const router = useRouter();
  const [done, setDone] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [askOpen, setAskOpen] = useState(false);

  useEffect(() => {
    markWelcomed();
    deviceId();
    setDone(doneMissions());
  }, []);

  const built = BRICKS.filter((b) => b.week === 1);
  const nextBrick = built.find((b) => !done.includes(b.id));
  const doneCount = built.filter((b) => done.includes(b.id)).length;

  const w1: Mission[] = [
    ...built.map((b) => ({
      kind: b.mapKind,
      title: b.mapTitle,
      brickId: b.id,
      state: (done.includes(b.id) ? "done" : b.id === nextBrick?.id ? "current" : "open") as MState,
    })),
    { kind: "EXPLORE", title: "How does your keyboard guess words?", state: "soon" },
    { kind: "FIND THE HIDDEN AI", title: "Find 5 AIs hiding at home", state: "soon" },
  ];

  const worlds: World[] = [
    { n: 1, name: "AI Foundations", sub: "How AI learns from examples", doodle: "compass", accent: "#8EDDC0", open: true, veiled: false, reward: "Spark gets its colours", missions: w1 },
    {
      n: 2, name: "Prompting", sub: "How to talk to AI", doodle: "magnifier", accent: "#B8A6F2", open: false, veiled: false, reward: "Spark learns to change shape",
      missions: [
        { kind: "LEARN", title: "What is a prompt?", state: "locked" },
        { kind: "CASE FILE", title: "Why did the chatbot get it wrong?", state: "locked" },
        { kind: "EXPLORE", title: "Write a prompt recipe", state: "locked" },
        { kind: "FIND THE HIDDEN AI", title: "Spot AI inside your apps", state: "locked" },
      ],
    },
    {
      n: 3, name: "Creative AI", sub: "How AI makes pictures and music", doodle: "star", accent: "#FF8B75", open: false, veiled: true, reward: "Spark gets new patterns",
      missions: ["LEARN", "EXPLORE", "CASE FILE", "FIND THE HIDDEN AI"].map((k) => ({ kind: k, title: "Unlocks as you explore", state: "hidden" as MState })),
    },
    {
      n: 4, name: "AI Agents", sub: "AI that does jobs for you", doodle: "telescope", accent: "#B8A6F2", open: false, veiled: true, reward: "Spark is fully grown",
      missions: ["LEARN", "CASE FILE", "EXPLORE", "FIND THE HIDDEN AI"].map((k) => ({ kind: k, title: "Unlocks as you explore", state: "hidden" as MState })),
    },
  ];

  function tap(m: Mission) {
    if (m.brickId) router.push(`/brick/${m.brickId}`);
    else if (m.state === "soon") {
      setToast("This mission is coming soon. Try a case file first!");
      setTimeout(() => setToast(null), 2600);
    }
  }

  return (
    <div className="wrap-map">
      <div className="screen" style={{ minHeight: 0, paddingBottom: 22 }}>
        <Contours />
        <div style={{ position: "absolute", right: 96, top: 54 }}><Doodle kind="sparkle" accent="#B8A6F2" size={18} /></div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div className="row" style={{ gap: 8 }}>
            <Doodle kind="compass" accent="#FF8B75" size={28} />
            <span className="kicker">DISCOVERY MAP</span>
          </div>
          <div className="float"><Aibit size={46} /></div>
        </div>
        <div>
          <h1 style={{ fontSize: 34, lineHeight: 1.1 }}>Find the hidden AI</h1>
          <p className="muted" style={{ margin: "8px 0 0", lineHeight: 1.45 }}>Four worlds to explore. Aibit walks the trail with you.</p>
        </div>
        <div className="row">
          <span className="serif" style={{ fontWeight: 500, fontSize: 17 }}>{doneCount >= 2 ? "Pattern Spotter" : "Rookie explorer"}</span>
          <div className="spacer row" style={{ gap: 6 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < doneCount ? "#8EDDC0" : i === doneCount ? "#D9D2C3" : "#E7E1D6" }} />
            ))}
          </div>
          <span className="muted" style={{ fontSize: 13 }}>{doneCount} of 16</span>
        </div>

        {doneCount > 0 && (
          <div className="card lilac row" style={{ gap: 12, borderRadius: 18, padding: "10px 14px" }}>
            <Spark stage={1} mood="love" size={46} />
            <span style={{ fontSize: 14, lineHeight: 1.4 }}>
              <b>Spark took in {doneCount === 1 ? "your first discovery" : `${doneCount} discoveries`}.</b> Finish AI Foundations and it gets its colours.
            </span>
          </div>
        )}

        {doneCount === 0 && (
          <div className="card" style={{ borderRadius: 22, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="label muted">PICK YOUR FIRST MISSION</span>
              <Doodle kind="magnifier" accent="#8EDDC0" size={22} />
            </div>
            {built.map((b, i) => (
              <button
                key={b.id}
                className="row"
                onClick={() => router.push(`/brick/${b.id}`)}
                style={{ gap: 12, width: "100%", textAlign: "left", background: "#FBFAF7", border: "1.5px solid #141414", borderRadius: 18, padding: "12px 14px", cursor: "pointer" }}
              >
                <span style={{ width: 42, height: 42, flex: "none", borderRadius: "50%", background: i === 0 ? "#CDEFE2" : "#E3DBFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Doodle kind="magnifier" size={22} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span className="label muted" style={{ display: "block" }}>{b.mapKind} {b.caseNo}</span>
                  <span className="serif" style={{ display: "block", fontWeight: 600, fontSize: 18, lineHeight: 1.2 }}>{b.mapTitle}</span>
                </span>
                <span aria-hidden="true" style={{ fontSize: 20, fontWeight: 600 }}>→</span>
              </button>
            ))}
          </div>
        )}
        <div className="row muted" style={{ justifyContent: "center", gap: 8, fontSize: 13 }}>
          <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M7 1 V17 M2 12 L7 18 L12 12" fill="none" stroke="#57534E" strokeWidth="1.5" strokeDasharray="1 4" strokeLinecap="round" /></svg>
          Scroll to see the worlds ahead
        </div>
      </div>

      <Land w={worlds[0]} onTap={tap} />

      <div style={{ padding: "18px 18px 26px" }}>
        <div className="card center" style={{ borderRadius: 22, padding: 18, display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
          <Doodle kind="lock" size={28} />
          <div className="serif" style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.25 }}>Your free expedition ends here</div>
          <div className="muted" style={{ fontSize: 15, lineHeight: 1.45 }}>Finish AI Foundations. Then a grown-up can open the other three worlds.</div>
          <button className="cta outline" onClick={() => setAskOpen((v) => !v)}>Ask a grown-up</button>
          {askOpen && (
            <p className="pop" style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>
              The other worlds are still being built. For now, explore AI Foundations for free.
            </p>
          )}
        </div>
      </div>

      {worlds.slice(1).map((w) => (
        <Land key={w.n} w={w} onTap={tap} />
      ))}

      <div className="center" style={{ padding: "30px 18px 40px", display: "flex", flexDirection: "column", gap: 16, borderTop: "1px solid #E7E1D6" }}>
        <div className="row" style={{ justifyContent: "center" }}>
          <Doodle kind="sparkle" accent="#8EDDC0" size={18} />
          <span className="kicker">THE END OF THE MAP</span>
          <Doodle kind="sparkle" accent="#FF8B75" size={18} />
        </div>
        <h2 style={{ fontSize: 28 }}>Who you can become</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {([
            [0, "Rookie", "Start"],
            [1, "Pattern Spotter", "AI Foundations"],
            [2, "Prompt Crafter", "Prompting"],
            [3, "AI Inventor", "Creative AI and Agents"],
          ] as const).map(([st, name, where]) => (
            <div key={name} className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, borderRadius: 16, padding: "10px 4px" }}>
              <Spark stage={st} size={60} />
              <span className="serif" style={{ fontWeight: 600, fontSize: 14, lineHeight: 1.15 }}>{name}</span>
              <span className="muted" style={{ fontSize: 11, lineHeight: 1.25 }}>{where}</span>
            </div>
          ))}
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
          You and Spark grow together. By the end, you can explain how AI guesses, talk to it well, make things with it, and catch it when it&apos;s wrong.
        </p>
      </div>

      {toast && (
        <div role="status" className="pop" style={{ position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)", background: "#141414", color: "#FBFAF7", borderRadius: 999, padding: "12px 18px", fontSize: 14, fontWeight: 600, maxWidth: "90%", zIndex: 10 }}>
          {toast}
        </div>
      )}
    </div>
  );
}

function Land({ w, onTap }: { w: World; onTap: (m: Mission) => void }) {
  return (
    <div className="land">
      <svg width="100%" height="520" viewBox="0 0 390 520" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }} fill="none" stroke="#ECE5D7" strokeWidth="1.2">
        <path d="M-20 300 C60 250 140 330 220 280 C300 230 360 300 420 260" />
        <path d="M-20 330 C60 280 140 360 220 310 C300 260 360 330 420 290" />
        <path d="M250 60 C300 30 380 60 370 110 C360 160 280 160 260 120 C245 92 230 75 250 60 Z" />
        <path d="M30 420 C70 395 130 420 120 455 C110 490 50 490 38 465 C28 445 15 430 30 420 Z" />
      </svg>
      <div className="head">
        <div className="num" style={{ background: w.open ? w.accent : "#FBFAF7" }}>0{w.n}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="serif" style={{ fontWeight: 600, fontSize: 23, lineHeight: 1.1 }}>{w.name}</div>
          <div className="muted" style={{ fontSize: 14, marginTop: 2 }}>{w.sub}</div>
        </div>
        <Doodle kind={w.doodle} accent={w.accent} size={30} />
      </div>
      <svg width="100%" height="520" viewBox="0 0 390 520" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M84 96 L84 150 C84 192 300 188 300 230 C300 272 84 268 84 310 C84 352 300 348 300 390 C300 432 195 432 195 462" fill="none" stroke="#141414" strokeWidth="1.8" strokeDasharray="1 9" strokeLinecap="round" opacity={w.open ? 0.85 : 0.35} vectorEffect="non-scaling-stroke" />
      </svg>
      {w.missions.map((m, i) => {
        const p = POS[i];
        const cur = m.state === "current";
        const size = cur ? 60 : 50;
        const dim = m.state === "locked" || m.state === "hidden";
        const icon: DoodleKind = m.state === "done" ? "check" : dim ? "lock" : ICON[m.kind];
        const ink = m.state === "done" ? "#FBFAF7" : dim ? "#78716C" : "#141414";
        const clickable = !dim;
        return (
          <div key={i}>
            <button
              className={`node ${dim ? "locked" : ""} ${cur ? "current" : ""} ${m.state === "done" ? "done" : ""}`}
              style={{ left: `calc(${pct(p.x)} - ${size / 2}px)`, top: p.y - size / 2, width: size, height: size }}
              disabled={!clickable}
              aria-label={`${m.kind}: ${m.title}${m.state === "done" ? " (solved)" : m.state === "soon" ? " (coming soon)" : dim ? " (locked)" : ""}`}
              onClick={() => onTap(m)}
            >
              <Doodle kind={icon} ink={ink} size={22} />
            </button>
            {m.state === "done" && (
              <div style={{ position: "absolute", left: `calc(${pct(p.x)} + ${size / 2 - 10}px)`, top: p.y - size / 2 - 18 }}>
                <Doodle kind="flag" accent="#FF8B75" size={26} />
              </div>
            )}
            {cur && (
              <div className="float" style={{ position: "absolute", left: p.s === "R" ? `calc(${pct(p.x)} - ${size / 2 + 34}px)` : `calc(${pct(p.x)} + ${size / 2 - 6}px)`, top: p.y - size / 2 - 30 }}>
                <Aibit size={40} />
              </div>
            )}
            <div
              className="nlabel"
              style={{
                top: p.y - 20,
                left: p.s === "R" ? `calc(${pct(p.x)} + ${size / 2 + 12}px)` : 18,
                right: p.s === "L" ? `calc(${pct(390 - p.x)} + ${size / 2 + 12}px)` : 18,
                textAlign: p.s === "R" ? "left" : "right",
              }}
            >
              <div className="k" style={{ color: dim ? "#78716C" : undefined }}>
                {m.kind}
                {m.state === "soon" ? " · SOON" : ""}
              </div>
              {clickable ? (
                <button className="t" onClick={() => onTap(m)}>{m.title}</button>
              ) : (
                <div className="t" style={{ color: m.state === "hidden" ? "#78716C" : "#141414" }}>{m.title}</div>
              )}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 462, display: "flex", justifyContent: "center" }}>
        <div className="milestone">
          <Doodle kind="star" accent={w.open ? "#FF8B75" : "none"} size={22} />
          <span><span style={{ letterSpacing: "0.06em", color: "#57534E" }}>MILESTONE </span>{w.reward}</span>
        </div>
      </div>
      {w.veiled && <div className="veil" />}
    </div>
  );
}
