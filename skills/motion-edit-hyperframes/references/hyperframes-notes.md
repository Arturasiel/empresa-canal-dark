# HyperFrames — what matters in practice (v0.8.185)

Official skills: `git clone --depth 1 https://github.com/heygen-com/hyperframes` → `skills/hyperframes/SKILL.md` (contract), `skills/hyperframes-cli`, `skills/media-use`, `skills/hyperframes-registry` (~450 ready blocks: `npx hyperframes catalog --json`). Install them for Claude Code with `npx hyperframes skills` or copy the folders into `.claude/skills/`.

## Setup
- Node 22+, FFmpeg. `npm i hyperframes gsap@3.14.2`.
- Chrome: `npx hyperframes browser ensure`; if the download is blocked, `export HYPERFRAMES_BROWSER_PATH=<any chromium/headless_shell>` (Claude sandbox: `/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell`; Higgsfield sandbox: `/ms-playwright/chromium-1243/chrome-linux64/chrome`).
- The scaffold loads GSAP from jsDelivr — blocked in sandboxes. Vendor it: `cp node_modules/gsap/dist/gsap.min.js assets/vendor/` and `<script src="assets/vendor/gsap.min.js">`.

## Contract (the rules that bit us)
- Every timed element: `class="clip" data-start data-duration` (seconds, local to its file). Root `data-duration` = video length.
- One paused GSAP timeline per composition: `window.__timelines["<data-composition-id>"] = tl`. Use `fromTo` (not `from`); add `immediateRender:false` to every later `fromTo` on the same target or its from-state leaks to t=0.
- Never tween `display/visibility` on a `.clip`; animate children. No `Math.random`, `Date.now`, `repeat:-1`, function-valued tween props that read layout.
- Scene files: everything inside `<template>`, root `<div id="root" data-composition-id="s1" …>`, scoped selectors `[data-composition-id="s1"] .w`. Host in index.html: `<div id="s1" data-composition-id="s1" data-composition-src="compositions/s1.html" data-start data-duration data-track-kind="graphics">`.
- `<video>` inside a scene: `muted playsinline` + its own `data-start/data-duration` (local); wrapper untimed. Animate the wrapper, never the video.
- Each `<audio>` needs `id` + `data-duration`, else overlapping-track warnings. `data-media-start` trims, `data-fade-in/out` fade.
- Bundled fonts resolve by name: Inter, Playfair Display, Montserrat, Oswald, Roboto, Poppins, EB Garamond, League Gothic… No emoji font: use SVG.

## Loop
`python3 gen.py` → `npx hyperframes lint` (0 errors) → `npx hyperframes snapshot --at t1,t2,…` (PNG in `.hyperframes/artifacts/snapshots/<id>/`) → look → fix → `npx hyperframes render --quality delivery --output out/x.mp4` (`draft` while iterating) → `ffprobe` duration + `npx hyperframes audio out/x.mp4 --json`.
- Render speed on 1–4 CPU (screenshot path): ~1.6 frames/s → a 47 s 1080×1920 film ≈ 10–15 min. In the Higgsfield sandbox run it with `background:true, size:"xl"` (a foreground XL sandbox shuts down and kills a nohup render).
- `npx hyperframes preview` opens Studio (editable timeline) — nice for the owner's editors to tweak by hand.
