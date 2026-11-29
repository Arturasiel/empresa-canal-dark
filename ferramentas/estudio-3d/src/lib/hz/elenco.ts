// CANAL_D · ELENCO RECORRENTE do longo 001 (hz-dinheiro), 16/11/2026.
// Mesmo desenho do HEROI (lib/hz/hero.ts: cabeça preta, olhos brancos de pálpebra, luva de stickman, contorno grosso),
// cada um com 1 traço fixo de silhueta (avental, bigode+gorro, gravata, boné de aba reta, juba). Ninguém de LARANJA.
//   MÃE ......... coque, blusa rosa-vinho, saia, avental xadrez · desconfiada / golpe / orgulhosa / chorando de alegria
//   SEU ZÉ ...... padeiro: gorro branco, bigode grisalho, lápis na orelha, avental com farinha, CADERNINHO DO FIADO na mão
//   SEU VÁLTER .. gerente do BANCO Z: terno cinza-azulado, GRAVATA VERMELHA SEMPRE, crachá · sério / "precisa conversar" / suando
//   KAIQUE ...... amigo interesseiro: boné de aba reta (com adesivo dourado e "KAIQUE"), corrente de ouro, dente de ouro
//   LEÃO ........ mascote-piada: juba amarela, terno marinho, gravata dourada, crachá, maleta/prancheta, rabo
// Uso: elencoCard("ze", "anotando", "ze", pos) · elencoHead("mae", "golpe", "maeHead", pos) · poses em <NOME>_POSE.
// 3/4: tresQuartos(pose, lado) (rosto vira, logo/acessórios acompanham). Costas: { ...pose, back: true }.
import { Pen, P2, CardSpec, limb2, rad } from "../card";
import { HzLook, HzPose, hzPose, hzCard, hzHeadCard, INK, HEAD, PROFESSOR, drawPasta, hzIK } from "./hero";

type V3 = [number, number, number];
const tx = (P: HzPose) => P.turn * 26;               // deslocamento do "frente do peito" no 3/4 (igual ao logo do HEROI)
const fxOf = (P: HzPose, hc: P2, r: number) => hc[0] + P.turn * r * 0.26; // centro do rosto (igual ao drawHzHead)

