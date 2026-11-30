"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Aibit, Doodle, PinkDoodle, Spark } from "./art";
import { Cta } from "./ui";
import { api, gateStatus, getChild, getToken, isUnlocked, saveChild, saveSession, sessionFromHash, signOut, type Child } from "@/lib/grownup";
import { log } from "@/lib/log";
import { doneMissions } from "@/lib/progress";

type Step = "loading" | "ask" | "consent" | "error";

// The "ask a grown-up" screen before case file 02:
// 1. Sign in with email (or Google, when switched on). 2. Tick consent and pick the child's nickname. 3. Back to the mission.
// [left %, delay s, colour, round] for a one-time confetti fall.
const CONFETTI: [number, number, string, boolean][] = [
  [6, 0, "#FFBF00", false], [14, 0.25, "#8B5CF6", true], [22, 0.1, "#E83E8C", false], [30, 0.4, "#C4E538", true],
  [38, 0.05, "#FFBF00", true], [46, 0.3, "#E83E8C", false], [54, 0.15, "#8B5CF6", false], [62, 0.45, "#FFBF00", false],
  [70, 0.2, "#C4E538", false], [78, 0.35, "#E83E8C", true], [86, 0.1, "#8B5CF6", false], [94, 0.3, "#FFBF00", true],
  [10, 0.6, "#C4E538", false], [34, 0.7, "#8B5CF6", false], [58, 0.65, "#E83E8C", true], [82, 0.75, "#FFBF00", false],
];

