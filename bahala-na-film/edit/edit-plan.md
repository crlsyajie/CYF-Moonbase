# Bahala Na — edit plan (Stage 4, film-edit-room)

**Master: ~43 s · 9:16 · 1080×1920 · 24 fps.** Three Three.js gens back to back, plus a 1.5 s end card.
**Decision (2026-12-08): music is added in the Facebook/Instagram Reels editor at upload.** The exports below have voices and captions only.

**Sound recipe (your brief):** one free track from Meta's Sound Collection under the whole film, cute chibi gibberish voices for every spoken line, and burned-in captions that carry the real words. A few soft sound effects are optional.

## 1. Assembly (rough cut)

The Three.js renders have no soft heads or drifting tails, so nothing needs trimming. Cuts are hard by default.

| # | Clip | In–Out in clip | Film time | Purpose | Transition in | Audio |
|---|---|---|---|---|---|---|
| 1 | gen1_the_long_night.mp4 | 0.0–15.0 | 0.0–15.0 | The night: fresh → wrecked | cold open | Music starts (lo-fi), Nanay O.S. 3.2, Bea 4.45, Bea mumble 13.3 |
| 2 | gen2_dawn_rush.mp4 | 0.0–12.0 | 15.0–27.0 | Dawn rush | **0.3 s dip to black** (time jump 3 AM → 5:52 AM; her head goes down, then cut to her waking) | Music lifts to the upbeat section; Bea 21.15, Nanay 21.85 |
| 3 | gen3_one_whole_sheet.mp4 | 0.0–14.0 | 27.0–41.0 | The test | hard cut | Reyes O.S. 27.6, Reyes 33.15, **music cuts dead at 34.0**, whisper 38.8 |
| 4 | End card | — | 41.0–42.5 | Title "BAHALA NA" on black | hard cut | One soft note / silence |

**Gap list:** none needed. Optional B-roll from the bible: a 1–2 s jeepney-wheels or time-lapse sky insert between Gen 2 and Gen 3. If you want it, it goes back to film-shot-director as a 2 s Three.js insert.

## 2. Voices: cute chibi gibberish ("squirmish")

Every line is babble: one cute syllable per real syllable, pitched up per character and timed to the mouth flaps already animated. Made locally with `edit/babble.py` (macOS voices + ffmpeg), so no credits or account are needed. Test clip: `edit/vo_caption_test.mp4`.

| Film time | Who | Line (caption) | English (small yellow line) |
|---|---|---|---|
| 3.2–4.3 | Nanay (O.S., a little echo, as if from another room) | Anak, matulog ka na! | Child, go to sleep! |
| 4.45–5.55 | Bea | Five minutes na lang, 'Ma! | Just five more minutes, Ma! |
| 13.3–14.0 | Bea (mumble) | Chapter 7… bahala na. | Chapter 7… whatever happens, happens. |
| 21.15–21.8 | Bea | Salamat, 'Ma! | Thanks, Ma! |
| 21.85–22.7 | Nanay | Yung pisngi mo! | Your cheek! |
| 27.6–29.4 | Reyes (O.S.) | Okay class. One whole sheet of paper. | — |
| 33.15–34.75 | Reyes | Test one. Chapter seven. | — |
| 38.8–39.75 | Bea (whisper, softer and lower) | …bahala na. | …whatever happens, happens. |

Pitch: Bea highest, Paolo and Nanay in the middle, Ma'am Reyes lowest. Paolo's stifled laugh (≈31.3–33.5) gets a tiny giggle babble.

## 3. Music: Meta Sound Collection

**Mood:** a playful lo-fi or ukulele beat for the night, a bouncy upbeat run for the dawn rush, then it stops dead.
**Hit points (film time):**
- 0.0 start soft
- 6.0 the highlighter dries out (small accent)
- 15.0 dawn: a lift or drop if the track has one
- 27.0 classroom: keep going
- **34.0 "Chapter seven." Music cuts to silence**
- 38.8 whisper in silence (optionally one soft note)

**Ducking:** music dips about 8 dB under every voice line and comes back up in the gaps.