// ------------------------------------------------------------------ acessórios
/** avental (peito -> joelho) com alças, bolso e laços na cintura */
const apron = (p: Pen, P: HzPose, col: string, edge: string, top = 540, bot = 842, check = false, stains = false) => {
  if (P.back) { for (const s of [-1, 1]) p.line([[300 + s * 20, 690], [300 + s * 70, 722]], 7, edge); return; }
  const x = 300 + tx(P), g = p.g;
  const shape: P2[] = [[x - 54, top], [x + 54, top], [x + 58, 640], [x + 104, 652], [x + 110, bot], [x - 110, bot], [x - 104, 652], [x - 58, 640]];
  p.fillPath(shape, col, 10);
  g.save(); p.path(shape); g.clip();
  if (check) { g.globalAlpha = 0.22; g.fillStyle = edge; for (let i = 0; i < 14; i++) { g.fillRect(x - 120 + i * 18, top, 8, bot - top); g.fillRect(x - 120, top + i * 24, 240, 8); } g.globalAlpha = 1; }
  if (stains) { g.fillStyle = "rgba(225,215,190,0.9)"; for (const [a, b, rr] of [[-60, 700, 16], [44, 760, 12], [-20, 600, 9], [70, 690, 8]] as const) { g.beginPath(); g.arc(x + a, b, rr, 0, 7); g.fill(); } }
  const sh = g.createLinearGradient(x - 110, 0, x + 110, 0); sh.addColorStop(0, "rgba(255,255,255,0.18)"); sh.addColorStop(1, "rgba(60,30,20,0.18)"); g.fillStyle = sh; g.fillRect(x - 120, top, 240, bot - top);
  g.restore();
  p.line([[x - 104, bot - 10], [x + 104, bot - 10]], 6, edge);
  p.fillPath([[x - 42, 726], [x + 42, 726], [x + 40, 790], [x - 40, 790]], col, 7);           // bolso
  p.line([[x - 40, 734], [x + 40, 734]], 5, edge);
  for (const s of [-1, 1]) p.line([[x + s * 50, top + 4], [x + s * 66, 492]], 9, edge);    // alças no pescoço
  p.line([[x - 104, 652], [x + 104, 652]], 9, edge);                                          // cordão da cintura
  for (const s of [-1, 1]) p.curve([[x + s * 104, 652], [x + s * 128, 676], [x + s * 116, 706]], 7, edge); // laço
};
/** bigode grisalho cheio (2 lóbulos) */
const mustache = (p: Pen, P: HzPose, hc: P2, r: number, col: string) => {
  if (P.back) return; const x = fxOf(P, hc, r) + P.turn * r * 0.06, y = hc[1] + r * 0.44, g = p.g;
  const sad = P.mouth === "frown" || P.mouth === "wavy" ? 10 : 0, up = P.mouth === "grin" || P.mouth === "smile" || P.mouth === "teeth" ? -6 : 0;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo(x + s * 40, y - 30, x + s * 66, y - 6 + sad + up); g.quadraticCurveTo(x + s * 82, y + 14 + sad + up, x + s * 64, y + 22 + sad); g.quadraticCurveTo(x + s * 34, y + 6, x, y + 10); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 7 * p.k; g.strokeStyle = INK; g.stroke(); }
  g.save(); g.strokeStyle = "rgba(120,110,95,0.6)"; g.lineWidth = 3; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + s * (14 + k * 16), y - 6); g.lineTo(x + s * (22 + k * 16), y + 10); g.stroke(); } g.restore();
};
/** crachá pendurado na lapela */
const badge = (p: Pen, P: HzPose, txt: string, band: string, x0 = 236, y0 = 560) => {
  if (P.back) return; const x = x0 + tx(P), g = p.g;
  p.fillPath([[x - 24, y0 - 30], [x + 24, y0 - 30], [x + 24, y0 + 30], [x - 24, y0 + 30]], "#fbfaf4", 6);
  g.fillStyle = band; g.fillRect(x - 21, y0 - 27, 42, 16);
  p.ell(x, y0 + 4, 9, 9, "#c8c4b8", 0); g.fillStyle = band; g.font = "bold 11px Arial"; g.textAlign = "center"; g.fillText(txt, x, y0 + 25);
  p.line([[x - 6, y0 - 30], [x - 2, y0 - 42], [x + 6, y0 - 30]], 4, "#9aa0a8");
};
/** boné de aba reta (frente) com texto e adesivo dourado na aba */
const flatCap = (p: Pen, P: HzPose, hc: P2, r: number, col: string, brim: string, txt: string) => {
  const [hx, hy] = hc, g = p.g, by = hy - r * 0.34, fx = hx + P.turn * r * 0.2;
  g.beginPath(); g.ellipse(hx, by, r * 1.04, r * 0.82, 0, Math.PI, Math.PI * 2); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 11 * p.k; g.strokeStyle = INK; g.stroke();
  g.save(); g.beginPath(); g.ellipse(hx, by, r * 1.04, r * 0.82, 0, Math.PI, Math.PI * 2); g.clip(); g.fillStyle = "rgba(255,255,255,0.14)"; g.beginPath(); g.ellipse(hx - r * 0.35, by - r * 0.55, r * 0.35, r * 0.16, -0.4, 0, 7); g.fill(); g.restore();
  p.ell(hx, by - r * 0.8, r * 0.1, r * 0.06, brim, 5);                                  // botão do topo
  if (P.back) { p.fillPath([[hx - r * 0.3, by - 8], [hx + r * 0.3, by - 8], [hx + r * 0.3, by + 6], [hx - r * 0.3, by + 6]], brim, 6); return; }
  g.fillStyle = "#ffffff"; g.font = `bold ${Math.round(r * 0.26)}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText(txt, fx, by - r * 0.32); g.fillText(txt, fx, by - r * 0.32); g.textBaseline = "alphabetic";
  // aba reta virada pro lado (estilo): sai do lado direito do boné, chata e comprida
  p.line([[hx - r * 1.0, by], [hx + r * 1.0, by]], 8, "#2e2e38");
  const b0 = hx + r * 0.62 + P.turn * r * 0.2, bt = by - 22; // aba (bico) saindo pro lado direito, vista de cima de leve
  p.fillPath([[b0 - r * 0.1, bt - 10], [b0 + r * 0.9, bt - 34], [b0 + r * 1.42, bt - 4], [b0 + r * 1.2, bt + 30], [b0 + r * 0.3, bt + 34], [b0 - r * 0.12, bt + 16]], brim, 10);
  p.line([[b0 + r * 0.05, bt + 4], [b0 + r * 1.25, bt - 8]], 4, "rgba(0,0,0,0.22)");
  p.ell(b0 + r * 0.85, bt + 4, 15, 10, "#f2c84a", 4); // adesivo dourado
};
/** cabelo penteado de lado (gerente): topete liso por fora do crânio + risca + brilho de gel */
const slickHair = (p: Pen, P: HzPose, hc: P2, r: number) => {
  const [hx, hy] = hc, g = p.g, s = P.back ? -1 : 1;
  const out = () => { g.beginPath(); g.moveTo(hx - r * 1.0, hy - r * 0.05); g.bezierCurveTo(hx - r * 1.12, hy - r * 0.9, hx - r * 0.5 * s, hy - r * 1.42, hx + r * 0.2 * s, hy - r * 1.24);
    g.bezierCurveTo(hx + r * 0.85, hy - r * 1.2, hx + r * 1.1, hy - r * 0.6, hx + r * 1.0, hy - r * 0.05); g.arc(hx, hy, r * 0.99, -0.05, Math.PI + 0.05, true); g.closePath(); };
  out(); g.fillStyle = HEAD; g.fill(); g.lineWidth = 12 * p.k; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  g.save(); out(); g.clip(); g.strokeStyle = "rgba(160,182,232,0.42)"; g.lineWidth = 6; g.lineCap = "round";
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(hx - r * (0.3 - 0.05 * k) * s, hy - r * (1.22 - 0.08 * k)); g.quadraticCurveTo(hx + r * 0.4 * s, hy - r * (1.25 - 0.1 * k), hx + r * (0.95 - 0.08 * k) * s, hy - r * (0.45 + 0.05 * k)); g.stroke(); }
  g.restore(); p.line([[hx - r * 0.42 * s, hy - r * 1.26], [hx - r * 0.66 * s, hy - r * 0.72]], 5);               // risca
};
/** gorro branco de padeiro + lápis atrás da orelha */
const bakerHat = (p: Pen, P: HzPose, hc: P2, r: number) => {
  const [hx, hy] = hc, g = p.g, by = hy - r * 0.62;
  if (!P.back) { g.save(); g.translate(hx + r * 0.98, hy - r * 0.05); g.rotate(-0.5); p.fillPath([[-8, -64], [8, -64], [8, 36], [0, 52], [-8, 36]], "#f2c032", 7); p.fillPath([[-8, 36], [8, 36], [0, 52]], "#f0d8a8", 4); p.fillPath([[-8, -64], [8, -64], [8, -76], [-8, -76]], "#e88aa0", 5); g.restore(); }
  p.fillPath([[hx - r * 0.82, by + r * 0.16], [hx - r * 0.8, by - r * 0.36], [hx + r * 0.8, by - r * 0.36], [hx + r * 0.82, by + r * 0.16]], "#f8f6f0", 11);
  g.save(); g.fillStyle = "rgba(170,175,190,0.35)"; g.fillRect(hx + r * 0.3, by - r * 0.34, r * 0.5, r * 0.48); g.restore();
  for (const [dx, dy, rr] of [[-0.5, -0.5, 0.36], [0, -0.62, 0.42], [0.5, -0.5, 0.36]] as const) p.ell(hx + dx * r, by + dy * r, rr * r, rr * r * 0.8, "#f8f6f0", 10);
  p.line([[hx - r * 0.8, by + r * 0.06], [hx + r * 0.8, by + r * 0.06]], 6, "#d8d4c8");
};

// ------------------------------------------------------------------ MÃE
export const MAE: HzLook = { id: "mae", outfit: "tee", hair: "bun", top: "#c0506e", topSh: "#963a54", pants: HEAD, pantsSh: "#2a2a30", shoe: "#8a4a2a",
  deco: {
    torso: (p, P) => { // saia + avental xadrez
      p.fillPath([[300 - 108, 700], [300 + 108, 700], [300 + 126, 896], [300 - 126, 896]], "#4a5a8a", 11);
      apron(p, P, "#f4ecd8", "#c8302a", 548, 852, true);
    },
    head: (p, P, hc, r) => { if (P.back) return; const g = p.g; g.save(); g.strokeStyle = "#c0506e"; g.lineWidth = 12; g.beginPath(); g.arc(hc[0], hc[1], r * 0.98, Math.PI * 1.32, Math.PI * 1.68); g.stroke(); g.restore(); }, // tiara (cabelo preso)
  } };
export const MAE_POSE = {
  neutra: hzPose({ eyes: "n", mouth: "flat", tL: [318, 660], tR: [284, 664] }),
  desconfiada: hzPose({ eyes: "half", look: 0.6, mouth: "frown", tilt: 7, lean: -2, tL: [372, 600], tR: [228, 604], hL: "ball", hR: "ball" }),             // braços cruzados
  golpe: hzPose({ eyes: "angry", mouth: "open", tilt: -5, aL: [40, -112], hL: "fist", tR: [476, 372], hR: "point", rotR: -50, lean: 2 }),                // "Filho, isso é golpe."
  orgulhosa: hzPose({ eyes: "happy", mouth: "smile", blush: 0.6, sq: 1.02, lean: -2, tL: [334, 566], tR: [268, 572], hL: "open", hR: "open" }),
  chorando: hzPose({ eyes: "happy", tears: 1, mouth: "wavy", blush: 0.5, tilt: 6, sq: 1.02, tL: [322, 474], tR: [280, 478], hL: "ball", hR: "ball" }), // chorando de alegria
  celular: hzPose({ eyes: "half", lookY: 0.8, look: 0.3, mouth: "frown", tilt: 6, tR: [352, 610], hR: "hold", pR: "phone", tL: [262, 640] }),
} as const;

// ------------------------------------------------------------------ SEU ZÉ (padeiro, caderninho do fiado SEMPRE na mão esquerda)
export const ZE: HzLook = { id: "ze", outfit: "tee", hair: "side", top: "#f4f2ec", topSh: "#c8c4b8", pants: "#5a5a62", pantsSh: "#44444c", shoe: "#2a2a30",
  deco: {
    torso: (p, P) => apron(p, P, "#fbfaf4", "#9aa0a8", 530, 846, false, true),
    head: (p, P, hc, r) => { mustache(p, P, hc, r, "#e4ded2"); bakerHat(p, P, hc, r); },
  } };
const NP = { pL: "notepad" as const, hL: "hold" as const };
export const ZE_POSE = {
  neutro: hzPose({ eyes: "n", mouth: "smile", ...NP, tL: [262, 640] }),
  anotando: hzPose({ eyes: "half", lookY: 0.8, look: -0.3, mouth: "flat", tilt: 6, ...NP, tL: [272, 604], tR: [318, 586], hR: "fist", pR: "pencil", rotR: 20 }),  // "ele anota. Na caneta."
  suspira: hzPose({ eyes: "sad", mouth: "wavy", tilt: 10, hy: 8, sq: 0.97, ...NP, tL: [292, 606], aR: [8, 4] }),                                          // "e suspira"
  cobrando: hzPose({ eyes: "smug", mouth: "smirk", tilt: -4, ...NP, tL: [236, 470], rotL: 0, aR: [40, -112], hR: "fist" }),                            // mostra o caderninho
  surpreso: hzPose({ eyes: "OO", mouth: "o", shock: 0.75, bristle: 0.4, sq: 1.03, ...NP, tL: [228, 520], tR: [430, 420], hR: "open", rotR: -20 }),
  feliz: hzPose({ eyes: "happy", mouth: "grin", sq: 1.03, ...NP, tL: [262, 620], aR: [150, 10], hR: "fist" }),                                       // quitou!
} as const;

// ------------------------------------------------------------------ SEU VÁLTER (gerente, gravata vermelha SEMPRE)
export const VALTER: HzLook = { id: "valter", outfit: "blazer", hair: "bald", top: "#4a5670", topSh: "#36405a", pants: "#3e4860", pantsSh: "#2e3648", shoe: "#1e1e24", tie: "#d0302a", shirt: "#f2efe6",
  deco: {
    torso: (p, P) => badge(p, P, "BANCO Z", "#1f6ad0", 236, 566),
    head: (p, P, hc, r) => slickHair(p, P, hc, r),                                  // cabelo penteado com risca (nunca espetado: espetado é do HEROI)
  } };
export const VALTER_POSE = {
  serio: hzPose({ eyes: "n", mouth: "flat", tL: [318, 662], tR: [284, 666] }),
  conversar: hzPose({ eyes: "half", mouth: "flat", lean: 4, tilt: -3, tL: [318, 662], tR: [430, 520], hR: "open", rotR: -60 }),                           // "A gente precisa conversar."
  gravata: hzPose({ eyes: "half", mouth: "smirk", look: 0.3, tR: [306, 518], hR: "fist", tL: [290, 540], hL: "fist", tilt: -3 }),                        // ajeita a gravata
  suando: hzPose({ eyes: "wide", mouth: "wavy", sweat: 3, look: -0.5, tR: [306, 518], hR: "fist", tL: [284, 664], tilt: 5 }),
  telefone: hzPose({ eyes: "half", mouth: "tiny", lookY: 0.3, tilt: 6, tR: [416, 316], hR: "hold", pR: "phone", rotR: 10, over: "R" }),                 // ligação das 3 da manhã
  susto: hzPose({ eyes: "OO", mouth: "shout", tL: [128, 352], tR: [472, 352], hL: "open", hR: "open", rotL: 25, rotR: -25, sweat: 2, shock: 1, sq: 1.04 }),
} as const;

// ------------------------------------------------------------------ KAIQUE (amigo interesseiro)
export const KAIQUE: HzLook = { id: "kaique", outfit: "tee", hair: "bald", top: "#2fa86a", topSh: "#22804e", pants: "#2e3442", pantsSh: "#20252f", shoe: "#f6f4ee",
  deco: {
    torso: (p, P) => { if (P.back) return; const x = 300 + tx(P), g = p.g; // corrente de ouro + pingente $
      g.save(); g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(x - 46, 488); g.quadraticCurveTo(x, 640, x + 46, 488); g.stroke(); g.strokeStyle = "#f2c84a"; g.lineWidth = 7; g.setLineDash([9, 5]); g.stroke(); g.setLineDash([]); g.restore();
      p.ell(x, 572, 20, 20, "#f2c84a", 6); g.fillStyle = INK; g.font = "bold 26px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", x, 573); g.textBaseline = "alphabetic"; },
    head: (p, P, hc, r) => {
      flatCap(p, P, hc, r, "#1e1e26", "#d8303a", "KAIQUE");
      if (!P.back && P.mouth === "teeth") { const fx = fxOf(P, hc, r), mx = fx + P.turn * r * 0.06, my = hc[1] + r * 0.56; p.g.fillStyle = "#f2c84a"; p.g.fillRect(mx + 2, my - 10, 16, 10); } // dente de ouro
    },
  } };
export const KAIQUE_POSE = {
  interesse: hzPose({ eyes: "smug", look: 0.8, mouth: "teeth", tilt: -4, tL: [320, 602], tR: [282, 606] }),                                      // esfrega as mãos olhando o saldo
  toContigo: hzPose({ eyes: "happy", mouth: "teeth", tilt: -6, aL: [70, 30], hL: "open", tR: [428, 466], hR: "thumb" }),                             // "Irmão, tô contigo."
  abraco: hzPose({ eyes: "happy", mouth: "grin", lean: -2, aL: [100, 20], aR: [100, 20], hL: "open", hR: "open" }),
  olhoNoSaldo: hzPose({ eyes: "wide", look: 0.9, lookY: 0.7, mouth: "teeth", tilt: 8, sweat: 1, tL: [300, 640], tR: [310, 636] }),                      // olha o celular do HEROI, não o rosto
  celular: hzPose({ eyes: "smug", lookY: 0.8, look: 0.3, mouth: "smirk", tilt: 6, tR: [352, 610], hR: "hold", pR: "phone", tL: [262, 640] }),
} as const;

// ------------------------------------------------------------------ LEÃO (mascote-piada de terno)
export const LEAO: HzLook = { id: "leao", outfit: "blazer", hair: "mane", hairCol: "#e8b62e", top: "#283456", topSh: "#1c2540", pants: "#283456", pantsSh: "#1c2540", shoe: "#1e1e24", tie: "#e8c040", shirt: "#f2efe6",
  deco: {
    behind: (p, P) => { const s = P.back ? -1 : 1, g = p.g; void g; // rabo com tufo
      p.curve([[300 + s * 30, 700], [300 + s * 150, 760], [300 + s * 170, 880], [300 + s * 210, 900]], 26); p.curve([[300 + s * 30, 700], [300 + s * 150, 760], [300 + s * 170, 880], [300 + s * 210, 900]], 13, "#d8a838");
      p.ell(300 + s * 214, 904, 26, 22, "#e8b62e", 9); },
    torso: (p, P) => badge(p, P, "LEÃO", "#b8862a", 236, 566),
    head: (p, P, hc, r) => { if (P.back) return; const fx = fxOf(P, hc, r), y = hc[1] + r * 0.33, g = p.g;   // focinho: nariz + bigodes
      p.fillPath([[fx - 22, y - 10], [fx + 22, y - 10], [fx, y + 12]], "#8a5a34", 6);
      g.save(); g.strokeStyle = "#f7f7f2"; g.lineWidth = 5; g.lineCap = "round"; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(fx + s * 40, y + 8 + k * 10); g.lineTo(fx + s * (92 + k * 4), y + k * 16 - 2); g.stroke(); } g.restore(); },
  } };
export const LEAO_POSE = {
  serio: hzPose({ eyes: "half", mouth: "flat", aR: [6, 0], hR: "fist", pR: "briefcase", tL: [300, 664] }),
  prancheta: hzPose({ eyes: "smug", mouth: "smirk", tL: [262, 600], hL: "hold", pL: "clipboard", tR: [320, 586], hR: "fist", pR: "pencil", rotR: 20, lookY: 0.4 }),
  bate: hzPose({ eyes: "angry", mouth: "flat", lean: 3, tR: [470, 400], hR: "fist", over: "R", aL: [6, 0], hL: "fist", pL: "briefcase" }),                         // bate na porta (DIA 30, 00:00)
  sorriso: hzPose({ eyes: "smug", mouth: "teeth", tilt: -4, aL: [40, -112], hL: "fist", aR: [6, 0], hR: "fist", pR: "briefcase" }),
  aponta: hzPose({ eyes: "angry", mouth: "open", aR: [86, 4], hR: "point", lean: 2, aL: [6, 0], hL: "fist", pL: "briefcase" }),
} as const;

// ================================================================== 002 (hz-qi, 17/11): DOUTORA CELESTE + PROFESSOR GENÉSIO + CACHORRO
// ------------------------------------------------------------------ DOUTORA CELESTE (terninho cinza-chumbo, coque alto, óculos na ponta do nariz,
// crachá SEM texto, PASTA VERMELHA "URGENTE" sempre debaixo do braço esquerdo; some quando a pasta/tablet vai pra mão). Sem partido, sem brasão.
const PASTA_NA_MAO = (P: HzPose) => P.pL === "pasta" || P.pR === "pasta" || P.pL === "pastaAberta" || P.pR === "pastaAberta" || P.pL === "tablet" || P.pR === "tablet";
const celesteLook = (id: string, pastaCor: string): HzLook => ({ id, outfit: "blazer", hair: "bun", top: "#4a4e58", topSh: "#363a44", pants: "#3e424c", pantsSh: "#2c3038", shoe: "#1e1e24", shirt: "#eef0f2",
  deco: {
    torso: (p, P) => {
      if (!P.back) { const x = 236 + tx(P), y0 = 566, g = p.g;                 // crachá sem texto (cordão cinza)
        p.line([[x - 6, y0 - 30], [x - 2, y0 - 42], [x + 6, y0 - 30]], 4, "#9aa0a8");
        p.fillPath([[x - 22, y0 - 28], [x + 22, y0 - 28], [x + 22, y0 + 28], [x - 22, y0 + 28]], "#fbfaf4", 6);
        g.fillStyle = "#8a8f9a"; g.fillRect(x - 19, y0 - 25, 38, 12); p.ell(x, y0 + 2, 8, 8, "#c8c4b8", 0); g.fillStyle = "#c8c4b8"; g.fillRect(x - 14, y0 + 16, 28, 5); }
      if (!PASTA_NA_MAO(P)) { const g = p.g; g.save(); g.translate(P.back ? 404 : 196, 612); g.rotate(P.back ? 0.14 : -0.14); drawPasta(p, 0, 0, 0.82, pastaCor); g.restore(); } // debaixo do braço (o braço passa por cima)
    },
    head: (p, P, hc, r) => {
      const g = p.g, [hx, hy] = hc;
      for (const k of [0, 1]) p.line([[hx - r * 0.42 + k * r * 0.2, hy - r * 1.42 - k * r * 0.06], [hx + r * 0.3 + k * r * 0.2, hy - r * 1.02 - k * r * 0.06]], 6, "#c8302a"); // 2 palitos paralelos no coque alto
      if (P.back) return;
      if (!(P.over ?? "").includes("L") && Math.abs(hc[0] - 300 - P.hx) < 1 && Math.abs(hc[1] - 286 - P.hy) < 1) { // relógio dourado no punho ESQUERDO (só no corpo inteiro; por cima da manga; desfaz o tilt da cabeça)
        const o: P2 = [214, 512], A = P.tL ? hzIK(o, P.tL, -1) : P.aL, [e, h] = limb2(o, A[0], A[1], 100, 96, -1), d = Math.atan2(h[1] - e[1], h[0] - e[0]), w: P2 = [h[0] - Math.cos(d) * 26, h[1] - Math.sin(d) * 26];
        g.save(); g.translate(300, 470); g.rotate(-rad(P.tilt)); g.translate(-300, -470); g.translate(w[0], w[1]); g.rotate(d);
        p.fillPath([[-8, -21], [8, -21], [8, 21], [-8, 21]], "#d8b04a", 5); p.ell(0, 0, 13, 13, "#f6f2e6", 5); p.line([[0, 0], [0, -8]], 3); g.restore(); }
      const fx = hx + P.turn * r * 0.26, ey = hy + r * 0.04 + P.lookY * 2, sep = r * 0.38, gy = ey + 30;
      g.save(); g.strokeStyle = "#e6c25a"; g.lineWidth = 6;                     // óculos de meia-lua na ponta do nariz
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(fx + s * sep - 40, gy - 6); g.lineTo(fx + s * sep + 40, gy - 6); g.quadraticCurveTo(fx + s * sep + 38, gy + 30, fx + s * sep, gy + 30); g.quadraticCurveTo(fx + s * sep - 38, gy + 30, fx + s * sep - 40, gy - 6); g.closePath(); g.globalAlpha = 0.2; g.fillStyle = "#cfe8ff"; g.fill(); g.globalAlpha = 1; g.stroke(); }
      g.beginPath(); g.moveTo(fx - sep + 40, gy - 2); g.quadraticCurveTo(fx, gy - 14, fx + sep - 40, gy - 2); g.stroke(); g.restore();
      for (const s of [-1, 1]) if (P.turn * s <= 0.3) p.ell(hx + s * r * 0.98, hy + r * 0.28, 9, 9, "#f4f0e6", 4);   // brincos de pérola
    },
  } });
export const CELESTE: HzLook = celesteLook("celeste", "#c8302a");
/** Cap 5, cascata: "agora ela fala pra amanhã" (pasta AZUL debaixo do braço) */
export const CELESTE_AZUL: HzLook = celesteLook("celesteAzul", "#2e6ad0");
const PASTA_ARM = { aL: [6, -34] as [number, number], hL: "ball" as const };    // braço esquerdo prendendo a pasta
export const CELESTE_POSE = {
  neutra: hzPose({ eyes: "half", mouth: "flat", ...PASTA_ARM, aR: [10, 6] }),
  praOntem: hzPose({ eyes: "half", mouth: "open", tilt: -3, look: 0.4, tL: [306, 636], hL: "fist", tR: [300, 600], hR: "point", rotR: 25 }),      // "Pra ontem.": dedo no relógio do punho esquerdo (pasta presa no braço)
  ordena: hzPose({ eyes: "half", mouth: "open", tilt: -4, look: 0.4, ...PASTA_ARM, tR: [470, 380], hR: "point", rotR: -40, lean: 2 }),          // dedo em riste, seca
  abrePasta: hzPose({ eyes: "half", lookY: 0.7, look: 0.2, mouth: "flat", tilt: 6, tR: [348, 640], hR: "hold", pR: "pastaAberta", rotR: -90, tL: [258, 610], hL: "point" }),
  celular: hzPose({ eyes: "half", mouth: "tiny", lookY: 0.2, tilt: 6, ...PASTA_ARM, tR: [416, 316], hR: "hold", pR: "phone", rotR: 10, over: "R" }), // ligação
  portao: hzPose({ eyes: "smug", mouth: "flat", tilt: -3, tR: [372, 640], hR: "hold", pR: "tablet", rotR: -90, tL: [228, 640], hL: "hold" }), // tablet virado pra frente (Cap 5)
  praAmanha: hzPose({ eyes: "happy", mouth: "smile", tilt: 6, ...PASTA_ARM, tR: [416, 316], hR: "hold", pR: "phone", rotR: 10, over: "R" }), // cascata (use com CELESTE_AZUL)
} as const;

// ------------------------------------------------------------------ PROFESSOR GENÉSIO = o PROFESSOR do kit (hero.ts), mesmo desenho do hzqi. Bordão: "cadê a conta?"
export const GENESIO: HzLook = PROFESSOR;
export const GENESIO_POSE = {
  neutro: hzPose({ eyes: "n", mouth: "flat", aL: [12, 8], aR: [12, 8] }),
  cadeConta: hzPose({ eyes: "smug", mouth: "flat", look: 0.5, tilt: 5, tL: [262, 600], hL: "hold", pL: "paper", rotL: 80, tR: [268, 578], hR: "point", rotR: 30 }), // dedo no papel, "sobrancelha" levantada
  empurraOculos: hzPose({ eyes: "half", mouth: "flat", tilt: -3, tR: [312, 300], hR: "point", rotR: -95, over: "R", tL: [262, 604], hL: "hold", pL: "paper", rotL: 80 }),
  olhaFolha: hzPose({ eyes: "wide", lookY: 0.6, mouth: "o", tilt: 6, tL: [270, 520], hL: "hold", pL: "paper", rotL: 80, aR: [12, 8] }),          // pega a folha, olha a folha
  telefone: hzPose({ eyes: "wide", mouth: "open", lookY: 0.2, tilt: 6, tR: [416, 316], hR: "hold", pR: "phone", rotR: 10, over: "R", aL: [12, 8] }), // "chama a coordenação"
  contaAqui: hzPose({ eyes: "happy", mouth: "smile", tilt: -4, tL: [262, 600], hL: "hold", pL: "paper", rotL: 80, tR: [430, 466], hR: "thumb" }),  // "Tá certo. E a conta tá aqui."
  reclama: hzPose({ eyes: "angry", mouth: "open", lean: 2, aR: [86, 4], hR: "point", aL: [12, 8] }),
} as const;

// ------------------------------------------------------------------ CACHORRO (vira-lata caramelo, de perfil, abana o rabo). Cartão 700x560, pé em y = 540.
export type CachorroOpt = { pose?: "empe" | "sentado" | "deitado"; rabo?: number; feliz?: boolean; coleira?: string; plaquinha?: string; dir?: 1 | -1; olho?: "n" | "fechado" | "triste" };
const CARAMELO = "#cc8a42", CARAMELO_SH = "#a8692e", CARAMELO_LT = "#efc890", ORELHA = "#8a5424";
export const drawCachorro = (g: CanvasRenderingContext2D, o: CachorroOpt = {}) => {
  const p = new Pen(g, 11, INK), pose = o.pose ?? "empe", w = o.rabo ?? 0;
  g.save(); if ((o.dir ?? 1) < 0) { g.translate(700, 0); g.scale(-1, 1); }
  const sit = pose === "sentado", lie = pose === "deitado";
  const leg = (x: number, y0: number, y1: number, col = CARAMELO) => { p.limb([[x, y0], [x, y1 - 14]], 34, col); p.ell(x + 8, y1 - 10, 24, 13, CARAMELO_LT, 8); };
  // rabo (atrás de tudo): abana com `rabo` (−1..1)
  const tb: P2 = sit ? [214, 470] : lie ? [176, 430] : [176, 300], ta = (sit ? -0.3 : -1.0) + w * 0.6;
  const t1: P2 = [tb[0] - 70 * Math.cos(ta + 0.5), tb[1] + 70 * Math.sin(ta - 0.2)], t2: P2 = [tb[0] - 96 * Math.cos(ta) - 20, tb[1] - 110 * Math.sin(-ta) * (sit ? 0.5 : 1)];
  p.curve([tb, t1, t2], 30 + 14); p.curve([tb, t1, t2], 30, CARAMELO);
  if (!sit && !lie) { leg(206, 330, 540, CARAMELO_SH); leg(420, 330, 540, CARAMELO_SH); }       // patas de trás do plano (mais escuras)
  if (sit) { p.ell(250, 452, 92, 76, CARAMELO, 11); p.ell(300, 528, 52, 16, CARAMELO_LT, 8);      // coxa sentada + pata
    p.fillPath([[230, 470], [300, 250], [440, 230], [430, 470]], CARAMELO, 11); leg(400, 380, 540); leg(352, 400, 540, CARAMELO_SH); }
  else if (lie) { p.ell(330, 450, 190, 72, CARAMELO, 11); p.ell(500, 520, 70, 18, CARAMELO_LT, 8); p.ell(560, 528, 60, 16, CARAMELO_LT, 8); }
  else { p.ell(316, 312, 176, 84, CARAMELO, 11); g.save(); g.beginPath(); g.ellipse(316, 312, 176, 84, 0, 0, 7); g.clip(); g.fillStyle = CARAMELO_LT; g.beginPath(); g.ellipse(330, 400, 150, 52, 0, 0, 7); g.fill(); g.restore();
    leg(180, 340, 540); leg(446, 340, 540); }
  // cabeça
  const hc: P2 = sit ? [470, 200] : lie ? [530, 360] : [520, 210];
  if (!lie) p.limb([[hc[0] - 60, hc[1] + 70], [hc[0] - 10, hc[1] + 20]], 70, CARAMELO);
  if (o.coleira) { const cx = hc[0] - 34, cy = hc[1] + 58; p.limb([[cx - 30, cy - 18], [cx + 22, cy + 18]], 16, o.coleira);
    p.ell(cx + 4, cy + 34, 20, 20, "#f2c84a", 6); if (o.plaquinha) { g.fillStyle = INK; g.font = "bold 13px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(o.plaquinha, cx + 4, cy + 35); g.textBaseline = "alphabetic"; } }
  p.ell(hc[0], hc[1], 82, 74, CARAMELO, 11);
  p.ell(hc[0] + 70, hc[1] + 34, 54, 36, CARAMELO_LT, 10);                                     // focinho
  p.ell(hc[0] + 118, hc[1] + 20, 16, 12, INK, 0);                                             // nariz
  p.line([[hc[0] + 112, hc[1] + 40], [hc[0] + 96, hc[1] + 54], [hc[0] + 70, hc[1] + 54]], 6);
  if (o.feliz) p.fillPath([[hc[0] + 78, hc[1] + 54], [hc[0] + 98, hc[1] + 54], [hc[0] + 96, hc[1] + 92], [hc[0] + 80, hc[1] + 92]], "#e0606e", 6); // língua
  const ex = hc[0] + 26, ey = hc[1] - 14, olho = o.olho ?? (o.feliz ? "fechado" : "n");
  if (olho === "fechado") p.curve([[ex - 14, ey + 4], [ex, ey - 10], [ex + 14, ey + 4]], 7);
  else { p.ell(ex, ey, 14, 17, INK, 0); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(ex + 4, ey - 6, 5, 0, 7); g.fill(); if (olho === "triste") p.line([[ex - 18, ey - 26], [ex + 14, ey - 18]], 6); }
  // orelha caída (vira-lata)
  p.fillPath([[hc[0] - 40, hc[1] - 60], [hc[0] - 2, hc[1] - 70], [hc[0] - 8, hc[1] + 4], [hc[0] - 44, hc[1] + 28]], ORELHA, 10);
  g.restore();
};
/** cachorro no mundo (pé em pos). `size` = altura do cartão em m (~0,62). Anime `rabo` com cachorroRabo(f). */
export const cachorroCard = (slot: string, pos: V3, o: CachorroOpt & { size?: number; res?: number; extra?: Partial<CardSpec> } = {}): CardSpec => {
  const res = o.res ?? 1, Q: CachorroOpt = { pose: o.pose, rabo: Math.round((o.rabo ?? 0) * 10) / 10, feliz: o.feliz, coleira: o.coleira, plaquinha: o.plaquinha, dir: o.dir, olho: o.olho };
  return { slot, key: "dog" + JSON.stringify(Q) + res, w: Math.round(700 * res), h: Math.round(560 * res), draw: (g) => { g.scale(res, res); drawCachorro(g, Q); }, pos, size: o.size ?? 0.62, anchor: 1, face: "yaw", ...(o.extra ?? {}) };
};
/** abanar o rabo: −1..1 (rápido = feliz) */
export const cachorroRabo = (f: number, vel = 0.9) => Math.sin(f * vel);

// ------------------------------------------------------------------ registro
export const ELENCO = {
  mae: { look: MAE, poses: MAE_POSE, size: 1.6, nome: "Mãe" },
  ze: { look: ZE, poses: ZE_POSE, size: 1.66, nome: "Seu Zé" },
  valter: { look: VALTER, poses: VALTER_POSE, size: 1.76, nome: "Seu Válter" },
  kaique: { look: KAIQUE, poses: KAIQUE_POSE, size: 1.72, nome: "Kaique" },
  leao: { look: LEAO, poses: LEAO_POSE, size: 1.86, nome: "Leão" },
  // 002 (hz-qi)
  celeste: { look: CELESTE, poses: CELESTE_POSE, size: 1.68, nome: "Doutora Celeste" },
  celesteAzul: { look: CELESTE_AZUL, poses: CELESTE_POSE, size: 1.68, nome: "Celeste (pasta azul)" },
  genesio: { look: GENESIO, poses: GENESIO_POSE, size: 1.7, nome: "Professor Genésio" },
} as const;
export type Quem = keyof typeof ELENCO;
export type PoseDe<Q extends Quem> = keyof (typeof ELENCO)[Q]["poses"];
const poseOf = (q: Quem, p: string | HzPose): HzPose => (typeof p === "string" ? ((ELENCO[q].poses as Record<string, HzPose>)[p] ?? (() => { throw new Error(`pose ${q}.${p} não existe`); })()) : p);
/** 3/4: lado 1 = rosto vira pra direita da tela, −1 = esquerda */
export const tresQuartos = (P: HzPose, lado: 1 | -1 = 1, k = 0.6): HzPose => ({ ...P, turn: lado * k, look: Math.max(-1, Math.min(1, P.look + lado * 0.5)) });
/** corpo inteiro no mundo (pé em pos). `mod` mexe na pose (wind, piscada, turn...) sem perder o nome. */
export const elencoCard = (q: Quem, pose: string | HzPose, slot: string, pos: V3, o: { size?: number; res?: number; mod?: Partial<HzPose>; extra?: Partial<CardSpec> } = {}): CardSpec =>
  hzCard(ELENCO[q].look, { ...poseOf(q, pose), ...(o.mod ?? {}) }, slot, pos, o.size ?? ELENCO[q].size, o.res ?? 1.6, o.extra ?? {});
/** só a cabeça (close): cartão quadrado centrado em pos */
export const elencoHead = (q: Quem, pose: string | HzPose, slot: string, pos: V3, o: { size?: number; res?: number; mod?: Partial<HzPose>; extra?: Partial<CardSpec> } = {}): CardSpec =>
  hzHeadCard(ELENCO[q].look, { ...poseOf(q, pose), ...(o.mod ?? {}) }, slot, pos, o.size ?? 0.9, o.res ?? 2, o.extra ?? {});
