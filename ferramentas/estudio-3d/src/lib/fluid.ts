// v4 "FLUIDEZ" (04/11/2026) · SÓ ADIÇÃO. Feedback do dono: "muito tique, reboliço". Medido (scripts/fluidez.py):
// a referência move a câmera em sinos longos (0 -> pico -> 0 em 40–70 q, jerk ~0,8) e segura parada entre eles;
// nós tínhamos jerk 3x maior, degraus de pose de 1 q em toda palavra e chicote em 9 de 14 emendas.
// Este kit troca DEGRAU por EASE, mantendo as mesmas assinaturas do v3 (dá pra importar "como" a versão antiga):
//   keyedS  = keyed com interpolação (números e braços em ease; olhos/boca/sobrancelha ainda trocam no quadro da chave)
//   performS = atuação por frase (beat a cada ≥ 20 q), braços atrasados do tronco (overlap), mola leve, respiração contínua
//   gearS   = marcha suave (sobe em 10 q, desce em 16 q, ×1,6 em vez de ×2,5 com degrau)
//   smoothCam = filtro gaussiano da câmera final de cada plano (σ q): mata degraus de guarda, keysV curtos e ruído
//   noise1  = ruído suave (soma de senos incomensuráveis) para luz, chama, fumaça, tecido
import { keysV, Move } from "./cam";
import { hash, smooth, blinkLid, lagged } from "./acting";
import type { Key } from "./acting";
import type { Pose, Mouth } from "./toonchar";
import type { V3 } from "./rig";
import type { CardSpec } from "./card";

/** ruído suave em [-1, 1] (sem degrau, derivada contínua); `rate` ~ ciclos por segundo a 30 fps */
export const noise1 = (f: number, seed = 0, rate = 0.5) => {
  const t = (f / 30) * rate * Math.PI * 2;
  return (Math.sin(t + seed * 1.7) * 0.5 + Math.sin(t * 1.618 + seed * 2.9) * 0.3 + Math.sin(t * 2.71 + seed * 4.1) * 0.2);
};
const ease = (x: number) => smooth(x);
/** ease com leve overshoot (assentamento): 0 -> ~1,05 -> 1 */
export const easeBack = (x: number, os = 0.06) => { if (x <= 0) return 0; if (x >= 1.5) return 1; if (x < 1) { const u = smooth(x); return u * (1 + os * Math.sin(u * Math.PI * 0.5) ** 2); } return 1 + os * Math.cos(((x - 1) / 0.5) * Math.PI * 0.5); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const NUM: (keyof Pose)[] = ["lean", "sq", "tilt", "hx", "hy", "look", "sweat", "hatDy", "blush", "dust", "wet", "olk"];

/** keyed com ease: números e braços interpolam em `E` q (smoothstep); campos discretos trocam no quadro da chave */
export const keyedS = <P extends object>(f: number, base: P, keys: Key<P>[], E = 8): P => {
  let p: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [kf, d] of [...keys].sort((a, b) => a[0] - b[0])) {
    if (f < kf) break;
    const u = ease((f - kf + 1) / E);
    const q: Record<string, unknown> = { ...p };
    for (const [k, v] of Object.entries(d as Record<string, unknown>)) {
      const cur = p[k];
      if (typeof v === "number" && typeof cur === "number" && (NUM as string[]).includes(k)) q[k] = lerp(cur, v, u);
      else if (Array.isArray(v) && Array.isArray(cur)) q[k] = (v as number[]).map((x, i) => lerp((cur as number[])[i], x, k === "aR" || k === "aL" ? easeBack((f - kf + 1) / E, 0.05) : u));
      else q[k] = v;
    }
    p = q;
  }
  return p as P;
};

/** atuação fluida: beat por FRASE (palavra que começa ≥ gap q depois do último beat). Cada beat leva o corpo a um alvo
 *  novo em E q de ease; o tronco/cabeça vai primeiro, os braços seguem 3 q depois (overlap) com assentamento,
 *  o chapéu atrasa com mola. Respiração e deriva da cabeça são contínuas. Expressão troca só a cada 2 beats. */
