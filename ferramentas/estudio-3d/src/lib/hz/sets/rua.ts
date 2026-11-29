// SET 2 · RUA BRASILEIRA de dia (reaproveitada do hznota, aprovada) + fachada da PADARIA DO ZÉ, agência do BANCO Z,
// casa da mãe (portão azul), montanhas de dinheiro (d.heap = a do meio da rua, d.city = cidade inteira, igual hzpix).
// Rua corre em x; frente das lojas em z = -4,2; meio-fio em z = -0,85; asfalto em z ≈ 3; câmeras em geral olham -z.
import * as THREE from "three";
import * as P from "../../paint";
import { box, tbox, cyl, sph, plane, grp, tt, ttm, glow, hash } from "../../build";
import { noise1 } from "../../fluid";
import { makeSky, SkyPal } from "../../../videos/mandioca-brava/amazon";
import { clockFace, stickerDraw, headlineDraw } from "../../../videos/hznota/cast";
import { heap } from "./celular";
import { HzSet, LIGHT, SET, cam, rel, V3 } from "./base";

const I = SET.rua;
const PADL: V3 = [-11, 0, -4.2], PONTOL: V3 = [-4, 0, -1.7], BANCAL: V3 = [7.0, 0, -3.45], CLOCKL: V3 = [4.6, 0, -1.55], SHOPL: V3 = [11, 0, -4.2], BANCOL: V3 = [22, 0, -4.2], CASAL: V3 = [-22, 0, -4.2];
const GLASS_Z = -4.2, BUS_Z = 1.6;
export const RUA = {
  marks: { padaria: rel(I, PADL), ponto: rel(I, PONTOL), banca: rel(I, BANCAL), relogio: rel(I, CLOCKL), vitrine: rel(I, SHOPL), banco: rel(I, BANCOL), casaMae: rel(I, CASAL),
    calcada: rel(I, [0, 0.14, -2.4]), hz: rel(I, [-1.5, 0.14, -2.2]), montanha: rel(I, [2, 0, 3.1]) },
  cams: {
    geral: cam(I, [-0.5, 1.7, 4.4], [-0.5, 1.9, -4], 46, "aberto do meio da rua: calçada, lojas, ponto, banca"),
    padaria: cam(I, [-11, 1.6, 2.4], [-11, 1.7, -4.2], 38, "fachada da PADARIA DO ZÉ"),
    banco: cam(I, [22, 1.6, 3.2], [22, 2.0, -4.2], 40, "fachada do BANCO Z (porta de vidro)"),
    casa: cam(I, [-22, 1.5, 2.6], [-22, 1.6, -4.2], 38, "portão/porta da casa da mãe"),
    vitrine: cam(I, [11, 1.5, -1.6], [11, 1.5, -6], 36, "atravessar o vidro da vitrine (avance z)"),
    drone: cam(I, [0, 26, 22], [0, 2, -10], 44, "drone alto (d.city sobe as montanhas)"),
    calcada: cam(I, [-3.4, 1.2, -1.0], [0.5, 1.3, -2.6], 34, "médio na calçada, pessoa contra lojas"),
  },
};

