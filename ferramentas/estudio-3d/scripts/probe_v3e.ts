import { S } from "../src/videos/jarra-dos-dragoes/story";
const [id, a, b, st] = process.argv.slice(2).map(Number); const o: string[] = [];
for (let f = a; f < b; f += st) { const n = S.raw(id - 1, f); o.push(`${f}:s${n.s.toFixed(2)} x+${n.px.toFixed(2)} x-${n.nx.toFixed(2)} y+${n.py.toFixed(2)} y-${n.ny.toFixed(2)}`); }
console.log(o.join(" | "));