export const performS = (f: number, a: number, b: number, p: Pose, WF: number[], seed: number,
  o: { gap?: number; amp?: number; lock?: boolean; hat?: number; still?: boolean; face?: boolean; E?: number } = {}): Pose => {
  if (f < a || f >= b) return p;
  const gap = Math.max(18, (o.gap ?? 7) * 3), amp = o.amp ?? 1, E = o.E ?? 12;
  const beats: number[] = [];
  let last = -1e9;
  for (const w of WF) { if (w < a) continue; if (w > f + 1) break; if (w - last >= gap) { last = w; beats.push(w); } }
  if (!beats.length || f - beats[beats.length - 1] > 3 * gap) { const s0 = beats.length ? beats[beats.length - 1] : a; for (let g = s0 + 2 * gap; g <= f; g += 2 * gap) beats.push(g); }
  const target = (k: number) => {
    if (k < 0) return { aR: [0, 0], aL: [0, 0], tilt: 0, look: 0 };
    const r = hash(k, seed), sg = k % 2 ? -1 : 1, kind = (k + seed) % 3;
    return {
      aR: kind !== 1 ? [sg * (18 + 16 * r) * amp, (r - 0.5) * 30 * amp] : [sg * 6 * amp, 0],
      aL: kind !== 0 ? [-sg * (16 + 14 * r) * amp, (0.5 - r) * 26 * amp] : [-sg * 5 * amp, 0],
      tilt: sg * (3 + 2 * r) * amp, look: r < 0.5 ? -1 : 1,
    };
  };
  const q: Pose = { ...p };
  const K = beats.length - 1;
  if (K >= 0) {
    const t = f - beats[K];
    const A = target(K - 1), B = target(K);
    const uT = ease(t / E), uA = easeBack((t - 3) / E, 0.07);
    q.tilt = p.tilt + lerp(A.tilt, B.tilt, uT);
    if (!o.lock) {
      q.aR = [p.aR[0] + lerp(A.aR[0], B.aR[0], uA), p.aR[1] + lerp(A.aR[1], B.aR[1], uA)];
      q.aL = [p.aL[0] + lerp(A.aL[0], B.aL[0], uA), p.aL[1] + lerp(A.aL[1], B.aL[1], uA)];
    }
    if (p.eyes === "dot" || p.eyes === "side" || p.eyes === "glance") q.look = p.look * 0 + lerp(A.look, B.look, ease(t / 6)) * 0.9 + (p.look ?? 0) * 0.1;
    // expressão: só nos beats pares, troca no meio do movimento do tronco
    if (o.face !== false && K % 2 === 0 && t >= E / 2 && t < E / 2 + 40) {
      const M: Record<string, Mouth> = { flat: "wavy", smirk: "smile", smile: "grin", frown: "flat", wavy: "flat", grin: "smirk", teeth: "wavy" };
      if (M[p.mouth]) q.mouth = M[p.mouth];
      if (p.brows === "n") q.brows = "raise";
    }
    // antecipação suave no beat (agacha 2 % e volta em 10 q, sem quadro único)
    q.sq = (q.sq ?? 1) * (1 - 0.02 * Math.min(1, amp) * Math.sin(Math.PI * Math.max(0, Math.min(1, t / 10))));
    if (o.hat !== 0) { const hk: [number, number][] = [[-1e9, 0]]; for (const w of beats.slice(-3)) hk.push([w, 0], [w + 3, -6 * (o.hat ?? 1)], [w + 7, 0]); q.hatDy = (p.hatDy ?? 0) + (p.hatDy ? 0 : lagged(f, hk, 2, 12, 0.4)); }
  }
  // respiração contínua + deriva da cabeça
  q.sq = (q.sq ?? 1) * (1 + 0.010 * Math.sin((f / 30) * Math.PI * 2 * 0.32 + seed));
  if (!o.still) q.hx = p.hx + 5 * noise1(f, seed, 0.18);
  const lid = blinkLid(f, a, b, "calm", seed);
  if (lid && (q.eyes === "dot" || q.eyes === "side" || q.eyes === "glance" || q.eyes === "small" || q.eyes === "up")) q.eyes = lid;
  return q;
};

