import { S } from "../src/videos/oleo-da-tempestade/story";
const [id, a, b] = process.argv.slice(2).map(Number);
for (let f = a; f < b; f++) { const c0 = S.R.camAt(id, f), c1 = S.describe(id, f).cam; console.log(f, S.weight(id - 1, f).toFixed(2), JSON.stringify(S.raw(id - 1, f)), c0.look.map((v) => v.toFixed(2)).join(","), c1.look.map((v) => v.toFixed(2)).join(","), c1.fov.toFixed(1)); }
