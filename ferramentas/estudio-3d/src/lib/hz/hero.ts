// CANAL_D · universo visual (16/11/2026). Herói "HEROI" + coadjuvantes + versão 1ª pessoa, como CARTÃO no mundo 3D.
// HEROI = stickman de cabeça preta redonda grande, olhos brancos expressivos (pálpebra = recorte preto), cabelo de anime
// em 5 tufos (porte do animeHairTufts do aitrends rig2d.js, com wind/bristle), corpo de traço preto grosso,
// moletom LARANJA #F08A24 (cor do CANAL_A, decisão do dono 16/11) com o logo "Z" no peito (círculo branco, Z laranja),
// manga POR CIMA do braço até o punho, jeans e tênis brancos. Outra cor: { ...HEROI, top, topSh, zLogo }.
// Espaço de desenho 600 x 1000, sola em y = 975 (igual ao toonchar: anchor 1 no pé, size 1.7 m).
// API estável: ver README.md desta pasta. Mudou a API? Atualize o README.
import * as THREE from "three";
import { Pen, P2, limb2, rad, CardSpec } from "../card";

export const INK = "#16120e";
export const HEAD = "#141317";
export const ORANGE = "#F08A24", ORANGE_SH = "#C2661A";                     // cor padrão do herói (16/11)
export const PETROL = "#1f9aa8", PETROL_SH = "#167480", PETROL_DK = "#0f5761"; // cor antiga (v1), ainda disponível
export const JEANS = "#3d5f8f", JEANS_SH = "#2c4670";
export const SNEAKER = "#f6f4ee", SOLE = "#c9c6bd";
const WHITE = "#f7f7f2", MOUTH_IN = "#5a1622", TONGUE = "#e0606e", SHEEN = "rgba(150,172,232,";
type V3 = [number, number, number];

// ------------------------------------------------------------------ tipos
export type HzEyes = "n" | "wide" | "OO" | "blank" | "smug" | "half" | "angry" | "sad" | "happy" | "shut" | "line" | "squint" | "genius";
export type HzMouth = "flat" | "tiny" | "smile" | "smirk" | "grin" | "o" | "open" | "shout" | "drop" | "frown" | "wavy" | "sing" | "teeth";
export type HzHand = "ball" | "open" | "point" | "fist" | "thumb" | "hold";
export type HzProp = "none" | "phone" | "pencil" | "paper" | "mic" | "book" | "notepad" | "briefcase" | "clipboard" // notepad = caderninho do fiado (elenco)
  | "pasta" | "pastaAberta" | "tablet";          // 002 (hz-qi): pasta vermelha URGENTE fechada/aberta, tablet aceso (Doutora Celeste)
export type HzPose = {
  lean: number; sq: number; tilt: number; hx: number; hy: number; turn: number;   // turn −1..1 = rosto vira (3/4)
  aL: [number, number]; aR: [number, number];   // [ombro, cotovelo] em graus a partir de "pra baixo" (+ = pra fora), igual limb2
  tL?: P2; tR?: P2;                             // alvo da mão (IK, px do cartão): se existe, ignora aL/aR
  hL: HzHand; hR: HzHand; pL: HzProp; pR: HzProp; rotL?: number; rotR?: number; // giro extra da mão/prop (graus)
  legs: "stand" | "walk" | "run" | "sit" | "none"; ph: number;
  eyes: HzEyes; look: number; lookY: number; mouth: HzMouth;
  wind: number; bristle: number;                // cabelo: vento −1..1, arrepio 0..1 (susto)
  blush: number; sweat: number; shock: number;  // vergonha, suor 0–3, risquinhos de susto 0..1
  glow: number;                                 // brilho ciano nos olhos (QI / poder) 0..1
  back: boolean; olk?: number; rim?: number;    // de costas · peso do contorno · rim light na silhueta (0..1, fundo escuro)
  over?: "L" | "R" | "LR";                   // braço desenhado POR CIMA da cabeça (microfone na boca, mão no rosto)
  tears?: number;                               // lágrimas 0..1 (choro; com eyes "happy" = chorando de alegria)
};
export type HzHair = "tufts" | "short" | "bun" | "curly" | "bald" | "side" | "pony" | "mane"; // mane = juba (Leão), cor em hairCol
export type HzOutfit = "hoodie" | "tee" | "blazer";
export type HzLook = {
  id: string; outfit: HzOutfit; hair: HzHair; top: string; topSh: string; pants: string; pantsSh: string; shoe: string;
  glasses?: boolean; tie?: string; shirt?: string; logo?: string; hairScale?: number; headR?: number;
  zLogo?: boolean | string;                     // logo do canal no peito: true = Z na cor do moletom; string = cor do Z
  hairCol?: string;                             // cor da juba (hair "mane")
  deco?: HzDeco;                                // acessórios do elenco (lib/hz/elenco.ts): avental, bigode, boné, gravata, crachá, corrente...
};
/** ganchos de desenho por personagem (o id do HzLook já entra na chave do cache) */
export type HzDeco = {
  behind?: (p: Pen, P: HzPose) => void;                        // atrás de tudo (rabo do Leão)
  torso?: (p: Pen, P: HzPose) => void;                         // por cima do tronco/pernas, ANTES dos braços (avental, saia, crachá, corrente)
  head?: (p: Pen, P: HzPose, hc: P2, r: number) => void;       // por cima da cabeça pronta (boné, bigode, lápis); trate P.back
};

export const HZ_BASE: HzPose = {
  lean: 0, sq: 1, tilt: 0, hx: 0, hy: 0, turn: 0, aL: [12, 8], aR: [12, 8], hL: "ball", hR: "ball", pL: "none", pR: "none",
  legs: "stand", ph: 0, eyes: "n", look: 0, lookY: 0, mouth: "flat", wind: 0, bristle: 0, blush: 0, sweat: 0, shock: 0, glow: 0, back: false,
};
export const hzPose = (d: Partial<HzPose>): HzPose => ({ ...HZ_BASE, ...d });

/** O herói. */
export const HEROI: HzLook = { id: "hz2", outfit: "hoodie", hair: "tufts", top: ORANGE, topSh: ORANGE_SH, pants: JEANS, pantsSh: JEANS_SH, shoe: SNEAKER, zLogo: true };

/** Poses/expressões principais do HEROI (partials: combine com hzPose ou keyedS). */
export const HZ_POSE = {
  neutro: hzPose({ eyes: "n", mouth: "flat", aL: [12, 8], aR: [12, 8] }),
  susto: hzPose({ eyes: "OO", mouth: "shout", tL: [128, 352], tR: [472, 352], hL: "open", hR: "open", rotL: 25, rotR: -25, bristle: 1, sweat: 1, shock: 1, sq: 1.04, lean: -3 }),
  convencido: hzPose({ eyes: "smug", mouth: "smirk", look: 0.6, tilt: -6, lean: -2, aL: [40, -112], hL: "fist", tR: [438, 336], hR: "point", rotR: -35 }),
  vergonha: hzPose({ eyes: "sad", mouth: "wavy", lookY: 1, look: -0.4, blush: 1, sweat: 1, tilt: 8, hy: 10, sq: 0.97, tL: [318, 660], tR: [284, 664], hL: "ball", hR: "ball" }),
  cantando: hzPose({ eyes: "shut", mouth: "sing", tilt: -8, lean: -3, aL: [104, 26], hL: "open", tR: [318, 470], hR: "fist", pR: "mic", rotR: -8, over: "R", wind: 0.4 }),
  choque: hzPose({ eyes: "blank", mouth: "drop", aL: [6, 0], aR: [6, 0], bristle: 0.55, shock: 1, sq: 0.985 }),
  // extras úteis
  pensa: hzPose({ eyes: "half", mouth: "flat", look: -0.7, lookY: -0.6, tilt: 5, tR: [322, 438], hR: "fist", over: "R", tL: [330, 600], hL: "ball" }),
  comemora: hzPose({ eyes: "happy", mouth: "grin", aL: [160, 8], aR: [160, 8], hL: "fist", hR: "fist", sq: 1.04, bristle: 0.3 }),
  aponta: hzPose({ eyes: "n", mouth: "open", aR: [86, 4], hR: "point", lean: 2 }),
  genio: hzPose({ eyes: "genius", glow: 1, mouth: "smirk", tilt: -5, tR: [438, 336], hR: "point", rotR: -35, aL: [40, -112], hL: "fist", bristle: 0.35 }),
  celular: hzPose({ eyes: "n", lookY: 0.8, look: 0.3, mouth: "flat", tilt: 6, tR: [352, 610], hR: "hold", pR: "phone", tL: [262, 640], hL: "ball" }),
} as const;

