"use client";

import { useMemo, useState } from "react";
import type { Brick, Row } from "@/lib/bricks/types";
import { autoPick, compare } from "@/lib/picker";
import type { BuildResult } from "./BrickPlayer";

// Screen 4. A newcomer with only one data point becomes the "best match"
// and the picker makes a clearly bad suggestion. He picks why.
export default function Fail({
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
  const f = brick.fail;
  const items = brick.build.items;
  const [stage, setStage] = useState<"meet" | "run" | "why">("meet");
  const [chosen, setChosen] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [solved, setSolved] = useState(false);

  // Build the newcomer. For family bricks it copies the kid's rating on one
  // cartoon he rated, so the difference is 0 on the only thing compared.
  const newcomer: Row = useMemo(() => {
    if (Object.keys(f.newcomer.values).length > 0) return f.newcomer;
    const rated = items.find((it) => typeof result.me[it.id] === "number");
    const values: Row["values"] = {};
    items.forEach((it) => (values[it.id] = null));
    if (rated) values[rated.id] = result.me[rated.id] as number;
    return { ...f.newcomer, values };
  }, [f.newcomer, items, result.me]);

  const allRows = [...result.rows, newcomer];
  const comps = allRows.map((r) => compare(result.me, r.values, items));
  const picked = autoPick(comps);
  const pickedRow = allRows[picked];
  const answer = pickedRow.answer ?? f.newcomer.answer!;
  const onlyItem = items.find((it) => typeof newcomer.values[it.id] === "number");

  if (stage === "meet") {
    return (
      <div>
        <h1>{f.title}</h1>
        <p>{f.intro}</p>
        <div className="card">
          <h2>{newcomer.emoji} {newcomer.label}</h2>
          <table className="cmp">
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>{it.emoji} {it.name}</td>
                  <td style={{ textAlign: "right", fontWeight: 800 }}>
                    {typeof newcomer.values[it.id] === "number" ? newcomer.values[it.id] : <span className="muted">–</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {onlyItem && (
            <p className="muted small" style={{ margin: "10px 0 0" }}>
              Same as {brick.build.meLabel.toLowerCase() === "you" ? "you" : brick.build.meLabel.toLowerCase()} on {onlyItem.name}.
            </p>
          )}
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setStage("run")}>Run my {brick.toolWord} again →</button>
        </div>
      </div>
    );
  }

  if (stage === "run") {
    return (
      <div>
        <h1>Your {brick.toolWord} runs again</h1>
        <p>Same rule as before: smallest total wins.</p>
        <div className="card">
          <table className="cmp">
            <thead>
              <tr>
                <th></th>
                <th>Compared</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {allRows.map((r, i) => (
                <tr key={r.id} style={i === picked ? { background: "var(--red-soft)" } : undefined}>
                  <td style={{ fontWeight: i === picked ? 800 : 500 }}>
                    {i === picked ? "👉 " : ""}{r.label}
                  </td>
                  <td>{comps[i].compared} of {items.length}</td>
                  <td><span className="totalpill">{comps[i].compared ? comps[i].total : "–"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card bigwrong" style={{ marginTop: 16 }}>
          <div className="x" aria-hidden>❌</div>
          <div className="rec" aria-hidden>{answer.emoji}</div>
          <h2 style={{ marginTop: 6 }}>{answer.name}</h2>
          <p style={{ margin: 0 }}>{f.wrongLine(answer.name)}</p>
        </div>
        <p className="center" style={{ marginTop: 12, fontWeight: 700 }}>That is a bad guess.</p>
        <div className="actions">
          <button className="btn" onClick={() => setStage("why")}>Find out why →</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>{f.question}</h1>
      <p className="muted">Pick one.</p>
      <div className="pickgrid">
        {f.options.map((o) => {
          const state = chosen === o.id ? (o.id === f.correctId ? "right" : "wrong") : "";
          return (
            <button
              key={o.id}
              className={`pick ${state}`}
              disabled={solved}
              onClick={() => {
                setChosen(o.id);
                const correct = o.id === f.correctId;
                if (!answered) {
                  setAnswered(true);
                  onFirstAnswer(o.id, correct);
                }
                if (correct) setSolved(true);
              }}
            >
              <span style={{ fontWeight: 600 }}>{o.text}</span>
            </button>
          );
        })}
      </div>

      {chosen && !solved && <div className="note yellow" style={{ marginTop: 12 }}>{f.hint}</div>}

      {solved && (
        <>
          <div className="card aha" style={{ marginTop: 16 }}>
            <div style={{ fontSize: 48 }} aria-hidden>💡</div>
            <div className="line" style={{ marginTop: 6 }}>{f.lesson}</div>
          </div>
          <p style={{ marginTop: 14 }}>
            Real apps have the same problem. When they know very little about you, their first guesses are often bad.
            They get better as they see more examples.
          </p>
          <div className="actions">
            <button className="btn" onClick={onDone}>Next →</button>
          </div>
        </>
      )}
    </div>
  );
}
