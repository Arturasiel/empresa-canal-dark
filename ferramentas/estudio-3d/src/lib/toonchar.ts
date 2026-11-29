// Corpo + rosto genéricos de personagem-cartão (padrão de detalhe da replica20/cast.ts), parametrizados por um "Look".
// Cada vídeo cria o SEU elenco (cabeça, cabelo/chapéu, roupa, extras) e usa o mesmo kit de atuação (olhos, boca,
// sobrancelha, braços, suor, props). Espaço de desenho 600 x 1000, sola em y = 975. Contorno próprio grosso.
import { Pen, P2, limb2, rad } from "./card";

export const INK = "#16120e";
export type Eyes = "dot" | "wide" | "OO" | "shut" | "half" | "side" | "line" | "small" | "up" | "glance" | "squint";
export type Mouth = "flat" | "smile" | "smirk" | "grin" | "o" | "wavy" | "teeth" | "frown" | "open" | "tiny" | "shout";
export type Brows = "n" | "up" | "raise" | "worry" | "angry" | "squint";
export type Pose = {
  lean: number; sq: number; tilt: number; hx: number; hy: number;
  aL: [number, number]; aR: [number, number]; legs: "stand" | "sit" | "none" | "walk" | "run"; ph: number;
  eyes: Eyes; look: number; mouth: Mouth; brows: Brows;
  sweat: number; drop: number | null; prop: string; pside: 1 | -1; propL?: string; back: boolean; hatDy: number; blush: number;
  dust: number; wet: number; olk?: number;
};
export const BASE: Pose = {
  lean: 0, sq: 1, tilt: 0, hx: 0, hy: 0, aL: [10, 0], aR: [10, 0], legs: "stand", ph: 0,
  eyes: "dot", look: 0, mouth: "flat", brows: "n", sweat: 0, drop: null, prop: "none", pside: 1, back: false, hatDy: 0, blush: 0, dust: 0, wet: 0,
};
export const P0 = (d: Partial<Pose>): Pose => ({ ...BASE, ...d });

export type Look = {
  id: string; skin: string; skinSh: string;
  head: (hc: P2) => P2[];                       // contorno da cabeça
  backHair?: (p: Pen, hc: P2, P: Pose) => void; // atrás da cabeça (coque, cabelo comprido)
  frontHair?: (p: Pen, hc: P2, P: Pose) => void;// franja / topo (antes dos olhos)
  hat?: (p: Pen, hc: P2, P: Pose) => void;      // por cima de tudo
  face?: (p: Pen, hc: P2, P: Pose) => void;     // nariz, barba, bigode, óculos (depois dos olhos/boca)
  backCol?: string;                             // cor da nuca quando de costas
  eyeY?: number; sep?: number; browCol: string; browW?: number; mouthY?: number; ears?: number;
  body: { top: string; topSh: string; pants: string; shoe: string; robe?: string; sleeve?: "wide" | "normal"; hand?: string; short?: string; shW?: number };
  torso?: (p: Pen, torso: P2[], P: Pose) => void;  // detalhes da roupa (gola, faixa, botões)
  prop?: (p: Pen, name: string, h: P2, e: P2, side: number) => void;
};

const blot = (p: Pen, x: number, y: number, rx: number, ry: number, col: string, a: number) => { const g = p.g; g.globalAlpha = a; p.ell(x, y, rx, ry, col, 0); g.globalAlpha = 1; };