// ------------------------------------------------------------------ util
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const q = (x: number, s: number) => Math.round(x / s) * s;
/** quantiza a pose (cache de textura: chaves iguais = 1 desenho só) */
export const hzQ = (P: HzPose): HzPose => ({
  ...P, lean: q(P.lean, 0.5), sq: q(P.sq, 0.0025), tilt: q(P.tilt, 0.5), hx: Math.round(P.hx), hy: Math.round(P.hy), turn: q(P.turn, 0.05),
  aL: [Math.round(P.aL[0]), Math.round(P.aL[1])], aR: [Math.round(P.aR[0]), Math.round(P.aR[1])],
  tL: P.tL ? [Math.round(P.tL[0] / 2) * 2, Math.round(P.tL[1] / 2) * 2] : undefined, tR: P.tR ? [Math.round(P.tR[0] / 2) * 2, Math.round(P.tR[1] / 2) * 2] : undefined,
  ph: q(P.ph, 1 / 16), look: q(P.look, 0.1), lookY: q(P.lookY, 0.1), wind: q(P.wind, 0.05), bristle: q(P.bristle, 0.05),
  blush: q(P.blush, 0.1), sweat: Math.round(P.sweat), shock: q(P.shock, 0.25), glow: q(P.glow, 0.1), rotL: P.rotL === undefined ? undefined : Math.round(P.rotL), rotR: P.rotR === undefined ? undefined : Math.round(P.rotR),
});
export const hzKey = (L: HzLook, P: HzPose) => L.id + JSON.stringify(P);
/** vento contínuo do cabelo (idle): soma de senos, quantizado no hzQ */
export const hzWind = (f: number, seed = 0, amp = 0.35) => amp * (Math.sin(f * 0.11 + seed) * 0.6 + Math.sin(f * 0.177 + seed * 2.3) * 0.4);

/** IK de 2 ossos: devolve [a1, a2] (convenção limb2) com o cotovelo pra fora */
export const hzIK = (o: P2, t: P2, side: number, l1 = 100, l2 = 96): [number, number] => {
  const lx = (t[0] - o[0]) * side, ly = t[1] - o[1];
  const d = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - 0.5, Math.hypot(lx, ly)));
  const base = Math.atan2(lx, ly), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const a1 = base + c, ex = Math.sin(a1) * l1, ey = Math.cos(a1) * l1;
  const a2 = Math.atan2(lx - ex, ly - ey) - a1;
  return [(a1 * 180) / Math.PI, (a2 * 180) / Math.PI];
};

// ------------------------------------------------------------------ cabelo (porte do animeHairTufts / rig2d.js)
// tufo = [ângulo da ponta (graus, 0 = direita, 90 = cima), comprimento (×r), dobra (graus)]
const TUFTS = [[190, 1.30, -26], [148, 1.52, -14], [106, 1.62, 6], [64, 1.50, 18], [20, 1.28, 28]];
const VALLEY = [208, 170, 127, 85, 42, -4];
const SHORT = [[178, 1.14, -20], [146, 1.24, -16], [118, 1.28, -10], [90, 1.3, 4], [62, 1.26, 14], [34, 1.16, 22]];
const SHORT_V = [196, 162, 132, 104, 76, 48, 18];
const tuftPath = (g: CanvasRenderingContext2D, hx: number, hy: number, r: number, wind: number, br: number, tufts = TUFTS, valleys = VALLEY) => {
  const P = (deg: number, k: number): P2 => [hx + Math.cos((deg * Math.PI) / 180) * k * r, hy - Math.sin((deg * Math.PI) / 180) * k * r];
  g.beginPath(); const s = P(valleys[0], 0.9); g.moveTo(s[0], s[1]);
  tufts.forEach(([a, L, bend], i) => {
    const v0 = valleys[i], v1 = valleys[i + 1], len = L + br * 0.3, ta = a + bend * (1 - br * 0.6) - (a - 90) * br * 0.12, sw = wind * 0.16 * Math.sin(i * 1.7 + 0.5) + wind * 0.08;
    const tip = P(ta, len); tip[0] += sw * r * (0.6 + 0.4 * (L - 1.2));
    const c1 = P((v0 + a) / 2 + bend * 0.2, (1.04 + len) / 2 + 0.16), c2 = P((a + v1) / 2 + bend * 0.6, (1.04 + len) / 2 - 0.02);
    const p0 = P(v0, 1.02), p1 = P(v1, 1.02);
    g.lineTo(p0[0], p0[1]); g.quadraticCurveTo(c1[0], c1[1], tip[0], tip[1]); g.quadraticCurveTo(c2[0], c2[1], p1[0], p1[1]);
  });
  const e = P(valleys[valleys.length - 1], 0.9); g.lineTo(e[0], e[1]); g.closePath();
};
const tuftSheen = (g: CanvasRenderingContext2D, hx: number, hy: number, r: number, wind: number, br: number) => {
  const P = (deg: number, k: number): P2 => [hx + Math.cos((deg * Math.PI) / 180) * k * r, hy - Math.sin((deg * Math.PI) / 180) * k * r];
  g.save(); g.lineCap = "round";
  TUFTS.forEach(([a, L, bend], i) => { if (i === 0 || i === 4) return; const len = L + br * 0.3, ta = a + bend * (1 - br * 0.6);
    const p0 = P(a - 6, 1.1), c = P(a + bend * 0.4 - 4, 1.0 + (len - 1) * 0.55), t = P(ta, 1 + (len - 1) * 0.8); t[0] += wind * 0.1 * r;
    g.strokeStyle = SHEEN + "0.34)"; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(c[0], c[1], t[0], t[1]); g.stroke(); });
  g.strokeStyle = SHEEN + "0.26)"; g.lineWidth = r * 0.07; g.beginPath(); g.arc(hx, hy, r * 0.84, Math.PI * 1.18, Math.PI * 1.42); g.stroke();
  g.restore();
};

