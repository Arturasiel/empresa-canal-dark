import { S as SJ } from "../src/videos/jarra-dos-dragoes/story";
import { S as SO } from "../src/videos/oleo-da-tempestade/story";
const [w, id, a, b, st] = process.argv.slice(2); const S = w === "j" ? SJ : SO;
const ang = (c0: any, c1: any) => { const u = c0.look.map((v: number, k: number) => v - c0.pos[k]), v = c1.look.map((x: number, k: number) => x - c1.pos[k]); const l = Math.hypot(...u) * Math.hypot(...v); return (Math.acos(Math.min(1, u.reduce((s: number, x: number, k: number) => s + x * v[k], 0) / l)) * 180) / Math.PI; };
const out: string[] = [];
for (let f = +a; f < +b; f += +(st ?? 10)) { const c0 = S.R.camAt(+id, f), c1 = S.describe(+id, f).cam; out.push(`${f}:${(c1.fov / c0.fov).toFixed(2)}/${ang(c0, c1).toFixed(0)}`); }
console.log(out.join(" "));
