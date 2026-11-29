// QA v3: correção da guarda por plano (fov e ângulo do olhar entre câmera crua e corrigida). node out/v3/probe_<x>.cjs
import { S as SJ, TOTAL as TJ } from "../src/videos/jarra-dos-dragoes/story";
import { S as SO, TOTAL as TO } from "../src/videos/oleo-da-tempestade/story";
const which = process.argv[2] ?? "j";
const S = which === "j" ? SJ : SO, T = which === "j" ? TJ : TO;
const ang = (a: number[], b: number[], c: number[], d: number[]) => { const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; const l = Math.hypot(...u) * Math.hypot(...v); return (Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / l))) * 180) / Math.PI; };
const bnd = S.bounds as number[];
for (let i = 0; i < bnd.length - 1; i++) {
  let mf = 1, ma = 0, at = -1, af = -1, jump = 0, jf = -1, prev: number | null = null;
  for (let f = bnd[i]; f < bnd[i + 1]; f++) {
    const c0 = S.R.camAt(i + 1, f), c1 = S.describe(i + 1, f).cam;
    const r = c1.fov / c0.fov, a = ang(c0.look, c0.pos, c1.look, c1.pos);
    if (r > mf) { mf = r; af = f; } if (a > ma) { ma = a; at = f; }
    const g = a + (r - 1) * 30; if (prev !== null && Math.abs(g - prev) > jump) { jump = Math.abs(g - prev); jf = f; } prev = g;
  }
  console.log(`P${i + 1} ${bnd[i]}-${bnd[i + 1]}  fov×${mf.toFixed(2)}@${af}  ang ${ma.toFixed(1)}°@${at}  salto ${jump.toFixed(2)}@${jf}`);
}
void T;