/** cabelo de cada coadjuvante (atrás = antes da cabeça; frente = depois) */
const hairBack = (p: Pen, L: HzLook, hx: number, hy: number, r: number, P: HzPose) => {
  const g = p.g;
  if (L.hair === "tufts" || L.hair === "short") { g.fillStyle = HEAD; tuftPath(g, hx, hy, r * (L.hairScale ?? 1), P.wind, P.bristle, L.hair === "short" ? SHORT : TUFTS, L.hair === "short" ? SHORT_V : VALLEY); g.lineWidth = 12 * p.k; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.fill();
    if (P.rim) { g.save(); g.strokeStyle = `rgba(150,195,255,${0.75 * P.rim})`; g.lineWidth = 5; g.stroke(); g.restore(); } }
  else if (L.hair === "curly") { for (let i = 0; i < 11; i++) { const a = Math.PI * (0.95 + (i / 10) * 1.1), k = 1.02 + 0.06 * (i % 2); p.ell(hx + Math.cos(a) * r * k, hy + Math.sin(a) * r * k, r * 0.32, r * 0.32, HEAD, 10); } }
  else if (L.hair === "bun") { p.ell(hx + P.wind * 6, hy - r * 1.12, r * 0.38, r * 0.34, HEAD, 10); }
  else if (L.hair === "mane") { const c = L.hairCol ?? "#e8b62e", cd = "#a8702c", n = 15; // juba de leão: tufos pontudos irregulares, 2 tons (pontas marrom-mel)
    const R = (a: number, i: number, k0: number) => { const up = Math.max(0, -Math.sin(a)), side = Math.abs(Math.cos(a)), dn = Math.max(0, Math.sin(a));
      return r * (k0 + 0.32 * up + 0.2 * side - 0.18 * dn + 0.16 * Math.sin(i * 2.9 + 1.3) * Math.sin(i * 1.7) + P.bristle * 0.25); };
    const spikes = (k0: number, kin: number, col: string, lw: number) => { g.beginPath();
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.07 * Math.sin(i * 3.1), a2 = a + (Math.PI / n) * (0.9 + 0.3 * Math.sin(i * 1.3)), sw = P.wind * 0.1;
        const v = (k: number, aa: number) => [hx + Math.cos(aa + sw) * k, hy + Math.sin(aa) * k * 0.97] as const;
        const t = v(R(a, i, k0), a + 0.08 * Math.sin(i * 2.2)), m = v(r * kin * (1 + 0.04 * Math.sin(i * 4.1)), a2);
        const ka = R(a, i, k0) / r, am = (a + a2) / 2 + 0.05, km = (ka + kin) / 2 + 0.16; // tufo cheio (curva convexa)
        if (i === 0) g.moveTo(t[0], t[1]); else g.lineTo(t[0], t[1]); g.quadraticCurveTo(hx + Math.cos(am) * r * km, hy + Math.sin(am) * r * km * 0.97, m[0], m[1]); }
      g.closePath(); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw * p.k; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); } };
    g.save(); spikes(1.66, 1.34, cd, 12); spikes(1.42, 1.2, c, 0);
    g.strokeStyle = shade(c, 0.8); g.lineWidth = 6; g.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.3; g.beginPath(); g.moveTo(hx + Math.cos(a) * r * 1.1, hy + Math.sin(a) * r * 1.08); g.quadraticCurveTo(hx + Math.cos(a + 0.1) * r * 1.25, hy + Math.sin(a + 0.1) * r * 1.23, hx + Math.cos(a + 0.04) * r * 1.38, hy + Math.sin(a + 0.04) * r * 1.36); g.stroke(); } g.restore();
    for (const s of [-1, 1]) { p.ell(hx + s * r * 0.8, hy - r * 0.8, r * 0.24, r * 0.22, HEAD, 10); p.ell(hx + s * r * 0.8, hy - r * 0.78, r * 0.1, r * 0.09, cd, 0); } }
  else if (L.hair === "pony") { const w = P.wind * 30; g.fillStyle = HEAD; g.beginPath(); g.moveTo(hx + r * 0.7, hy - r * 0.5); g.quadraticCurveTo(hx + r * 1.45 + w, hy - r * 0.2, hx + r * 1.2 + w * 1.4, hy + r * 0.95); g.quadraticCurveTo(hx + r * 1.0 + w, hy + r * 0.2, hx + r * 0.75, hy + r * 0.1); g.closePath(); g.lineWidth = 11 * p.k; g.strokeStyle = INK; g.stroke(); g.fill(); }
};
const hairFront = (p: Pen, L: HzLook, hx: number, hy: number, r: number, P: HzPose) => {
  const g = p.g;
  if (L.hair === "tufts") { if (!P.back) tuftSheen(g, hx, hy, r * (L.hairScale ?? 1), P.wind, P.bristle); }
  else if (L.hair === "short") { g.save(); g.strokeStyle = SHEEN + "0.30)"; g.lineWidth = r * 0.06; g.lineCap = "round"; g.beginPath(); g.arc(hx, hy, r * 0.86, Math.PI * 1.2, Math.PI * 1.42); g.stroke(); g.restore(); } else if (L.hair === "side") { // careca com tufos dos lados (professor): o brilho da careca
    g.save(); g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.ellipse(hx - r * 0.3, hy - r * 0.62, r * 0.28, r * 0.12, -0.4, 0, 7); g.fill(); g.restore();
    for (const s of [-1, 1]) p.ell(hx + s * r * 0.98, hy - r * 0.05, r * 0.2, r * 0.3, HEAD, 9);
  } else if (L.hair === "bald") { g.save(); g.fillStyle = "rgba(255,255,255,0.16)"; g.beginPath(); g.ellipse(hx - r * 0.3, hy - r * 0.62, r * 0.28, r * 0.12, -0.4, 0, 7); g.fill(); g.restore(); }
  else if (L.hair === "mane" && !P.back) { const c = L.hairCol ?? "#e8b62e", cd = "#a8702c"; // mechas caindo na testa
    for (const [dx, len, w, tilt] of [[-0.34, 0.5, 0.22, -0.35], [-0.04, 0.6, 0.26, 0.1], [0.3, 0.46, 0.2, 0.4]] as const) { const x0 = hx + dx * r, y0 = hy - r * 0.98, tx = x0 + tilt * r * 0.4, ty = hy - r * (0.98 - len);
      const path = () => { g.beginPath(); g.moveTo(x0 - w * r * 0.5, y0); g.quadraticCurveTo(x0 - w * r * 0.3, (y0 + ty) / 2, tx, ty); g.quadraticCurveTo(x0 + w * r * 0.4, (y0 + ty) / 2, x0 + w * r * 0.5, y0); g.closePath(); };
      path(); g.fillStyle = c; g.fill(); g.lineWidth = 7 * p.k; g.strokeStyle = INK; g.stroke(); g.save(); path(); g.clip(); g.fillStyle = cd; g.fillRect(tx - r, ty - r * 0.14, 2 * r, r); g.restore(); path(); g.stroke(); } }
  else if (L.hair === "bun" || L.hair === "pony" || L.hair === "curly") { g.save(); g.strokeStyle = SHEEN + "0.28)"; g.lineWidth = r * 0.06; g.lineCap = "round"; g.beginPath(); g.arc(hx, hy, r * 0.84, Math.PI * 1.18, Math.PI * 1.45); g.stroke(); g.restore(); }
};

