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

## Track the test: Supabase database + Mixpanel (both free)

The app sends every event to `/api/log`. The server checks each field, then saves it to **Supabase** (your database) and sends it to **Mixpanel** (your charts and funnels). Names, typed answers and voice are never sent. Mixpanel gets no IP address.

### 1. Give each family its own link
Add a family code to the WhatsApp link. Use any short code, one per family:
- Week 1: `https://ai-explorer-kids-three.vercel.app/?w=1&f=fam01`
- Week 2: `https://ai-explorer-kids-three.vercel.app/?w=2&f=fam01`

The phone remembers the code, so everything that child does is grouped under `fam01`.

### 2. Supabase (database)
1. Go to supabase.com, sign up free, click **New project** (pick the Mumbai region if offered).
2. Open **SQL Editor > New query**, paste everything from `supabase/schema.sql`, click **Run**.
3. Your **Project URL** is `https://<project-ref>.supabase.co` (the ref is the code in your dashboard link). Open **Settings > API Keys > Secret keys** and copy the secret key (`sb_secret_...`). Keep it private.
4. In Vercel: **Project > Settings > Environment Variables**, add `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Redeploy.
5. To look at the data: **Table Editor > events**, or the two ready-made views `family_summary` and `choices`. `/admin` and the CSV download also read from Supabase.

### 3. Mixpanel (analytics)
1. Go to mixpanel.com, sign up free, create a project. If it asks, choose the US data center (or EU and also set `MIXPANEL_API_HOST=api-eu.mixpanel.com`).
2. Open **Project Settings > Overview** and copy the **Project Token**.
3. In Vercel add `MIXPANEL_TOKEN` and redeploy.
4. Useful reports to build:
   - **Funnel:** `map_view` > `mission_tap` > `brick_started` > `count_tap` > `match_pick` > `fix_rule` > `brick_finished`, broken down by `family`.
   - **Retention:** first event `brick_finished` (week 1), returning event `brick_started` where `week = 2`. This is your goal number.
   - **Insights:** `first_guess` by `choice`, `fail_answer` by `firstAnswer`, `match_pick` by `attempt`, `fix_rule` by `value`, `teach_input` by `mode` (mic or typed), `family_mode` by `mode` (family or sample).

### Events and what they tell you
| Event | When | Useful fields |
|---|---|---|
| `welcome_step` | Each welcome step, or Skip | `step`, `target` |
| `map_view` / `mission_tap` | Map opens / a mission is tapped | `count` solved, `brickId`, `mode` |
| `brick_started`, `screen_time`, `brick_finished` | Mission start, each step, finish | `screenName`, `ms`, `totalMs` |
| `first_guess` | Case file first guess | `choice` |
| `listen_story`, `hear_tap`, `sound_toggle` | Listening and sound | `target`, `on` |
| `rating_done`, `family_mode`, `fave_pick` | Cartoon ratings | `rated`, `notSeen`, `mode`, `choice` |
| `count_tap`, `match_pick` | Prototype step | `attempt`, `correct`, `value` |
| `fail_answer`, `fix_rule` | Test it step | `firstAnswer`, `correct`, `value`, `fixed` |
| `teach_input` | Exploration Complete | `mode` (mic/typed), `count` words, `on` (used hint) |
| `share_click` | Share with a friend | `mode` |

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

## Grown-up sign-in before case file 02 (added 29 Nov 2026)

- Case file 02 (`gated: true` in `lib/bricks/air-quality.ts`) asks a parent to sign in first. Case file 01 stays open.
- Parents sign in with **email and password** (Supabase Auth keeps the password; the app never stores it). Google sign-in shows too when `GOOGLE_LOGIN=on`.
- After sign-in: one consent box and a child nickname. Saved in Supabase tables `parents` (with the parent's email), `children` and `feedback` (`supabase/grownups.sql`).
- After case file 01: one question for the kid. After case file 02: enjoyed, learned, keep exploring, and a fair monthly price. No payment is taken.
- Switches in Vercel: `PARENT_LOGIN=on` turns the gate on. `GOOGLE_LOGIN=on` shows the Google button. Remove them and redeploy to switch off.
- Footer pages live at `/privacy`, `/help`, `/mission` and `/contact` (static files in `public/welcome/`).


## AI coach at Teach Spark (optional, off by default)

At "Teach Spark", a signed-in kid taps **Tell Spark**. Spark reads his one line and gives one warm paragraph. It names what he got right and asks one small question about what is missing. It never says the answer. He can try again (up to 2 nudges) or tap **Exploration Complete** at any time. Spec: "AI Investigator: AI nudge and hint layer (spec v1)".

- **Who gets it:** only kids whose grown-up signed in and gave consent (PARENT_LOGIN=on). Case file 01 without a sign-in and every fallback show the brick's fixed line.
- **Checks:** before the call, emails, phone numbers and links are removed and bad words skip the AI. Worrying words never go to the AI: the kid sees a set "tell a grown-up you trust" line and you get an alert. After the call, a reply that leaks the answer, runs over 45 words, has no question, uses a banned word or asks for personal details is replaced with the fixed line. Over 3 seconds also gets the fixed line.
- **Limits:** 150 output tokens, 300-character line, 2 nudges per line, AI_DAILY_LIMIT calls per grown-up per day. AI_ENABLED is the kill switch.
- **Content:** each brick has a `coach` card in its file (key idea, must-have points, give-away words, sample replies, fixed line). The test step has a hint ladder: `tryAgain`, then `wrong`, then `closerHint`.

**Try it with no key (mock mode).** Set `AI_ENABLED=mock` in Vercel. Spark's nudge then comes from rules in each brick's `coach.mock` card: keywords per must-have point, a praise line and a question for each. It waits 0.6 to 1.4 seconds like a real call, logs the tokens and cost Haiku would have billed, and goes through the same checks, limits, alerts and eval. Run the eval on it with `/api/ai/eval?key=ADMIN_KEY&mock=on`, and add `&faults=on` to make it time out or leak the answer on purpose and watch the fallbacks catch it. The mock can't read meaning, so it misses clever or messy lines that a model would get. Use it to test the experience, not the quality.

Set up:
1. Run `supabase/ai.sql` in Supabase > SQL Editor.
2. In Vercel add `AI_ENABLED=on` and a key. Claude: `ANTHROPIC_API_KEY` (set a monthly spend limit in the Anthropic console). Gemini (`AI_PROVIDER=gemini`, `GEMINI_API_KEY`) works only in the eval, on made-up lines: Google's terms bar services likely to be used by under-18s, on the free and the paid tier, so the app never sends a kid's line to Gemini.
3. Run the eval before turning it on for families: `/api/ai/eval?key=ADMIN_KEY&set=air-quality.tuning&judge=on`. Ship only when `pass` is true.
4. **Before going live, update the privacy page and the consent notice.** Today both say the typed line never leaves the device and that children don't chat with outside AI tools. With the coach on, the typed line goes to the AI provider.

Watch it in Supabase: `ai_daily` (spend, fallbacks, flags, slow replies), `ai_verdicts` (verdict mix by brick), and the review queries at the end of `supabase/ai.sql`. In Mixpanel: `ai_nudge_shown` (attempt, verdict, source) and `hint_shown`.
