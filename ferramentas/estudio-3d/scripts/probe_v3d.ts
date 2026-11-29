import { S } from "../src/videos/jarra-dos-dragoes/story";
const [id, ...fs] = process.argv.slice(2).map(Number);
for (const f of fs) { const d = S.describe(id, f); const c = d.cam; console.log(f, "pos", c.pos.map((v) => v.toFixed(2)).join(","), "look", c.look.map((v) => v.toFixed(2)).join(","), "fov", c.fov.toFixed(1), "raw", JSON.stringify(S.raw(id - 1, f)), "w", S.weight(id - 1, f), d.cards.filter((k) => k.slot === "zhang").map((k) => JSON.stringify([k.pos, k.size, k.w, k.h, k.anchor])).join()); }
