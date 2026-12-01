"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Aibit, Contours, Doodle, MODULE_DOODLES, PinkDoodle, Spark, type DoodleKind, type PinkKind } from "./art";
import { BRICKS } from "@/lib/bricks";
import { doneMissions, markWelcomed, resetProgress } from "@/lib/progress";
import { deviceId, log } from "@/lib/log";
import { gateEnabled, isUnlocked } from "@/lib/grownup";

type MState = "done" | "current" | "open" | "soon" | "locked" | "hidden";
type Mission = { kind: string; title: string; brickId?: string; state: MState; grownUp?: boolean };
type World = { n: number; name: string; sub: string; doodle: DoodleKind; accent: string; open: boolean; veiled: boolean; reward: string; missions: Mission[]; sprinkle?: PinkKind[]; clue: boolean; focus: boolean };

// The big mystery: every chapter's milestone is one clue. After a case is solved,
// the map leaves a short case note and a cliffhanger for the next one.
const CASE_NOTES: Record<string, { label: string; note: string; next: string }> = {
  "cartoon-picker": {
    label: "CASE 01 SOLVED",
    note: "You worked out how the app picks your next video: it copies people who rate like you.",
    next: "But who decides what the app learns from? A new suspect has entered Case 02.",
  },
  "air-quality": {
    label: "CASE 02 SOLVED · CLUE 1 FOUND",
    note: "You built a guesser that looks back at old days to predict tomorrow.",
    next: "Your next case has just arrived. It's classified.",
  },
};

