"use client";

import type { Item } from "@/lib/bricks/types";
import type { Comparison, Vec } from "@/lib/picker";

export function Steps({ lines }: { lines: string[] }) {
  return (
    <ol className="card" style={{ paddingLeft: 38, margin: "12px 0 0" }}>
      {lines.map((l) => (
        <li key={l} style={{ padding: "4px 0" }}>{l}</li>
      ))}
    </ol>
  );
}

export function RateList({
  items,
  values,
  onChange,
  max,
  notSeenLabel,
}: {
  items: Item[];
  values: Vec;
  onChange: (v: Vec) => void;
  max: number;
  notSeenLabel: string;
}) {
  return (
    <div>
      {items.map((it) => {
        const v = values[it.id];
        return (
          <div className="rate-row" key={it.id}>
            <div className="rate-name">
              <span className="e" aria-hidden>{it.emoji}</span>
              {it.name}
            </div>
            <div className="stars" role="radiogroup" aria-label={`Stars for ${it.name}`}>
              {Array.from({ length: max }, (_, k) => k + 1).map((n) => (
                <button
                  key={n}
                  className={`star ${typeof v === "number" && n <= v ? "on" : ""}`}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  aria-pressed={v === n}
                  onClick={() => onChange({ ...values, [it.id]: n })}
                >
                  ⭐
                </button>
              ))}
            </div>
            <button
              className={`notseen ${v === null ? "on" : ""}`}
              aria-pressed={v === null}
              onClick={() => onChange({ ...values, [it.id]: null })}
            >
              {notSeenLabel}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function CompareCard({
  title,
  meLabel,
  cmp,
  revealed,
  onReveal,
}: {
  title: string;
  meLabel: string;
  cmp: Comparison;
  revealed: boolean;
  onReveal: () => void;
}) {
  return (
    <div className="card">
      <h2 style={{ marginBottom: 6 }}>{meLabel} vs {title}</h2>
      <table className="cmp">
        <thead>
          <tr>
            <th></th>
            <th>{meLabel}</th>
            <th>{title}</th>
            <th>Diff</th>
          </tr>
        </thead>
        <tbody>
          {cmp.lines.map((l) => (
            <tr key={l.item.id}>
              <td>{l.item.emoji} {l.item.name}</td>
              <td>{l.me ?? "–"}</td>
              <td>{l.other ?? "–"}</td>
              {l.diff === null ? <td className="skip">skip</td> : <td className="diff">{l.diff}</td>}
            </tr>
          ))}
          <tr className="total">
            <td colSpan={3}>Total</td>
            <td>
              {revealed ? (
                <span className="totalpill">{cmp.compared ? cmp.total : "–"}</span>
              ) : (
                <button className="btn blue small" onClick={onReveal}>Add up</button>
              )}
            </td>
          </tr>
        </tbody>
      </table>
      {revealed && (
        <p className="muted small" style={{ margin: "8px 0 0" }}>
          {cmp.compared === 0 ? "Nothing to compare." : `Compared on ${cmp.compared} of ${cmp.lines.length}.`}
        </p>
      )}
    </div>
  );
}
