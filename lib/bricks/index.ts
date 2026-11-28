import type { Brick } from "./types";
import cartoonPicker from "./cartoon-picker";
import airQuality from "./air-quality";

// Add a new brick: copy a content file, change the words and data,
// import it here, and set `week: 2`. The template does the rest.
export const BRICKS: Brick[] = [cartoonPicker, airQuality];

export function getBrick(id: string): Brick | undefined {
  return BRICKS.find((b) => b.id === id);
}

// The shelf shows the bricks for the week in the link (?w=2).
// If a week has no bricks yet, it falls back to week 1.
export function shelfFor(week: number): Brick[] {
  const list = BRICKS.filter((b) => b.week === week);
  return list.length ? list : BRICKS.filter((b) => b.week === 1);
}
