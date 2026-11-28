"use client";

import { useEffect, useRef, useState } from "react";
import { getBrick } from "@/lib/bricks";
import type { Row } from "@/lib/bricks/types";
import type { Vec } from "@/lib/picker";
import { log } from "@/lib/log";
import { markDone } from "@/lib/progress";
import CaseFile from "./CaseFile";
import Prototype from "./Prototype";
import TestIt from "./TestIt";
import Teach from "./Teach";
import Complete from "./Complete";

export type BuildResult = {
  me: Vec;
  rows: Row[]; // family members or past days
  matchIndex: number;
};

// Screen numbers stay 2-5 so the test log keeps the spec's names:
// 2 story (case file), 3 build (prototype), 4 fail (test it), 5 done (teach Spark).
const SCREEN_NAMES: Record<number, string> = { 2: "story", 3: "build", 4: "fail", 5: "done" };

export default function BrickPlayer({ id }: { id: string }) {
  const brick = getBrick(id)!;
  const [screen, setScreen] = useState(2);
  const [result, setResult] = useState<BuildResult | null>(null);
  const [failFirst, setFailFirst] = useState<{ answer: string; correct: boolean } | null>(null);
  const [finished, setFinished] = useState<{ line: string; minutes: number } | null>(null);
  const brickStart = useRef(0);
  const screenStart = useRef(0);
  const startedLogged = useRef(false);

  useEffect(() => {
    if (startedLogged.current) return; // React strict mode runs effects twice in dev
    startedLogged.current = true;
    brickStart.current = Date.now();
    screenStart.current = Date.now();
    log({ event: "brick_started", brickId: id });
  }, [id]);

  function next() {
    const ms = Date.now() - screenStart.current;
    log({ event: "screen_time", brickId: id, screen, screenName: SCREEN_NAMES[screen], ms });
    screenStart.current = Date.now();
    setScreen((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function finish(line: string) {
    log({ event: "screen_time", brickId: id, screen: 5, screenName: "done", ms: Date.now() - screenStart.current });
    const totalMs = Date.now() - brickStart.current;
    log({
      event: "brick_finished",
      brickId: id,
      totalMs,
      failFirstAnswer: failFirst?.answer ?? "none",
      failFirstCorrect: failFirst?.correct ?? false,
    });
    markDone(id);
    setFinished({ line, minutes: Math.max(1, Math.round(totalMs / 60000)) });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  if (finished) return <Complete brick={brick} line={finished.line} minutes={finished.minutes} />;

  return (
    <>
      {screen === 2 && <CaseFile brick={brick} onDone={next} />}
      {screen === 3 && (
        <Prototype
          brick={brick}
          onDone={(r) => {
            setResult(r);
            next();
          }}
        />
      )}
      {screen === 4 && result && (
        <TestIt
          brick={brick}
          result={result}
          onFirstAnswer={(answer, correct) => {
            setFailFirst({ answer, correct });
            log({ event: "fail_answer", brickId: id, firstAnswer: answer, correct });
          }}
          onDone={next}
        />
      )}
      {screen === 5 && <Teach brick={brick} onFinish={finish} />}
    </>
  );
}
