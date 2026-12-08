# Underpass — production bible (10 s fight)

Stage 1 of the film pipeline (story room), with the fight choreographed by the JKD fight engine in ORIGINAL mode. The Three.js previz in `index.html` is the low-fi motion pass. Lock it, then move to reference-lock and Seedance.

## Story in plain words

Ren, 15, is walking home from karate practice under the train tracks at night. Two older guys corner him and go for his bag, because that's where his dojo belt is. He doesn't want a fight, but he isn't giving up the bag. He handles them both in ten seconds with clean, basic karate, nothing flashy. Then a train goes over and he just stands there, breathing, still ready, while the two of them stay down.

**Logline:** A quiet 15-year-old karate student has to fight off two older guys under the train tracks, but the thing he won't let go of is the beat-up old belt in his bag.

**Button:** the last thing he does is lower his hands. He never smiles. The train light washes over him.

## Beat sheet (one visible action each)

| Time | Beat | Code |
|---|---|---|
| 0.0–0.7 | Ren sets his bag down and drops into a left-lead fighting stance | — |
| 1.15–1.45 | Dace loads and throws a wild right hook | — |
| 1.45 | Ren knocks the hook outward with his lead hand | JKD-T6 |
| 1.65 | Same beat: rear-hand reverse punch to Dace's stomach. Dace folds and staggers back | KAR-H2 |
| 2.05–2.75 | Moss rushes Ren from behind-left to grab him | — |
| 2.85 | Ren turns and drives a side thrust kick into Moss's middle. Moss stumbles back into a pillar | KAR-K4 |
| 4.15 | Dace comes back with a right cross; Ren steps back and it misses | JKD-F3 |
| 4.55 | Ren fires a lead-leg front kick into Dace's stomach. Dace doubles over again | KAR-K2 |
| 5.2–5.5 | Moss swings a big haymaker; Ren ducks under it | — |
| 5.8 | Coming up at Moss's side, Ren drives a side elbow into his ribs. Moss sinks to his knees | KAR-H18 |
| 6.35–6.8 | Dace lunges to tackle Ren | — |
| 6.95 | Ren pivots and lands a roundhouse kick to Dace's body. Dace sits down hard | KAR-K5 |
| 7.7–10.0 | Ren stays in stance (zanshin) while a train passes, then slowly lowers his hands | — |

Reactions are kept real: people fold, stumble, kneel and sit. Nobody flies through the air. Each attacker comes in while Ren is still finishing the last exchange, so the rhythm never stops.

**Style line:** a grounded, contemporary city action film at night. A wet concrete underpass below an elevated railway, sodium-vapour amber overhead light, teal neon strips on the pillars, rain falling just outside. Low angles, some handheld shake on the impacts, one long unhurried shot at the end. It should look like a big-budget film, shot for real.

## Cast

| Name | Role | Age | Height | Build | Outfit |
|---|---|---|---|---|---|
| Ren | Karate student, hero | 15 | 163 cm | lean, light | white T-shirt, navy track pants, black belt tied at the waist, white sneakers. Dark gym bag |
| Dace | Attacker 1, fast and sloppy | 19 | 178 cm | wiry | red hoodie, grey joggers, black sneakers |
| Moss | Attacker 2, heavy | 20 | 188 cm | broad, heavy | olive bomber jacket, black jeans, boots |

Variants: Ren clean (whole scene). No wounds in 10 s.

## Locations

**Railway underpass, night.** Wet asphalt with puddles, two rows of square concrete pillars, a low concrete ceiling under the railway deck. Real light: sodium-vapour lamps on the ceiling (warm amber). Shared accent in every view: teal neon strips on the pillars. Outside the underpass edges: rain, a city street, lit windows.

- Plate A (front view): looking along the underpass, pillars receding, street opening at the far end.
- Plate B (reverse view): the opposite direction, so reverse angles cut in the same space.

## Assets

- Ren's dark gym bag (black, worn, a faded belt end poking out of the zip).
- Elevated train passing at 7.8–10 s (light only, through the side opening).
- One car passing on the street in the background.

## Sound

No dialogue. Generations are "no music, just sound effects": rain, train rumble building from 7.5 s, cloth snaps, impacts, sneakers on wet ground, heavy breathing at the end. Music goes on in the edit (suno-music-prompter).

## Clip plan

One generation, 10 s, 16:9, six hard cuts.

| Shot | Time | Size / angle | Lens | Action |
|---|---|---|---|---|
| 1 | 0.0–2.4 | Wide, low 3/4, slow push | 24 mm | Stance, hook, parry, reverse punch |
| 2 | 2.4–3.6 | Medium side profile | 35 mm | Moss rushes in, side kick |
| 3 | 3.6–5.0 | Over Dace's shoulder, handheld | 50 mm | Cross misses, front kick toward camera |
| 4 | 5.0–6.4 | Low tracking, handheld | 24 mm | Duck under haymaker, side elbow |
| 5 | 6.4–8.0 | High wide 3/4 | 35 mm | Tackle, roundhouse, Dace goes down |
| 6 | 8.0–10.0 | Slow push-in on Ren | 50→75 mm | Zanshin, train light, hands lower |

**References in attach order (for Seedance):** 1. Ren character sheet · 2. Dace character sheet · 3. Moss character sheet · 4. Underpass plate A · 5. Underpass plate B · 6. Previz motion video (the WebM recorded from `index.html`).

**The one trick:** six hard cuts that keep perfect screen direction and continuity because the motion is locked by the previz.

## Model and credits

| Job | Model | Estimate |
|---|---|---|
| 3 character sheets | Seedream 5.5 (2K) or Nano Banana Pro | low |
| 2 location plates | Seedream 5.5 | low |
| Fight clip | Seedance 2.5, with the previz as a motion/video reference if the platform supports it | ~160 cr per 10 s (240 in 4K) |
| Budget fallback | Kling 4.0 | ~32.5 cr |

Fights are where text-only prompts burn credits on messy bodies, so give the model the previz motion. Draft at 480p first, then press Generate in 1080p on the take you like. Check the price on the Generate button before you click. Plan for 2–3 takes: about 480 credits for the fight clip.

## Next step

film-reference-lock for the 3 character sheets and 2 location plates, then seedance-shot-prompter (or film-shot-director) for the 6-shot Seedance prompt.
