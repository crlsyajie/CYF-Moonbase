# Gen 1 — "The Long Night" · Directing brief (Stage 3, film-shot-director)

**What it is:** the first 15 seconds of *Bahala Na*. In one locked bedroom, Bea goes from fresh and hopeful to wrecked across five hard cuts. It ends with her cheek coming down onto the page, which is the **match cut** into Gen 2 (same framing, dawn light).

**Made here, not generated:** the brief below is written in the skill's format A (multi-shot scene), but it is executed as a Three.js animation (`gen1.html`) built from the Stage 2 references. Every shot is rendered frame by frame to MP4.

**References used (attach order in a generator; here they are the actual models):**
1. @bea_night — `renders/sheet_bea_night.png` (fresh for shots 1–3, wrecked for shots 4–5)
2. @L1_front_night — `renders/loc_bedroom_night_front.png`
3. @L1_reverse_night — `renders/loc_bedroom_night_reverse.png`
4. @props — `renders/asset_props.png` (reviewer, highlighter, enamel mug)

```
9:16 VERTICAL. 15 SECONDS. FIVE SHOTS, EXACTLY FOUR HARD CUTS AT 3.0s, 6.0s, 9.0s AND 12.0s. Two spoken lines plus one off-screen line. NO MUSIC IN THE PICTURE — sound and music are added in the edit.

READ THIS FIRST — THIS IS A SEQUENCE OF FIVE SHOTS, NOT A SINGLE TAKE: shot 1 runs 0.0–3.0s, shot 2 3.0–6.0s, shot 3 6.0–9.0s, shot 4 9.0–12.0s, shot 5 12.0–15.0s. Straight hard cuts only. No dissolves, no fades.

SCENE CONTEXT — The night before the exam. Bea sits down at her desk at 8 PM full of hope, highlights until the whole page is yellow, drains her coffee at 3 AM, flips past the thickest chapter and falls asleep on her notes. It ends on her cheek resting on the page.

=== 4 HARD REQUIREMENTS ===
1. TIME PASSES, THE ROOM DOES NOT MOVE. Every shot is in the same locked bedroom from @L1_front_night. The desk, lamp, window, fan and calendar never move between shots. Only Bea changes: FRESH in shots 1–3, WRECKED in shots 4–5 (tipped bun, stray hair, crooked glasses, eye bags, droopy eyes).
2. THE DESK LAMP IS THE ONLY WARM LIGHT. Cool blue moonlight comes through the jalousie window. Bea is never lit by anything else.
3. EVERY SHOT IS HANDHELD WITH A SMALL CONSTANT SHAKE. The zoom is never used. Shot 5 alone drifts slowly closer as her head sinks.
4. SPATIAL RULE: Bea sits facing the desk and the window. The highlighter and the mug are in her RIGHT hand. Her LEFT hand pulls the cap and flips the pages. The door is behind her.

SHOT 1 — 0.0 to 3.0s — WIDE, HIGH ANGLE OVER THE DESK (24mm feel)
0.0–0.8s  She is already seated. Her hands come together in front of her chest.
0.8–1.5s  She pushes her locked hands forward: the knuckle crack. Her shoulders rise a little, then drop.
1.5–2.2s  Her right hand takes the highlighter from the desk.
2.2–3.0s  Her left hand pulls the cap off. She leans in toward the huge stack of notes.

SHOT 2 — 3.0 to 6.0s — MEDIUM CLOSE, FROM ACROSS THE DESK (50mm feel)
3.0–3.8s  She highlights, eyes on the page, brows up, in a steady rhythm.
3.8–4.4s  Nanay off screen: "Anak, matulog ka na!" She does NOT look up.
4.4–5.6s  Still highlighting, she calls back: "Five minutes na lang, 'Ma!" Only her head tilts a little toward the door.
5.6–6.0s  Back to the rhythm.

SHOT 3 — 6.0 to 9.0s — SIDE PROFILE, WHOLE BODY, THE PAGE IN VIEW
6.0–7.6s  Her hand drags the highlighter across the last two lines. Every line above is already yellow.
7.6–8.3s  The last stroke goes faint: the highlighter is drying out. The stroke slows.
8.3–9.0s  She lifts it and gives it two small shakes. The whole page is yellow.

SHOT 4 — 9.0 to 12.0s — MEDIUM, LOW ANGLE, THE FAN IN THE FOREGROUND (35mm feel)
9.0–10.0s  WRECKED Bea lifts the enamel mug to her mouth.
10.0–11.0s It's empty: she tips it higher, head going back. The fan sweeps slowly across the frame edge.
11.0–12.0s She lowers it and peers into it. A gecko chirps.

SHOT 5 — 12.0 to 15.0s — CLOSE, 3/4 FRONT FROM DESK LEVEL, SLOW DRIFT CLOSER
12.0–12.8s Her left hand pinches the thick chapter.
12.8–13.5s She lets it fall past her thumb: a whole chunk of pages flips over and slaps down.
13.3–14.0s "Chapter 7… bahala na." Barely a mumble.
14.0–15.0s Her head sinks slowly onto the page. Her eyes close. Her cheek lands on the notes. HOLD.
→ MATCH CUT: Gen 2 opens on this same framing, lit by dawn.

NATURAL PERFORMANCE — NO ACTING: the hands lead and the face follows. Brows and eyelids carry the feeling; there are no big gestures. She never looks into the lens.
NOBODY FREEZES: there is always small movement — breathing, the fan, the shake.
LIGHT — the desk lamp pool and the moonlight, and nothing else.
THE LOOK — the rough-box world from Stage 2: matte grainy blocks, warm amber against cool blue, fine film grain.
AUDIO (added in film-edit-room) — fan hum, crickets, highlighter squeak, the knuckle crack, the cap pop, ceramic clink, the gecko chirp, the page slap, the dialogue lines.
NEGATIVE — no lamp other than the desk lamp; no zoom; no extra people; no Nanay on screen; no highlighter in the left hand; no cheek stripe yet (it appears only after she sleeps); no text on screen (the time stamps go on in the edit).
```

**Framing note (user direction):** every shot is a THIRD-PERSON camera behind and above Bea, with her whole chibi body in frame. It swings to a new angle each shot (behind-right, behind-left, right, low left, then a slow push in from behind). A lamp-bounce fill lifts the night just enough to see her.

**Render settings:** 1080×1920, 24 fps, H.264, about 16 Mbps, silent. Output: `renders/gen1_the_long_night.mp4`.
**Next:** Gen 2 "Dawn Rush" opens on the same frame as shot 5. Then film-edit-room adds the time overlays (8:04 PM · 11:58 PM · 3:17 AM), the sound and the music.
