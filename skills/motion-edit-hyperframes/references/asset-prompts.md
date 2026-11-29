# Asset generation (Higgsfield) — prompts and settings that worked

Costs seen (Ultra plan): image `gpt_image_2_5` 0.25 cr · TTS `seed_audio` 0.3 cr/line · bg removal ~free/cheap · `kling3_0_turbo` 9:16 5 s clip — cheap, all 5 clips returned in < 1 min.

## Voice-over (generate_audio_batch, one request per phrase)
`model: seed_audio`, `voice_type: preset`, `voice_id: <ID_DA_VOZ>` (uma voz feminina PT-BR da biblioteca) speaks natural PT-BR. Batches > ~9 can hit 429 rate_limit — resubmit the failed index alone.

## 3D / B&W cutouts (generate_image_batch → remove_background on each job id)
Template: `<object>, 3D product render, fully grayscale monochrome, isolated on a plain flat light gray #EEEEEE background, soft contact shadow underneath, studio lighting from top left, high detail, no text`
Used: open vintage family photo album · realistic human brain sculpture (matte grey) · grandmother's house miniature diorama with swing on a tree (clay) · gift box with satin bow, lid slightly open with light coming out · two children's hands in a pinky promise (B&W studio photo) · two adult sisters hugging and laughing, waist-up, B&W editorial studio portrait (3:4).
Other R3/R4 style ideas: cash stack with band, sneakers, iPhone back, puppet master hand, man with binoculars on a chair in clouds, pencil, robot head, chess king, diamond on a column, retro TV.

## B-roll (generate_video_batch, `kling3_0_turbo`, aspect 9:16, duration 5)
Template: `<action with people>, <place>, <light>, nostalgic 35mm film look with soft grain, <camera move>, realistic`
Used: cousins running in grandma's backyard with laundry lines (golden hour, handheld follow) · kids in a blanket fort at night whispering with a flashlight · big Sunday family lunch at grandma's (slow push in) · two cousins scolded by a mum, trying not to laugh · two adult sisters laughing on a sofa while their kids play on the rug (slow dolly in).
Use `seedance_2_5` with a reference image when the same character/place must repeat across clips.

## Getting files into the render machine
Higgsfield CDN (`d8j0ntlcm91z4.cloudfront.net`) is BLOCKED from Claude's cloud sandbox. Either render inside the Higgsfield sandbox (`sandbox_exec`: has internet, ffmpeg, Node 22, faster-whisper, Playwright Chromium at `/ms-playwright/chromium-*/chrome-linux64/chrome`) or run on the owner's machine with `scripts/fetch_assets.sh`.