const COLS = ["#f0b8a0", "#a8d0e8", "#f0d890", "#b8e0b0", "#e8b8d8", "#f4e6c4", "#c8e0d8"];
const calcadaTex = () => P.ctex("hz_calcada", 1024, 1024, (g, r) => {
  g.fillStyle = "#ece4d4"; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#2a2622";
  for (let b = 0; b < 4; b++) { g.beginPath(); const y0 = b * 256; for (let x = 0; x <= 1024; x += 8) { const y = y0 + 60 + 70 * Math.sin((x / 1024) * Math.PI * 4); if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); } for (let x = 1024; x >= 0; x -= 8) { const y = y0 + 150 + 70 * Math.sin((x / 1024) * Math.PI * 4 + 0.6); g.lineTo(x, y); } g.closePath(); g.fill(); }
  for (let i = 0; i < 5000; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = r() > 0.5 ? "rgba(120,110,95,0.35)" : "rgba(255,255,255,0.25)"; g.lineWidth = 1.5; g.strokeRect(x, y, 10 + r() * 6, 10 + r() * 6); }
  P.wear(g, r, 1024, 1024, 0.3);
});
const building = (group: THREE.Group, k: number, x: number, w: number, h: number, z0: number, front: 1 | -1) => {
  const c = COLS[k % COLS.length], zc = z0 - front * 2;
  tbox(group, ttm("hz_w" + (k % 7), P.wallTex("hz_w" + (k % 7), { top: c, bot: P.tone(c, -0.08), trim: "#f6f2ea", wear: 0.14, grime: 0.24 })), x, h / 2, zc, w, h, 4, 3);
  box(group, tt(P.tone(c, -0.32)), x, h + 0.15, zc, w + 0.2, 0.3, 4.2);
  box(group, tt("#f6f2ea"), x, 3.0, z0 + front * 0.06, w, 0.12, 0.14);
  const fz = z0 + front * 0.03;
  for (let j = 0; j < Math.floor((h - 3.2) / 1.6); j++) for (const dx of w > 3.5 ? [-w / 4, w / 4] : [0]) {
    const y = 4.0 + j * 1.6; box(group, tt("#f6f2ea"), x + dx, y, fz, 0.95, 1.05, 0.06); box(group, glow(hash(k, j) > 0.6 ? "#ffe6a8" : "#9fd0f0"), x + dx, y, fz + front * 0.03, 0.78, 0.88, 0.02);
    if ((j + k) % 3 === 0) box(group, tt("#e8eef2"), x + dx, y - 0.35, fz + front * 0.18, 0.55, 0.34, 0.28);
    if ((j + k) % 4 === 1) { box(group, tt("#3a3a40"), x + dx, y - 0.62, fz + front * 0.35, 1.1, 0.05, 0.6); for (let q = 0; q < 6; q++) box(group, tt("#3a3a40"), x + dx - 0.5 + q * 0.2, y - 0.4, fz + front * 0.63, 0.025, 0.45, 0.025); }
  }
  if (k % 3 === 0) box(group, ttm("hz_roll", P.ctex("hz_roll", 256, 256, (g) => { g.fillStyle = "#9aa0a8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#7a8088"; for (let i = 0; i < 16; i++) g.fillRect(0, i * 16, 256, 5); })), x, 1.25, fz, Math.min(3, w - 0.6), 2.5, 0.06);
  else { box(group, tt("#7a4a2a"), x - w * 0.25, 1.05, fz, 0.95, 2.1, 0.06); box(group, glow("#cfe6ee"), x + w * 0.15, 1.4, fz, 1.4, 1.2, 0.04); }
};
const SKY: SkyPal = { stops: [[0, "#fdf0cc"], [0.14, "#d8ecf4"], [0.5, "#8cc8f0"], [1, "#3a86d6"]], clouds: { lit: "#ffffff", mid: "#e4eef8", low: "#b0c6e0" }, n: 44, seed: 52, night: "#3a465a", sun: [0.4, 0.45, -1], sunCol: "#fff2c8", sunK: 1.0 };

