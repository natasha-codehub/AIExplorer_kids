"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { log } from "@/lib/log";
import { play } from "@/lib/sfx";
import { BRICKS } from "@/lib/bricks";
import { gateEnabled, isUnlocked } from "@/lib/grownup";

const FACES = [
  { v: "loved_it", label: "Loved it", face: "😍" },
  { v: "liked_it", label: "Liked it", face: "🙂" },
  { v: "it_was_ok", label: "It was OK", face: "😐" },
  { v: "not_for_me", label: "Not for me", face: "🙁" },
];

// One question after case file 01, then a nudge to case file 02.
// Anonymous: saved as an event only (no sign-in needed).
export default function QuickFeedback({ brickId, onDone }: { brickId: string; onDone?: () => void }) {
  const [answer, setAnswer] = useState<string | null>(null);
  const [needsParent, setNeedsParent] = useState(false);
  const next = BRICKS.find((b) => b.gated && b.id !== brickId);

  useEffect(() => {
    log("feedback_shown", { brickId });
    (async () => setNeedsParent((await gateEnabled()) && !(await isUnlocked())))();
  }, [brickId]);

  function pick(v: string) {
    play("tap");
    setAnswer(v);
    log("feedback_case1", { brickId, choice: v });
    onDone?.();
  }

  return (
    <div className="card pop" style={{ borderRadius: 22, padding: 16, display: "flex", flexDirection: "column", gap: 12 }} aria-live="polite">
      {!answer ? (
        <>
          <span className="label muted">ONE QUICK QUESTION</span>
          <span className="serif" style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.25 }}>How did you find this case file?</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6 }}>
            {FACES.map((o) => (
              <button key={o.v} className="choice" onClick={() => pick(o.v)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "10px 2px", textAlign: "center", fontWeight: 600, fontSize: 13 }}>
                <span style={{ fontSize: 30 }} aria-hidden="true">{o.face}</span>
                {o.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <span className="serif" style={{ fontWeight: 600, fontSize: 20 }}>Thanks, explorer!</span>
          {next && (
            <>
              <span style={{ fontSize: 15, lineHeight: 1.45 }}>
                Next up: <b>{next.mapTitle}</b>
                {needsParent ? " A grown-up signs in for one minute to unlock it." : ""}
              </span>
              <Link
                href={`/brick/${next.id}`}
                className="cta"
                onClick={() => log("next_case_tap", { brickId: next.id, on: needsParent })}
                style={{ textDecoration: "none" }}
              >
                {needsParent ? "Ask a grown-up to unlock it" : "Start case file " + next.caseNo}
              </Link>
            </>
          )}
        </>
      )}
    </div>
  );
}
