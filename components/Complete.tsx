"use client";

import { useEffect, useState } from "react";
import { play } from "@/lib/sfx";
import { log } from "@/lib/log";
import { Cta } from "./ui";
import type { Brick } from "@/lib/bricks/types";
import { Doodle, DoodleStrip, PinkDoodle, Spark } from "./art";
import FeedbackCard from "./FeedbackCard";
import QuickFeedback from "./QuickFeedback";

// After "Exploration Complete": the solved case file card, a line for the
// grown-up, and a way to share the free link with a friend.
export default function Complete({ brick, line, minutes }: { brick: Brick; line: string; minutes: number }) {
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const verb = brick.prototype.mode === "family" ? "picks" : "guesses";
  useEffect(() => play("win"), []);

  async function share() {
    const url = `${window.location.origin}/?from=friend`;
    const text = "I built my own AI picker and found the hidden AI! Try this free mission:";
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    log("share_click", { brickId: brick.id, mode: typeof nav.share === "function" ? "native" : "copy" });
    if (nav.share) {
      try {
        await nav.share({ title: "AI Investigator", text, url });
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return; // they closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setShareMsg("Link copied. Paste it in a message to your friend.");
    } catch {
      setShareMsg(`Send your friend this link: ${url}`);
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener");
  }

  return (
    <div className="screen" style={{ gap: 12 }}>
      <div style={{ position: "relative", display: "flex", justifyContent: "center", paddingTop: 4 }}>
        <div className="float" style={{ position: "absolute", left: "26%", top: 10 }}><Doodle kind="sparkle" accent="#8B5CF6" size={20} /></div>
        <div className="float" style={{ position: "absolute", right: "26%", top: 30, animationDelay: ".6s" }}><Doodle kind="star" accent="#FFBF00" size={18} /></div>
        <PinkDoodle kind="flagdot" size={36} style={{ position: "absolute", left: "8%", top: 40 }} />
        <PinkDoodle kind="footsteps" size={30} style={{ position: "absolute", right: "8%", top: 52 }} />
        <div className="float"><Spark stage={1} mood="love" size={96} /></div>
      </div>
      <div className="center">
        <h1 style={{ fontSize: 28 }}>Mission complete</h1>
        <p className="muted" style={{ margin: "4px 0 0", fontSize: 15 }}>Spark took in your discovery. You took {minutes} minute{minutes === 1 ? "" : "s"}.</p>
      </div>

      <div className="card pop" style={{ borderRadius: 22, padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span className="label muted">{brick.mapKind} {brick.caseNo} · SOLVED</span>
          <Doodle kind="flag" accent="#FFBF00" size={22} />
        </div>
        <span className="serif" style={{ fontWeight: 600, fontSize: 21 }}>{brick.teach.cardTitle}</span>
        <span className="serif" style={{ fontStyle: "italic", fontSize: 16, lineHeight: 1.4 }}>&ldquo;{line}&rdquo;</span>
        <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
          <span className="tag" style={{ background: "#EFE9FF" }}>Example</span>
          <span className="tag" style={{ background: "#F3FAD9" }}>Pattern</span>
          <span className="tag" style={{ background: "#FDE8F2" }}>Guess</span>
        </div>
      </div>

      <div className="center" style={{ padding: "4px 0" }}>
        <p style={{ margin: 0, fontWeight: 700, fontSize: 18 }}>Show this to your mum or dad. 👀</p>
        <p className="muted" style={{ margin: "2px 0 0" }}>Then tell them how the app {verb}.</p>
      </div>

      {brick.gated ? <FeedbackCard brickId={brick.id} /> : <QuickFeedback brickId={brick.id} />}

      <DoodleStrip kinds={["stars", "chart", "bulb", "dots"]} />

      <div className="card plain row" style={{ gap: 12, padding: "12px 14px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="serif" style={{ fontWeight: 600, fontSize: 17 }}>Share this with a friend</div>
          <div className="muted" style={{ fontSize: 13, lineHeight: 1.35 }}>Send them this mission free. Can their picker guess better?</div>
        </div>
        <button className="pill" onClick={share}>Share</button>
      </div>
      {shareMsg && <div className="note pop" style={{ wordBreak: "break-all" }}>{shareMsg}</div>}

      <Cta push href="/map">Back to the map</Cta>
    </div>
  );
}
