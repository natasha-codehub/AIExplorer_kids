"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Aibit, Doodle } from "./art";
import { Cta } from "./ui";
import { api, getChild, getToken, saveChild, saveSession, sessionFromHash, signOut, type Child } from "@/lib/grownup";
import { log } from "@/lib/log";

type Step = "loading" | "ask" | "consent" | "error";

// The "ask a grown-up" screen before case file 02:
// 1. Sign in with Google. 2. Tick consent and pick the child's nickname. 3. Back to the mission.
export default function GrownUp({ next }: { next: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("loading");
  const [agree, setAgree] = useState(false);
  const [nick, setNick] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      // Coming back from Google: the session is in the address.
      const fromHash = sessionFromHash();
      if (fromHash === "error") {
        history.replaceState(null, "", window.location.pathname + window.location.search);
        setMsg("Sign-in did not finish. Please try again.");
        setStep("ask");
        return;
      }
      if (fromHash) {
        saveSession(fromHash);
        history.replaceState(null, "", window.location.pathname + window.location.search);
        log("parent_signed_in", { mode: "google" });
      }

      if (!(await getToken())) {
        setStep("ask");
        return;
      }
      const r = await api<{ ok: boolean; consented: boolean; child: Child | null }>("/api/family");
      if (!r.ok || !r.data) {
        if (r.status === 401) signOut();
        setStep(r.status === 401 ? "ask" : "error");
        return;
      }
      if (r.data.consented && r.data.child) {
        saveChild(r.data.child);
        router.replace(next);
        return;
      }
      setNick(getChild()?.nickname ?? "");
      setStep("consent");
    })();
  }, [next, router]);

  function google() {
    log("signin_started", { mode: "google" });
    window.location.href = `/api/auth/start?next=${encodeURIComponent(next)}`;
  }

  async function save() {
    const n = nick.trim();
    if (!agree || n.length < 2) return;
    setSaving(true);
    setMsg("");
    const r = await api<{ ok: boolean; child?: Child; error?: string }>("/api/family", {
      method: "POST",
      body: JSON.stringify({ consent: true, nickname: n }),
    });
    setSaving(false);
    if (!r.ok || !r.data?.child) {
      setMsg(r.data?.error === "bad_input" ? "Use 2 to 20 letters or numbers for the nickname." : "Something went wrong. Please try again.");
      return;
    }
    saveChild(r.data.child);
    log("consent_given", { mode: "google" });
    router.replace(next);
  }

  if (step === "loading") return <div className="screen" aria-busy="true" />;

  return (
    <div className="screen" style={{ gap: 16 }}>
      <div className="mhead">
        <Link href="/map">← Map</Link>
        <span className="kicker">FOR GROWN-UPS</span>
        <span />
      </div>

      <div className="row" style={{ justifyContent: "center", paddingTop: 6 }}>
        <div className="float"><Aibit size={84} /></div>
      </div>

      {step === "ask" && (
        <>
          <div className="center" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h1 style={{ fontSize: 28, lineHeight: 1.15 }}>{next.startsWith("/brick/") ? "Case file 02 needs a grown-up" : "Time to ask a grown-up"}</h1>
            <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>
              Hand the phone to a parent for one minute.
            </p>
          </div>
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 10, borderRadius: 20 }}>
            <p className="serif" style={{ margin: 0, fontWeight: 600, fontSize: 19 }}>Hi grown-up!</p>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>Sign in to unlock case file 02. It takes a minute.</p>
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 15, lineHeight: 1.6 }}>
              <li>No password. Just your Google account.</li>
              <li>Your child only picks a nickname.</li>
              <li>We never sell your data. Ask us and we delete it.</li>
            </ul>
          </div>
          {msg && <div className="note pop">{msg}</div>}
          <button className="cta" onClick={google} style={{ gap: 10, background: "#FFFFFF", color: "#222222", border: "1.5px solid #222222" }}>
            <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
            </svg>
            Continue with Google
          </button>
          <Link href="/map" className="center muted" style={{ fontSize: 15 }}>Not now, back to the map</Link>
        </>
      )}

      {step === "consent" && (
        <>
          <div className="center">
            <h1 style={{ fontSize: 26, lineHeight: 1.2 }}>One last step</h1>
          </div>
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14, borderRadius: 20 }}>
            <label htmlFor="nick" className="serif" style={{ fontWeight: 600, fontSize: 18 }}>Your child&apos;s nickname</label>
            <input
              id="nick"
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              maxLength={20}
              autoComplete="off"
              placeholder="For example: Rocket"
              style={{ height: 50, borderRadius: 12, border: "1.5px solid #D4D3CE", padding: "0 14px", fontSize: 16, fontFamily: "inherit" }}
            />
            <span className="muted" style={{ fontSize: 13, marginTop: -8 }}>Not their real name. It shows on their case file cards.</span>

            <label className="row" style={{ alignItems: "flex-start", gap: 12, fontSize: 15, lineHeight: 1.5, cursor: "pointer" }}>
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 22, height: 22, marginTop: 2, flex: "none" }} />
              <span>
                I am this child&apos;s parent or guardian. I agree that AI Investigator saves my child&apos;s nickname and our feedback answers.
                It is never sold. I can ask for it to be deleted at any time.
              </span>
            </label>
          </div>
          {msg && <div className="note pop">{msg}</div>}
          <Cta onClick={save} disabled={!agree || nick.trim().length < 2 || saving}>
            {saving ? "Saving..." : "Unlock case file 02"}
          </Cta>
        </>
      )}

      {step === "error" && (
        <>
          <div className="center"><h1 style={{ fontSize: 24 }}>Something went wrong</h1></div>
          <div className="row" style={{ justifyContent: "center" }}><Doodle kind="compass" size={28} /></div>
          <Cta onClick={() => location.reload()}>Try again</Cta>
        </>
      )}
    </div>
  );
}