export default function GrownUp({ next }: { next: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("loading");
  const [agree, setAgree] = useState(false);
  const [nick, setNick] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [google, setGoogle] = useState(false);
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [case1Done, setCase1Done] = useState(false);

  useEffect(() => { setCase1Done(doneMissions().includes("cartoon-picker")); }, []);

  // Signed in: check consent, then continue or ask for nickname and consent.
  async function afterSignIn() {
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
  }

  async function emailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg("");
    log("signin_started", { mode: mode === "signup" ? "email_signup" : "email_signin" });
    const r = await fetch("/api/auth/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, email, password: pw }),
    });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string; access_token?: string; refresh_token?: string; expires_in?: number };
    if (!r.ok || !j.ok || !j.access_token || !j.refresh_token) {
      setBusy(false);
      const m: Record<string, string> = {
        exists: "This email already has an account. Tap \"I already have an account\" and log in.",
        wrong: "That email and password don't match. Please try again.",
        bad_email: "Please check the email address.",
        bad_password: "Use a password of at least 8 characters.",
        slow_down: "Too many tries. Please wait a minute and try again.",
        check_email: "Almost there! We've emailed you a link. Tap it, then come back here and choose \"I already have an account\".",
        confirm: "Please confirm your email first. Check your inbox for our link, then log in.",
      };
      setMsg(m[j.error ?? ""] ?? "Log-in did not work. Please try again, or message us on WhatsApp.");
      return;
    }
    saveSession({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in ?? 3600) * 1000 });
    log("parent_signed_in", { mode: mode === "signup" ? "email_signup" : "email_signin" });
    setPw("");
    await afterSignIn();
    setBusy(false);
  }

  useEffect(() => {
    gateStatus().then((s) => setGoogle(s.google));
    (async () => {
      // Coming back from Google: the session is in the address.
      const fromHash = sessionFromHash();
      if (fromHash === "error") {
        history.replaceState(null, "", window.location.pathname + window.location.search);
        setMsg("Log-in did not finish. Please try again.");
        setStep("ask");
        return;
      }
      if (fromHash) {
        saveSession(fromHash);
        history.replaceState(null, "", window.location.pathname + window.location.search);
        log("parent_signed_in", { mode: "google" });
      }

      // Already signed in on this phone: never ask again, go straight on.
      if (!fromHash && (await isUnlocked())) {
        router.replace(next);
        return;
      }

      if (!(await getToken())) {
        setStep("ask");
        return;
      }
      await afterSignIn();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next, router]);

  function googleSignIn() {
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
        <span className="kicker">FOR PARENTS</span>
        <span />
      </div>

      {step === "ask" && case1Done ? (
        // Just solved Case File 01: celebrate first, then invite them on.
        <div className="celebrate" role="status">
          <div className="confetti" aria-hidden="true">
            {CONFETTI.map(([left, delay, color, round], i) => (
              <i key={i} style={{ left: `${left}%`, animationDelay: `${delay}s`, background: color, borderRadius: round ? "50%" : 2 }} />
            ))}
          </div>
          <div className="row" style={{ justifyContent: "center", alignItems: "flex-end", gap: 2 }}>
            <div className="float"><Aibit size={78} /></div>
            <div className="float" style={{ animationDelay: ".6s" }}><Spark stage={1} mood="wow" size={60} /></div>
          </div>
          <div className="celebrate-line pop">
            <PinkDoodle kind="burst" size={24} />
            <span>Great detective work on Case File 01!</span>
            <PinkDoodle kind="burst" size={24} />
          </div>
        </div>
      ) : (
        <div className="row" style={{ justifyContent: "center", paddingTop: 6 }}>
          <div className="float"><Aibit size={84} /></div>
        </div>
      )}

      {step === "ask" && (
        <>
          <div className="center" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h1 style={{ fontSize: 28, lineHeight: 1.15 }}>Want to keep your free journey going?</h1>
            <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>
              {case1Done
                ? "Case File 02 is waiting for you. To open the next one, ask a parent to log in."
                : "Ask a parent to log in. It's free and takes one minute."}
            </p>
          </div>
          <form onSubmit={emailSubmit} className="card" style={{ display: "flex", flexDirection: "column", gap: 12, borderRadius: 20 }}>
            <p className="serif" style={{ margin: 0, fontWeight: 600, fontSize: 19 }}>
              {mode === "signup" ? "Hi! Create your free parent account" : "Welcome back"}
            </p>
            <label htmlFor="em" style={{ fontWeight: 600, fontSize: 14 }}>Your email</label>
            <input id="em" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
              style={{ height: 50, borderRadius: 12, border: "1.5px solid #D4D3CE", padding: "0 14px", fontSize: 16, fontFamily: "inherit", marginTop: -6 }} />
            <p style={{ margin: "-4px 0 0", fontSize: 13, color: "#57534E", lineHeight: 1.45 }}>
              We&apos;ll also use this email to send you a short weekly report on your child&apos;s discoveries.
            </p>
            <label htmlFor="pw" style={{ fontWeight: 600, fontSize: 14 }}>{mode === "signup" ? "Choose a password" : "Password"}</label>
            <input id="pw" type="password" required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="At least 8 characters"
              style={{ height: 50, borderRadius: 12, border: "1.5px solid #D4D3CE", padding: "0 14px", fontSize: 16, fontFamily: "inherit", marginTop: -6 }} />
            <button className="cta" type="submit" disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Create free account" : "Log in"}</button>
            <button type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setMsg(""); }}
              style={{ background: "none", border: 0, color: "#5B33C9", fontWeight: 600, fontSize: 15, cursor: "pointer", padding: 6 }}>
              {mode === "signup" ? "I already have an account" : "New here? Create an account"}
            </button>
          </form>
          {msg && <div className="note pop">{msg}</div>}
          {google && (
            <>
              <div className="center muted" style={{ fontSize: 14 }}>or</div>
              <button className="cta" onClick={google ? googleSignIn : undefined} style={{ gap: 10, background: "#FFFFFF", color: "#222222", border: "1.5px solid #222222" }}>
                <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z" />
                </svg>
                Continue with Google
              </button>
            </>
          )}
          <p className="center muted" style={{ fontSize: 13, margin: 0, lineHeight: 1.5 }}>
            We never sell your data. Ask us and we delete it. <a href="/privacy" style={{ color: "inherit" }}>Privacy</a>
          </p>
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
                I am this child&apos;s parent or guardian. I agree that AI Investigator saves my email address, my child&apos;s nickname and our feedback answers, and sends me a short weekly email about what my child explored. I can stop it any time.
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