/** cabeça + rosto (também serve para insertos de lente) */
export const drawHead = (p: Pen, L: Look, P: Pose, hc: P2) => {
  const g = p.g, hd = L.head(hc);
  L.backHair?.(p, hc, P);
  if (P.back) { p.fillPath(hd, L.backCol ?? "#2a1e16", 14); L.hat?.(p, hc, P); return; }
  if (L.ears) { p.ell(hc[0] - L.ears, hc[1] + 16, 17, 28, L.skin, 10); p.ell(hc[0] + L.ears, hc[1] + 16, 17, 28, L.skin, 10); }
  p.fillPath(hd, L.skin, 0);
  // sombreado de forma (luz em cima à esquerda), AO sob o cabelo, bochecha
  g.save(); p.path(hd); g.clip();
  p.ell(hc[0] + 135, hc[1] + 40, 62, 175, L.skinSh, 0);
  const lg = g.createRadialGradient(hc[0] - 70, hc[1] - 80, 10, hc[0] - 30, hc[1] - 30, 230);
  lg.addColorStop(0, "rgba(255,255,255,0.36)"); lg.addColorStop(0.55, "rgba(255,255,255,0)"); lg.addColorStop(1, "rgba(60,30,60,0.22)");
  g.fillStyle = lg; g.fillRect(hc[0] - 230, hc[1] - 230, 460, 460);
  const ao = g.createLinearGradient(0, hc[1] - 150, 0, hc[1] - 60); ao.addColorStop(0, "rgba(70,40,40,0.28)"); ao.addColorStop(1, "rgba(70,40,40,0)"); g.fillStyle = ao; g.fillRect(hc[0] - 230, hc[1] - 170, 460, 110);
  blot(p, hc[0] - 92, hc[1] + 46, 30, 15, "#e86a6a", 0.18); blot(p, hc[0] + 96, hc[1] + 46, 30, 15, "#e86a6a", 0.18);
  if (P.dust > 0) for (let i = 0; i < 9; i++) blot(p, hc[0] - 120 + ((i * 73) % 240), hc[1] - 60 + ((i * 47) % 160), 22, 12, "#8a6a48", 0.22 * P.dust);
  g.restore();
  p.path(hd); g.lineWidth = 16 * p.k; g.strokeStyle = INK; g.stroke();
  L.frontHair?.(p, hc, P);
  // olhos
  const ey = hc[1] + (L.eyeY ?? -6), sep = L.sep ?? 58, lk = P.look * 16;
  const eye = (x: number) => {
    switch (P.eyes) {
      case "dot": p.ell(x + lk, ey, 14, 19, INK, 0); p.dot(x + lk - 4, ey - 7, 4, "#ffffff"); break;
      case "small": p.ell(x + lk * 0.4, ey, 7, 9, INK, 0); break;
      case "up": p.ell(x + lk * 0.5, ey - 12, 14, 18, INK, 0); break;
      case "side": p.ell(x + 16, ey, 14, 19, INK, 0); break;
      case "glance": p.ell(x - 16, ey, 14, 19, INK, 0); break;
      case "wide": p.ell(x, ey, 34, 38, "#ffffff", 8); p.ell(x + lk, ey, 11, 13, INK, 0); break;
      case "OO": p.ell(x, ey, 38, 40, "#ffffff", 9); p.ell(x, ey, 16, 17, null, 7); p.dot(x, ey, 5); break;
      case "shut": p.line([[x - 24, ey + 2], [x, ey + 9], [x + 24, ey + 2]], 9); break;
      case "line": p.line([[x - 26, ey], [x + 26, ey]], 9); break;
      case "half": p.line([[x - 26, ey - 6], [x + 26, ey - 6]], 9); p.ell(x + lk, ey + 6, 12, 9, INK, 0); break;
      case "squint": p.line([[x - 24, ey - 4], [x, ey + 4], [x + 24, ey - 4]], 9); break;
    }
  };
  eye(hc[0] - sep); eye(hc[0] + sep);
  if (P.blush > 0) { blot(p, hc[0] - 100, hc[1] + 50, 30, 16, "#e84a4a", 0.35 * P.blush); blot(p, hc[0] + 100, hc[1] + 50, 30, 16, "#e84a4a", 0.35 * P.blush); }
  const bw = L.browW ?? 13, by = ey - 50, bc = L.browCol;
  const brow = (x: number, side: number) => {
    switch (P.brows) {
      case "n": p.line([[x - 28, by], [x + 28, by - 2]], bw, bc); break;
      case "up": p.line([[x - 28, by - 20], [x + 28, by - 24]], bw, bc); break;
      case "raise": side < 0 ? p.line([[x - 28, by - 26], [x + 28, by - 32]], bw, bc) : p.line([[x - 28, by + 2], [x + 28, by]], bw, bc); break;
      case "worry": p.line([[x - 28, by - side * 12], [x + 28, by + side * 12]], bw, bc); break;
      case "angry": p.line([[x - 28, by - 6 + side * 12], [x + 28, by - 6 - side * 12]], bw, bc); break;
      case "squint": p.line([[x - 28, by + 8], [x + 28, by + 8]], bw, bc); break;
    }
  };
  brow(hc[0] - sep, -1); brow(hc[0] + sep, 1);
  // boca
  const mx = hc[0], my = hc[1] + (L.mouthY ?? 98);
  switch (P.mouth) {
    case "flat": p.line([[mx - 26, my], [mx + 26, my]], 8); break;
    case "tiny": p.line([[mx - 10, my], [mx + 10, my]], 8); break;
    case "smile": p.curve([[mx - 36, my - 8], [mx, my + 18], [mx + 36, my - 8]], 8); break;
    case "smirk": p.curve([[mx - 28, my + 4], [mx + 10, my + 6], [mx + 36, my - 14]], 8); break;
    case "grin": p.fillPath([[mx - 46, my - 10], [mx + 46, my - 10], [mx + 28, my + 24], [mx - 28, my + 24]], "#ffffff", 8); p.line([[mx - 40, my + 4], [mx + 40, my + 4]], 4); break;
    case "o": p.ell(mx, my + 6, 16, 20, "#6a1f2c", 8); break;
    case "open": p.fillPath([[mx - 34, my - 6], [mx + 34, my - 6], [mx + 20, my + 30], [mx - 20, my + 30]], "#6a1f2c", 8); break;
    case "shout": p.fillPath([[mx - 40, my - 14], [mx + 40, my - 14], [mx + 26, my + 44], [mx - 26, my + 44]], "#6a1f2c", 8); p.ell(mx, my + 30, 18, 9, "#d8616a", 0); break;
    case "frown": p.curve([[mx - 30, my + 10], [mx, my - 8], [mx + 30, my + 10]], 8); break;
    case "wavy": p.line([[mx - 40, my], [mx - 26, my - 9], [mx - 12, my + 6], [mx + 2, my - 9], [mx + 16, my + 6], [mx + 30, my - 9], [mx + 42, my - 2]], 7); break;
    case "teeth": p.fillPath([[mx - 44, my - 12], [mx + 44, my - 12], [mx + 44, my + 14], [mx - 44, my + 14]], "#ffffff", 8); for (const x of [-22, 0, 22]) p.line([[mx + x, my - 12], [mx + x, my + 14]], 4); break;
  }
  L.face?.(p, hc, P);
  // suor
  const drop = (x: number, y: number, s = 1) => {
    g.beginPath(); g.moveTo(x, y - 30 * s); g.bezierCurveTo(x + 6 * s, y - 14 * s, x + 20 * s, y, x + 18 * s, y + 8 * s); g.arc(x, y + 8 * s, 18 * s, 0, Math.PI); g.bezierCurveTo(x - 20 * s, y, x - 6 * s, y - 14 * s, x, y - 30 * s);
    const dg = g.createLinearGradient(x - 18 * s, y - 30 * s, x + 18 * s, y + 26 * s); dg.addColorStop(0, "#d4f1ff"); dg.addColorStop(1, "#5fb4ec"); g.fillStyle = dg; g.fill(); g.lineWidth = 7 * p.k; g.strokeStyle = INK; g.stroke();
    p.ell(x - 6 * s, y + 2 * s, 4 * s, 8 * s, "#ffffff", 0, 0.3);
  };
  if (P.sweat >= 1) drop(hc[0] + 150, hc[1] - 70);
  if (P.sweat >= 2) drop(hc[0] - 160, hc[1] - 60, 0.8);
  if (P.sweat >= 3) drop(hc[0] + 175, hc[1] + 10, 0.7);
  if (P.drop !== null) drop(hc[0] + 132, hc[1] - 40 + P.drop, 0.9);
  L.hat?.(p, hc, P);
};