**How to get the track (two ways):**
1. **Recommended: send me the file.** On Facebook, open the Sound Collection (Meta Business Suite / Creator Studio → Sound Collection), filter by mood (Happy/Playful) or genre (Lo-fi, Ukulele, Pop), download the MP3 and drop it in `bahala-na-film/edit/music/`. I mix it with the cut at 34.0 and the ducking.
2. **Add it in the Facebook or Instagram Reels editor when you post.** I export a version with no music (voices and captions only). This is easier, but the app can't cut the music exactly on "Chapter seven" or duck it under the voices.

Note: Sound Collection tracks are licensed for videos on Facebook and Instagram. For TikTok or YouTube, use that platform's own music library.

## 4. Picture finish

- **Grade:** one look for all three gens is already built into the renders (warm lamp night, gold dawn, white daylight classroom), with the same film grain on every gen. No extra grade.
- **Time overlays** (top-left, below the top 15% safe line, rounded bold, small): 8:04 PM at 0.0 · 11:58 PM at 6.0 · 3:17 AM at 9.0 · 5:52 AM at 15.0 · 7:29 AM at 27.0.
- **Captions:** Arial Rounded Bold, white with a dark outline; the English translation is smaller, in highlighter yellow. Two lines at most, placed at 70% of the frame height (clear of the bottom 20% UI zone). The speaker's name goes before each line.
- **End card:** "BAHALA NA" in rounded bold on black, with a highlighter-yellow underline swipe.

## 5. Mix

- Voices at about -16 LUFS short-term, music bed under them, ducked by 8 dB.
- Master at **-14 LUFS, true peak under -1 dBTP**.
- Optional soft sound effects: highlighter squeak (6.0), phone alarm buzz (15.3), jeepney engine (23–27), page tear (30.3).

## 6. Versions and exports

| File | Length | What |
|---|---|---|
| `exports/BAHALANA_v01_9x16_43s_nomusic.mp4` | 42.5 s | Master: voices, captions, time stamps, end card (built) |
| `exports/BAHALANA_v01_9x16_15s_nomusic.mp4` | 15 s | Cutdown: 3:17 AM mug and the sink → dawn alarm → "Chapter seven." → whisper (built) |
| `exports/BAHALANA_v01_9x16_07s_nomusic.mp4` | 7 s | Hook: "Test one. Chapter seven." → her frozen face → "…bahala na." (built) |
| **`exports/BAHALANA_v02_9x16_46s_nomusic.mp4`** | 45.75 s | **v02 master (post this).** Cold open (0–3.95 s, Gen 3 6.05–10.0: "Test one. Chapter seven." → Bea's face) → "THE NIGHT BEFORE" card (0.9 s) → Gen 1 + Gen 2 + Gen 3 (trimmed to 13.9), ending on Bea's "…bahala na" face with "BAHALA NA" over the last 0.8 s; no black end card |
| `exports/BAHALANA_v02_9x16_15s_nomusic.mp4` | 15.3 s | v02 cutdown: cold open → card → 3 AM mug → dawn alarm → whisper ending |
| `exports/BAHALANA_v02_9x16_08s_nomusic.mp4` | 7.8 s | v02 hook: "Test one. Chapter seven." → frozen face → "…bahala na." → title |

v02 changes (pre-posting notes): cold open hook; card says "THE NIGHT BEFORE" (8:04 PM → 7:29 AM is ~11.5 h, so "8 hours earlier" would be wrong); end card removed; yellow translations 38 → 56 px (main 56 → 60 px); "BOX DIARIES | EP. 1" tag top-right during the cold open and the last 2.6 s. Arial Rounded has no "·", so the tag uses "|".

Rebuild everything with `python3 edit/build_cut.py` (voices from `edit/babble.py`).

**Adding the music in Reels:** upload the MP4 → Add audio → search the Sound Collection / Music library → pick a playful lo-fi or ukulele track → set the music volume low (around 20–30%) so the voices stay on top. The app can't stop the music on "Chapter seven." by itself, so pick a track whose quiet ending lands near the end, or trim its length so it ends at about 34 s if your editor allows.

The film was made in 9:16 and stays 9:16. A 16:9 version would cut off the tall framing, so it isn't planned.

**Post caption idea:** "POV: you highlighted the whole reviewer… except Chapter 7 😭 Tag your cramming buddy. #BahalaNa"

Next step: film-continuity-qa on the cut before the final export.
