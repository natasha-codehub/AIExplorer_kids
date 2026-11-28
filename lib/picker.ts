import type { Item } from "./bricks/types";

export type Vec = Record<string, number | null | undefined>;

export type Comparison = {
  lines: { item: Item; me: number | null; other: number | null; diff: number | null }[];
  total: number;
  compared: number; // how many items both sides have
};

const has = (v: number | null | undefined): v is number => typeof v === "number";

// Count the differences on every item both sides have. Skip the rest.
export function compare(me: Vec, other: Vec, items: Item[]): Comparison {
  let total = 0;
  let compared = 0;
  const lines = items.map((item) => {
    const a = has(me[item.id]) ? (me[item.id] as number) : null;
    const b = has(other[item.id]) ? (other[item.id] as number) : null;
    const diff = a !== null && b !== null ? Math.abs(a - b) : null;
    if (diff !== null) {
      total += diff;
      compared += 1;
    }
    return { item, me: a, other: b, diff };
  });
  return { lines, total, compared };
}

// The automatic picker (used on the fail screen): smallest total wins.
// If two totals are equal, the newer row wins, like a real system that
// trusts the latest data. Rows with nothing to compare are ignored.
export function autoPick(totals: { compared: number; total: number }[]): number {
  let best = -1;
  totals.forEach((t, i) => {
    if (t.compared === 0) return;
    if (best === -1 || t.total <= totals[best].total) best = i;
  });
  return best;
}

export function smallestTotal(totals: { compared: number; total: number }[]): number {
  const ok = totals.filter((t) => t.compared > 0).map((t) => t.total);
  return ok.length ? Math.min(...ok) : Infinity;
}
