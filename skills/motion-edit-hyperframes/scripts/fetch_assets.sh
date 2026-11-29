#!/usr/bin/env bash
# usage: scripts/fetch_assets.sh templates/primos/data/assets.json <project_dir>
# Downloads every URL in assets.json into <project_dir>/assets/{vo,img,broll}, copies HyperFrames' bundled SFX and vendors GSAP.
set -euo pipefail
J=$1; D=$2; mkdir -p "$D"/assets/{vo,img,broll,sfx,vendor}
python3 - "$J" "$D" <<'PY'
import json,sys,subprocess,os
j=json.load(open(sys.argv[1])); d=sys.argv[2]
for grp,ext in (("vo","wav"),("img","png"),("broll","mp4")):
    for k,u in j.get(grp,{}).items():
        out=f"{d}/assets/{grp}/{k}.{ext}"
        if not os.path.exists(out): subprocess.run(["curl","-fsSL","-o",out,u],check=True); print("ok",out)
PY
cd "$D"; [ -d node_modules/hyperframes ] || npm i hyperframes gsap@3.14.2 --no-audit --no-fund
cp node_modules/hyperframes/dist/skills/media-use/audio/assets/sfx/*.mp3 assets/sfx/
cp node_modules/gsap/dist/gsap.min.js assets/vendor/
echo done