// ------------------------------------------------------------------ cabeça (também serve de inserto de close)
export const drawHzHead = (p: Pen, L: HzLook, P: HzPose, hc: P2, r = L.headR ?? 138) => {
  const g = p.g, [hx, hy] = hc;
  hairBack(p, L, hx, hy, r, P);
  // crânio: elipse preta com contorno + volume (brilho radial cinza) + rim light
  p.ell(hx, hy, r, r * 0.97, HEAD, 13);
  g.save(); g.beginPath(); g.ellipse(hx, hy, r, r * 0.97, 0, 0, 7); g.clip();
  const lg = g.createRadialGradient(hx - r * 0.45, hy - r * 0.5, r * 0.05, hx - r * 0.2, hy - r * 0.2, r * 1.3);
  lg.addColorStop(0, "rgba(255,255,255,0.13)"); lg.addColorStop(0.5, "rgba(255,255,255,0.03)"); lg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = lg; g.fillRect(hx - r, hy - r, 2 * r, 2 * r);
  g.restore();
  if (P.rim) { g.save(); g.strokeStyle = `rgba(150,195,255,${0.75 * P.rim})`; g.lineWidth = 5; g.beginPath(); g.ellipse(hx, hy, r + 2, r * 0.97 + 2, 0, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); g.lineWidth = 8; g.strokeStyle = `rgba(170,205,255,${0.4 * P.rim})`; g.beginPath(); g.arc(hx, hy, r * 0.93, Math.PI * 0.9, Math.PI * 1.25); g.stroke(); g.restore(); }
  if (L.hair === "tufts" || L.hair === "short") { g.fillStyle = HEAD; tuftPath(g, hx, hy, r * (L.hairScale ?? 1), P.wind, P.bristle, L.hair === "short" ? SHORT : TUFTS, L.hair === "short" ? SHORT_V : VALLEY); g.fill(); } // tufos por cima da linha do crânio
  hairFront(p, L, hx, hy, r, P);
  if (P.back) { L.deco?.head?.(p, P, hc, r); return; }
  // ---- rosto
  const fx = hx + P.turn * r * 0.26, ey = hy + r * 0.04 + P.lookY * 2, sep = r * 0.38;
  const lkx = P.look * r * 0.1, lky = P.lookY * r * 0.1;
  if (P.glow > 0) { g.save(); g.globalCompositeOperation = "lighter"; for (const s of [-1, 1]) { const gx = fx + s * sep, rg = g.createRadialGradient(gx, ey, 4, gx, ey, r * 0.62); rg.addColorStop(0, `rgba(90,230,255,${0.55 * P.glow})`); rg.addColorStop(1, "rgba(90,230,255,0)"); g.fillStyle = rg; g.fillRect(gx - r, ey - r, 2 * r, 2 * r); } g.restore(); }
  const eye = (x: number, side: number) => {
    const far = P.turn * side > 0 ? 1 - Math.abs(P.turn) * 0.25 : 1; // olho do lado que vira fica mais estreito
    const white = (rx: number, ry: number, pr: number, pupil = true, lid0 = 0, lid1 = 0, lidB = 0, iris?: string) => {
      rx *= far;
      g.save(); g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fillStyle = WHITE; g.fill(); g.clip();
      if (pupil) { const px = x + lkx * (rx / 30), py = ey + lky * (ry / 40) + ry * 0.08;
        if (iris) { p.ell(px, py, pr * 1.55, pr * 1.6, iris, 0); }
        p.ell(px, py, pr, pr * 1.12, INK, 0); p.dot(px - pr * 0.35, py - pr * 0.45, Math.max(2, pr * 0.32), WHITE); }
      // pálpebra de cima: polígono preto (lid0 = fração coberta no lado de dentro, lid1 = de fora)
      if (lid0 > 0 || lid1 > 0) { const xi = x - side * rx * 1.1, xo = x + side * rx * 1.1, yi = ey - ry + 2 * ry * lid0, yo = ey - ry + 2 * ry * lid1;
        g.fillStyle = HEAD; g.beginPath(); g.moveTo(xi, ey - ry - 4); g.lineTo(xo, ey - ry - 4); g.lineTo(xo, yo); g.lineTo(xi, yi); g.closePath(); g.fill(); }
      if (lidB > 0) { g.fillStyle = HEAD; g.beginPath(); g.ellipse(x, ey + ry * (2.05 - 2 * lidB) + ry * 0.4, rx * 1.4, ry * 0.9, 0, 0, 7); g.fill(); }
      g.restore();
    };
    const arc = (up: boolean, w = 11) => { g.save(); g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); const dy = up ? -14 : 12; g.moveTo(x - 24 * far, ey + (up ? 6 : -4)); g.quadraticCurveTo(x, ey + dy * 1.8 + (up ? 6 : -4), x + 24 * far, ey + (up ? 6 : -4)); g.stroke(); g.restore(); };
    switch (P.eyes) {
      case "n": white(29, 39, 13); break;
      case "wide": white(35, 47, 11); break;
      case "OO": white(46, 50, 6); break;
      case "blank": white(46, 50, 0, false); g.save(); g.strokeStyle = "rgba(20,19,23,0.5)"; g.lineWidth = 3; g.beginPath(); g.ellipse(x, ey, 30 * far, 33, 0, 0, 7); g.stroke(); g.restore(); break;
      case "smug": white(29, 37, 12, true, side < 0 ? 0.5 : 0.4, side < 0 ? 0.44 : 0.52, 0.18); break;
      case "half": white(29, 37, 12, true, 0.5, 0.5); break;
      case "angry": white(30, 38, 12, true, 0.58, 0.12); break;
      case "sad": white(28, 37, 12, true, 0.08, 0.5); break;
      case "happy": arc(true); break;
      case "shut": arc(false); break;
      case "line": g.save(); g.strokeStyle = WHITE; g.lineWidth = 11; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 24 * far, ey); g.lineTo(x + 24 * far, ey); g.stroke(); g.restore(); break;
      case "squint": g.save(); g.strokeStyle = WHITE; g.lineWidth = 11; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(x - side * 24, ey - 16); g.lineTo(x + side * 20, ey); g.lineTo(x - side * 24, ey + 16); g.stroke(); g.restore(); break;
      case "genius": white(33, 43, 9, true, 0.18, 0.1, 0, "#38d6f0");
        g.save(); g.fillStyle = WHITE; const sx = x + lkx - 2, sy = ey + lky + 2; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, rr = k % 2 ? 3 : 10; g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } g.closePath(); g.fill(); g.restore(); break;
    }
  };
  eye(fx - sep, -1); eye(fx + sep, 1);
  if (P.blush > 0) { g.save(); g.globalAlpha = 0.6 * P.blush; g.fillStyle = "#f0607a"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * sep * 1.18, ey + r * 0.36, 28, 13, 0, 0, 7); g.fill(); } g.globalAlpha = 0.9 * P.blush; g.strokeStyle = "#ff9aac"; g.lineWidth = 4; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const bx = fx + s * sep * 1.18 - 14 + k * 13; g.beginPath(); g.moveTo(bx + 5, ey + r * 0.3); g.lineTo(bx - 3, ey + r * 0.42); g.stroke(); } g.restore(); }
  if ((P.tears ?? 0) > 0) { const t = P.tears!; g.save(); g.globalAlpha = Math.min(1, t * 1.2);
    for (const s of [-1, 1]) { const x0 = fx + s * sep + s * 18, y0 = ey + 26; const tg = g.createLinearGradient(0, y0, 0, y0 + r * 0.9 * t); tg.addColorStop(0, "#bfeaff"); tg.addColorStop(1, "#5fb4ec");
      g.beginPath(); g.moveTo(x0 - 9, y0); g.quadraticCurveTo(x0 + s * 10 - 11, y0 + r * 0.5 * t, x0 + s * 6 - 8, y0 + r * 0.9 * t); g.lineTo(x0 + s * 6 + 8, y0 + r * 0.9 * t); g.quadraticCurveTo(x0 + s * 10 + 11, y0 + r * 0.5 * t, x0 + 9, y0); g.closePath(); g.fillStyle = tg; g.fill();
      g.beginPath(); g.arc(x0 + s * 6, y0 + r * 0.9 * t + 6, 13, 0, 7); g.fillStyle = "#5fb4ec"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); p.ell(x0 + s * 6 - 4, y0 + r * 0.9 * t + 2, 3, 5, "#ffffff", 0); }
    g.restore(); }
  // ---- boca (traço branco; interior vinho)
  const mx = fx + P.turn * r * 0.06, my = hy + r * 0.56;
  const ml = (pts: P2[], w = 9) => { g.save(); g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (const q2 of pts.slice(1)) g.lineTo(q2[0], q2[1]); g.stroke(); g.restore(); };
  const hole = (path: () => void, tongue = true) => { g.save(); path(); g.fillStyle = MOUTH_IN; g.fill(); g.clip(); if (tongue) { g.fillStyle = TONGUE; g.beginPath(); g.ellipse(mx, my + 40, 30, 18, 0, 0, 7); g.fill(); } g.restore(); g.save(); path(); g.strokeStyle = WHITE; g.lineWidth = 7; g.lineJoin = "round"; g.stroke(); g.restore(); };
  switch (P.mouth) {
    case "flat": ml([[mx - 22, my], [mx + 22, my]]); break;
    case "tiny": ml([[mx - 9, my], [mx + 9, my]]); break;
    case "smile": ml([[mx - 32, my - 8], [mx, my + 16], [mx + 32, my - 8]]); break;
    case "smirk": ml([[mx - 26, my + 4], [mx + 12, my + 6], [mx + 34, my - 14]]); break;
    case "frown": ml([[mx - 28, my + 10], [mx, my - 8], [mx + 28, my + 10]]); break;
    case "wavy": ml([[mx - 36, my], [mx - 24, my - 8], [mx - 12, my + 6], [mx, my - 8], [mx + 12, my + 6], [mx + 24, my - 8], [mx + 36, my - 1]], 7); break;
    case "grin": g.save(); g.beginPath(); g.moveTo(mx - 42, my - 10); g.lineTo(mx + 42, my - 10); g.quadraticCurveTo(mx + 36, my + 30, mx, my + 32); g.quadraticCurveTo(mx - 36, my + 30, mx - 42, my - 10); g.closePath(); g.fillStyle = WHITE; g.fill(); g.strokeStyle = HEAD; g.lineWidth = 4; g.beginPath(); g.moveTo(mx - 38, my + 4); g.lineTo(mx + 38, my + 4); g.stroke(); g.restore(); break;
    case "teeth": g.save(); g.fillStyle = WHITE; g.fillRect(mx - 40, my - 12, 80, 26); g.strokeStyle = HEAD; g.lineWidth = 4; g.beginPath(); for (const x of [-20, 0, 20]) { g.moveTo(mx + x, my - 12); g.lineTo(mx + x, my + 14); } g.moveTo(mx - 40, my + 1); g.lineTo(mx + 40, my + 1); g.stroke(); g.restore(); break;
    case "o": hole(() => { g.beginPath(); g.ellipse(mx, my + 6, 14, 18, 0, 0, 7); }, false); break;
    case "open": hole(() => { g.beginPath(); g.moveTo(mx - 32, my - 6); g.lineTo(mx + 32, my - 6); g.quadraticCurveTo(mx + 26, my + 30, mx, my + 32); g.quadraticCurveTo(mx - 26, my + 30, mx - 32, my - 6); g.closePath(); }); break;
    case "shout": hole(() => { g.beginPath(); g.moveTo(mx - 40, my - 14); g.lineTo(mx + 40, my - 14); g.lineTo(mx + 24, my + 44); g.lineTo(mx - 24, my + 44); g.closePath(); }); break;
    case "drop": hole(() => { g.beginPath(); g.ellipse(mx, my + 26, 22, 44, 0, 0, 7); }); break;
    case "sing": hole(() => { g.beginPath(); g.ellipse(mx, my + 14, 26, 32, 0, 0, 7); }); break;
  }
  // óculos (professor): aro claro sobre a cabeça preta
  if (L.glasses) { g.save(); g.strokeStyle = "#d8d2c4"; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(fx + s * sep - 42, ey - 34, 84, 66, 14); g.stroke(); g.globalAlpha = 0.18; g.fillStyle = "#cfe8ff"; g.fill(); g.globalAlpha = 1; } g.beginPath(); g.moveTo(fx - sep + 42, ey - 6); g.lineTo(fx + sep - 42, ey - 6); g.stroke(); g.restore(); }
  // suor + risquinhos de susto
  const drop = (x: number, y: number, s = 1) => { g.beginPath(); g.moveTo(x, y - 30 * s); g.bezierCurveTo(x + 6 * s, y - 14 * s, x + 20 * s, y, x + 18 * s, y + 8 * s); g.arc(x, y + 8 * s, 18 * s, 0, Math.PI); g.bezierCurveTo(x - 20 * s, y, x - 6 * s, y - 14 * s, x, y - 30 * s);
    const dg = g.createLinearGradient(x - 18 * s, y - 30 * s, x + 18 * s, y + 26 * s); dg.addColorStop(0, "#d4f1ff"); dg.addColorStop(1, "#5fb4ec"); g.fillStyle = dg; g.fill(); g.lineWidth = 7 * p.k; g.strokeStyle = INK; g.stroke(); p.ell(x - 6 * s, y + 2 * s, 4 * s, 8 * s, "#ffffff", 0, 0.3); };
  if (P.sweat >= 1) drop(hx + r * 1.08, hy - r * 0.35);
  if (P.sweat >= 2) drop(hx - r * 1.12, hy - r * 0.25, 0.8);
  if (P.sweat >= 3) drop(hx + r * 1.2, hy + r * 0.25, 0.7);
  if (P.shock > 0) { g.save(); g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 9; g.globalAlpha = Math.min(1, P.shock); for (const [a, k] of [[-150, 1], [-122, 1.08], [-58, 1.08], [-30, 1]] as const) { const t = (a * Math.PI) / 180, r0 = r * 1.5 * k, r1 = r * 1.85 * k; g.beginPath(); g.moveTo(hx + Math.cos(t) * r0, hy + Math.sin(t) * r0); g.lineTo(hx + Math.cos(t) * r1, hy + Math.sin(t) * r1); g.stroke(); } g.restore(); }
  L.deco?.head?.(p, P, hc, r);
};

