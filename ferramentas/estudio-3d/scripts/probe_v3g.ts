import { S } from "../src/videos/jarra-dos-dragoes/story";
const [id, f] = process.argv.slice(2).map(Number); const d = S.describe(id, f), c = d.cam;
const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]); const n = (a: number[]) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const fw = n(sub(c.look, c.pos)), rt = n([-fw[2], 0, fw[0]]), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
const tv = Math.tan((c.fov * Math.PI) / 360), th = tv * 1080 / 1920;
for (const k of d.cards) { if (Math.abs(k.w / k.h - 0.6) > 0.01 && k.slot !== "horse") continue; const p = k.pos; const dd = sub(p, c.pos), z = dd[0] * fw[0] + dd[1] * fw[1] + dd[2] * fw[2]; const x = (dd[0] * rt[0] + dd[2] * rt[2]) / (z * th); console.log(k.slot, "pé x", x.toFixed(2), "meia-largura", (0.4 * k.size * 0.6 / (z * th)).toFixed(2)); }
console.log("cam", JSON.stringify(c), "raw", JSON.stringify(S.raw(id - 1, f)), "w", S.weight(id - 1, f));
