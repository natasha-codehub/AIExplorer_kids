"use client";

import { useState } from "react";
import Link from "next/link";
import type { Brick } from "@/lib/bricks/types";

// Screen 5. Say it out loud, type it, see the finished card.
// The typed line stays on this device. It is never sent or logged.
export default function Done({ brick, onFinish }: { brick: Brick; onFinish: () => number }) {
  const d = brick.done;
  const [stage, setStage] = useState<"say" | "type" | "card">("say");
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  if (stage === "say") {
    return (
      <div>
        <h1>Say it, then you are done</h1>
        <div className="card center" style={{ padding: 28 }}>
          <div style={{ fontSize: 60 }} aria-hidden>🗣️</div>
          <p style={{ fontSize: 21, fontWeight: 700 }}>{d.sayPrompt}</p>
          <p className="muted small" style={{ margin: 0 }}>Nobody records you. Just say it.</p>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setStage("type")}>I said it →</button>
        </div>
      </div>
    );
  }

  if (stage === "type") {
    return (
      <div>
        <h1>Now type what you said</h1>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="The app..."
          aria-label="What you learned"
          maxLength={200}
        />
        {!hint ? (
          <button className="btn ghost small" onClick={() => setHint(true)} style={{ marginTop: 6 }}>
            Need a hint?
          </button>
        ) : (
          <div className="note blue" style={{ marginTop: 10 }}>
            Something like: &quot;{d.targetLine}&quot;
          </div>
        )}
        <div className="actions">
          <button
            className="btn"
            disabled={words < 3}
            onClick={() => {
              const ms = onFinish();
              setMinutes(Math.max(1, Math.round(ms / 60000)));
              setStage("card");
            }}
          >
            Finish my brick →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="donecard">
        <div className="e" aria-hidden>{d.cardEmoji}</div>
        <h2>{d.cardTitle}</h2>
        <div className="quote">&ldquo;{text.trim()}&rdquo;</div>
        <div className="meta">✅ Finished in {minutes} minute{minutes === 1 ? "" : "s"}</div>
      </div>
      <p className="center" style={{ marginTop: 18, fontSize: 20, fontWeight: 700 }}>
        Show this to your mum or dad. 👀
      </p>
      <p className="center muted">Then tell them how the app picks.</p>
      <div className="actions">
        <Link className="btn light" href="/">Back to the shelf</Link>
      </div>
    </div>
  );
}
