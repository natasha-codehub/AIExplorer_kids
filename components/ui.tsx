"use client";

import Link from "next/link";
import { Spark, type Mood } from "./art";

export function MissionHead({ title, step, right }: { title: string; step: number; right?: React.ReactNode }) {
  return (
    <>
      <div className="mhead">
        <Link href="/map">← Map</Link>
        <span className="kicker">{title}</span>
        <span className="count">{right ?? `${step} of 4`}</span>
      </div>
      <div className="bars" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className={n <= step ? "on" : ""} />
        ))}
      </div>
    </>
  );
}

export function SparkSays({ mood = "happy", children }: { mood?: Mood; children: React.ReactNode }) {
  return (
    <div className="says">
      <div className="float" style={{ flex: "none" }}>
        <Spark stage={1} mood={mood} size={58} />
      </div>
      <div className="bubble" aria-live="polite">{children}</div>
    </div>
  );
}

export function Avatar({ initial, color }: { initial: string; color: string }) {
  return (
    <span className="av" style={{ background: color }} aria-hidden="true">
      {initial}
    </span>
  );
}