/** corpo inteiro (ou só busto com legs "none") */
export const drawChar = (g: CanvasRenderingContext2D, L: Look, P: Pose) => {
  const p = new Pen(g, 13, INK); p.k = P.olk ?? 1;
  const B = L.body, hand = B.hand ?? L.skin;
  g.save();
  g.translate(300, 975); g.scale(1 / Math.sqrt(P.sq), P.sq); g.translate(-300, -975);
  const hip: P2 = [300, 700];
  // pernas / barra da túnica
  if (P.legs !== "none" && P.legs !== "sit") {
    let kl: P2, kr: P2, fl: P2, fr: P2;
    if (P.legs === "walk" || P.legs === "run") { const A = P.legs === "run" ? 1.6 : 1, s = Math.sin(P.ph * Math.PI * 2); kl = [hip[0] - 20 + s * 30 * A, hip[1] + 140 - (s > 0 ? 20 * A * s : 0)]; fl = [hip[0] - 24 + s * 60 * A, 975 - (s > 0 ? 30 * A * s : 0)]; kr = [hip[0] + 20 - s * 30 * A, hip[1] + 140 - (s < 0 ? -20 * A * s : 0)]; fr = [hip[0] + 24 - s * 60 * A, 975 - (s < 0 ? -30 * A * s : 0)]; }
    else { kl = [hip[0] - 34, hip[1] + 140]; fl = [hip[0] - 36, 975]; kr = [hip[0] + 34, hip[1] + 140]; fr = [hip[0] + 36, 975]; }
    for (const [k, f] of [[kl, fl], [kr, fr]] as const) { p.limb([[hip[0] + (k[0] - hip[0]) * 0.4, hip[1]], k, f], 22, B.pants); p.ell(f[0] + 14, f[1] - 12, 34, 17, B.shoe, 9); }
  }
  if (B.robe && P.legs !== "none") { // saia longa da túnica até o tornozelo
    const sk: P2[] = [[214, 640], [386, 640], [410, 930], [300, 945], [190, 930]];
    p.fillPath(sk, B.robe, 14);
    g.save(); p.path(sk); g.clip(); const sg = g.createLinearGradient(190, 0, 410, 0); sg.addColorStop(0, "rgba(255,255,255,0.18)"); sg.addColorStop(1, "rgba(30,20,50,0.28)"); g.fillStyle = sg; g.fillRect(180, 630, 240, 320);
    g.globalAlpha = 0.45; p.curve([[262, 700], [254, 820], [246, 925]], 5, INK); p.curve([[340, 700], [348, 820], [356, 925]], 5, INK); g.globalAlpha = 1; g.restore();
  }
  g.save(); g.translate(hip[0], hip[1]); g.rotate(rad(P.lean)); g.translate(-hip[0], -hip[1]);
  const sh: P2 = [300, 520];
  const torso: P2[] = []; for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2; torso.push([300 + Math.sin(a) * (Math.cos(a) > 0 ? 94 : 110), 610 - Math.cos(a) * 110]); }
  const arms = () => {
    for (const [side, A] of [[-1, P.aL], [1, P.aR]] as const) {
      const o: P2 = [sh[0] + side * (B.shW ?? 84), sh[1] + 18];
      const [e, h] = limb2(o, A[0], A[1], 105, 100, side);
      if (B.sleeve === "wide") { // manga larga que abre no punho
        p.limb([o, e], 34, B.topSh);
        const dx = h[0] - e[0], dy = h[1] - e[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, px = -uy, py = ux;
        const c: P2 = [e[0] + ux * 62, e[1] + uy * 62];
        p.fillPath([[e[0] + px * 20, e[1] + py * 20], [c[0] + px * 40, c[1] + py * 40], [c[0] - px * 40, c[1] - py * 40], [e[0] - px * 20, e[1] - py * 20]], B.topSh, 12);
        p.line([[c[0] + px * 36, c[1] + py * 36], [c[0] - px * 36, c[1] - py * 36]], 10, B.top);
      } else p.limb([o, e, h], 20, B.topSh);
      if (B.short) { const m: P2 = [o[0] + (e[0] - o[0]) * 0.5, o[1] + (e[1] - o[1]) * 0.5], dx = e[0] - o[0], dy = e[1] - o[1], n = Math.hypot(dx, dy) || 1, px = (-dy / n) * 21, py = (dx / n) * 21; p.limb([o, m], 30, B.short); p.line([[m[0] + px, m[1] + py], [m[0] - px, m[1] - py]], 7); }
      p.ell(h[0], h[1], 21, 21, hand, 9);
      const pr = side === P.pside ? P.prop : P.propL ?? "none";
      if (pr !== "none") L.prop?.(p, pr, h, e, side);
    }
  };
  if (P.back) arms();
  p.fillPath(torso, B.top, 15);
  g.save(); p.path(torso); g.clip();
  const tg = g.createLinearGradient(190, 0, 410, 0); tg.addColorStop(0, "rgba(255,255,255,0.22)"); tg.addColorStop(0.5, "rgba(255,255,255,0)"); tg.addColorStop(1, "rgba(30,20,50,0.25)");
  g.fillStyle = tg; g.fillRect(180, 490, 240, 240);
  g.globalAlpha = 0.45; p.curve([[222, 560], [240, 600], [236, 640]], 5, INK); p.curve([[378, 560], [362, 604], [366, 642]], 5, INK); p.curve([[250, 690], [300, 700], [350, 688]], 4, INK); g.globalAlpha = 1;
  if (P.dust > 0) for (let i = 0; i < 8; i++) blot(p, 210 + ((i * 61) % 180), 520 + ((i * 37) % 190), 26, 14, "#8a6a48", 0.25 * P.dust);
  if (P.wet > 0) { g.globalAlpha = 0.25 * P.wet; g.fillStyle = "#1a2a44"; g.fillRect(180, 490, 240, 240); g.globalAlpha = 1; }
  g.restore();
  L.torso?.(p, torso, P);
  if (!P.back) arms();
  const hc: P2 = [300 + P.hx, 300 + P.hy];
  g.save(); g.translate(300, 480); g.rotate(rad(P.tilt)); g.translate(-300, -480);
  p.fillPath([[278, 440], [322, 440], [320, 512], [280, 512]], L.skin, 9);
  drawHead(p, L, P, hc);
  g.restore();
  g.restore();
  g.restore();
};

export const poseKey = (L: Look, P: Pose) => L.id + JSON.stringify(P);
