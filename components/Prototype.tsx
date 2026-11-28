"use client";

import { useEffect, useMemo, useState } from "react";
import type { Brick, FamilyPrototype, Item, PresetPrototype, Row } from "@/lib/bricks/types";
import { compare, smallestTotal, type Comparison, type Vec } from "@/lib/picker";
import type { BuildResult } from "./BrickPlayer";
import { Doodle, PinkDoodle } from "./art";
import { play } from "@/lib/sfx";
import { Avatar, Cta, MissionHead, SparkSays } from "./ui";

const COLORS = ["#D9CEFA", "#BDEBDD", "#FFE3A3", "#FFD9CF"];

// Move 2 of 4: build the prototype. The kid does the matching.
// The screen only helps him count. No AI model runs here.
export default function Prototype({ brick, onDone }: { brick: Brick; onDone: (r: BuildResult) => void }) {
  return brick.prototype.mode === "family" ? (
    <FamilyFlow b={brick.prototype} onDone={onDone} />
  ) : (
    <MatchStep
      p={brick.prototype}
      me={brick.prototype.me}
      rows={brick.prototype.rows}
      onDone={onDone}
      recommend={(match) => {
        const pp = brick.prototype as PresetPrototype;
        const a = match.answer?.name ?? "";
        return { title: pp.saysTitle(a), why: pp.saysWhy(match.label, a) };
      }}
    />
  );
}

/* ---------- Family: everyone rates on the same phone ---------- */

type Step = { k: "intro" } | { k: "me" } | { k: "family" } | { k: "who"; n: number } | { k: "rate"; n: number } | { k: "thanks"; n: number } | { k: "table" };

