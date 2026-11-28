# AI Explorer: Kids AI prototype (v2)

A web app for the WhatsApp test. A kid opens a link, meets Aibit and Spark, picks a mission on the discovery map, builds a small picker himself, breaks it once, and teaches Spark what he learned.

Built from `kids-ai-mvp-one-page-spec.md` (v1, 28 Nov 2026).

## What is in it

The app follows the Kids AI mockups: Aibit the guide, Spark the companion, and a discovery map.

| Screen | What happens |
|---|---|
| Welcome | Meet Aibit and Spark, the four moves, the four worlds, "Ready, explorer?". Shown once per phone. Skip goes to the map. |
| Discovery map | Find the hidden AI. World 1 (AI Foundations) is open: Case file 01 and 02 are playable, the other two are marked "soon". Worlds 2 to 4 are locked. |
| 1. Case file | A short story with a picture and "Listen to the case". Ends on the question, then a first guess. Skip shows after 30 seconds. |
| 2. Prototype | Cartoon picker: he rates 5 shows, then 3 family members rate them on the same phone (or he uses a sample family). He taps "Show the differences", then taps the closest match. "Your picker says: watch this recommendation". Air guesser: same idea with 4 past days. No AI model runs. |
| 3. Test it | A newcomer with one data point becomes the "best match" and gives a bad guess. He picks why. "Too few examples make a bad guess." |
| 4. Teach Spark | "So, what did you learn today?" He says it out loud, then types it or uses the mic. The mic turns speech into text in the browser; no audio is saved. Button: "Exploration Complete". |
| Mission complete | His solved case file card, "Show this to your mum or dad", and "Share this with a friend". |

Shared links open as `/?from=friend`. Those visits are logged with `src=friend` and kept out of the test numbers on `/admin`.

Rules from the spec that the code follows:
- No accounts. Closing the tab mid-mission starts the mission again. The phone only remembers that the welcome was seen and which missions were solved.
- The typed line, family names and voice never leave the device.
- Logs only: mission started, finished, time per screen, test-step answer, anonymous device id, week, and source.

## Learning for every kind of kid

- **See it:** the story picture, a coloured table, DIFF numbers that count up row by row, and green or coral feedback.
- **Hear it:** "Listen to the case", a speaker button on every Spark bubble and on the wrong-guess card, and soft sound effects for taps, counting, right, wrong and finishing. Kids can turn sound off with the speaker in the top corner (remembered on that phone).
- **Do it:** rate shows with stars, get the family to rate, count, pick the closest match, then drag the "Now fix it" slider until the picker stops making the bad guess. Continue only appears once it is fixed.

## Add a short video to a case file (optional)

1. Keep it 60 seconds or less, MP4 (H.264), 720p or smaller, ideally under 8 MB so it loads on phone data.
2. Put it in `public/videos/`, for example `public/videos/case-01.mp4`. A poster image and an English captions file (`.vtt`) are recommended.
3. In the case file's content (for example `lib/bricks/cartoon-picker.ts`), add inside `caseFile`:
   `video: { src: "/videos/case-01.mp4", poster: "/videos/case-01.jpg", captions: "/videos/case-01.vtt" },`
4. The video then replaces the story picture. It never plays by itself; the kid taps play.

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

- Week 1: `https://ai-explorer-kids-three.vercel.app/?w=1`
- Week 2: `https://ai-explorer-kids-three.vercel.app/?w=2`

Both open the same map. Starts from the week-2 link are tagged as week 2, so the goal number works.

Tip: test it yourself on a different browser or in a private window, so your own taps don't mix with a kid's device id. Or clear your test rows before sending links.

## Add a mission

1. Copy `lib/bricks/cartoon-picker.ts` (family ratings) or `lib/bricks/air-quality.ts` (preset data).
2. Change the words, items and data. Give it a new `id` and `caseNo`.
3. Import it in `lib/bricks/index.ts` and add it to `BRICKS`. It shows up on the map as a playable case file.

The template does the rest. Keep button text short: one step per sentence. Define AI as "AI looks at lots of examples, finds a pattern, and uses it to guess."

## Run it on your laptop

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Files

```
app/page.tsx              Welcome
app/map/page.tsx          Discovery map
app/brick/[id]/page.tsx   One mission (case file to mission complete)
app/admin/page.tsx        Test log
app/api/log/route.ts      Event intake (drops unknown fields)
app/api/export/route.ts   CSV download
components/               Welcome, MapView, CaseFile, Prototype, TestIt, Teach, Complete, art (Aibit, Spark, doodles)
lib/bricks/               One content file per brick
lib/picker.ts             Count differences, pick the smallest
lib/store.ts              Logs, Redis, Google Sheet webhook
lib/progress.ts           On-device memory: welcome seen, missions solved
public/fonts/             DM Sans and Fraunces (SIL Open Font License)
```
