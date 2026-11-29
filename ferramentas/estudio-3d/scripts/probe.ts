// QA probe: prints camera of shot/frame pairs (node, bundled with esbuild). Usage: node out/probe.cjs id f id f ...
import { camAt, SHOTS } from "../src/videos/roy3d/story";
import { H } from "../src/videos/roy3d/terrain";
const a = process.argv.slice(2).map(Number);
for (let i = 0; i < a.length; i += 2) { const c = camAt(a[i], a[i + 1]); console.log(a[i], a[i + 1], c.pos.map((v) => v.toFixed(2)).join(","), "->", c.look.map((v) => v.toFixed(2)).join(","), "fov", c.fov.toFixed(1), "H", H(c.pos[0], c.pos[2]).toFixed(2)); }
void SHOTS;
