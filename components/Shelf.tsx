"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { shelfFor } from "@/lib/bricks";
import { currentWeek, deviceId, rememberWeek } from "@/lib/log";

export default function Shelf({ weekParam }: { weekParam: string | null }) {
  const router = useRouter();
  const opened = useRef<number>(0);
  // The link decides the week. Without ?w, keep the week from this visit.
  const [week, setWeek] = useState<number>(weekParam === "2" ? 2 : 1);
  const bricks = shelfFor(week);

  useEffect(() => {
    opened.current = Date.now();
    if (weekParam) rememberWeek(weekParam);
    setWeek(Number(currentWeek()) === 2 ? 2 : 1);
    deviceId();
  }, [weekParam]);

  function start(id: string) {
    const shelfMs = Date.now() - opened.current;
    try {
      sessionStorage.setItem("kidsai_shelf_ms", String(shelfMs));
    } catch {
      /* ignore */
    }
    router.push(`/brick/${id}`);
  }

  return (
    <div>
      <p className="muted small" style={{ marginBottom: 2 }}>AI Bricks</p>
      <h1>Pick one. Build it yourself.</h1>
      <p className="muted">It takes about 25 minutes.</p>
      <div className="shelf">
        {bricks.map((b) => (
          <button key={b.id} className={`brickcard ${b.shelf}`} onClick={() => start(b.id)}>
            <div className="big" aria-hidden>{b.cardEmoji}</div>
            <span className="tag">{b.shelfLabel}</span>
            <h2>{b.cardTitle}</h2>
            <p className="muted" style={{ margin: 0 }}>{b.cardLine}</p>
            <div className="go">Start →</div>
          </button>
        ))}
      </div>
    </div>
  );
}
