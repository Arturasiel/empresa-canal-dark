import { H } from "../src/videos/roy3d/terrain";
const [x0, z0, dx, dz, n] = process.argv.slice(2).map(Number);
console.log(Array.from({ length: n }, (_, i) => `${i}:${H(x0 + dx * i, z0 + dz * i).toFixed(1)}`).join(" "));