// ------------------------------------------------------------------ logo do canal: círculo branco com Z na cor do moletom
export const drawZ = (p: Pen, x: number, y: number, r: number, col: string) => {
  p.ell(x, y, r, r, "#fbfaf4", 7); const k = r / 30;
  const Z: P2[] = [[-17, -17], [17, -17], [17, -9], [-4, 9], [17, 9], [17, 17], [-17, 17], [-17, 9], [4, -9], [-17, -9]];
  p.fillPath(Z.map(([a, b]) => [x + a * k, y + b * k] as P2), col, 4);
};
// ------------------------------------------------------------------ mãos e props
const hand = (p: Pen, kind: HzHand, h: P2, dir: number, sz = 1) => {
  // dir = ângulo (rad) do antebraço (cotovelo -> mão) na tela
  const g = p.g, ux = Math.cos(dir), uy = Math.sin(dir), px = -uy, py = ux;
  // luva de stickman: palma oval + dedos gordos de ponta redonda (contorno de tinta por baixo, preto por cima)
  const fing = (ang: number, len: number, w = 15, from = 8) => { const a = dir + ang, b: P2 = [h[0] + Math.cos(a) * from * sz, h[1] + Math.sin(a) * from * sz], e: P2 = [h[0] + Math.cos(a) * len * sz, h[1] + Math.sin(a) * len * sz]; p.line([b, e], (w + 9) * sz); p.line([b, e], w * sz, HEAD); };
  const knuckles = (n: number, k = 1) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 10 * k, c: P2 = [h[0] + (ux * 20 + px * o) * sz, h[1] + (uy * 20 + py * o) * sz]; p.ell(c[0], c[1], 9 * sz, 9 * sz, HEAD, 6); } };
  const side = Math.sign(Math.cos(dir) || 1), thumbA = -side * 1.15;
  if (kind === "open") { for (const a of [-0.6, -0.2, 0.2, 0.6]) fing(a, 42, 14); fing(thumbA * 1.2, 32, 15); }
  if (kind === "point") { fing(-0.05, 50, 16); fing(thumbA, 28, 15); }
  if (kind === "thumb") fing(-Math.PI / 2 * side, 38, 16);
  if (kind === "fist") fing(thumbA * 0.9, 24, 15);
  p.ell(h[0], h[1], 24 * sz, 22 * sz, HEAD, 9);
  if (kind === "point") knuckles(3, 0.9);
  if (kind === "fist" || kind === "thumb") knuckles(4);
  if (kind === "point" || kind === "fist" || kind === "thumb") { g.save(); g.strokeStyle = "rgba(170,190,230,0.35)"; g.lineWidth = 3 * sz; g.beginPath(); g.arc(h[0] - ux * 4 * sz, h[1] - uy * 4 * sz, 14 * sz, dir + 0.6, dir + 2.0); g.stroke(); g.restore(); }
};
/** pasta fechada com a faixa "URGENTE" (centro x,y; s = escala; cor da capa). Serve pra mão (prop "pasta") e pra debaixo do braço (elenco). */
export const drawPasta = (p: Pen, x: number, y: number, s: number, col: string, txt = "URGENTE") => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(s, s);
  p.fillPath([[-60, -86], [60, -86], [60, 72], [-60, 72]], col, 9);
  p.fillPath([[-60, -86], [-20, -86], [-14, -98], [-54, -98]], col, 7);              // orelha da pasta
  g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(-56, -82, 18, 150);
  p.fillPath([[-52, -22], [52, -22], [52, 8], [-52, 8]], "#fbfaf4", 5);
  g.fillStyle = col; g.font = "bold 22px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, -6); g.textBaseline = "alphabetic";
  p.line([[54, -70], [54, 60]], 4, "#fbfaf4");                                          // folhas aparecendo
  g.restore();
};
const prop = (p: Pen, kind: HzProp, h: P2, rot: number, k = 1) => {
  if (kind === "none") return; const g = p.g; g.save(); g.translate(h[0], h[1]); g.rotate(rot); g.scale(k, k);
  if (kind === "phone") { g.beginPath(); g.roundRect(-28, -62, 56, 104, 12); g.fillStyle = "#22252c"; g.fill(); g.lineWidth = 9 * p.k; g.strokeStyle = INK; g.stroke(); const sg = g.createLinearGradient(0, -54, 0, 34); sg.addColorStop(0, "#8fe6ff"); sg.addColorStop(1, "#3a8ef0"); g.fillStyle = sg; g.beginPath(); g.roundRect(-21, -54, 42, 86, 6); g.fill(); g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.moveTo(-21, -20); g.lineTo(6, -54); g.lineTo(18, -54); g.lineTo(-21, -6); g.fill(); }
  if (kind === "pencil") { p.fillPath([[-8, -70], [8, -70], [8, 30], [0, 48], [-8, 30]], "#f2c032", 8); p.fillPath([[-8, 30], [8, 30], [0, 48]], "#f0d8a8", 5); p.fillPath([[-8, -70], [8, -70], [8, -84], [-8, -84]], "#e88aa0", 6); }
  if (kind === "paper") { p.fillPath([[-60, -90], [50, -96], [58, 40], [-54, 46]], "#fbfaf4", 9); g.strokeStyle = "rgba(60,90,150,0.5)"; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-42, -66 + i * 18); g.lineTo(40, -70 + i * 18); g.stroke(); } }
  if (kind === "mic") { p.line([[0, 10], [0, -56]], 26); p.line([[0, 10], [0, -56]], 14, "#2a2a30"); p.ell(0, -74, 26, 28, "#9aa0aa", 9); g.strokeStyle = "rgba(40,40,50,0.5)"; g.lineWidth = 3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(-22, -74 + i * 10); g.lineTo(22, -74 + i * 10); g.stroke(); } }
  if (kind === "notepad") { p.fillPath([[-44, -60], [44, -60], [44, 40], [-44, 40]], "#8a5a34", 9); g.fillStyle = "#6a4024"; g.fillRect(-44, -60, 14, 100); p.fillPath([[-26, -46], [34, -46], [34, -18], [-26, -18]], "#f6efe0", 4); g.fillStyle = "#c8302a"; g.font = "bold 20px Arial"; g.textAlign = "center"; g.fillText("FIADO", 4, -25); p.line([[-36, 46], [40, 46]], 6, "#f6efe0"); }
  if (kind === "clipboard") { p.fillPath([[-58, -84], [58, -84], [58, 64], [-58, 64]], "#9a6a3a", 9); p.fillPath([[-46, -68], [46, -68], [46, 54], [-46, 54]], "#fbfaf4", 5); p.fillPath([[-22, -96], [22, -96], [22, -74], [-22, -74]], "#b8bcc6", 6); g.strokeStyle = "rgba(60,90,150,0.55)"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-36, -46 + i * 20); g.lineTo(36, -46 + i * 20); g.stroke(); } p.line([[-30, 40], [6, 30], [20, 42], [34, 28]], 4, "#c8302a"); }
  if (kind === "briefcase") { p.fillPath([[-18, 8], [-18, -8], [18, -8], [18, 8]], "#3a2416", 7); p.fillPath([[-70, 10], [70, 10], [70, 104], [-70, 104]], "#7a4a26", 10); p.line([[-70, 40], [70, 40]], 5, "#5a341a"); p.fillPath([[-10, 32], [10, 32], [10, 50], [-10, 50]], "#e8c040", 5); }
  if (kind === "book") { p.fillPath([[-56, -70], [56, -70], [56, 40], [-56, 40]], "#c8402a", 9); p.fillPath([[-46, 32], [56, 32], [56, 44], [-46, 44]], "#f6f0e0", 5); }
  if (kind === "pasta") drawPasta(p, 0, -10, 1, "#c8302a");
  if (kind === "pastaAberta") { // pasta aberta: 2 abas vermelhas + papéis com linhas e um carimbo
    p.fillPath([[-128, -78], [0, -86], [0, 66], [-124, 60]], "#c8302a", 9); p.fillPath([[0, -86], [128, -78], [124, 60], [0, 66]], "#a82420", 9);
    p.fillPath([[-112, -66], [-8, -72], [-8, 52], [-108, 48]], "#fbfaf4", 5); p.fillPath([[8, -72], [112, -66], [108, 48], [8, 52]], "#fbfaf4", 5);
    g.strokeStyle = "rgba(60,90,150,0.5)"; g.lineWidth = 4; for (let i = 0; i < 5; i++) for (const x0 of [-96, 22]) { g.beginPath(); g.moveTo(x0, -48 + i * 18); g.lineTo(x0 + 72, -50 + i * 18); g.stroke(); }
    g.save(); g.translate(64, 30); g.rotate(-0.2); g.strokeStyle = "#c8302a"; g.lineWidth = 4; g.strokeRect(-34, -12, 68, 24); g.fillStyle = "#c8302a"; g.font = "bold 13px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("URGENTE", 0, 1); g.restore(); }
  if (kind === "tablet") { // tablet aceso, tela pra frente (o "último problema"): moldura preta + tela azul-gelo com conta
    g.translate(-60, -62); g.beginPath(); g.roundRect(-92, -74, 184, 128, 16); g.fillStyle = "#1e2028"; g.fill(); g.lineWidth = 9 * p.k; g.strokeStyle = INK; g.stroke();
    const sg = g.createLinearGradient(0, -62, 0, 42); sg.addColorStop(0, "#bff4ff"); sg.addColorStop(1, "#38d6f0"); g.fillStyle = sg; g.beginPath(); g.roundRect(-80, -62, 160, 104, 8); g.fill();
    g.fillStyle = "#0f3a5a"; g.font = "bold 22px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("∑ ∫ x² = ?", 0, -30); g.fillRect(-60, -6, 120, 6); g.fillRect(-60, 10, 86, 6); g.fillRect(-60, 26, 104, 6);
    g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.moveTo(-80, -10); g.lineTo(-30, -62); g.lineTo(-10, -62); g.lineTo(-80, 8); g.fill(); }
  g.restore();
};

