# Case file videos: brief for the AI video tool

The video and the story card must be the same thing. A child can watch, or read, and get the same story in the same time. The story card on screen is the video's transcript, word for word.

## The rules

- **Narration = the story card, word for word.** No extra lines, no intro, no outro. If the story text changes in the app, the video must be remade.
- **Length = reading time.** About 115 words a minute with short pauses, a slow-to-medium pace for a 10 to 13 year old. Case file 01 is about 43 seconds. Case file 02 is about 42 seconds.
- **No words drawn inside the video.** AI tools spell badly. Captions come from the `.vtt` files below and are added on top by the app.
- **No real logos, brands or cartoon characters.** The narration says "YouTube", but the screen shows a plain play-button app.

## Format

| | |
|---|---|
| Shape | 16:9 landscape, 1280 x 720 |
| File | MP4 (H.264 video, AAC audio), 24 or 25 fps |
| Size | Under 8 MB (about 1.2 Mbps), so it loads on phone data |
| Length | Case 01: 42.6 s. Case 02: 41.9 s |
| Captions | `public/videos/case-01.vtt` and `case-02.vtt` (already made, exact text and timings) |
| Poster | One still frame as `case-01.jpg` / `case-02.jpg` |
| Voice | One warm, calm narrator, Indian English, about 115 words a minute. Read exactly the script. Leave the pauses. |

## How to make it

1. **Record the narration first** (your voice, or a text-to-speech tool), reading the script below at the pace in the timings table. Aim to land within one second of each cue in the `.vtt` file.
2. **Generate each shot** with the prompts below. Most tools make 5 to 10 seconds per clip, so each shot is one clip.
3. **Join the clips** in an editor (CapCut, Canva, Clipchamp), lay the narration on top, trim each shot to its time, export at the format above.
4. Send the MP4 and poster image. They go in `public/videos/` and get switched on in the case file.

## Style line (paste at the start of every shot prompt)

> Hand-drawn explorer-journal 2D animation for children aged 10 to 13. Paper-white background with faint notebook contour lines. Charcoal ink line art with flat fills in marigold yellow #FFBF00, ultraviolet #8B5CF6 and chartreuse #C4E538, with a few tiny hand-drawn electric pink #E83E8C doodles (stars, question marks, a lightbulb). Warm, curious, gently funny, not babyish. Slow, gentle camera moves. Modern Indian home and school settings. No text, letters or numbers anywhere in the frame. No real logos, brands or cartoon characters.

---

## Case file 01: How does YouTube pick?

### Characters (paste the ones in the shot)

- **You (the viewer):** an Indian child of about 11, shown mostly from over the shoulder or from behind, so any boy or girl watching can imagine it is them. Short dark hair, oversized marigold T-shirt, comfy shorts, sitting cross-legged on a sofa.
- **Sister:** an Indian girl of about 14, long dark hair in a high ponytail, ultraviolet hoodie, white earphones around her neck, relaxed and amused.
- **The family phone:** a plain black phone. Its video app shows a simple play button and colourful rectangle thumbnails, no logo.
- **Thumbnails:** "your" cartoons are marigold and chartreuse shapes (a round robot, a bouncing ball). The sister's are ultraviolet and pink shapes (a guitar, a cat). Never real cartoon characters.

### Script and shots

| Shot | Time | Narration (exact) | Shot prompt (after the style line) |
|---|---|---|---|
| 1 | 0.0 to 9.2 s | It is Sunday morning. You finish watching a cartoon video on YouTube on the family phone. | Sunny Sunday morning in a cosy Indian living room, sofa with cushions, a window with sunlight. Over-the-shoulder view of the child holding the family phone; a cartoon video ends on the screen. Slow push-in toward the phone. |
| 2 | 9.2 to 18.7 s | Before you can blink, YouTube shows the next one. And it is one you love! | Close-up of the phone: the next video slides in by itself with a little sparkle; marigold and chartreuse thumbnails line up. Cut to the child's happy reaction from the side, a small pink star doodle pops beside them. |
| 3 | 18.7 to 25.0 s | Later, your sister takes the same phone. Same app. | Later the same day, warmer light. The older sister walks in and picks up the same phone from the sofa arm and sits down, scrolling. Gentle side camera. |
| 4 | 25.0 to 30.6 s | But in her profile she sees totally different cartoons recommended. | Close-up of the phone: she taps a different profile picture and the screen fills with ultraviolet and pink thumbnails, totally different from before. Split-screen wipe comparing the two screens. |
| 5 | 30.6 to 38.6 s | Are you wondering why and how the app shows you this cartoon and not your sister? | The two phones float side by side on a notebook page, the child and sister looking at each other, puzzled. Pink question-mark doodles appear one by one around them. |
| 6 | 38.6 to 42.6 s | (silence, hold) | Slow zoom out to the open notebook page with the two phones and the question marks, a small glowing lightbulb doodle appears. Calm ending frame. |

---

## Case file 02: Will it be safe to play outside tomorrow?

### Characters

- **Meera:** an Indian girl of about 11, two braids tied with marigold ribbons, school sports uniform (white T-shirt, ultraviolet track pants), running shoes, a race number pinned on (no visible numbers), determined and excited.
- **Dad:** an Indian man of about 40, glasses, light chartreuse shirt, kind face, holding a phone.
- **School ground:** an Indian school building with a sports ground, running track lanes, bunting flags in marigold and ultraviolet.
- **Air app screen:** a simple card with a large red-pink dot and a cloud icon. No words in the frame; the caption adds them.

### Script and shots

| Shot | Time | Narration (exact) | Shot prompt (after the style line) |
|---|---|---|---|
| 1 | 0.0 to 7.2 s | Meera's school has sports day tomorrow. She is looking forward to it. | An Indian school ground the day before sports day, bunting flags going up, a track freshly marked. Meera stands at the start line smiling, looking at the bunting. |
| 2 | 7.2 to 11.2 s | She has practised her race for weeks. | Quick montage on notebook pages: Meera running on the track at sunrise, then at sunset, a little pink footstep doodle trail following her. |
| 3 | 11.2 to 19.6 s | Last year, sports day was cancelled. The air was too smoky to run. | Flashback in muted grey-sepia: the same ground covered in thick grey haze, the sun a dull disc, children with masks walking back inside, bunting drooping. |
| 4 | 19.6 to 26.9 s | Her dad checks an app. It says: 'Air quality tomorrow: Bad'. | Back to colour, evening at home. Dad looks at his phone with a worried face; close-up of the phone showing a big red-pink dot and a cloud icon. Meera peeks over his shoulder. |
| 5 | 26.9 to 33.8 s | Does that make you wonder? Tomorrow has not happened yet. | Meera looks out of the window at the evening sky, thinking. A calendar page doodle for "tomorrow" floats, still blank. Pink question marks appear. |
| 6 | 33.8 to 41.9 s | So how can a weather app guess tomorrow's air quality? | The phone floats on an open notebook page, surrounded by small doodles of wind, smoke and cars. Slow zoom out, a lightbulb doodle glows. Hold the last frame for 2 to 3 seconds. |

---

## Checklist before sending

- [ ] Every word of narration matches the story card exactly.
- [ ] Total length within a second of the target (Case 01: 42.6 s, Case 02: 41.9 s).
- [ ] No text, logos or real characters inside the video.
- [ ] 16:9, 1280 x 720, MP4, under 8 MB.
- [ ] Poster image exported.
