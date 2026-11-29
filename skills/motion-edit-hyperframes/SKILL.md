---
name: motion-edit-hyperframes
description: Edit or create vertical motion-graphics and hybrid (talking head + b-roll + motion) videos for the owner in HyperFrames, with Higgsfield for VO, cutouts and b-roll, word-synced type and a sound-design pass. Use when the owner asks for motion graphics, a motion edit, "meio a meio", or a video "nessa estética".
---

# Motion Edit (HyperFrames + Higgsfield)

Make 1080×1920 ad/organic videos in the style the owner trained on: kinetic two-voice typography synced to the VO word by word, B&W 3D cutouts, footage framed inside objects, one accent colour, continuous camera life, and a whoosh/texture/riser sound pass. Talk to the owner in informal PT-BR; code, prompts and file contents in English; on-screen text in the video's language.

Read before building: `references/style-dna.md` (all 7 references decoded), `references/pacing-and-layout.md` (numbers), `references/sound-design.md`, `references/asset-prompts.md`, `references/hyperframes-notes.md`. Working example: `templates/primos/` (gen.py + STORYBOARD.md + data/). If the official HyperFrames skills are installed (`/hyperframes`, `/hyperframes-cli`, `/media-use`, `/hyperframes-registry`), follow their contract too.

## On the owner's machine (overrides the pack where they differ)
- `<PASTA_ESTUDIO>/DESIGN-ESTETICA.md` wins over `style-dna.md`. R1–R6 looks are references "a testar"; the owner's native CTVs (R7) stay low-motion, the motion version only adds blocks on the same layout.
- Cut/transcribe takes with the motor (`<PASTA_ESTUDIO>/motor`: ingest → tx (large-v3-turbo + script) → cut) instead of `transcribe_words.py`; frame compositor `compose.py` covers layouts A/B/C/N + overlays.
- Sound: the owner's library `<PASTA_ESTUDIO>/biblioteca/sfx/CATALOGO.md` first, HyperFrames bundled SFX second; levels from DESIGN-ESTETICA §8 (voice −14, music −24, master −14 LUFS).
- Never generate VO, b-roll or video with credits without quoting first (editor-de-video §1). Images: `gpt_image_2_5` medium 2k.
- Approved results become models in `<PASTA_ESTUDIO>/modelos/` (see CATALOGO.md there).

## Modes
- **Motion-only** (no face): script → VO → full animation (like templates/primos).
- **Hybrid "meio a meio"**: raw talking-head take → jump-cut → ~40% face / ~25% split (animation top, face bottom) / ~30% full animation; captions + overlays on the face (R6). Use `/avatar-motion-edit` scripts for jump-cut if available, or cut from whisper word gaps (> 0.25 s).
- **CTV upgrade**: keep the owner's CTV layout (comment hook, split proof, walkthrough, news card — R7) and add word-synced captions, label pop, counters, cursor taps, focus pulls.

## Pipeline (gate before rendering)
1. **Brief**: language, product/offer, duration (ads 15–30 s, organic 40–60 s), accent colour, CTA. Infer what's missing and say so.
2. **Script**: hook question/claim in ≤ 8 words → 3–5 beats with one concrete image each → payoff line → CTA. ≈ 2.4 words/s.
3. **VO**: Higgsfield `generate_audio_batch`, one request per phrase (`seed_audio`, voice "Elena" for PT-BR, or the owner's cloned voice). Then `scripts/build_vo.py` (trim + tight gaps + loudnorm) and `scripts/transcribe_words.py` → `words.json`. For a raw take: transcribe the cut file.
4. **Storyboard** table (see templates/primos/STORYBOARD.md): per scene t, VO, look (which ref), hero/motion, transition, SFX; plus the asset list with prompts and estimated credits. **Show it and wait for "aprovado"** unless o dono said to go straight through.
5. **Assets**: `generate_image_batch` (cutout template in asset-prompts.md) → `remove_background` per job; `generate_video_batch` b-roll (`kling3_0_turbo`, 9:16, 5 s; `seedance_2_5` with a reference for continuity). Build UI (phones, cards, buttons, steppers, calendars) in HTML, never as images.
6. **Build**: copy `templates/primos/gen.py` as the starting point; one `scene(...)` per beat, word times = `words.json` start − scene start. Keep the shared CSS/JS helpers (w(), line(), whip/blur in-out, cam push, dashed swoosh, burst). Vendor GSAP locally.
7. **Check**: `npx hyperframes lint` (0 errors) → `snapshot --at` the midpoint of every scene → tile with `scripts/contact_sheet.py` → LOOK: words inside 168–1330 px, no line wider than the frame, nothing covering a hero, keyword is the largest thing, one accent only, every scene has bg + hero + text + one moving element.
8. **Sound pass**: whooshes on every move (peak on the fastest frame, ≈0.25), textures on every event (≈0.45), riser tail ending on the 1–2 big turns + impact (≈0.55); music only under a face (≈0.12).
9. **Render**: `npx hyperframes render --quality delivery --output out/<slug>.mp4`; verify duration with ffprobe and `npx hyperframes audio out/<slug>.mp4 --json`; contact sheet of the final.
10. **Deliver** in PT-BR: file + duration, what was assumed, one suggestion (e.g., 2 hook variants = new first 3 s on the same body).

## Style rules (short)
- Two voices: Playfair Display italic 56–96 px for quiet words; Inter 800 (−0.04em) or Playfair bold italic 120–250 px for the ONE keyword per line, often in the accent or a black highlight box.
- Word reveal: opacity 0→1 + blur 12→0, 0.16 s, `power3.out`, on the word's timestamp; landed text stays still.
- Ground: light studio grey radial vignette (`#F7F7F7 → #E8E8E8 → #B9B9B9`) + faint grid + grain overlay (opacity .16, overlay blend, jittered every 2 frames); colour flood scenes in the accent for the emotional turn.
- Objects: B&W 3D cutouts with long soft shadows; footage inside circles / rounded cards / polaroids / phones; dashed rings, dashed boxes, dashed connectors, starbursts, curved swoosh bands.
- Motion: arrive slow (`expo.out`), leave fast (`power3.in`), 3–5 transition kinds per film (whip, blur swap, pan, colour flood, zoom-through, iris).

## Environment gotchas
- Claude's cloud sandbox cannot download Higgsfield CDN files, jsDelivr or Hugging Face models. Render inside the Higgsfield sandbox (`sandbox_exec`, `background:true, size:"xl"`) or on the owner's machine (`scripts/fetch_assets.sh`).
- `HYPERFRAMES_BROWSER_PATH` must point to a Chromium when `browser ensure` can't download.
- Higgsfield has no standalone SFX/music model: use HyperFrames' 19 bundled SFX or the owner's library.