// ------------------------------------------------------------------ corpo inteiro
export const drawHz = (g: CanvasRenderingContext2D, L: HzLook, P: HzPose) => {
  const p = new Pen(g, 13, INK); p.k = P.olk ?? 1;
  g.save();
  g.translate(300, 975); g.scale(1 / Math.sqrt(P.sq), P.sq); g.translate(-300, -975);
  const hip: P2 = [300, 712];
  L.deco?.behind?.(p, P);
  // ---- pernas (jeans) + tênis brancos
  const sneaker = (f: P2, side: number) => { const x = f[0] + side * 10, y = f[1] - 16;
    g.save(); g.beginPath(); g.moveTo(x - 36, y + 14); g.quadraticCurveTo(x - 38, y - 16, x - 6, y - 18); g.quadraticCurveTo(x + 30, y - 16, x + 40, y + 6); g.lineTo(x + 40, y + 16); g.lineTo(x - 36, y + 16); g.closePath();
    g.fillStyle = L.shoe; g.fill(); g.lineWidth = 9 * p.k; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); g.restore();
    p.line([[x - 34, y + 9], [x + 38, y + 9]], 5, SOLE); p.line([[x - 10, y - 12], [x + 4, y - 4]], 4, "#b8bcc6"); };
  if (P.legs !== "none") {
    let kl: P2, kr: P2, fl: P2, fr: P2;
    if (P.legs === "walk" || P.legs === "run") { const A = P.legs === "run" ? 1.6 : 1, s = Math.sin(P.ph * Math.PI * 2); kl = [hip[0] - 22 + s * 30 * A, hip[1] + 130 - (s > 0 ? 20 * A * s : 0)]; fl = [hip[0] - 26 + s * 58 * A, 975 - (s > 0 ? 30 * A * s : 0)]; kr = [hip[0] + 22 - s * 30 * A, hip[1] + 130 - (s < 0 ? -20 * A * s : 0)]; fr = [hip[0] + 26 - s * 58 * A, 975 - (s < 0 ? -30 * A * s : 0)]; }
    else if (P.legs === "sit") { kl = [hip[0] - 46, hip[1] + 70]; kr = [hip[0] + 46, hip[1] + 70]; fl = [hip[0] - 50, 930]; fr = [hip[0] + 50, 930]; }
    else { kl = [hip[0] - 32, hip[1] + 134]; fl = [hip[0] - 36, 975]; kr = [hip[0] + 32, hip[1] + 134]; fr = [hip[0] + 36, 975]; }
    for (const [k, f, s] of [[kl, fl, -1], [kr, fr, 1]] as const) {
      const top: P2 = [hip[0] + s * 30, hip[1] - 4];
      p.limb([top, k, [f[0], f[1] - 22]], 34, L.pants);
      p.line([[k[0] - s * 4, k[1] - 6], [k[0] + s * 6, k[1] + 8]], 4, L.pantsSh); // dobra do joelho
      p.line([[f[0] - 17, f[1] - 30], [f[0] + 17, f[1] - 30]], 6, L.pantsSh); // barra
      sneaker(f, s);
    }
  }
  g.save(); g.translate(hip[0], hip[1]); g.rotate(rad(P.lean)); g.translate(-hip[0], -hip[1]);
  const sh: P2 = [300, 492], SW = 86;
  // tronco: moletom com ombro arredondado e barra canelada
  const torso: P2[] = [[300 - SW + 6, 484], [300 - SW - 10, 512], [300 - SW - 14, 600], [300 - SW - 16, 716], [300 + SW + 16, 716], [300 + SW + 14, 600], [300 + SW + 10, 512], [300 + SW - 6, 484], [300, 474]];
  const ov = P.over ?? "";
  const arms = (top = false) => {
    for (const [side, A0, T, hk, pk, rot] of [[-1, P.aL, P.tL, P.hL, P.pL, P.rotL], [1, P.aR, P.tR, P.hR, P.pR, P.rotR]] as const) {
      if (ov.includes(side < 0 ? "L" : "R") !== top) continue;
      const o: P2 = [sh[0] + side * SW, sh[1] + 20];
      const A = T ? hzIK(o, [T[0], T[1]], side) : A0;
      const [e, h] = limb2(o, A[0], A[1], 100, 96, side);
      const dir = Math.atan2(h[1] - e[1], h[0] - e[0]);
      const cuff: P2 = [h[0] - Math.cos(dir) * 20, h[1] - Math.sin(dir) * 20];
      if (L.outfit === "tee") { // camiseta: manga curta + braço de traço preto (stickman)
        p.limb([o, e, h], 16, HEAD);
        const m: P2 = [o[0] + (e[0] - o[0]) * 0.55, o[1] + (e[1] - o[1]) * 0.55];
        p.limb([o, m], 40, L.top); const dx = e[0] - o[0], dy = e[1] - o[1], n = Math.hypot(dx, dy) || 1; p.line([[m[0] + (-dy / n) * 22, m[1] + (dx / n) * 22], [m[0] - (-dy / n) * 22, m[1] - (dx / n) * 22]], 6);
      } else {
        // manga por cima do braço inteiro, até o punho (o braço preto não aparece), punho canelado mais escuro
        p.limb([o, e, cuff], 34, L.top);
        g.save(); g.globalAlpha = 0.5; p.line([[e[0] - 8, e[1] - 4], [e[0] + 8, e[1] + 6]], 4, L.topSh); g.restore();
        const px = -Math.sin(dir), py = Math.cos(dir);
        p.fillPath([[cuff[0] + px * 19, cuff[1] + py * 19], [cuff[0] + px * 17 + Math.cos(dir) * 12, cuff[1] + py * 17 + Math.sin(dir) * 12], [cuff[0] - px * 17 + Math.cos(dir) * 12, cuff[1] - py * 17 + Math.sin(dir) * 12], [cuff[0] - px * 19, cuff[1] - py * 19]], L.topSh, 8);
      }
      const pr = pk ?? "none", rr = rad(rot ?? 0);
      const holdBehind = pr === "phone" || pr === "paper" || pr === "book" || pr === "notepad" || pr === "clipboard" || pr === "pasta" || pr === "pastaAberta" || pr === "tablet";
      if (holdBehind) prop(p, pr, h, dir - Math.PI / 2 + rr);
      if (pr === "briefcase") prop(p, pr, h, rr); // maleta pendurada (vertical na tela), alça atrás da luva
      hand(p, hk ?? "ball", h, dir + rr);
      if (!holdBehind && pr !== "briefcase") prop(p, pr, h, rr);
      if (holdBehind || hk === "hold") { const tdir = dir - side * 0.9; p.line([[h[0], h[1]], [h[0] + Math.cos(tdir) * 24, h[1] + Math.sin(tdir) * 24]], 22); p.line([[h[0], h[1]], [h[0] + Math.cos(tdir) * 24, h[1] + Math.sin(tdir) * 24]], 13, HEAD); } // polegar por cima
    }
  };
  // capuz nas costas (aparece atrás dos ombros) + pescoço de traço preto
  if (L.outfit === "hoodie") p.fillPath([[300 - 74, 500], [300 - 66, 450], [300, 432], [300 + 66, 450], [300 + 74, 500]], L.topSh, 12);
  const hc: P2 = [300 + P.hx, 286 + P.hy];
  p.limb([[300, 440], [300, 492]], 24, HEAD);
  if (P.back) { // de costas: braços atrás do tronco? não: dos lados, tronco por cima só do ombro
    p.fillPath(torso, L.top, 15); L.deco?.torso?.(p, P); arms();
    if (L.outfit === "hoodie") { p.fillPath([[300 - 80, 480], [300 - 70, 560], [300, 600], [300 + 70, 560], [300 + 80, 480], [300, 462]], L.topSh, 11); p.curve([[300 - 50, 492], [300, 540], [300 + 50, 492]], 5); }
  } else {
    p.fillPath(torso, L.top, 15);
    g.save(); p.path(torso); g.clip();
    const tg = g.createLinearGradient(190, 0, 410, 0); tg.addColorStop(0, "rgba(255,255,255,0.20)"); tg.addColorStop(0.5, "rgba(255,255,255,0)"); tg.addColorStop(1, "rgba(70,25,10,0.26)"); g.fillStyle = tg; g.fillRect(180, 470, 240, 260);
    g.globalAlpha = 0.42; p.curve([[226, 540], [240, 584], [236, 630]], 5, INK); p.curve([[374, 540], [362, 588], [366, 632]], 5, INK); g.globalAlpha = 1;
    if (L.outfit === "hoodie") {
      p.fillPath([[300 - 66, 618], [300 + 66, 618], [300 + 84, 688], [300 - 84, 688]], L.topSh, 7); // bolso canguru
      p.line([[300 - 40, 624], [300 - 58, 682]], 4, L.top); p.line([[300 + 40, 624], [300 + 58, 682]], 4, L.top);
      p.fillPath([[300 - SW - 18, 694], [300 + SW + 18, 694], [300 + SW + 16, 718], [300 - SW - 16, 718]], L.topSh, 8); // barra canelada
    } else if (L.outfit === "blazer") {
      p.fillPath([[300 - 40, 478], [300 + 40, 478], [300, 600]], L.shirt ?? "#f2efe6", 8);
      if (L.tie) p.fillPath([[300 - 12, 486], [300 + 12, 486], [300 + 16, 580], [300, 606], [300 - 16, 580]], L.tie, 7);
      p.fillPath([[300 - 44, 478], [300 - 6, 604], [300 - 30, 610], [300 - 74, 520]], L.topSh, 8); p.fillPath([[300 + 44, 478], [300 + 6, 604], [300 + 30, 610], [300 + 74, 520]], L.topSh, 8);
      for (const y of [630, 670]) p.ell(300, y, 7, 7, INK, 0);
    } else if (L.logo) { p.ell(300, 566, 34, 34, L.logo, 8); }
    g.restore();
    if (L.outfit === "hoodie") { // gola do capuz em volta do pescoço + cordões brancos
      p.fillPath([[300 - 62, 486], [300 - 40, 474], [300, 470], [300 + 40, 474], [300 + 62, 486], [300 + 38, 506], [300, 512], [300 - 38, 506]], L.topSh, 10);
      p.ell(300, 488, 20, 10, HEAD, 0);
      for (const s of [-1, 1]) { p.line([[300 + s * 16, 502], [300 + s * 20, 546]], 5, "#f4f2ec"); p.ell(300 + s * 20, 552, 4, 7, "#d8d4c8", 3); }
      if (L.zLogo) drawZ(p, 300 + P.turn * 26, 588, 30, typeof L.zLogo === "string" ? L.zLogo : L.top);
    } else if (L.outfit === "tee") p.curve([[300 - 34, 480], [300, 504], [300 + 34, 480]], 6);
    L.deco?.torso?.(p, P);
    arms();
  }
  g.save(); g.translate(300, 470); g.rotate(rad(P.tilt)); g.translate(-300, -470);
  drawHzHead(p, L, P, hc);
  g.restore();
  if (ov && !P.back) arms(true);
  g.restore();
  g.restore();
};