function Piece({ fill, stroke, size = 14 }: { fill: string; stroke: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4z" fill={fill} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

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
  // Case file 02 needs a grown-up to sign in (when the gate is on and no one has yet).
  const [needsParent, setNeedsParent] = useState(false);
  // A grown-up has already signed in on this phone.
  const [signedIn, setSignedIn] = useState(false);
  // Shuffle each world's doodles once per visit, so they feel scattered.
  const [seed, setSeed] = useState(0);
  useLayoutEffect(() => setSeed(Math.floor(Math.random() * 1000)), []);
  const shuffled = (set: PinkKind[], n: number) => set.map((k, i) => set[(i + seed + n) % set.length]);

  useEffect(() => {
    // /map?fresh=1: start over from case file 01 (for demos on a used phone or window).
    const url = new URL(window.location.href);
    if (url.searchParams.get("fresh") === "1") {
      resetProgress();
      url.searchParams.delete("fresh");
      window.history.replaceState(null, "", url.pathname + url.search);
    }
    markWelcomed();
    deviceId();
    const d = doneMissions();
    setDone(d);
    (async () => {
      const on = await gateEnabled();
      const unlocked = on && (await isUnlocked());
      const lock = on && !unlocked;
      setNeedsParent(lock);
      setSignedIn(unlocked);
      log("map_view", { count: d.length, on: lock });
    })();
  }, []);

  const built = BRICKS.filter((b) => b.week === 1);
  const nextBrick = built.find((b) => !done.includes(b.id));
  const doneCount = built.filter((b) => done.includes(b.id)).length;
  const chapter1Clue = built.length > 0 && doneCount === built.length;
  // The newest solved case that has a note: shown at the top of the trail.
  const lastSolved = [...built].reverse().find((b) => done.includes(b.id) && CASE_NOTES[b.id]);
  const caseNote = lastSolved ? CASE_NOTES[lastSolved.id] : null;

  const w1: Mission[] = [
    ...built.map((b) => ({
      kind: b.mapKind,
      title: b.mapTitle,
      brickId: b.id,
      state: (done.includes(b.id) ? "done" : b.id === nextBrick?.id ? "current" : "open") as MState,
      grownUp: Boolean(b.gated) && needsParent && !done.includes(b.id),
    })),
    { kind: "EXPLORE", title: "How keyboards guess words?", state: "soon" },
    { kind: "FIND THE HIDDEN AI", title: "Find 5 AIs hiding at home", state: "soon" },
  ];

  const worlds: World[] = [
    { n: 1, name: "AI Foundations", sub: "Investigate how AI learns", clue: chapter1Clue, focus: Boolean(nextBrick), doodle: "compass", accent: MARIGOLD, open: true, veiled: false, reward: "Spark gets its colours", missions: w1, sprinkle: shuffled(MODULE_DOODLES.foundations, 0) },
    {
      n: 2, name: "Prompting", sub: "Crack how AI understands you", clue: false, focus: false, doodle: "magnifier", accent: VIOLET, open: false, veiled: false, reward: "Spark learns to change shape", sprinkle: shuffled(MODULE_DOODLES.prompting, 1),
      missions: [
        { kind: "LEARN", title: "What is a prompt?", state: "locked" },
        { kind: "CASE FILE", title: "Why did the chatbot get it wrong?", state: "locked" },
        { kind: "EXPLORE", title: "Write a prompt recipe", state: "locked" },
        { kind: "FIND THE HIDDEN AI", title: "Spot AI inside your apps", state: "locked" },
      ],
    },
    {
      n: 3, name: "Creative AI", sub: "Catch AI-made fakes", clue: false, focus: false, doodle: "star", accent: MARIGOLD, open: false, veiled: true, reward: "Spark gets new patterns", sprinkle: shuffled(MODULE_DOODLES.creative, 2),
      missions: ["LEARN", "EXPLORE", "CASE FILE", "FIND THE HIDDEN AI"].map((k) => ({ kind: k, title: "Revealed as you explore", state: "hidden" as MState })),
    },
    {
      n: 4, name: "AI Agents", sub: "Become a top AI detective", clue: false, focus: false, doodle: "telescope", accent: VIOLET, open: false, veiled: true, reward: "Spark is fully grown",
      missions: ["LEARN", "CASE FILE", "EXPLORE", "FIND THE HIDDEN AI"].map((k) => ({ kind: k, title: "Revealed as you explore", state: "hidden" as MState })),
    },
  ];

  function tap(m: Mission) {
    log("mission_tap", { brickId: m.brickId, target: m.brickId ? undefined : m.kind.replace(/[^A-Za-z]/g, "").toLowerCase(), mode: m.state });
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
        <div style={{ position: "absolute", right: 96, top: 54 }}><Doodle kind="sparkle" accent="#8B5CF6" size={18} /></div>
        <PinkDoodle kind={seed % 2 ? "lens" : "dots"} size={26} className="sprinkle" style={{ right: 130, top: 16, transform: "rotate(-8deg)" }} />
        <PinkDoodle kind={seed % 2 ? "chart" : "lens"} size={26} className="sprinkle" style={{ right: 176, top: 50, transform: "rotate(6deg)" }} />
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div className="row" style={{ gap: 8 }}>
            <Doodle kind="compass" accent="#FFBF00" size={28} />
            <span className="kicker">DISCOVERY MAP</span>
          </div>
          <div className="float"><Aibit size={46} /></div>
        </div>
        <div>
          <h1 style={{ fontSize: 34, lineHeight: 1.1 }}>Find the hidden AI</h1>
        </div>
        <div className="row">
          <span className="serif" style={{ fontWeight: 500, fontSize: 17 }}>{doneCount >= 2 ? "Pattern Spotter" : "Rookie explorer"}</span>
          <div className="spacer row" style={{ gap: 6 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < doneCount ? "#8B5CF6" : i === doneCount ? "#D6D5D0" : "#E8E7E3" }} />
            ))}
          </div>
          <span className="muted" style={{ fontSize: 13 }}>{doneCount} of 16</span>
        </div>


        <div className="row" style={{ gap: 10, borderTop: "1px dashed #D6D3D1", paddingTop: 10 }}>
          <span className="spacer muted" style={{ fontSize: 13, lineHeight: 1.35 }}>
            <b style={{ color: "#222222", fontWeight: 700 }}>The big mystery:</b> who is really pulling the strings inside your apps?
          </span>
          <span className="row" style={{ gap: 2, flex: "none" }} aria-label={`${chapter1Clue ? 1 : 0} of 4 clues found`} role="img">
            {[0, 1, 2, 3].map((i) => (
              <Piece key={i} fill={i === 0 && chapter1Clue ? MARIGOLD : "none"} stroke={i === 0 && chapter1Clue ? "#222222" : "#A8A29E"} size={13} />
            ))}
          </span>
        </div>
        {caseNote && (
          <div className="pop" style={{ background: "#FFFFFF", border: "1.5px solid #222222", borderRadius: 16, padding: "12px 14px", display: "flex", flexDirection: "column", gap: 6, boxShadow: "0 4px 0 #222222" }}>
            <span style={{ fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: PINK }}>{caseNote.label} · DETECTIVE NOTE</span>
            <span style={{ fontSize: 14, lineHeight: 1.4 }}>{caseNote.note}</span>
            <span className="serif" style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.3 }}>{caseNote.next}</span>
          </div>
        )}
      </div>

      <Land w={worlds[0]} onTap={tap} />

      <div style={{ padding: "18px 18px 26px" }}>
        <div className="card center" style={{ borderRadius: 22, padding: 18, display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
          <Doodle kind="lock" size={28} />
          <div className="serif" style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.25 }}>Your free expedition ends here</div>
          <div className="muted" style={{ fontSize: 15, lineHeight: 1.45 }}>Finish AI Foundations. Then a parent can open the other three worlds.</div>
          <button
            className="cta outline"
            onClick={async () => {
              const on = await gateEnabled();
              const already = on && (await isUnlocked());
              log("ask_grownup_tap", { on, target: already ? "signed_in" : on ? "sign_in" : "off" });
              // Not signed in yet: go to the grown-up screen. Already signed in: never ask again.
              if (on && !already) router.push("/grown-up?next=/map");
              else {
                setToast(
                  already
                    ? "A parent is already logged in. The other worlds are still being built, and they'll open here first."
                    : "The other worlds are still being built. For now, explore AI Foundations for free."
                );
                setTimeout(() => setToast(null), 3600);
              }
            }}
          >
            {signedIn ? "Parent logged in ✓" : "Ask a parent"}
          </button>
        </div>
      </div>

      {worlds.slice(1).map((w) => (
        <Land key={w.n} w={w} onTap={tap} />
      ))}

      <div className="center" style={{ padding: "30px 18px 40px", display: "flex", flexDirection: "column", gap: 16, borderTop: "1px solid #E8E7E3" }}>
        <div className="row" style={{ justifyContent: "center" }}>
          <Doodle kind="sparkle" accent="#FFBF00" size={18} />
          <span className="kicker">THE END OF THE MAP</span>
          <Doodle kind="sparkle" accent="#8B5CF6" size={18} />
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
        <div role="status" className="pop" style={{ position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)", background: "#222222", color: "#FFFFFF", borderRadius: 12, padding: "12px 18px", fontSize: 14, fontWeight: 600, maxWidth: "90%", zIndex: 10 }}>
          {toast}
        </div>
      )}
    </div>
  );
}