function FamilyFlow({ b, onDone }: { b: FamilyPrototype; onDone: (r: BuildResult) => void }) {
  const [step, setStep] = useState<Step>({ k: "intro" });
  const [me, setMe] = useState<Vec>({});
  const [people, setPeople] = useState<Row[]>([]);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState<Vec>({});

  const answered = (v: Vec) => b.items.every((it) => v[it.id] !== undefined);
  const meRated = b.items.filter((it) => typeof me[it.id] === "number").length;
  const meUnseen = b.items.filter((it) => me[it.id] === null);
  const meReady = answered(me) && meUnseen.length >= 1 && meRated >= 2;

  const head = <MissionHead title="PROTOTYPE" step={2} />;

  if (step.k === "intro") {
    return (
      <div className="screen">
        {head}
        <SparkSays>Let&apos;s build a show picker. A picker guesses what cartoon shows you might like to watch.</SparkSays>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="doodle-row">
            <span className="label muted">HOW IT WORKS</span>
            <PinkDoodle kind="plane" size={34} />
          </div>
          {["First, you rate 5 shows.", "Then 3 people in your family rate them too.", "Then you find who has taste like yours."].map((t, i) => (
            <div key={t} className="row" style={{ gap: 12 }}>
              <span className="num" style={{ width: 30, height: 30, fontSize: 14, background: COLORS[i] }}>{i + 1}</span>
              <span style={{ fontSize: 16 }}>{t}</span>
            </div>
          ))}
        </div>
        <Cta push onClick={() => setStep({ k: "me" })}>Rate my shows</Cta>
      </div>
    );
  }

  if (step.k === "me") {
    return (
      <div className="screen">
        {head}
        <SparkSays>Your turn first.</SparkSays>
        <p style={{ margin: 0 }}>{b.meRatePrompt}</p>
        <div className="card">
          <RateList items={b.items} values={me} onChange={setMe} notSeen={b.notSeenLabel} />
        </div>
        {answered(me) && meUnseen.length === 0 && <div className="note">Mark at least one show as &apos;{b.notSeenLabel}&apos;. Your picker needs something new to suggest.</div>}
        {answered(me) && meRated < 2 && <div className="note">Rate at least 2 shows with stars.</div>}
        <Cta push disabled={!meReady} onClick={() => setStep({ k: "family" })}>Done</Cta>
      </div>
    );
  }

  if (step.k === "family") {
    return (
      <div className="screen">
        {head}
        <SparkSays>Now ask 3 people in your family. Each one takes about 1 minute.</SparkSays>
        <div className="center" style={{ padding: "18px 0" }}>
          <div className="float" style={{ display: "inline-block" }}><Doodle kind="telescope" accent="#CDEFE2" size={90} /></div>
        </div>
        <div className="push" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <Cta onClick={() => setStep({ k: "who", n: 0 })}>Ask my family</Cta>
          <button
            className="cta outline"
            onClick={() => {
              setPeople(b.sample);
              setStep({ k: "table" });
            }}
          >
            No family around? Use a sample family
          </button>
        </div>
      </div>
    );
  }

  if (step.k === "who") {
    const used = new Set(people.map((p) => p.label));
    return (
      <div className="screen">
        {head}
        <span className="label muted">PERSON {step.n + 1} OF {b.raterCount}</span>
        <h1 style={{ fontSize: 28 }}>Give the phone to a family member.</h1>
        <p className="muted" style={{ margin: 0 }}>Who is rating now?</p>
        <div className="chips">
          {b.raterChoices.map((c) => (
            <button key={c} className={`chip ${name === c ? "on" : ""}`} disabled={used.has(c)} aria-pressed={name === c} onClick={() => setName(c)}>
              {c}
            </button>
          ))}
        </div>
        <Cta push disabled={!name} onClick={() => { setDraft({}); setStep({ k: "rate", n: step.n }); }}>
          Start rating
        </Cta>
      </div>
    );
  }

  if (step.k === "rate") {
    return (
      <div className="screen">
        {head}
        <span className="label muted">PERSON {step.n + 1} OF {b.raterCount}</span>
        <h1 style={{ fontSize: 26 }}>Hi {name}! Rate these shows.</h1>
        <p className="muted" style={{ margin: 0 }}>Give 1 to 5 stars. Tap &apos;{b.notSeenLabel}&apos; if you have not watched it.</p>
        <div className="card">
          <RateList items={b.items} values={draft} onChange={setDraft} notSeen={b.notSeenLabel} />
        </div>
        <Cta
          push
          disabled={!answered(draft)}
          onClick={() => {
            setPeople((ps) => [...ps, { id: `p${step.n}`, label: name, initial: name[0], color: COLORS[step.n % COLORS.length], values: { ...draft } as Row["values"] }]);
            setName("");
            setStep({ k: "thanks", n: step.n });
          }}
        >
          Done
        </Cta>
      </div>
    );
  }

  if (step.k === "thanks") {
    const last = step.n + 1 >= b.raterCount;
    return (
      <div className="screen">
        {head}
        <div className="center" style={{ paddingTop: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Doodle kind="check" size={64} />
          <h1 style={{ fontSize: 30 }}>Thank you!</h1>
          <p className="muted" style={{ margin: 0 }}>Please give the phone back.</p>
        </div>
        <Cta push onClick={() => setStep(last ? { k: "table" } : { k: "who", n: step.n + 1 })}>
          {last ? "I have the phone. Let's compare" : "Next person"}
        </Cta>
      </div>
    );
  }

  // table
  return (
    <MatchStep
      p={b}
      me={me}
      rows={people}
      onDone={onDone}
      recommend={(match, all, comps, meVec) => {
        // Suggest the match's favourite among shows the kid hasn't seen.
        // If the match hasn't seen any of them, use the next closest person.
        const unseen = b.items.filter((it) => meVec[it.id] === null);
        const order = all
          .map((r, i) => ({ r, c: comps[i] }))
          .filter((x) => x.c.compared > 0)
          .sort((x, y) => (x.r === match ? -1 : y.r === match ? 1 : x.c.total - y.c.total));
        for (const { r } of order) {
          const cands = unseen.filter((it) => typeof r.values[it.id] === "number");
          if (!cands.length) continue;
          const best = cands.reduce((a, z) => ((r.values[z.id] as number) > (r.values[a.id] as number) ? z : a));
          const stars = r.values[best.id] as number;
          const why = b.saysWhy(r.label, stars) + (r === match ? "" : ` (${match.label} hasn't seen your new shows, so your picker used ${r.label}.)`);
          return { title: b.saysTitle(best.name), why };
        }
        return { title: "No guess yet", why: "Nobody has seen the shows you haven't seen. Your picker has no examples to guess from. Remember that for the next step!" };
      }}
    />
  );
}

function RateList({ items, values, onChange, notSeen }: { items: Item[]; values: Vec; onChange: (v: Vec) => void; notSeen: string }) {
  return (
    <div>
      {items.map((it) => {
        const v = values[it.id];
        return (
          <div className="rate-row" key={it.id}>
            <div className="rate-name">{it.name}</div>
            <div className="stars" role="radiogroup" aria-label={`Stars for ${it.name}`}>
              {[1, 2, 3, 4, 5].map((n) => {
                const on = typeof v === "number" && n <= v;
                return (
                  <button key={n} className="star" role="radio" aria-checked={v === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => { play("slide"); onChange({ ...values, [it.id]: n }); }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3.4 L14.5 9.1 L20.4 9.5 L15.9 13.3 L17.4 19.4 L12.1 16 L6.5 19.2 L8.3 13.1 L3.7 9.3 L9.6 9 Z" fill={on ? "#FFC83D" : "none"} stroke={on ? "#B7861A" : "#B9B0A0"} strokeWidth="1.4" strokeLinejoin="round" />
                    </svg>
                  </button>
                );
              })}
            </div>
            <button className={`notseen ${v === null ? "on" : ""}`} aria-pressed={v === null} onClick={() => { play("slide"); onChange({ ...values, [it.id]: null }); }}>
              {notSeen}
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- The table: compare, count, pick the closest ---------- */

type Rec = { title: string; why: string };

function MatchStep({
  p,
  me,
  rows,
  onDone,
  recommend,
}: {
  p: FamilyPrototype | PresetPrototype;
  me: Vec;
  rows: Row[];
  onDone: (r: BuildResult) => void;
  recommend: (match: Row, all: Row[], comps: Comparison[], me: Vec) => Rec;
}) {
  const [revealed, setRevealed] = useState(false);
  const [counted, setCounted] = useState(0); // rows whose DIFF has been counted so far
  const [tableTapped, setTableTapped] = useState(false);
  const [wrong, setWrong] = useState<number | null>(null);
  const [match, setMatch] = useState<number | null>(null);
  const comps = useMemo(() => rows.map((r) => compare(me, r.values, p.items)), [rows, me, p.items]);
  const min = smallestTotal(comps);
  const rec = match !== null ? recommend(rows[match], rows, comps, me) : null;
  const cols = `86px repeat(${p.items.length}, minmax(0, 1fr)) 44px`;
  const cell = (v: number | null | undefined) => (typeof v === "number" ? v : "-");
  const mine = p.meLabel === "You" ? "yours" : "today";
  const doneCounting = revealed && counted >= rows.length;

  // Count the rows one by one, with a tick, so kids see the numbers appear.
  useEffect(() => {
    if (!revealed || counted >= rows.length) return;
    const t = setTimeout(() => {
      play("count");
      setCounted((c) => c + 1);
    }, counted === 0 ? 250 : 550);
    return () => clearTimeout(t);
  }, [revealed, counted, rows.length]);
  const vsMe = p.meLabel === "You" ? "you" : "today";

  // A worked example: how the difference is counted for the first row.
  const ex = rows.length ? { r: rows[0], c: comps[0] } : null;
  const exParts = ex ? ex.c.lines.filter((l) => l.diff !== null) : [];

  return (
    <div className="screen" style={{ gap: 12 }}>
      <MissionHead title="PROTOTYPE" step={2} />
      <SparkSays mood={match !== null ? "love" : "happy"}>{match !== null ? p.sparkFound : p.sparkIntro}</SparkSays>

      <div
        className="tbl"
        role="table"
        aria-label="Ratings compared"
        onClick={() => {
          if (!revealed) setTableTapped(true);
        }}
      >
        <div className="trow head" role="row" style={{ gridTemplateColumns: cols }}>
          <span style={{ textAlign: "left", paddingLeft: 6 }}>WHO</span>
          {p.items.map((it) => (
            <span key={it.id} title={it.name}>{it.short.toUpperCase()}</span>
          ))}
          <span>{revealed ? "DIFF" : ""}</span>
        </div>
        <div className="trow me" role="row" style={{ gridTemplateColumns: cols }}>
          <span className="who"><Avatar initial={p.meLabel[0]} color="#FFC2B3" /><span>{p.meLabel}</span></span>
          {p.items.map((it) => (
            <span key={it.id}>{cell(me[it.id])}</span>
          ))}
          <span />
        </div>
        {rows.map((r, i) => {
          const c = comps[i];
          return (
            <div key={r.id} className={`trow ${match === i ? "best" : ""} ${wrong === i ? "wrong" : ""} ${revealed && !doneCounting && i === counted - 1 ? "counting" : ""}`} role="row" style={{ gridTemplateColumns: cols }}>
              <span className="who"><Avatar initial={r.initial} color={r.color} /><span>{r.label}</span></span>
              {p.items.map((it) => (
                <span key={it.id}>{cell(r.values[it.id])}</span>
              ))}
              <span className="diff">{revealed && i < counted ? <span className="diffpop">{c.compared ? c.total : "-"}</span> : ""}</span>
            </div>
          );
        })}
        <p className="legend">{p.legend}</p>
      </div>

      {!revealed && (
        <div className="card lilac" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="doodle-row">
            <span className="label" style={{ color: "#4C3A9E" }}>STEP 1 OF 2 · COUNT</span>
            <PinkDoodle kind="footsteps" size={30} />
          </div>
          <span className="serif" style={{ fontWeight: 600, fontSize: 18, lineHeight: 1.35 }}>{p.compareLine}</span>
          <span style={{ fontSize: 15, lineHeight: 1.4 }}>
            The table is just to look at. Tap the button and the screen will count how different each {p.rowWord} is from {vsMe}.
          </span>
          {tableTapped && <span className="note pop">Not the table yet. Tap the black button below first.</span>}
          <Cta className={tableTapped ? "wobble" : ""} onClick={() => setRevealed(true)}>{p.showDiffCta}</Cta>
        </div>
      )}

      {revealed && !doneCounting && (
        <p className="serif pop center" style={{ margin: 0, fontSize: 17 }}>Counting the gaps…</p>
      )}
      {doneCounting && match === null && (
        <div className="card lilac pop" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="doodle-row">
            <span className="label" style={{ color: "#4C3A9E" }}>STEP 2 OF 2 · PICK</span>
            <PinkDoodle kind="arrow" size={32} />
          </div>
          {ex && exParts.length > 0 && (
            <span style={{ fontSize: 14, lineHeight: 1.45 }}>
              <b>How DIFF works:</b> for {ex.r.label}, take each gap from {mine} and add them up:{" "}
              {exParts.map((l) => l.diff).join(" + ")} = <b>{ex.c.total}</b>. A &quot;-&quot; is skipped. Smaller DIFF means more alike.
            </span>
          )}
          <span className="serif" style={{ fontWeight: 600, fontSize: 18, lineHeight: 1.35 }}>{p.pickPrompt}</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {rows.map((r, i) => {
              const c = comps[i];
              const isWrong = wrong === i;
              return (
                <button
                  key={r.id}
                  className={`choice row ${isWrong ? "wrong" : ""}`}
                  style={{ gap: 10, background: isWrong ? undefined : "#FFFFFF", borderColor: isWrong ? undefined : "#222222" }}
                  disabled={c.compared === 0}
                  onClick={() => {
                    if (c.total === min) {
                      play("right");
                      setMatch(i);
                      setWrong(null);
                    } else {
                      play("wrong");
                      setWrong(i);
                    }
                  }}
                >
                  <span aria-hidden="true" style={{ width: 22, height: 22, flex: "none", borderRadius: "50%", border: "1.5px solid #222222", background: "#fff" }} />
                  <Avatar initial={r.initial} color={r.color} />
                  <span style={{ flex: 1, fontWeight: 600 }}>{r.label}</span>
                  <span className="muted" style={{ fontSize: 13 }}>DIFF</span>
                  <span style={{ minWidth: 34, textAlign: "center", fontWeight: 800, background: "#F2F2EF", borderRadius: 8, padding: "3px 8px" }}>{c.compared ? c.total : "-"}</span>
                </button>
              );
            })}
          </div>
          {wrong !== null && (
            <div className="note pop">
              {rows[wrong].label} has a DIFF of {comps[wrong].total}. Look for the smallest number.
            </div>
          )}
        </div>
      )}

      {rec && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="card mint pop" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span className="label" style={{ color: "#1E6B50" }}>{p.saysLabel}</span>
            <span className="serif" style={{ fontWeight: 600, fontSize: 22 }}>{rec.title}</span>
            <span style={{ fontSize: 15, lineHeight: 1.4 }}>{rec.why}</span>
          </div>
          <div className="card lilac pop d1 row" style={{ alignItems: "flex-start", borderRadius: 16, padding: "12px 14px", fontSize: 15, lineHeight: 1.4 }}>
            <div style={{ flex: "none", paddingTop: 2 }}><Doodle kind="sparkle" accent="#8B5CF6" size={18} /></div>
            <span><b>{p.patternBold}</b> {p.patternLine}</span>
          </div>
        </div>
      )}

      {match !== null && (
        <div className="push">
          <Cta onClick={() => onDone({ me, rows, matchIndex: match })}>Now test it</Cta>
        </div>
      )}
    </div>
  );
}
