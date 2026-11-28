"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getBrick } from "@/lib/bricks";
import type { Row } from "@/lib/bricks/types";
import type { Vec } from "@/lib/picker";
import { log } from "@/lib/log";
import Story from "./Story";
import Build from "./Build";
import Fail from "./Fail";
import Done from "./Done";

export type BuildResult = {
  me: Vec;
  rows: Row[]; // family members or past days
  matchIndex: number;
  answer: { name: string; emoji: string } | null;
};

const SCREEN_NAMES: Record<number, string> = { 2: "story", 3: "build", 4: "fail", 5: "done" };

export default function BrickPlayer({ id }: { id: string }) {
  const brick = getBrick(id)!;
  const [screen, setScreen] = useState(2);
  const [result, setResult] = useState<BuildResult | null>(null);
  const [failFirst, setFailFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const brickStart = useRef(0);
  const screenStart = useRef(0);
  const startedLogged = useRef(false);

  useEffect(() => {
    if (startedLogged.current) return; // React strict mode runs effects twice in dev
    startedLogged.current = true;
    brickStart.current = Date.now();
    screenStart.current = Date.now();
    let shelfMs: number | undefined;
    try {
      const s = sessionStorage.getItem("kidsai_shelf_ms");
      if (s) shelfMs = Number(s);
      sessionStorage.removeItem("kidsai_shelf_ms");
    } catch {
      /* ignore */
    }
    log({ event: "brick_started", brickId: id, shelfMs });
  }, [id]);

  function next() {
    const ms = Date.now() - screenStart.current;
    log({ event: "screen_time", brickId: id, screen, screenName: SCREEN_NAMES[screen], ms });
    screenStart.current = Date.now();
    setScreen((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function finish() {
    const ms = Date.now() - screenStart.current;
    log({ event: "screen_time", brickId: id, screen: 5, screenName: "done", ms });
    const totalMs = Date.now() - brickStart.current;
    log({
      event: "brick_finished",
      brickId: id,
      totalMs,
      failFirstAnswer: failFirst?.answer ?? "none",
      failFirstCorrect: failFirst?.correct ?? false,
    });
    return totalMs;
  }

  return (
    <div>
      <div className="topbar">
        <Link href="/" className="btn ghost small" aria-label="Back to shelf" style={{ padding: "4px 8px" }}>
          ←
        </Link>
        <div className="dots" aria-hidden>
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className={`dot ${n <= screen ? "on" : ""}`} />
          ))}
        </div>
        <span className="steplabel">Step {screen} of 5</span>
      </div>

      {screen === 2 && <Story brick={brick} onDone={next} />}
      {screen === 3 && (
        <Build
          brick={brick}
          onDone={(r) => {
            setResult(r);
            next();
          }}
        />
      )}
      {screen === 4 && result && (
        <Fail
          brick={brick}
          result={result}
          onFirstAnswer={(answer, correct) => {
            setFailFirst({ answer, correct });
            log({ event: "fail_answer", brickId: id, firstAnswer: answer, correct });
          }}
          onDone={next}
        />
      )}
      {screen === 5 && <Done brick={brick} onFinish={finish} />}
    </div>
  );
}
