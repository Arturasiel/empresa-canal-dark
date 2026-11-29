import { S } from "../src/videos/jarra-dos-dragoes/story";
const [id, f] = process.argv.slice(2).map(Number); const c = S.R.camAt(id, f);
const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]); const n = (a: number[]) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const fw = n(sub(c.look, c.pos)), rt = n([-fw[2], 0, fw[0]]), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]];
const tv = Math.tan((c.fov * Math.PI) / 360), th = tv * 1080 / 1920;
const P = (p: number[]) => { const d = sub(p, c.pos), z = d[0] * fw[0] + d[1] * fw[1] + d[2] * fw[2]; return [(d[0] * rt[0] + d[2] * rt[2]) / (z * th), (d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) / (z * tv)].map((v) => v.toFixed(2)).join(","); };
const out: string[] = [];
for (let x = -1; x <= 3.01; x += 0.5) for (let z = -0.5; z <= 4.01; z += 0.5) { const a = P([x - 0.37, 0.18, z]), b = P([x + 0.37, 2.0, z]); const [x0, y0] = a.split(",").map(Number), [x1, y1] = b.split(",").map(Number); if (Math.min(x0, x1) > -0.85 && Math.max(x0, x1) < 0.85 && Math.min(y0, y1) > -0.93 && Math.max(y0, y1) < 0.9 && Math.hypot(x, z) > 1.3) out.push(`(${x},${z})`); }
console.log(out.join(" "));
