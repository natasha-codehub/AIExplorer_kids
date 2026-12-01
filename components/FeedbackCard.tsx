"use client";

import { useEffect, useState } from "react";
import { api, getChild, isUnlocked } from "@/lib/grownup";
import { log } from "@/lib/log";
import { play } from "@/lib/sfx";

const ENJOY = [
  { v: "loving_it", label: "Loving it", face: "😄" },
  { v: "its_okay", label: "It's okay", face: "🙂" },
  { v: "not_really", label: "Not really", face: "😕" },
];
const LEARNED = [
  { v: "yes_explained", label: "Yes, they explained it to me" },
  { v: "a_little", label: "A little" },
  { v: "not_really", label: "Not really" },
];
const CONTINUE = [
  { v: "yes", label: (n: string) => `Yes, I'd like ${n} to keep going` },
  { v: "maybe", label: () => "Maybe, I'd like to know more first" },
  { v: "not_now", label: () => "Not right now" },
];
// Placeholder price bands for the pilot. Change them here.
const PRICES = [
  { v: "inr_199", label: "₹199 a month" },
  { v: "inr_399", label: "₹399 a month" },
  { v: "inr_599", label: "₹599 a month" },
  { v: "not_sure", label: "I'm not sure yet" },
];

type Step = "enjoy" | "learned" | "continue" | "price" | "thanks";

// After case file 02 (grown-up signed in):
// 1. kid: did you enjoy it?  2. grown-up: did they learn something?
// 3. grown-up: should they keep exploring?  4. if yes: what feels fair?
// No payment is taken. This only records the intent.
export default function FeedbackCard({ brickId, onDone }: { brickId: string; onDone?: () => void }) {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState<Step>("enjoy");
  const [ans, setAns] = useState<{ enjoying?: string; learned?: string; wantsMore?: string }>({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const nick = getChild()?.nickname || "your child";

  useEffect(() => {
    isUnlocked().then((u) => {
      if (!u) {
        onDone?.(); // no grown-up signed in: nothing to ask, don't block the way out
        return;
      }
      setShow(true);
      log("feedback_shown", { brickId, on: true });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brickId]);

  useEffect(() => {
    if (step === "thanks") onDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  if (!show) return null;

  async function save(final: { wantsMore: string; priceBand?: string }) {
    setSaving(true);
    setErr("");
    const r = await api("/api/feedback", {
      method: "POST",
      body: JSON.stringify({ brickId, childId: getChild()?.id, enjoying: ans.enjoying, learned: ans.learned, ...final }),
    });
    setSaving(false);
    if (!r.ok) {
      // A failed save (no signal, sign-in expired) must never trap the kid on this screen.
      // He can tap again, or leave: Back to the map unlocks right away.
      setErr("Something went wrong. Tap again, or go back to the map.");
      onDone?.();
      return false;
    }
    log("feedback_submitted", { brickId, choice: final.wantsMore, target: final.priceBand });
    return true;
  }

  const btn = { fontWeight: 600, fontSize: 16 } as const;

  return (
    <div className="card pop" style={{ borderRadius: 22, padding: 16, display: "flex", flexDirection: "column", gap: 12 }} aria-live="polite">
      {step === "enjoy" && (
        <>
          <span className="label muted">QUICK QUESTION FOR YOU</span>
          <span className="serif" style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.25 }}>Are you enjoying AI Investigator?</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
            {ENJOY.map((o) => (
              <button key={o.v} className="choice" onClick={() => { play("tap"); setAns({ ...ans, enjoying: o.v }); log("feedback_enjoy", { brickId, choice: o.v }); setStep("learned"); }}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "12px 6px", textAlign: "center", fontWeight: 600 }}>
                <span style={{ fontSize: 34 }} aria-hidden="true">{o.face}</span>
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}

      {step === "learned" && (
        <>
          <span className="label muted">NOW HAND THE PHONE TO A PARENT</span>
          <span className="serif" style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.25 }}>Did {nick} learn something new?</span>
          {LEARNED.map((o) => (
            <button key={o.v} className="choice" style={btn} onClick={() => { play("tap"); setAns({ ...ans, learned: o.v }); log("feedback_learned", { brickId, choice: o.v }); setStep("continue"); }}>
              {o.label}
            </button>
          ))}
        </>
      )}

      {step === "continue" && (
        <>
          <span className="label muted">FOR THE PARENT</span>
          <span className="serif" style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.25 }}>Should {nick} keep exploring?</span>
          <span style={{ fontSize: 15, lineHeight: 1.5 }}>
            AI Foundations was the free first world. Three more are on the way: Prompting, Creative AI and AI Agents, with new case files and Spark growing all the way.
          </span>
          <span className="muted" style={{ fontSize: 14, lineHeight: 1.45 }}>The full version will be a small monthly plan. Nothing to pay today.</span>
          {CONTINUE.map((o) => (
            <button key={o.v} className="choice" style={btn} disabled={saving} onClick={async () => {
              play("tap");
              setAns({ ...ans, wantsMore: o.v });
              log("continue_intent", { brickId, choice: o.v });
              if (o.v === "yes") setStep("price");
              else if (await save({ wantsMore: o.v })) setStep("thanks");
            }}>
              {o.label(nick)}
            </button>
          ))}
          {err && <div className="note">{err}</div>}
        </>
      )}

      {step === "price" && (
        <>
          <span className="label muted">ONE LAST THING</span>
          <span className="serif" style={{ fontWeight: 600, fontSize: 21, lineHeight: 1.25 }}>What would feel fair each month?</span>
          <span className="muted" style={{ fontSize: 14, lineHeight: 1.45 }}>This helps us price it right for families. Nothing to pay today.</span>
          {PRICES.map((o) => (
            <button key={o.v} className="choice" style={btn} disabled={saving} onClick={async () => {
              play("tap");
              log("price_pick", { brickId, choice: o.v });
              if (await save({ wantsMore: "yes", priceBand: o.v })) setStep("thanks");
            }}>
              {o.label}
            </button>
          ))}
          {err && <div className="note">{err}</div>}
        </>
      )}

      {step === "thanks" && (
        <>
          <span className="serif" style={{ fontWeight: 600, fontSize: 21 }}>Thank you!</span>
          <span className="muted" style={{ fontSize: 15, lineHeight: 1.45 }}>
            There&apos;s nothing to pay today. Your answers help us shape what comes next for {nick}.
          </span>
        </>
      )}
    </div>
  );
}