const MARIGOLD = "#FFBF00";
const VIOLET = "#8B5CF6";
const PINK = "#E83E8C"; // explored missions
const CHARTREUSE = "#C4E538"; // available, not yet explored
const inkOn = (bg: string) => (bg === VIOLET ? "#FFFFFF" : "#222222");
const OFF = 14; // room for the world banner

function Land({ w, onTap }: { w: World; onTap: (m: Mission) => void }) {
  const on = inkOn(w.accent);
  // Locked chapters: no text on the trail. Tapping a stop peeks at what's inside.
  const [peek, setPeek] = useState<number | null>(null);
  return (
    <div className="land" style={{ height: 520 + OFF }}>
      <svg width="100%" height={520 + OFF} viewBox={`0 0 390 ${520 + OFF}`} preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }} fill="none" stroke="#E9E9E5" strokeWidth="1.2">
        <g transform={`translate(0 ${OFF})`}>
          <path d="M-20 300 C60 250 140 330 220 280 C300 230 360 300 420 260" />
          <path d="M-20 330 C60 280 140 360 220 310 C300 260 360 330 420 290" />
          <path d="M30 420 C70 395 130 420 120 455 C110 490 50 490 38 465 C28 445 15 430 30 420 Z" />
        </g>
      </svg>

      <div className="banner" style={{ background: w.accent, color: on }}>
        <div className="num" style={{ background: "#FFFFFF", color: "#222222", borderColor: "#222222" }}>0{w.n}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", color: on, marginBottom: 2 }}>CHAPTER {w.n}</div>
          <h2 style={{ fontSize: 23, lineHeight: 1.1, color: on }}>{w.name}</h2>
          <span className="subchip">{w.sub}</span>
        </div>
        {w.open ? (
          <Doodle kind={w.doodle} ink={on} accent={w.accent === VIOLET ? MARIGOLD : VIOLET} size={30} />
        ) : (
          <span className="classified" style={{ color: on, borderColor: on }}>CLASSIFIED</span>
        )}
      </div>

      <svg width="100%" height={520 + OFF} viewBox={`0 0 390 ${520 + OFF}`} preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0 }}>
        <path transform={`translate(0 ${OFF})`} d="M84 96 L84 150 C84 192 300 188 300 230 C300 272 84 268 84 310 C84 352 300 348 300 390 C300 432 195 432 195 462" fill="none" stroke="#222222" strokeWidth="1.8" strokeDasharray="1 9" strokeLinecap="round" opacity={w.open ? 0.85 : 0.35} vectorEffect="non-scaling-stroke" />
      </svg>
      {w.missions.map((m, i) => {
        const p = { ...POS[i], y: POS[i].y + OFF };
        const cur = m.state === "current";
        const size = cur ? 60 : 50;
        const dim = m.state === "locked" || m.state === "hidden";
        const playable = m.state === "current" || m.state === "open";
        const icon: DoodleKind = m.state === "done" ? "check" : ICON[m.kind];
        // First visit focus: only the current case (and solved ones) at full strength.
        const faded = w.focus && !cur && m.state !== "done";
        const peeking = !w.open && peek === i;
        const bg = m.state === "done" ? PINK : playable ? CHARTREUSE : "#FFFFFF";
        const ink = m.state === "done" ? "#FFFFFF" : dim ? "#78716C" : "#222222";
        const clickable = !dim;
        return (
          <div key={i} style={{ opacity: faded ? 0.35 : 1 }}>
            <button
              className={`node ${dim ? "locked" : ""} ${cur ? "current" : ""} ${m.state === "done" ? "done" : ""}`}
              style={{
                left: `calc(${pct(p.x)} - ${size / 2}px)`,
                top: p.y - size / 2,
                width: size,
                height: size,
                background: bg,
                boxShadow: cur ? `0 0 0 10px ${CHARTREUSE}59` : m.state === "done" ? `0 0 0 6px ${PINK}2E` : undefined,
                borderColor: m.state === "done" ? PINK : undefined,
              }}
              aria-expanded={dim ? peeking : undefined}
              aria-label={`${m.kind}: ${m.title}${m.state === "done" ? " (solved)" : m.state === "soon" ? " (coming soon)" : dim ? " (locked, tap to peek)" : m.grownUp ? " (a parent logs in first)" : ""}`}
              onClick={() => (dim ? setPeek(peeking ? null : i) : onTap(m))}
            >
              <Doodle kind={icon} ink={ink} size={22} />
            </button>
            {dim && (
              <div aria-hidden="true" className="lockdot" style={{ left: `calc(${pct(p.x)} + ${size / 2 - 14}px)`, top: p.y + size / 2 - 14 }}>
                <Doodle kind="lock" ink="#78716C" size={11} />
              </div>
            )}
            {m.state === "soon" && (
              <span className="soon-tag" style={{ left: `calc(${pct(p.x)} - 20px)`, top: p.y - size / 2 - 9 }}>SOON</span>
            )}
            {peeking && (
              <div className="peek pop" role="status" style={{ left: `clamp(12px, calc(${pct(p.x)} - 110px), calc(100% - 232px))`, top: p.y + size / 2 + 8 }}>
                <span className="pk">{m.kind}</span>
                <span className="pt">{m.title}</span>
                <span className="pn">Opens when a parent logs in</span>
              </div>
            )}
            {m.grownUp && (
              <div aria-hidden="true" style={{ position: "absolute", left: `calc(${pct(p.x)} + ${size / 2 - 16}px)`, top: p.y - size / 2 - 6, width: 24, height: 24, borderRadius: "50%", background: "#FFFFFF", border: "1.5px solid #222222", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2 }}>
                <Doodle kind="lock" size={13} />
              </div>
            )}
            {m.state === "done" && (
              <div style={{ position: "absolute", left: `calc(${pct(p.x)} + ${size / 2 - 10}px)`, top: p.y - size / 2 - 18 }}>
                <Doodle kind="flag" accent={PINK} size={26} />
              </div>
            )}
            {cur && (
              <button
                type="button"
                className="start-here"
                aria-label={`Start here: ${m.title}`}
                onClick={() => onTap(m)}
                style={{ left: `calc(${pct(p.x)} - 60px)`, top: p.y + size / 2 - 4 }}
              >
                {/* Only the picture bounces. The button itself stays still, so a tap never misses. */}
                <span className="start-bob">
                <svg className="start-arrow" width="22" height="16" viewBox="0 0 22 16" aria-hidden="true">
                  <path d="M11 1 L21 15 L1 15 Z" fill="#E83E8C" stroke="#222222" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
                <span className="start-pill">START HERE</span>
                </span>
              </button>
            )}
            {cur && (
              <div className="float" style={{ position: "absolute", left: p.s === "R" ? `calc(${pct(p.x)} - ${size / 2 + 34}px)` : `calc(${pct(p.x)} + ${size / 2 - 6}px)`, top: p.y - size / 2 - 44 }}>
                <Aibit size={40} />
              </div>
            )}
            {w.open && (
            <div
              className="nlabel"
              // The title opens the stop too: kids tap the words as often as the circle.
              onClick={clickable ? () => onTap(m) : undefined}
              style={{
                cursor: clickable ? "pointer" : undefined,
                top: p.y - 20,
                left: p.s === "R" ? `calc(${pct(p.x)} + ${size / 2 + 12}px)` : 18,
                right: p.s === "L" ? `calc(${pct(390 - p.x)} + ${size / 2 + 12}px)` : 18,
                textAlign: p.s === "R" ? "left" : "right",
              }}
            >
              <div className="k" style={{ color: dim ? "#78716C" : undefined }}>
                {m.kind}
              </div>
              {m.grownUp && <div className="k" style={{ color: "#6D28D9" }}>PARENT LOG-IN</div>}
              {clickable ? (
                <button className="t" onClick={() => onTap(m)}>{m.title}</button>
              ) : (
                <div className="t" style={{ color: m.state === "hidden" ? "#78716C" : "#222222" }}>{m.title}</div>
              )}
            </div>
            )}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 462 + OFF, display: "flex", justifyContent: "center" }}>
        <div className={`milestone ${w.open ? "" : "ms-locked"}`} style={{ opacity: w.focus ? 0.55 : 1 }}>
          <Doodle kind="star" accent={w.open ? w.accent : "none"} size={22} />
          <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
            <span style={{ fontSize: 10, letterSpacing: "0.1em", color: "#57534E" }}>MILESTONE · CLUE {w.n}</span>
            <span style={{ color: w.open ? "#222222" : "#57534E" }}>{w.reward}</span>
          </span>
          <Piece fill={w.clue ? MARIGOLD : w.open ? "#FFF3C4" : "#EDE6FF"} stroke={w.clue || w.open ? "#222222" : VIOLET} size={18} />
        </div>
      </div>
      {w.sprinkle?.map((k, i) => {
        const spots = [
          { x: 352, y: 254, r: -8 },
          { x: 24, y: 186, r: 7 },
          { x: 352, y: 436, r: 10 },
          { x: 30, y: 338, r: -6 },
        ];
        const sp = spots[i % spots.length];
        return <PinkDoodle key={i} kind={k} size={24} className="sprinkle" style={{ left: `calc(${pct(sp.x)} - 0px)`, top: sp.y + OFF, transform: `rotate(${sp.r}deg)` }} />;
      })}
      {w.veiled && <div className="veil" style={{ top: 88 }} />}
    </div>
  );
}
