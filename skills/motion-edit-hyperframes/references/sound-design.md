# Sound design (Joseph / Ultimate Editors method + HyperFrames rules)

## Families (every sound has exactly one job)
| Family | Use on | Level (data-volume) |
|---|---|---|
| Whoosh | anything that MOVES: slide, pan, zoom, whip, scene transition | -10 to -12 dB (≈0.25–0.32) |
| Texture | things that HAPPEN without sliding: pop, click, reveal, write-out, UI change | -6 to -7 dB (≈0.42–0.5) |
| Riser + hit | anticipation into a new segment; riser ENDS on the transition frame, hit under it | -5 dB (≈0.55) |
| Music | ONLY under talking head, -19 dB (≈0.11–0.14); never under animation | |
| Voice | king; nothing louder than it | 1.0 |

Mapping: text pop → pop · UI pop → ui click · letter-by-letter → gears/key ticks · object revealed → sci-fi impact · clip-to-clip → camera click · conclusion → success · big reveal → impact/sparkle.

## Placement
- Whoosh PEAK on the fastest frame of the move (most files peak after their start — offset accordingly; `npx hyperframes audio <file> --json` reports the hit).
- Texture exactly on the event frame (≈ one frame after picture is fine; never early).
- Risers: first ~5 s after the hook; at least one into the payoff. Use only the tail of a long riser: `data-media-start` = len − 2.4 s, `data-duration` 2.4, `data-fade-in` 0.6.
- One loudest moment per scene. Rotate 2–3 takes of repeated sounds.
- Three passes, in order: whooshes → textures → risers/hits → (music last, after approval).

## Library available offline
HyperFrames ships 19 SFX: `node_modules/hyperframes/dist/skills/media-use/audio/assets/sfx/` → whoosh, whoosh-short, whoosh-cinematic, pop, click, click-soft, key-press, typing, impact-bass-1/2, riser, sparkle, chime, ping, notification, error, glitch-1/2/3.
Higgsfield has NO standalone SFX/music model (only TTS) — don't try. Music: the owner's own tracks, or HeyGen catalog via `heygen` CLI sign-in.

## HyperFrames audio tags
`<audio id="sfx3" class="clip" data-start="4.20" data-duration="0.37" data-volume="0.45" src="assets/sfx/click.mp3" data-track-index="25">`
- Every audio needs an `id` and its own `data-duration` (= file length) or lint flags overlapping tracks.
- Check the render: `npx hyperframes audio out.mp4 --json` (sound present, hits where picture hits, -16…-14 LUFS).
