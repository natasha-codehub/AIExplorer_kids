# AI Bricks: Kids AI prototype (v1)

A web app for the WhatsApp test. One kid opens a link, picks a brick, reads a short story, builds a small picker himself, breaks it once, and says what he learned.

Built from `kids-ai-mvp-one-page-spec.md` (v1, 28 Nov 2026).

## What is in it

| Screen | What happens |
|---|---|
| 1. Shelf | Two cards. No sign-in, no name, no age. One tap to start. |
| 2. Story | 5 picture panels, then the question. "Listen" reads it aloud with the browser's own voice. Skip shows after 30 seconds. |
| 3. Build | Cartoon picker: he rates 6 cartoons, then 3 family members rate them on the same phone. The screen shows each difference. He taps "Add up", picks the smallest total, then picks his match's top cartoon he hasn't seen. Air guesser: same idea with 4 past days. No AI model runs. |
| 4. Make it fail | A newcomer with one data point becomes his "best match" and gives a clearly bad guess. He picks why from 3 options. Lesson: "Too few examples make a bad guess." |
| 5. Say it, done | Say it out loud, type it, see a card to show his mum. |

Both week-1 bricks are built: **How does YouTube pick?** (everyday) and **Will the air be bad tomorrow?** (school).

Rules from the spec that the code follows:
- No accounts, no saved progress. Closing the tab starts the brick again.
- The typed line and family names never leave the device.
- Logs only: brick started, brick finished, time per screen, fail-step answer, anonymous device id, week. The log API drops any other field.

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, click **Add New → Project** and import the repo. Vercel finds Next.js by itself. No settings needed.
3. Click **Deploy**.

It works now with **no environment variables at all**.

## Environment variables (all optional)

Without any keys, every event is printed in **Vercel → your project → Logs** as one line starting with `[kidsai]`. You can search and export from there.

Add keys to get more. In Vercel: **Settings → Environment Variables**, then redeploy.

| Variable | What it gives you |
|---|---|
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | Saves events so `/admin` can count them. Easiest way: Vercel → **Storage** (or Marketplace) → **Upstash for Redis** → connect to this project. It adds both for you. Free tier is plenty. |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` | Same as above, if you made the Redis database on upstash.com yourself. Use one pair, not both. |
| `LOG_WEBHOOK_URL` | Also sends every event to a Google Sheet. See below. |
| `ADMIN_KEY` | Password for `/admin` and the CSV download. Without it, both stay locked. |

See `.env.example` for the list. For local runs, copy it to `.env.local`.

### The test log page

Open `https://your-app.vercel.app/admin?key=YOUR_ADMIN_KEY`. It shows:
- **The goal number**: week-1 kids who started a brick from the week-2 link, out of all week-1 kids. Pass line is 3.
- Which week-1 brick leads to the second brick.
- Per brick: starts, finishes, median time, median time per screen, fail-step answers.
- A **Download CSV** button.

### Send events to a Google Sheet (optional)

1. Make a new Google Sheet. Go to **Extensions → Apps Script**.
2. Paste this and save:

```js
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const cols = ["ts","event","week","brickId","deviceId","screen","screenName","ms","shelfMs","totalMs","firstAnswer","correct","failFirstAnswer","failFirstCorrect"];
  if (sheet.getLastRow() === 0) sheet.appendRow(cols);
  const d = JSON.parse(e.postData.contents);
  sheet.appendRow(cols.map(c => d[c] === undefined ? "" : d[c]));
  return ContentService.createTextOutput("ok");
}
```

3. Click **Deploy → New deployment → Web app**. Execute as: Me. Who has access: Anyone. Copy the URL.
4. Put that URL in `LOG_WEBHOOK_URL` in Vercel and redeploy.

## The WhatsApp links

The week comes from the link. The same phone keeps the same anonymous id, so week 1 and week 2 match up.

- Week 1: `https://your-app.vercel.app/?w=1`
- Week 2: `https://your-app.vercel.app/?w=2`

Until you add week-2 bricks, the week-2 link shows the week-1 shelf. Starts are still tagged as week 2, so the goal number works either way.

Tip: test it yourself on a different browser or in a private window, so your own taps don't mix with a kid's device id. Or clear your test rows before sending links.

## Add a brick (for week 2)

1. Copy `lib/bricks/cartoon-picker.ts` (family ratings) or `lib/bricks/air-quality.ts` (preset data).
2. Change the words, items and data. Set `week: 2` and a new `id`.
3. Import it in `lib/bricks/index.ts` and add it to `BRICKS`.

The template does the rest. Keep button text short: one step per sentence. Define AI as "AI looks at lots of examples, finds a pattern, and uses it to guess."

## Run it on your laptop

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Files

```
app/page.tsx              Shelf (screen 1)
app/brick/[id]/page.tsx   Brick page
app/admin/page.tsx        Test log
app/api/log/route.ts      Event intake (drops unknown fields)
app/api/export/route.ts   CSV download
components/               Story, Build, Fail, Done, shared parts
lib/bricks/               One content file per brick
lib/picker.ts             Count differences, pick the smallest
lib/store.ts              Logs, Redis, Google Sheet webhook
```