// ------------------------------------------------------------------ cartões
/** cartão de corpo inteiro (600x1000·res, pé em pos, altura `size` m) */
export const hzCard = (L: HzLook, P: HzPose, slot: string, pos: V3, size = 1.7, res = 1.5, extra: Partial<CardSpec> = {}): CardSpec => {
  const Q = hzQ(P);
  return { slot, key: hzKey(L, Q) + res, w: Math.round(600 * res), h: Math.round(1000 * res), draw: (g) => { g.scale(res, res); drawHz(g, L, Q); }, pos, size, anchor: 1, face: "yaw", ...extra };
};
/** só a cabeça (close/dolly no rosto): cartão quadrado, centro em pos (anchor 0.5), `size` m = largura do quadro */
export const hzHeadCard = (L: HzLook, P: HzPose, slot: string, pos: V3, size = 0.8, res = 2, extra: Partial<CardSpec> = {}): CardSpec => {
  const Q = hzQ(P);
  return { slot, key: "head" + hzKey(L, Q) + res, w: Math.round(500 * res), h: Math.round(500 * res), draw: (g) => { g.scale(res, res); const p = new Pen(g, 13, INK); p.k = Q.olk ?? 1; g.translate(250, 270); g.rotate(rad(Q.tilt)); g.translate(-250, -270); drawHzHead(p, L, Q, [250 + Q.hx * 0.5, 290 + Q.hy * 0.5], 138); }, pos, size, anchor: 0.5, face: "yaw", ...extra };
};

// ------------------------------------------------------------------ coadjuvantes (mesmo desenho, outra roupa/cor)
export const PROFESSOR: HzLook = { id: "prof", outfit: "blazer", hair: "side", top: "#8a5a3a", topSh: "#6a4028", pants: "#5a5a62", pantsSh: "#44444c", shoe: "#3a2a20", glasses: true, tie: "#c8302a", shirt: "#f2efe6" };
export const COLEGAS: HzLook[] = [
  { id: "c0", outfit: "tee", hair: "short", top: "#f2c232", topSh: "#c89a1e", pants: "#3d4a6a", pantsSh: "#2c3650", shoe: "#f6f4ee", logo: "#e8402a" },
  { id: "c1", outfit: "hoodie", hair: "bun", top: "#e8506a", topSh: "#b83a52", pants: "#2e3442", pantsSh: "#20252f", shoe: "#f6f4ee" },
  { id: "c2", outfit: "tee", hair: "curly", top: "#5ab85a", topSh: "#3e8a40", pants: "#4a5a7a", pantsSh: "#36435c", shoe: "#2a2a30", logo: "#f6f4ee" },
  { id: "c3", outfit: "tee", hair: "pony", top: "#9a6ad8", topSh: "#7448b0", pants: "#3d5f8f", pantsSh: "#2c4670", shoe: "#f6f4ee", logo: "#f2c232" },
  { id: "c4", outfit: "hoodie", hair: "short", top: "#3a7ad8", topSh: "#2a5aa8", pants: "#2e3442", pantsSh: "#20252f", shoe: "#f6f4ee" },
  { id: "c5", outfit: "tee", hair: "bald", top: "#f4f2ec", topSh: "#c8c4b8", pants: "#5a6a3a", pantsSh: "#44522c", shoe: "#2a2a30", logo: "#1f9aa8" },
];
const CROWD_TOPS = ["#e8506a", "#f2c232", "#5ab85a", "#9a6ad8", "#1f9aa8", "#4a8ad8", "#e8e4d8", "#c8402a", "#3ac8b8", "#d86aa8"];
const CROWD_HAIR: HzHair[] = ["short", "bun", "curly", "pony", "bald", "short", "side", "curly"];
/** multidão barata: i-ésimo figurante (cor e cabelo variam, nunca laranja para não confundir com o herói) */
export const hzExtra = (i: number): HzLook => { const top = CROWD_TOPS[i % CROWD_TOPS.length], sh = shade(top, 0.78);
  return { id: "x" + i, outfit: i % 3 === 1 ? "hoodie" : "tee", hair: CROWD_HAIR[i % CROWD_HAIR.length], top, topSh: sh, pants: ["#3d4a6a", "#2e3442", "#5a5a62", "#4a5a7a"][i % 4], pantsSh: "#252a36", shoe: i % 2 ? "#f6f4ee" : "#2a2a30", logo: i % 4 === 0 ? "#f6f4ee" : undefined }; };
