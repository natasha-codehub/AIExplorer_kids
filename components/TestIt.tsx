"use client";

import { useMemo, useState } from "react";
import type { Brick, Row } from "@/lib/bricks/types";
import type { BuildResult } from "./BrickPlayer";
import { compare } from "@/lib/picker";
import { Avatar, MissionHead, SparkSays } from "./ui";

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
  const solved = chosen === t.correctId;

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
          <div key={r.id} className="row" style={{ gap: 10, background: r.id === newcomer.id ? "#FFEDE8" : "#FBFAF7", borderRadius: 12, padding: "8px 10px" }}>
            <Avatar initial={r.initial} color={r.color} />
            <span style={{ flex: 1, fontSize: 15 }}>
              <b>{r.label}</b>
              <span className="muted" style={{ display: "block", fontSize: 13 }}>
                compared on {c.compared} of {items.length} {t.countWord}
              </span>
            </span>
            <span className="muted" style={{ fontSize: 13 }}>DIFF</span>
            <span style={{ minWidth: 34, textAlign: "center", fontWeight: 800, background: "#F5EEDF", borderRadius: 99, padding: "3px 8px" }}>{c.total}</span>
          </div>
        ))}
        <span style={{ fontSize: 15, lineHeight: 1.4 }}>
          {ncCmp.total < matchCmp.total
            ? `${ncCmp.total} is smaller than ${matchCmp.total}, so your ${tool} picks ${newcomer.label}.`
            : `It's a tie, and your ${tool} picks the newest one: ${newcomer.label}.`}
        </span>
      </div>

      <div className="card coral wobble" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span className="label" style={{ color: "#9C3A27" }}>YOUR {brick.toolWord.toUpperCase()} SAYS</span>
        <span className="serif" style={{ fontWeight: 600, fontSize: 20, lineHeight: 1.25 }}>{t.saysTitle}</span>
        <span style={{ fontSize: 15, color: "#7A2E1F" }}>{t.saysSub}</span>
      </div>

      <h2 style={{ margin: "4px 0 0", fontSize: 21 }}>{t.question}</h2>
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
        <div className="card pop" style={{ borderRadius: 16, padding: "12px 14px", fontSize: 15, lineHeight: 1.4 }}>{t.wrong}</div>
      )}

      {solved && <button className="cta push" onClick={onDone}>Continue</button>}
    </div>
  );
}
