# Pacing, layout and motion numbers

## Clock
- Voice is the clock. TTS ≈ 2.2–2.6 words/s. A beat ≈ one VO phrase (≤ 19 words / 9 s).
- Generate VO one phrase per file → each file start is a cue point; then whisper word timestamps on the joined track.
- Tighten: trim silence on every line, 0.28 s between phrases, 0.45 s before a turn (the reference edit cut 35% of the raw by removing air).

## Rhythm (measured)
- New visual event every 1.5–2.5 s; scene/ground change every 2.5–7 s; never > 3 s without something entering.
- Kinetic type: 3–7 words per scene; words appear ON their timestamp: opacity 0→1 + blur 12→0 in 0.16 s, `power3.out`, no translate.
- Hold a statement ≥ 0.5 s + 0.3 s/word; last line ≥ 2 s.
- Entrances 0.3–0.9 s on long-tail eases (`expo.out`, `power4.out`, `back.out(1.5–2)` for objects that pop); exits 40–50% shorter (`power3.in`).
- Camera: per-scene push 1.00→1.02–1.06 (`power1.inOut`); pans 0.5–0.6 s `power2.inOut` with 10 px blur peak.
- Overlap: next element starts when the previous is 30–50% done; stagger words 60–120 ms, list items 40–80 ms.

## Transitions with a cause (use 3–5 kinds per film)
whip (x ±1150, blur 18 px, 0.26–0.3 s) · blur swap (opacity + 10–14 px blur, 0.2 s) · colour flood (`clip-path: circle(0→150%)` 0.45 s `power2.inOut`) · camera pan along a canvas/string · zoom-through (glow/object scales ×9 `power3.in` into a flash of the next ground) · iris close (box-shadow circle scale→0) · push left (R1).

## Vertical frame (1080×1920)
- Nothing in top 168 px; all words between 168 and 1330 px; below 1330 only decoration/pictures; keep clear of the right rail.
- Frame 0 = thumbnail + hook: text already on screen within the first 3 frames.
- Type scale: quiet line 56–80 px (serif italic), hero word 120–250 px (Inter 800 / Playfair bold italic), ≤ ~14 characters per hero line at 150 px.
- Composition: stacked centre, or diagonal (text top-left → hero centre → text bottom-right).

## Hybrid ("meio a meio") talking-head rules (R6)
- ~40% face full · ~25% split (animation top, face bottom) · ~30% full animation with VO continuing.
- Face returns on chapter turns; animation when a concept is explained. Never two full animations back to back.
- On the face: darken + blur the lower half where captions/UI sit; persistent chapter stepper 1–2–3; captions sans small + accent serif-italic keyword.
- B-roll: cut on the sentence, frame it inside an object (card, circle, polaroid, phone) more often than full-bleed.