function shade(hex: string, k: number) { const n = parseInt(hex.slice(1), 16), r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k); return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0"); }

// ------------------------------------------------------------------ 1ª pessoa: mãos de stickman na lente + celular
export type HzFP = {
  right?: { at: P2; hand: HzHand; prop?: HzProp; rot?: number };   // posição da MÃO em px do quadro 1920x1080
  left?: { at: P2; hand: HzHand; prop?: HzProp; rot?: number };
  phone?: { at: P2; rot?: number; scale?: number; screen?: (g: CanvasRenderingContext2D, w: number, h: number) => void; key?: string; glow?: number };
  look?: HzLook; // manga de outra roupa (padrão HEROI)
};
/** desenha a vista em 1ª pessoa num canvas W x H (desenho em 1920x1080, escala junto) */
export const drawFirstPerson = (g: CanvasRenderingContext2D, W: number, H: number, s: HzFP) => {
  const L = s.look ?? HEROI, k = W / 1920, p = new Pen(g, 13, INK);
  g.save(); g.scale(k, k);
  const HS = 4.4; // escala da mão (luva preta) na lente
  const arm = (side: number, at: P2, kind: HzHand, pr?: HzProp, rot = 0, phone = false) => {
    const sh: P2 = [960 + side * 820, 1300], el: P2 = [lerp(sh[0], at[0], 0.5) + side * 90, lerp(sh[1], at[1], 0.5) + 70];
    const dir = Math.atan2(at[1] - el[1], at[0] - el[0]), cuff: P2 = [at[0] - Math.cos(dir) * 84, at[1] - Math.sin(dir) * 84];
    // manga afunilando (ombro largo fora do quadro -> punho), contorno grosso próprio
    const nrm = (a: P2, b: P2) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [-dy / n, dx / n] as P2; };
    const n1 = nrm(sh, el), n2 = nrm(el, cuff), ne: P2 = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2];
    const W0 = 112, W1 = 96, W2 = 78;
    const poly: P2[] = [[sh[0] + n1[0] * W0, sh[1] + n1[1] * W0], [el[0] + ne[0] * W1, el[1] + ne[1] * W1], [cuff[0] + n2[0] * W2, cuff[1] + n2[1] * W2], [cuff[0] - n2[0] * W2, cuff[1] - n2[1] * W2], [el[0] - ne[0] * W1, el[1] - ne[1] * W1], [sh[0] - n1[0] * W0, sh[1] - n1[1] * W0]];
    g.save(); g.beginPath(); g.moveTo(poly[0][0], poly[0][1]); for (const q2 of poly.slice(1)) g.lineTo(q2[0], q2[1]); g.closePath(); g.fillStyle = L.top; g.fill();
    g.clip(); const gr = g.createLinearGradient(el[0] - n1[0] * 120, el[1] - n1[1] * 120, el[0] + n1[0] * 120, el[1] + n1[1] * 120); gr.addColorStop(0, "rgba(70,25,10,0.30)"); gr.addColorStop(0.55, "rgba(255,255,255,0.0)"); gr.addColorStop(1, "rgba(255,255,255,0.18)"); g.fillStyle = gr; g.fillRect(0, 0, 1920, 1300);
    g.globalAlpha = 0.4; p.curve([[el[0] - n1[0] * 50 - 30, el[1] - n1[1] * 50 + 10], [el[0] - n1[0] * 20, el[1] - n1[1] * 20 + 20], [el[0] + n1[0] * 30 + 20, el[1] + n1[1] * 30]], 7, INK); g.globalAlpha = 1; g.restore();
    g.beginPath(); g.moveTo(poly[0][0], poly[0][1]); for (const q2 of poly.slice(1)) g.lineTo(q2[0], q2[1]); g.closePath(); g.lineWidth = 16; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
    const c2: P2 = [cuff[0] + Math.cos(dir) * 26, cuff[1] + Math.sin(dir) * 26];
    p.fillPath([[cuff[0] + n2[0] * W2, cuff[1] + n2[1] * W2], [c2[0] + n2[0] * 72, c2[1] + n2[1] * 72], [c2[0] - n2[0] * 72, c2[1] - n2[1] * 72], [cuff[0] - n2[0] * 78, cuff[1] - n2[1] * 78]], L.topSh, 14);
    const big = (fn: (p2: Pen) => void) => { g.save(); g.translate(at[0], at[1]); g.scale(HS, HS); g.translate(-at[0], -at[1]); const p2 = new Pen(g, 13, INK); p2.k = 0.6; fn(p2); g.restore(); };
    if (phone && s.phone) {
      // pegada: palma em concha embaixo do aparelho, polegar na borda de dentro, pontas dos dedos na borda de fora
      const ph = s.phone, sc = ph.scale ?? 1, PW = 360 * sc, PH = 700 * sc, r0 = rad(ph.rot ?? 0), c = Math.cos(r0), sn = Math.sin(r0);
      const loc = (x: number, y: number): P2 => [ph.at[0] + x * c - y * sn, ph.at[1] + x * sn + y * c];
      const palm = loc(0, PH * 0.38);
      p.ell(palm[0], palm[1], PW * 0.5, PH * 0.17, HEAD, 16);
      drawPhone(g, p, ph);
      const inS = -side; // lado de dentro (polegar)
      const t0 = loc(inS * (PW / 2 + 10), PH * 0.42), t1 = loc(inS * (PW / 2 - 2), PH * 0.12);
      p.line([t0, t1], 96); p.line([t0, t1], 70, HEAD);
      for (const y of [0.04, 0.16, 0.28]) { const ft = loc(-inS * (PW / 2 + 4), PH * y); p.ell(ft[0], ft[1], 30, 26, HEAD, 14); }
    } else big((p2) => { hand(p2, kind, at, dir + rad(rot)); if (pr && pr !== "none") prop(p2, pr, at, rad(rot)); });
  };
  if (s.left) arm(-1, s.left.at, s.left.hand, s.left.prop, s.left.rot);
  if (s.right) arm(1, s.right.at, s.right.hand, s.right.prop, s.right.rot, true);
  else if (s.phone) drawPhone(g, p, s.phone);
  g.restore();
};
const drawPhone = (g: CanvasRenderingContext2D, p: Pen, ph: NonNullable<HzFP["phone"]>) => {
  const sc = ph.scale ?? 1, W = 360 * sc, H = 700 * sc;
  g.save(); g.translate(ph.at[0], ph.at[1]); g.rotate(rad(ph.rot ?? 0));
  g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 48 * sc); g.fillStyle = "#1c1e24"; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  const m = 18 * sc, sw = W - 2 * m, shh = H - 2 * m;
  g.save(); g.beginPath(); g.roundRect(-W / 2 + m, -H / 2 + m, sw, shh, 34 * sc); g.clip(); g.translate(-W / 2 + m, -H / 2 + m);
  if (ph.screen) ph.screen(g, sw, shh); else { const sg = g.createLinearGradient(0, 0, 0, shh); sg.addColorStop(0, "#1a3a5a"); sg.addColorStop(1, "#0a1424"); g.fillStyle = sg; g.fillRect(0, 0, sw, shh); }
  g.restore();
  g.fillStyle = "#0b0c10"; g.beginPath(); g.roundRect(-40 * sc, -H / 2 + m + 10 * sc, 80 * sc, 22 * sc, 11 * sc); g.fill(); // ilha da câmera
  g.globalAlpha = 0.18; g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(-W / 2 + m, -H / 2 + m + shh * 0.25); g.lineTo(-W / 2 + m + sw * 0.6, -H / 2 + m); g.lineTo(-W / 2 + m + sw * 0.85, -H / 2 + m); g.lineTo(-W / 2 + m, -H / 2 + m + shh * 0.45); g.fill(); g.globalAlpha = 1;
  g.restore(); void p;
};
/** cartão de 1ª pessoa grudado na lente: preenche o quadro a `d` m da câmera (passe a câmera REAL, depois do smoothCam).
 *  `key` precisa mudar quando o estado muda (quantize posições no chamador). */
export const hzFpCard = (slot: string, key: string, s: HzFP, cam: THREE.PerspectiveCamera, d = 0.3, res = 0.75, aspect = 16 / 9): CardSpec => {
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
  const h = 2 * d * Math.tan((cam.fov * Math.PI) / 360), W = Math.round(1920 * res), H = Math.round((1920 * res) / aspect);
  const pos: V3 = [cam.position.x + fwd.x * d, cam.position.y + fwd.y * d, cam.position.z + fwd.z * d];
  return { slot, key: "fp" + key + res, w: W, h: H, draw: (g) => drawFirstPerson(g, W, H, s), pos, size: h, anchor: 0.5, face: "bill", order: 50 };
};
