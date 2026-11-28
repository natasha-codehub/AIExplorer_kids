"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";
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

// Case-study buttons: Electric Marigold or Ultraviolet, picked at random
// each time a button appears. Picked before the first paint, so no flicker.
const TONES = ["marigold", "violet"] as const;
export function useTone() {
  const [tone, setTone] = useState<(typeof TONES)[number] | "">("");
  useLayoutEffect(() => {
    setTone(TONES[Math.random() < 0.5 ? 0 : 1]);
  }, []);
  return tone;
}

type CtaProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { push?: boolean; href?: string };
export function Cta({ push, href, className = "", children, ...rest }: CtaProps) {
  const tone = useTone();
  const cls = `cta ${tone} ${push ? "push" : ""} ${className}`.trim();
  if (href)
    return (
      <Link className={cls} href={href}>
        {children}
      </Link>
    );
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