/** marcha suave: deriva `base` %/q de a até b; em fG sobe para base·k em 10 q, segura `hold` q e desce em 16 q */
export const gearS = (a: number, b: number, base: number, fG: number, k = 1.6, hold = 11, _fall = 4): Move[] => [
  keysV("z", [[a - 10, 0], [a + 14, base], [b, base]]),
  keysV("z", [[fG - 10, 0], [fG, base * (k - 1)], [fG + hold, base * (k - 1)], [fG + hold + 16, 0]]),
];

type CamT = { pos: V3; look: V3; fov: number; roll: number };
/** filtro gaussiano da câmera final (depois da guarda) de cada plano. σ em quadros. */
export function smoothCam<D extends { cam: CamT }>(describe: (id: number, f: number) => D, total: number, sigma = 5) {
  const R = Math.ceil(sigma * 2.5), W: number[] = [];
  for (let k = -R; k <= R; k++) W.push(Math.exp(-(k * k) / (2 * sigma * sigma)));
  const sw = W.reduce((x, y) => x + y, 0);
  const cache = new Map<string, CamT>();
  const camOf = (id: number, f: number) => {
    const g = Math.max(0, Math.min(total - 1, f)), key = id + ":" + g;
    let c = cache.get(key); if (!c) { c = describe(id, g).cam; if (cache.size > 6000) cache.clear(); cache.set(key, c); }
    return c;
  };
  return (id: number, f: number): D => {
    const d = describe(id, f);
    const pos: V3 = [0, 0, 0], look: V3 = [0, 0, 0]; let fov = 0, roll = 0;
    for (let k = -R; k <= R; k++) {
      const c = k === 0 ? d.cam : camOf(id, f + k), w = W[k + R] / sw;
      for (let i = 0; i < 3; i++) { pos[i] += c.pos[i] * w; look[i] += c.look[i] * w; }
      fov += c.fov * w; roll += c.roll * w;
    }
    d.cam = { pos, look, fov, roll };
    return d;
  };
}

// ---------------------------------------------------------------- ambiente vivo (cartões)
const puffDraw = (col: string) => (g: CanvasRenderingContext2D) => { const gr = g.createRadialGradient(128, 128, 6, 128, 128, 124); gr.addColorStop(0, col.replace("A", "0.85")); gr.addColorStop(0.55, col.replace("A", "0.35")); gr.addColorStop(1, col.replace("A", "0")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const SMOKE = puffDraw("rgba(214,206,196,A)"), MOTE = puffDraw("rgba(255,236,190,A)"), SHADOW = puffDraw("rgba(10,8,14,A)"), POOL = puffDraw("rgba(255,190,110,A)"), MOON = puffDraw("rgba(170,200,255,A)");
/** fumaça de incenso: fio de puffs que sobem 1,4 m em ~4 s, crescem, derivam de lado e somem (ciclo contínuo) */
export const incense = (slot: string, pos: V3, f: number, n = 9, scale = 1, op = 0.4): CardSpec[] => {
  const out: CardSpec[] = [], T = 120;
  for (let i = 0; i < n; i++) {
    const t = ((f + (i * T) / n) % T) / T, ph = i * 2.3;
    const x = pos[0] + scale * (0.05 * Math.sin(t * 5 + ph) + 0.12 * t * t * Math.sin(ph)), y = pos[1] + scale * 1.4 * t, z = pos[2] + scale * 0.04 * Math.cos(t * 4 + ph);
    out.push({ slot: slot + i, key: "smoke", w: 256, h: 256, draw: SMOKE, pos: [x, y, z], size: scale * (0.06 + 0.32 * t), anchor: 0.5, face: "bill", soft: true, opacity: op * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * 0.3) });
  }
  return out;
};
/** poeira na luz: partículas que flutuam devagar dentro de uma caixa (centro c, meia-extensão e), brilho que respira */
export const motes = (slot: string, c: V3, e: V3, f: number, n = 14, op = 0.55, size = 0.035): CardSpec[] => {
  const out: CardSpec[] = [];
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, 11), h2 = hash(i, 23), h3 = hash(i, 37);
    const x = c[0] + e[0] * noise1(f + i * 97, i, 0.05), y = c[1] + e[1] * noise1(f + i * 53, i + 5, 0.04), z = c[2] + e[2] * (h3 * 2 - 1);
    out.push({ slot: slot + i, key: "mote", w: 256, h: 256, draw: MOTE, pos: [x, y, z], size: size * (0.7 + 0.6 * h1), anchor: 0.5, face: "bill", soft: true, opacity: op * (0.55 + 0.45 * noise1(f, i * 3 + h2, 0.3)) });
  }
  return out;
};
/** raio de luz (luar pela janela): cartão "fixed" com rotação [rx, ry, rz], claro em cima e sumindo embaixo,
 *  bordas suaves; opacidade respira devagar. pos = pé do raio (anchor 1). */
