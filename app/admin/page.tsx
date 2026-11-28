import type { Metadata } from "next";
import { getBrick } from "@/lib/bricks";
import { readEvents, storageStatus } from "@/lib/store";
import { keyOk, summarise } from "@/lib/summary";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "AI Bricks · Test log", robots: { index: false, follow: false } };

const mins = (ms: number | null) => (ms === null ? "–" : `${(ms / 60000).toFixed(1)} min`);
const name = (id: string) => getBrick(id)?.mapTitle ?? id;

export default async function Admin({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  const status = storageStatus();

  if (!status.admin) {
    return (
      <div className="admin stack">
        <h1>Test log is locked</h1>
        <p>Add an <code>ADMIN_KEY</code> environment variable in Vercel, then redeploy.</p>
        <p className="muted">Until then, every event still shows in Vercel → Logs, as lines starting with [kidsai].</p>
      </div>
    );
  }

  if (!keyOk(key)) {
    return (
      <form className="admin card stack" method="get">
        <h1>Test log</h1>
        <input type="text" name="key" placeholder="Admin key" autoComplete="off" />
        <button className="btn" type="submit">Open</button>
        {key && <p className="muted">That key did not match.</p>}
      </form>
    );
  }

  const events = await readEvents().catch(() => undefined);

  if (events === null || events === undefined) {
    return (
      <div className="admin stack">
        <h1>Test log</h1>
        <div className="note yellow">
          {events === undefined
            ? "Could not read the event store. Check the Redis variables."
            : "No event store yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel (see README), then redeploy."}
        </div>
        <p className="muted">
          Events are still saved in Vercel → Logs{status.webhook ? " and sent to your Google Sheet" : ""}.
        </p>
      </div>
    );
  }

  const s = summarise(events);
  const pass = s.returned >= 3;

  return (
    <div className="admin stack" style={{ maxWidth: 900 }}>
      <div className="row">
        <h1 className="spacer">Test log</h1>
        <a className="btn light small" href={`/api/export?key=${encodeURIComponent(key!)}`}>Download CSV</a>
      </div>
      <p className="muted">
        {s.total} events. Saved in: {[status.supabase && "Supabase", status.redis && "Redis", status.mixpanel && "Mixpanel", status.webhook && "Google Sheet"].filter(Boolean).join(" · ")}
      </p>

      <div className={`card ${pass ? "" : ""}`} style={{ borderColor: pass ? "var(--green)" : "var(--line)" }}>
        <p className="muted" style={{ margin: 0 }}>Goal number: week-1 kids who started a brick from the week-2 link</p>
        <div className="kpi">{s.returned} of {s.w1Started}</div>
        <p className="" style={{ margin: 0 }}>
          {pass ? "✅ At least 3 kids came back. The idea passes the test." : "Needs at least 3 of 6 to 8 kids to pass."}
        </p>
      </div>

      <div className="grid">
        <div className="card"><p className="muted">Week 1 started</p><div className="kpi">{s.w1Started}</div></div>
        <div className="card"><p className="muted">Week 1 finished</p><div className="kpi">{s.w1Finished}</div></div>
        <div className="card"><p className="muted">Week 2 started</p><div className="kpi">{s.w2Started}</div></div>
        <div className="card"><p className="muted">Week 2 finished</p><div className="kpi">{s.w2Finished}</div></div>
        <div className="card"><p className="muted">Friends from shared links</p><div className="kpi">{s.friendDevices}</div></div>
      </div>

      <div className="card">
        <h2>Families</h2>
        {s.perFamily.length === 0 ? (
          <p className="muted">No family codes yet. Send each family a link ending in &amp;f=fam01, &amp;f=fam02 and so on.</p>
        ) : (
          <table>
            <thead><tr><th>Family</th><th>Week 1</th><th>Week 2</th><th>First mission</th><th>Started</th><th>Finished</th><th>Avg min</th><th>Test step right first try</th><th>Last seen</th></tr></thead>
            <tbody>
              {s.perFamily.map((f) => (
                <tr key={f.fam}>
                  <td><b>{f.fam}</b></td><td>{f.w1 ? "✓" : "-"}</td><td>{f.w2 ? "✓" : "-"}</td><td>{name(f.firstMission)}</td>
                  <td>{f.started}</td><td>{f.finished}</td><td>{f.minutes ?? "-"}</td><td>{f.failRight} of {f.failTotal}</td>
                  <td>{f.last ? new Date(f.last).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2>Which week-1 brick leads to a second brick?</h2>
        <table>
          <thead><tr><th>First brick in week 1</th><th>Kids</th><th>Came back in week 2</th></tr></thead>
          <tbody>
            {Object.entries(s.byShelf).map(([id, v]) => (
              <tr key={id}><td>{name(id)}</td><td>{v.kids}</td><td>{v.returned}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      {s.perBrick.map((b) => (
        <div className="card" key={b.id}>
          <h2>{name(b.id)}</h2>
          <table>
            <tbody>
              <tr><td>Kids who started</td><td>{b.starts}</td></tr>
              <tr><td>Kids who finished</td><td>{b.finishes}</td></tr>
              <tr><td>Median time to finish</td><td>{mins(b.medianTotalMs)}</td></tr>
              <tr><td>Median time: story / build / fail / done</td><td>{mins(b.screens.story)} / {mins(b.screens.build)} / {mins(b.screens.fail)} / {mins(b.screens.done)}</td></tr>
              <tr><td>Fail step right on first try</td><td>{b.failRight} of {b.failTotal}</td></tr>
              <tr><td>Fail step first answers</td><td>{Object.entries(b.failCounts).map(([k, v]) => `${k}: ${v}`).join(" · ") || "–"}</td></tr>
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