export const buildRua = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  plane(group, tt("#5a8a4a"), 0, -0.03, 0, 600, 600, 0, -Math.PI / 2);
  plane(group, ttm("hz_asph", P.rep(P.asphaltTex("hz_asph", "#4c4c56"), 50, 4)), 0, 0, 3.1, 240, 7.9, 0, -Math.PI / 2);
  for (let k = 0; k < 60; k++) box(group, tt("#f0c020"), -90 + k * 3, 0.01, 3.1, 1.4, 0.02, 0.12);
  for (let q = 0; q < 8; q++) box(group, tt("#f6f2ea"), -1.4 + q * 0.75, 0.012, 3.1, 0.42, 0.02, 7.2);
  const cal = ttm("hz_cal", P.rep(calcadaTex(), 60, 1.0));
  tbox(group, cal, 0, 0.07, -2.55, 240, 0.14, 3.4, 4); box(group, tt("#c8c0b4"), 0, 0.09, -0.86, 240, 0.18, 0.14);
  tbox(group, ttm("hz_walk", P.sidewalkTex("hz_walk", "#d8d0c4")), 0, 0.07, 8.6, 240, 0.14, 3.2, 2); box(group, tt("#c8c0b4"), 0, 0.09, 7.05, 240, 0.18, 0.14);
  const busyX = [PADL[0], SHOPL[0], BANCOL[0], CASAL[0]];
  let k = 0;
  for (let x = -60; x < 60; ) { const w = 3.6 + hash(k, 3) * 2.2; const xc = x + w / 2;
    if (!busyX.some((b) => Math.abs(xc - b) < 3.2 + w / 2 - 0.4)) building(group, k, xc, w - 0.05, 4.6 + hash(k, 1) * 6.5, -4.2, 1); x += w; k++; }
  for (let x = -60, j = 0; x < 60; j++) { const w = 4 + hash(j, 7) * 2; building(group, j + 3, x + w / 2, w - 0.05, 5 + hash(j, 8) * 7, 10.3, -1); x += w; }
  // PADARIA DO ZÉ (fachada)
  { const x = PADL[0]; tbox(group, ttm("hz_pw", P.wallTex("hz_pw", { top: "#f6e2b4", bot: "#e8cf98", trim: "#8a4a20", wainscot: "#8a4a20", wainH: 0.22, wear: 0.16, grime: 0.22 })), x, 2.9, -6.2, 6.2, 5.8, 4, 3);
    box(group, ttm("hzs_psign", P.signTex("hzs_psign", "PADARIA DO ZÉ", { bg: "#8a4a20", fg: "#fff0c8", sub: "PÃO NA CHAPA · FIADO SÓ PRA CONHECIDO", border: "#16120e" })), x, 3.85, -4.12, 4.6, 1.1, 0.14);
    box(group, ttm("hz_pawn", P.awningTex("hz_pawn", "#c8302a", "#f6f2ea", 10)), x, 2.95, -3.5, 6.0, 0.08, 1.4, 0, 0.32);
    box(group, tt("#2a2a32"), x + 1.2, 1.25, -4.16, 2.6, 2.5, 0.04); box(group, glow("#ffe2a0", 0.9), x - 1.5, 1.45, -4.14, 2.0, 1.2, 0.03);
    for (let i = 0; i < 10; i++) { const bx = x - 2.3 + (i % 5) * 0.4, by = 1.08 + Math.floor(i / 5) * 0.3; sph(group, tt(i % 3 ? "#d89040" : "#c87a30"), bx, by, -4.05, 0.13, 1.4, 0.75, 0.8, 10); }
    box(group, tt("#c89048"), x - 1.5, 0.45, -3.9, 2.2, 0.9, 0.3); cyl(group, tt("#a87a40"), x + 2.7, 0.25, -3.75, 0.28, 0.5, 10);
    for (const dx of [-2.6, 2.6]) { box(group, tt("#f6f2ea"), x + dx, 0.45, -2.9, 0.6, 0.04, 0.6); cyl(group, tt("#c8302a"), x + dx, 0.22, -2.9, 0.04, 0.45, 6); } } // mesinhas na calçada
  // BANCO Z (agência): fachada de vidro azul, letreiro, caixa eletrônico, porta giratória vista de fora
  { const x = BANCOL[0]; tbox(group, ttm("hzs_bkw", P.wallTex("hzs_bkw", { top: "#e8eef2", bot: "#cfd8e0", trim: "#1f6ad0", wainscot: "#9aa6b4", wainH: 0.12, wear: 0.06, grime: 0.1 })), x, 3.4, -6.2, 6.4, 6.8, 4, 3);
    box(group, ttm("hzs_bksign", P.signTex("hzs_bksign", "BANCO Z", { bg: "#1f6ad0", fg: "#ffffff", sub: "SEU DINHEIRO EM BOAS MÃOS", border: "#16120e" })), x, 4.6, -4.1, 4.8, 1.2, 0.16);
    box(group, ttm("hzs_bkglass", P.glassTex("hzs_bkglass", { sky: "#bfe0f4", hor: "#7ab0d8", frame: "#2a2a30", cols: 4, rows: 2, inside: "#3a5a7a" })), x, 1.7, -4.14, 5.4, 3.0, 0.06);
    cyl(group, tt("#2a2a30"), x, 2.95, -3.6, 1.0, 0.12, 20); cyl(group, glow("#cfeaf6", 0.35), x, 1.45, -3.6, 0.98, 2.9, 20); for (let a = 0; a < 4; a++) box(group, tt("#2a2a30"), x, 1.45, -3.6, 1.9, 2.8, 0.05, (a * Math.PI) / 4);
    box(group, tt("#3a4658"), x + 3.6, 1.0, -3.9, 0.8, 2.0, 0.5); box(group, glow("#7fe0ff"), x + 3.6, 1.35, -3.64, 0.5, 0.38, 0.02); box(group, tt("#1f6ad0"), x + 3.6, 1.95, -3.64, 0.8, 0.2, 0.04); }
  // CASA DA MÃE: casinha térrea com muro baixo, portão azul, janela com grade, porta de madeira com vidro canelado
  { const x = CASAL[0]; tbox(group, ttm("hzs_cmw", P.wallTex("hzs_cmw", { top: "#cfe8c8", bot: "#b8d8b0", trim: "#f6f2ea", wainscot: "#8ab88a", wainH: 0.18, wear: 0.2, grime: 0.3 })), x, 1.6, -7.2, 6.4, 3.2, 5, 3);
    box(group, tt("#b8503a"), x, 3.35, -7.2, 6.8, 0.3, 5.4); for (let i = 0; i < 9; i++) box(group, tt(i % 2 ? "#c8603a" : "#a84a30"), x - 3.2 + i * 0.8, 3.6, -7.2, 0.78, 0.2, 5.2); // telhado
    box(group, tt("#7a4a2a"), x - 1.2, 1.05, -4.68, 1.0, 2.1, 0.06); box(group, glow("#e8f0f4", 0.85), x - 1.2, 1.55, -4.64, 0.5, 0.7, 0.02); // porta + vidro
    box(group, tt("#f6f2ea"), x + 1.4, 1.6, -4.68, 1.4, 1.1, 0.06); box(group, glow("#9fd0f0"), x + 1.4, 1.6, -4.65, 1.2, 0.9, 0.02); for (let q = 0; q < 6; q++) box(group, tt("#2a2a30"), x + 0.85 + q * 0.22, 1.6, -4.6, 0.03, 1.0, 0.03);
    box(group, tt("#e8e0d0"), x - 2.2, 0.6, -4.2, 2.0, 1.2, 0.18); box(group, tt("#e8e0d0"), x + 2.2, 0.6, -4.2, 2.0, 1.2, 0.18);
    for (let q = 0; q < 10; q++) box(group, tt("#2e6ac8"), x - 1.1 + q * 0.24, 0.75, -4.2, 0.06, 1.5, 0.06); box(group, tt("#2e6ac8"), x, 1.45, -4.2, 2.4, 0.08, 0.08); box(group, tt("#2e6ac8"), x, 0.08, -4.2, 2.4, 0.08, 0.08);
    for (let i = 0; i < 4; i++) sph(group, tt(["#3a8a3a", "#4a9a3e"][i % 2]), x - 2.8 + i * 0.4, 1.35, -4.4, 0.32, 1, 0.8, 1, 9); }
  // PONTO DE ÔNIBUS
  { const [x, , z] = PONTOL; for (const dx of [-1.1, 1.1]) box(group, tt("#3a3a40"), x + dx, 1.25, z - 0.4, 0.08, 2.5, 0.08); box(group, glow("#cfeaf6", 0.45), x, 1.3, z - 0.45, 2.2, 1.9, 0.02);
    box(group, tt("#2e86d8"), x, 2.55, z, 2.6, 0.08, 1.3); box(group, tt("#3a3a40"), x, 0.48, z - 0.25, 1.8, 0.06, 0.38); box(group, ttm("hz_bsign", P.signTex("hz_bsign", "ÔNIBUS", { bg: "#2e86d8", fg: "#ffffff" })), x + 1.45, 2.2, z + 0.4, 0.6, 0.3, 0.04); cyl(group, tt("#9aa0a8"), x + 1.45, 1.1, z + 0.4, 0.04, 2.2, 6); }
  // BANCA DE JORNAL (manchetes do tema)
  { const [x, , z] = BANCAL; box(group, tt("#2e7a44"), x, 1.15, z, 1.8, 2.3, 1.2); box(group, tt("#24603a"), x, 2.42, z + 0.15, 2.1, 0.12, 1.6);
    box(group, tt("#16120e"), x, 1.15, z + 0.61, 1.6, 1.9, 0.02);
    const hl = [["PIX", "DOBRA?"], ["BANCO Z", "LUCRA"], ["LEÃO", "DE OLHO"]];
    hl.forEach(([a, b], i) => box(group, ttm("hzs_hl" + i, P.ctex("hzs_hl" + i, 512, 700, headlineDraw(a, b), false)), x - 0.52 + i * 0.52, 1.4 + (i === 1 ? 0.1 : 0), z + 0.64, i === 1 ? 0.6 : 0.46, i === 1 ? 0.82 : 0.63, 0.02));
    for (let i = 0; i < 7; i++) box(group, tt(COLS[i % 7]), x - 0.66 + i * 0.22, 0.55, z + 0.64, 0.18, 0.26, 0.03); }
  // RELÓGIO DE RUA (d.clock)
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512; const clockTex = new THREE.CanvasTexture(cv); clockTex.colorSpace = THREE.SRGBColorSpace;
  cyl(group, tt("#4a4e56"), CLOCKL[0] + 0.02, 1.1, CLOCKL[2], 0.08, 2.2, 8);
  plane(group, new THREE.MeshBasicMaterial({ map: clockTex }), CLOCKL[0] - 0.06, 2.7, CLOCKL[2], 1.8, 0.9, -Math.PI / 2); box(group, tt("#2a2d32"), CLOCKL[0], 2.7, CLOCKL[2], 0.1, 1.02, 1.92);
  let clockKey = "";
  // LOJA MODAS com VITRINE (oca)
  const shopLights: THREE.MeshBasicMaterial[] = [];
  { const x = SHOPL[0], W = 5.6, D = 5.2, zb = GLASS_Z - D;
    const wall = ttm("hz_sw", P.wallTex("hz_sw", { top: "#f8d8e4", bot: "#f0c4d4", trim: "#f6f2ea", wainscot: "#f6f2ea", wainH: 0.15, wear: 0.08, grime: 0.1 }));
    tbox(group, wall, x, 1.6, zb, W, 3.2, 0.1, 3); tbox(group, wall, x - W / 2, 1.6, GLASS_Z - D / 2, 0.1, 3.2, D, 3); tbox(group, wall, x + W / 2, 1.6, GLASS_Z - D / 2, 0.1, 3.2, D, 3);
    tbox(group, ttm("hz_sfl", P.woodTex("hz_sfl", "#c89868", "#a07848")), x, 0.02, GLASS_Z - D / 2, W, 0.04, D, 3);
    box(group, tt("#f6f2ea"), x, 3.25, GLASS_Z - D / 2, W, 0.1, D);
    tbox(group, ttm("hz_sfac", P.wallTex("hz_sfac", { top: "#2a2a34", bot: "#22222a", trim: "#e8c040", wear: 0.1, grime: 0.15 })), x, 4.7, GLASS_Z - 2, W + 0.6, 3.0, 4, 3);
    box(group, ttm("hz_ssign", P.signTex("hz_ssign", "MODAS", { bg: "#e84a8a", fg: "#ffffff", sub: "BELEZA EM DIA", border: "#16120e", italic: true })), x, 3.9, GLASS_Z + 0.1, 4.2, 1.0, 0.14);
    box(group, tt("#2a2a30"), x, 0.17, GLASS_Z, W, 0.34, 0.2); box(group, tt("#2a2a30"), x, 3.05, GLASS_Z, W, 0.2, 0.2);
    for (const dx of [-W / 2, -W / 6, W / 6, W / 2]) box(group, tt("#2a2a30"), x + dx, 1.6, GLASS_Z, 0.1, 2.9, 0.14);
    const mc = ["#e8402a", "#2e86d8", "#f0c020"];
    for (let i = 0; i < 3; i += 2) { const mx = x - 2.0 + i * 2.0, mz = GLASS_Z - 0.9; cyl(group, tt("#d8d0c8"), mx, 0.5, mz, 0.03, 1.0, 6); cyl(group, tt(mc[i]), mx, 1.25, mz, 0.2, 0.75, 10, 0, 0, 0.25); sph(group, tt("#efe6dc"), mx, 1.82, mz, 0.15, 1, 1.15, 1, 12); box(group, tt("#2a2a30"), mx, 0.06, mz, 0.4, 0.06, 0.4); }
    { const rz = GLASS_Z - 4.7; box(group, tt("#9aa0a8"), x, 1.6, rz, 3.6, 0.04, 0.04); for (let q = 0; q < 12; q++) box(group, tt(["#e84a8a", "#3a9a5a", "#f6f2ea", "#5a3aa8", "#e8a020"][q % 5]), x - 1.6 + q * 0.29, 1.15, rz, 0.06, 0.8, 0.42); }
    for (let i = 0; i < 4; i++) { const m = new THREE.MeshBasicMaterial({ color: "#fff4d8" }); shopLights.push(m); box(group, m, x - 1.8 + i * 1.2, 3.17, GLASS_Z - 2.4, 0.5, 0.04, 0.5); }
    box(group, tt("#f6f2ea"), x + 2.2, 1.2, zb + 0.4, 0.8, 0.06, 0.6);
    const gm = new THREE.MeshBasicMaterial({ color: "#d8f0f8", transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
    plane(group, gm, x, 1.6, GLASS_Z + 0.02, W - 0.1, 2.9);
    const sheen = new THREE.MeshBasicMaterial({ map: P.ctex("hz_sheen", 512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.fillStyle = "rgba(255,255,255,0.55)"; for (const [a, b] of [[60, 110], [200, 40], [280, 18]]) { g.beginPath(); g.moveTo(a, 512); g.lineTo(a + b, 512); g.lineTo(a + b + 300, 0); g.lineTo(a + 300, 0); g.fill(); } }, false), transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
    plane(group, sheen, x, 1.6, GLASS_Z + 0.025, W - 0.1, 2.9);
    const st = new THREE.MeshBasicMaterial({ map: P.ctex("hz_stick", 1024, 340, stickerDraw, false), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    plane(group, st, x + 1.6, 2.55, GLASS_Z + 0.03, 1.6, 0.53); }
  // postes, fios, árvores, lixeira, hidrante
  for (let i = 0; i < 16; i++) { const x = -58 + i * 8; cyl(group, tt("#9aa0a8"), x, 3.6, -0.98, 0.09, 7.2, 6); box(group, tt("#9aa0a8"), x, 6.9, -0.98, 1.4, 0.07, 0.07); sph(group, glow("#fff0c0"), x + 0.6, 6.75, -0.98, 0.14); box(group, tt("#3a3a40"), x, 5.2, -0.9, 0.3, 0.45, 0.2); }
  for (let w = 0; w < 3; w++) for (let i = 0; i < 15; i++) { const x0 = -58 + i * 8; for (let s = 0; s < 8; s++) { const u0 = s / 8, u1 = (s + 1) / 8, sag = 0.55 + w * 0.1, y0 = 6.5 - w * 0.22 - sag * 4 * u0 * (1 - u0), y1 = 6.5 - w * 0.22 - sag * 4 * u1 * (1 - u1); box(group, tt("#1e1e22"), x0 + 8 * (u0 + u1) / 2, (y0 + y1) / 2, -1.0 + w * 0.08, Math.hypot(1, y1 - y0), 0.025, 0.025, 0, 0, Math.atan2(y1 - y0, 1)); } }
  for (let i = 0; i < 12; i++) { const x = -46 + i * 8 + 3.5 + hash(i, 4); if ([PONTOL[0], CLOCKL[0], BANCAL[0]].some((b) => Math.abs(x - b) < 1.8) || Math.abs(x - SHOPL[0]) < 3.5) continue; cyl(group, tt("#7a5030"), x, 1.2, -1.35, 0.11, 2.4, 7); for (let b = 0; b < 3; b++) sph(group, tt(["#3a8a3a", "#4a9a3e", "#2e7a36"][(i + b) % 3]), x + (b - 1) * 0.45, 2.9 + (b % 2) * 0.3, -1.35 + (b - 1) * 0.2, 0.75 + hash(i, b) * 0.25, 1, 0.85, 1, 9); box(group, tt("#8a6a48"), x, 0.15, -1.35, 0.8, 0.04, 0.8); }
  cyl(group, tt("#e8402a"), -7.2, 0.35, -1.1, 0.12, 0.7, 10); cyl(group, tt("#3a9a5a"), 7.6, 0.45, -1.15, 0.24, 0.9, 10);
  for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5 + hash(i, 9) * 1.5, c = ["#c8302a", "#2e7ad8", "#f6f2ea", "#3a9a5a", "#f0c020", "#5a3aa8"][i % 6]; box(group, tt(c), x, 0.62, 5.9, 4.0, 0.75, 1.75); box(group, tt(P.tone(c, -0.1)), x - 0.2, 1.22, 5.9, 2.2, 0.5, 1.6); box(group, glow("#bfe0f0"), x - 0.2, 1.22, 5.08, 2.0, 0.4, 0.02); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(group, tt("#1a1a1a"), x + a * 1.35, 0.32, 5.9 + b * 0.88, 0.32, 0.22, 10, Math.PI / 2); }
  const bus = grp(group, 0, 0, BUS_Z);
  { box(bus, ttm("hz_busb", P.ctex("hz_busb", 1024, 256, (g) => { P.vgrad(g, 0, 0, 1024, 256, [[0, "#f6f2ea"], [0.55, "#f6f2ea"], [0.56, "#2e86d8"], [0.75, "#2e86d8"], [0.76, "#f0c020"], [1, "#f0c020"]]); }, false)), -6, 1.55, 0, 12, 2.6, 2.5);
    for (let i = 0; i < 7; i++) box(bus, glow("#bfe0f0"), -11 + i * 1.6, 2.1, 1.26, 1.3, 0.85, 0.02); box(bus, glow("#bfe0f0"), 0.01, 2.0, 0, 0.02, 1.1, 2.2);
    box(bus, ttm("hz_busn", P.signTex("hz_busn", "CENTRO", { bg: "#16120e", fg: "#ffb040" })), 0.02, 2.75, 0, 0.02, 0.3, 1.4, Math.PI / 2);
    for (const a of [-1.5, -9.5]) for (const b of [-1, 1]) cyl(bus, tt("#1a1a1a"), a, 0.48, b * 1.18, 0.48, 0.3, 12, Math.PI / 2); }
  // montanhas de dinheiro (hzpix): a 0 no meio da rua (d.heap), as outras atrás dos prédios (d.city)
  const heaps = [heap(group, [2, 0, 3.1], 3, 6, 1), heap(group, [16, 0, -20], 9, 26, 7), heap(group, [-20, 0, -22], 10, 30, 13), heap(group, [-36, 0, -40], 14, 44, 21), heap(group, [30, 0, -44], 13, 40, 31), heap(group, [-8, 0, -60], 18, 60, 41), heap(group, [-24, 0, 26], 9, 22, 51), heap(group, [24, 0, 28], 10, 24, 61)];
  const sky = makeSky("hzs_ruasky", SKY);
  return { name: "rua", group, light: LIGHT.dia, follow: sky, shadowMinZ: GLASS_Z - 0.1,
    tick: (d, f, c) => {
      bus.position.x = -70 + f * 0.22;
      const ck = d.clock ?? ["07:42", "28°C"], key = ck.join("|");
      if (key !== clockKey) { const g = cv.getContext("2d")!; g.clearRect(0, 0, 1024, 512); clockFace(ck[0], ck[1])(g); clockTex.needsUpdate = true; clockKey = key; }
      shopLights.forEach((m, i) => m.color.setScalar(0.85 + 0.15 * noise1(f, i + 4, 0.6)));
      const u = d.heap ?? 0, cc = d.city ?? 0;
      heaps.forEach((g, k) => { const v = k === 0 ? u : Math.max(0, Math.min(1, (cc - (k - 1) * 0.08) / 0.5)); g.visible = v > 0.01; g.scale.set(0.4 + 0.6 * Math.min(1, v * 1.4), Math.max(0.01, v), 0.4 + 0.6 * Math.min(1, v * 1.4)); });
      const su = (sky.material as THREE.ShaderMaterial).uniforms; su.uD.value = 1 - 0.55 * (d.dim ?? 0); su.uO.value = f * 0.00008; void c;
    } };
};