export const ray = (slot: string, pos: V3, size: number, rot: [number, number, number], f: number, op = 0.12, seed = 0, col = "190,215,255"): CardSpec =>
  ({ slot, key: "ray" + col, w: 420, h: 1024, draw: (g) => { const W = g.canvas.width, Hh = g.canvas.height; const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, `rgba(${col},0.95)`); gr.addColorStop(0.6, `rgba(${col},0.35)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = "destination-in"; const gx = g.createLinearGradient(0, 0, W, 0); gx.addColorStop(0, "rgba(0,0,0,0)"); gx.addColorStop(0.3, "rgba(0,0,0,1)"); gx.addColorStop(0.7, "rgba(0,0,0,1)"); gx.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gx; g.fillRect(0, 0, W, Hh); g.globalCompositeOperation = "source-over"; },
    pos, size, anchor: 1, face: "fixed", rot, soft: true, opacity: op * (0.75 + 0.25 * noise1(f, seed, 0.12)) });
/** poça de luz quente no chão sob lanterna/braseiro, respirando com a chama */
export const pool = (slot: string, pos: V3, size: number, f: number, op = 0.22, seed = 0): CardSpec =>
  ({ slot, key: "pool", w: 256, h: 256, draw: POOL, pos, size: size * (1 + 0.03 * noise1(f, seed, 0.9)), face: "flat", soft: true, opacity: op * (0.7 + 0.3 * noise1(f, seed + 3, 1.1)) });
/** luar no chão (mancha azulada) */
export const moonPool = (slot: string, pos: V3, size: number, op = 0.16): CardSpec => ({ slot, key: "moonp", w: 256, h: 256, draw: MOON, pos, size, face: "flat", soft: true, opacity: op });
/** sombra projetada de um personagem-cartão no chão: elipse escura que se alonga e mexe com a chama (luz `from`) */
export const castShadow = (c: CardSpec, f: number, from: V3 | null, seed = 0, op = 0.42): CardSpec => {
  const h = c.size, n = noise1(f, seed, 0.9) * 0.06 + noise1(f, seed + 7, 2.1) * 0.03;
  let dx = 0.12 * h, dz = 0.08 * h;
  if (from) { const vx = c.pos[0] - from[0], vz = c.pos[2] - from[2], l = Math.hypot(vx, vz) || 1; dx = (vx / l) * 0.22 * h; dz = (vz / l) * 0.22 * h; }
  return { slot: "sh_" + c.slot, key: "shadow", w: 256, h: 256, draw: SHADOW, pos: [c.pos[0] + dx * (1 + n * 3), c.pos[1] + 0.012, c.pos[2] + dz * (1 + n * 3)], size: 0.62 * h * (1 + n), face: "flat", soft: true, opacity: op * (0.9 + n), order: -1 };
};
