"use client";

import { useMemo, useState } from "react";
import type { Brick, FamilyPrototype, Item, PresetPrototype, Row } from "@/lib/bricks/types";
import { compare, smallestTotal, type Comparison, type Vec } from "@/lib/picker";
import type { BuildResult } from "./BrickPlayer";
import { Doodle } from "./art";
import { Avatar, MissionHead, SparkSays } from "./ui";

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
          <span className="label muted">HOW IT WORKS</span>
          {["First, you rate 5 shows.", "Then 3 people in your family rate them too.", "Then you find who has taste like yours."].map((t, i) => (
            <div key={t} className="row" style={{ gap: 12 }}>
              <span className="num" style={{ width: 30, height: 30, fontSize: 14, background: COLORS[i] }}>{i + 1}</span>
              <span style={{ fontSize: 16 }}>{t}</span>
            </div>
          ))}
        </div>
        <button className="cta push" onClick={() => setStep({ k: "me" })}>Rate my shows</button>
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
        <button className="cta push" disabled={!meReady} onClick={() => setStep({ k: "family" })}>Done</button>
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
          <button className="cta" onClick={() => setStep({ k: "who", n: 0 })}>Ask my family</button>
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
        <button className="cta push" disabled={!name} onClick={() => { setDraft({}); setStep({ k: "rate", n: step.n }); }}>
          Start rating
        </button>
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
        <button
          className="cta push"
          disabled={!answered(draft)}
          onClick={() => {
            setPeople((ps) => [...ps, { id: `p${step.n}`, label: name, initial: name[0], color: COLORS[step.n % COLORS.length], values: { ...draft } as Row["values"] }]);
            setName("");
            setStep({ k: "thanks", n: step.n });
          }}
        >
          Done
        </button>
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
        <button className="cta push" onClick={() => setStep(last ? { k: "table" } : { k: "who", n: step.n + 1 })}>
          {last ? "I have the phone. Let's compare" : "Next person"}
        </button>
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
                  <button key={n} className="star" role="radio" aria-checked={v === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => onChange({ ...values, [it.id]: n })}>
                    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 3.4 L14.5 9.1 L20.4 9.5 L15.9 13.3 L17.4 19.4 L12.1 16 L6.5 19.2 L8.3 13.1 L3.7 9.3 L9.6 9 Z" fill={on ? "#FFC83D" : "none"} stroke={on ? "#B7861A" : "#B9B0A0"} strokeWidth="1.4" strokeLinejoin="round" />
                    </svg>
                  </button>
                );
              })}
            </div>
            <button className={`notseen ${v === null ? "on" : ""}`} aria-pressed={v === null} onClick={() => onChange({ ...values, [it.id]: null })}>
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
  const [wrong, setWrong] = useState<number | null>(null);
  const [match, setMatch] = useState<number | null>(null);
  const comps = useMemo(() => rows.map((r) => compare(me, r.values, p.items)), [rows, me, p.items]);
  const min = smallestTotal(comps);
  const rec = match !== null ? recommend(rows[match], rows, comps, me) : null;
  const cols = `86px repeat(${p.items.length}, minmax(0, 1fr)) 44px`;
  const cell = (v: number | null | undefined) => (typeof v === "number" ? v : "-");

  return (
    <div className="screen" style={{ gap: 12 }}>
      <MissionHead title="PROTOTYPE" step={2} />
      <SparkSays mood={match !== null ? "love" : "happy"}>{match !== null ? p.sparkFound : p.sparkIntro}</SparkSays>

      <div className="tbl" role="table" aria-label="Ratings compared">
        <div className="trow head" role="row" style={{ gridTemplateColumns: cols }}>
          <span style={{ textAlign: "left", paddingLeft: 6 }}>WHO</span>
          {p.items.map((it) => (
            <span key={it.id} title={it.name}>{it.short}</span>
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
          const cls = `trow ${match === i ? "best" : ""} ${wrong === i ? "wrong" : ""}`;
          const inner = (
            <>
              <span className="who"><Avatar initial={r.initial} color={r.color} /><span>{r.label}</span></span>
              {p.items.map((it) => (
                <span key={it.id}>{cell(r.values[it.id])}</span>
              ))}
              <span className="diff">{revealed ? (c.compared ? c.total : "-") : ""}</span>
            </>
          );
          return revealed && match === null ? (
            <button
              key={r.id}
              className={cls}
              role="row"
              style={{ gridTemplateColumns: cols }}
              aria-label={`${r.label}, difference ${c.compared ? c.total : "none"}`}
              disabled={c.compared === 0}
              onClick={() => {
                if (c.total === min) {
                  setMatch(i);
                  setWrong(null);
                } else setWrong(i);
              }}
            >
              {inner}
            </button>
          ) : (
            <div key={r.id} className={cls} role="row" style={{ gridTemplateColumns: cols }}>
              {inner}
            </div>
          );
        })}
        <p className="legend">{p.legend}</p>
      </div>

      {!revealed && <p className="serif" style={{ margin: 0, fontSize: 17, lineHeight: 1.45 }}>{p.compareLine}</p>}
      {revealed && match === null && (
        <>
          <p className="serif pop" style={{ margin: 0, fontSize: 17, lineHeight: 1.45 }}>
            DIFF adds up how far apart each row is from yours. {p.pickPrompt}
          </p>
          {wrong !== null && <div className="note pop">Look again. The smallest number means the closest match.</div>}
        </>
      )}

      {rec && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="card mint pop" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span className="label" style={{ color: "#1E6B50" }}>{p.saysLabel}</span>
            <span className="serif" style={{ fontWeight: 600, fontSize: 22 }}>{rec.title}</span>
            <span style={{ fontSize: 15, lineHeight: 1.4 }}>{rec.why}</span>
          </div>
          <div className="card lilac pop d1 row" style={{ alignItems: "flex-start", borderRadius: 16, padding: "12px 14px", fontSize: 15, lineHeight: 1.4 }}>
            <div style={{ flex: "none", paddingTop: 2 }}><Doodle kind="sparkle" accent="#B8A6F2" size={18} /></div>
            <span><b>{p.patternBold}</b> {p.patternLine}</span>
          </div>
        </div>
      )}

      <div className="push">
        {!revealed && <button className="cta" onClick={() => setRevealed(true)}>{p.showDiffCta}</button>}
        {match !== null && (
          <button className="cta" onClick={() => onDone({ me, rows, matchIndex: match })}>Now test it</button>
        )}
      </div>
    </div>
  );
}
