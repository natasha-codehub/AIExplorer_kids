"use client";

import { useMemo, useState } from "react";
import type { Brick, Row } from "@/lib/bricks/types";
import type { BuildResult } from "./BrickPlayer";
import { autoPick, compare } from "@/lib/picker";
import { play } from "@/lib/sfx";
import { log } from "@/lib/log";
import { DoodleStrip, PinkDoodle } from "./art";
import { Avatar, Cta, HearIt, MissionHead, SparkSays } from "./ui";

// Move 3 of 4: break it on purpose. A newcomer with one data point becomes
// the "best match" and the picker gives a clearly bad guess. He picks why.
export default function TestIt({
  brick,
  result,
  onFirstAnswer,
  onDone,
}: {
  brick: Brick;
  result: BuildResult;
  onFirstAnswer: (answer: string, correct: boolean) => void;
  onDone: () => void;
}) {
  const t = brick.test;
  const items = brick.prototype.items;
  const [chosen, setChosen] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [wrongTries, setWrongTries] = useState(0);
  const solved = chosen === t.correctId;
  const [minCompared, setMinCompared] = useState(1);

  // Family missions: copy the kid's rating on one show he rated,
  // so the only thing compared matches exactly (difference 0).
  const { newcomer, item, value } = useMemo(() => {
    let nc: Row = t.newcomer;
    if (Object.keys(t.newcomer.values).length === 0) {
      const rated = items.find((it) => typeof result.me[it.id] === "number") ?? items[0];
      const values: Row["values"] = {};
      items.forEach((it) => (values[it.id] = null));
      values[rated.id] = (result.me[rated.id] as number) ?? 5;
      nc = { ...t.newcomer, values };
    }
    const it = items.find((x) => typeof nc.values[x.id] === "number")!;
    return { newcomer: nc, item: it, value: nc.values[it.id] as number };
  }, [t.newcomer, items, result.me]);

  const matchRow = result.rows[result.matchIndex];
  const ncCmp = compare(result.me, newcomer.values, items);
  const matchCmp = compare(result.me, matchRow.values, items);
  const tool = brick.toolWord;

  // Fix-it challenge: only trust matches compared on at least N things.
  const allRows = [...result.rows, newcomer];
  const allCmp = allRows.map((r) => compare(result.me, r.values, items));
  const trusted = allCmp.map((c) => (c.compared >= minCompared ? c : { ...c, compared: 0 }));
  const fixPick = autoPick(trusted);
  const fixedRow = fixPick >= 0 ? allRows[fixPick] : null;
  const fixed = !!fixedRow && fixedRow.id !== newcomer.id;

  return (
    <div className="screen" style={{ gap: 12 }}>
      <MissionHead title="TEST IT" step={3} />
      <SparkSays mood="wow">{t.sparkLine}</SparkSays>

      <div className="card row" style={{ gap: 12, borderRadius: 18, padding: "12px 14px" }}>
        <span style={{ transform: "scale(1.45)", margin: "0 6px" }}><Avatar initial={newcomer.initial} color={newcomer.color} /></span>
        <span style={{ fontSize: 15, lineHeight: 1.4 }}>{t.intro(item.name, value)}</span>
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span className="label muted">HOW YOUR {tool.toUpperCase()} DECIDED</span>
        <span style={{ fontSize: 15, lineHeight: 1.4 }}>
          It uses the same rule as before: smallest DIFF wins. But it can only compare {t.countWord} that are written down for both.
        </span>
        {[
          { r: newcomer, c: ncCmp },
          { r: matchRow, c: matchCmp },
        ].map(({ r, c }) => (
          <div key={r.id} className="row" style={{ gap: 10, background: r.id === newcomer.id ? "#FDE8F2" : "#FAFAF8", borderRadius: 12, padding: "8px 10px" }}>
            <Avatar initial={r.initial} color={r.color} />
            <span style={{ flex: 1, fontSize: 15 }}>
              <b>{r.label}</b>
              <span className="muted" style={{ display: "block", fontSize: 13 }}>
                compared on {c.compared} of {items.length} {t.countWord}
              </span>
            </span>
            <span className="muted" style={{ fontSize: 13 }}>DIFF</span>
            <span style={{ minWidth: 34, textAlign: "center", fontWeight: 800, background: "#F2F2EF", borderRadius: 8, padding: "3px 8px" }}>{c.total}</span>
          </div>
        ))}
        <span style={{ fontSize: 15, lineHeight: 1.4 }}>
          {ncCmp.total < matchCmp.total
            ? `${ncCmp.total} is smaller than ${matchCmp.total}, so your ${tool} picks ${newcomer.label}.`
            : `It's a tie, and your ${tool} picks the newest one: ${newcomer.label}.`}
        </span>
      </div>

      <div className="card coral wobble" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="label" style={{ color: "#A3195B" }}>YOUR {brick.toolWord.toUpperCase()} SAYS</span>
        <span className="row" style={{ alignItems: "flex-start", gap: 8 }}>
          <span className="serif" style={{ flex: 1, fontWeight: 600, fontSize: 20, lineHeight: 1.25 }}>{t.saysTitle}</span>
          <HearIt text={`${t.saysTitle} ${t.saysSub}`} />
        </span>
        <span style={{ fontSize: 15, color: "#A3195B" }}>{t.saysSub}</span>
      </div>

      <DoodleStrip kinds={["question", "lens", "bulb"]} size={22} />
      <div className="doodle-row" style={{ marginTop: 4 }}>
        <h2 style={{ margin: 0, fontSize: 21 }}>{t.question}</h2>
        <PinkDoodle kind="x" size={32} />
      </div>
      {t.options.map((o) => {
        const state = chosen === o.id ? (o.id === t.correctId ? "right" : "wrong") : "";
        return (
          <button
            key={o.id}
            className={`choice ${state}`}
            disabled={solved}
            aria-pressed={chosen === o.id}
            onClick={() => {
              setChosen(o.id);
              play(o.id === t.correctId ? "right" : "wrong");
              if (o.id !== t.correctId) {
                const n = wrongTries + 1;
                setWrongTries(n);
                // Hint ladder: try 1 = try again (no hint), try 2 = hint, try 3+ = closer hint.
                if (t.tryAgain) log("hint_shown", { brickId: brick.id, attempt: n, value: n === 1 ? 0 : n === 2 ? 1 : 2 });
              }
              if (!answered) {
                setAnswered(true);
                onFirstAnswer(o.id, o.id === t.correctId);
              }
            }}
          >
            {o.text}
          </button>
        );
      })}

      {solved && (
        <div className="card mint pop" style={{ borderRadius: 16, padding: "12px 14px", fontSize: 15, lineHeight: 1.4 }}>
          <b>Yes.</b> {t.right}
        </div>
      )}
      {chosen && !solved && (
        <div key={wrongTries} className="card pop" aria-live="polite" style={{ borderRadius: 16, padding: "12px 14px", fontSize: 15, lineHeight: 1.4 }}>
          {!t.tryAgain ? t.wrong : wrongTries <= 1 ? t.tryAgain : wrongTries === 2 ? t.wrong : t.closerHint ?? t.wrong}
        </div>
      )}

      {solved && (
        <div className="card pop" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="doodle-row">
            <span className="label" style={{ color: "#5B33C9" }}>NOW FIX IT · DRAG THE SLIDER</span>
            <PinkDoodle kind="mountain" size={34} />
          </div>
          <span className="serif" style={{ fontWeight: 600, fontSize: 18, lineHeight: 1.35 }}>
            Make a new rule: only trust a match that was compared on at least this many {t.countWord}.
          </span>
          <label className="sr" htmlFor="minCompared">Minimum {t.countWord} compared</label>
          <input
            id="minCompared"
            className="slider"
            type="range"
            min={1}
            max={items.length}
            step={1}
            value={minCompared}
            onChange={(e) => {
              const v = Number(e.target.value);
              setMinCompared(v);
              const willFix = (() => {
                const tr = allCmp.map((c) => (c.compared >= v ? c : { ...c, compared: 0 }));
                const k = autoPick(tr);
                return k >= 0 && allRows[k].id !== newcomer.id;
              })();
              play(willFix ? "right" : "slide");
              log("fix_rule", { brickId: brick.id, value: v, fixed: willFix });
            }}
          />
          <div className="ticks" aria-hidden="true">
            {items.map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          <div className={`card ${fixed ? "mint" : "coral"}`} style={{ borderRadius: 12, padding: "10px 12px", fontSize: 15, lineHeight: 1.4 }} aria-live="polite">
            Rule: at least <b>{minCompared}</b> {t.countWord}.{" "}
            {fixedRow ? (
              <>Your {tool} now picks <b>{fixedRow.label}</b>. {fixed ? "Fixed! More examples make a better guess." : "Still the same bad guess. Drag further."}</>
            ) : (
              <>Nobody has that many {t.countWord}. Drag back a little.</>
            )}
          </div>
        </div>
      )}
      {solved && fixed && <Cta push onClick={onDone}>Continue</Cta>}
    </div>
  );
}
