// SET 3 · PADARIA DO SEU ZÉ (interior). Piso de ladrilho, azulejo verde até meia parede, letreiro "PADARIA DO ZÉ",
// prateleiras de pão, BALCÃO de vidro com doces, chapa com pão, máquina de café, caixa registradora, CADERNINHO DO FIADO
// no balcão (objeto "caderninho"), banquinhos, ventilador de teto, TV no canto, geladeira de refri, fachada de vidro (rua).
// Fundo z = -4 (prateleiras); balcão em z = -1,0 (tampo y = 1,05); fachada de vidro em z = +3,2. Câmera dentro, olhando -z.
import * as THREE from "three";
import * as P from "../../paint";
import { box, tbox, cyl, sph, plane, grp, tt, ttm, glow, hash, mat } from "../../build";
import { NOINK } from "../../post/ink";
import { noise1 } from "../../fluid";
import { HzSet, LIGHT, SET, cam, rel, V3 } from "./base";

const I = SET.padaria;
const CAD: V3 = [0.25, 1.07, -0.92];
export const PADARIA = {
  marks: { ze: rel(I, [-0.05, 0.28, -1.85]), // Zé em cima do estrado (y 0,28) pra aparecer do peito pra cima
     hz: rel(I, [-0.75, 0, -0.1]), caderninho: rel(I, CAD), chapa: rel(I, [2.3, 1.02, -2.7]), caixa: rel(I, [-1.9, 1.05, -1.0]), porta: rel(I, [-2.4, 0, 3.0]), banco1: rel(I, [-1.2, 0, -0.35]) },
  cams: {
    geral: cam(I, [0.7, 1.8, 2.7], [-0.3, 1.2, -2.0], 46, "aberto: balcão, Zé atrás, prateleiras e letreiro"),
    dollyBalcao: cam(I, [-3.4, 1.3, -0.25], [0.25, 1.1, -0.95], 34, "dolly pelo balcão até o caderninho (ande x de -3,4 a -0,6)"),
    ombroHz: cam(I, [-1.45, 2.0, 1.7], [0.0, 1.55, -1.85], 34, "por cima do ombro do HEROI, Zé de frente"),
    caderninho: cam(I, [0.25, 1.48, -0.45], [0.25, 1.07, -0.92], 30, "close do caderninho no balcão"),
    contraZe: cam(I, [0.6, 1.55, -3.0], [-0.75, 1.3, -0.1], 36, "contraplano por trás do balcão (HEROI e a porta de vidro)"),
    chapa: cam(I, [1.6, 1.4, -1.9], [2.3, 1.02, -2.7], 34, "pão na chapa (inserto)"),
  },
};

const menuTex = () => P.ctex("hzs_menu", 1024, 640, (g, r) => {
  g.fillStyle = "#1e2a22"; g.fillRect(0, 0, 1024, 640); g.strokeStyle = "#8a5a34"; g.lineWidth = 30; g.strokeRect(0, 0, 1024, 640);
  g.fillStyle = "#f6f2ea"; g.font = `bold 64px ${P.FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
  const it = [["PÃO NA CHAPA", "R$ 6"], ["PINGADO", "R$ 4"], ["COXINHA", "R$ 7"], ["SONHO", "R$ 5"], ["MISTO QUENTE", "R$ 9"]];
  it.forEach(([a, b], i) => { g.fillStyle = "#f6f2ea"; g.fillText(a, 60, 100 + i * 105); g.fillStyle = "#f2c84a"; g.textAlign = "right"; g.fillText(b, 964, 100 + i * 105); g.textAlign = "left"; });
  g.globalAlpha = 0.15; for (let i = 0; i < 300; i++) { g.fillStyle = "#ffffff"; g.fillRect(r() * 1024, r() * 640, 3, 3); } g.globalAlpha = 1;
}, false);
const avisoTex = () => P.ctex("hzs_aviso", 768, 512, (g) => {
  g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 768, 512); g.strokeStyle = "#c8302a"; g.lineWidth = 18; g.strokeRect(9, 9, 750, 494);
  g.fillStyle = "#c8302a"; g.font = `bold 96px ${P.FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FIADO", 384, 150);
  g.fillStyle = "#16120e"; g.font = `bold 56px ${P.FONT}`; g.fillText("SÓ AMANHÃ", 384, 290); g.font = `bold 36px Arial`; g.fillText("(o amanhã nunca chega)", 384, 400);
}, false);
const caderninhoTex = () => P.ctex("hzs_cad", 512, 384, (g, r) => {
  g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 512, 384); g.fillStyle = "#8a5a34"; g.fillRect(244, 0, 24, 384);
  g.strokeStyle = "rgba(60,90,150,0.45)"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(20, 50 + i * 38); g.lineTo(236, 50 + i * 38); g.stroke(); g.beginPath(); g.moveTo(276, 50 + i * 38); g.lineTo(492, 50 + i * 38); g.stroke(); }
  g.fillStyle = "#16120e"; g.font = "bold 34px Arial"; g.textAlign = "left"; g.fillText("HEROI", 30, 80); g.font = "italic 26px Arial";
  ["pão chapa", "pingado", "pão chapa", "coxinha", "pão chapa"].forEach((t, i) => g.fillText(t, 30, 120 + i * 38));
  g.fillStyle = "#c8302a"; g.font = "bold 46px Arial"; g.fillText("R$ 5.000", 286, 300); g.strokeStyle = "#c8302a"; g.lineWidth = 4; g.beginPath(); g.moveTo(286, 318); g.lineTo(480, 318); g.stroke();
  P.wear(g, r, 512, 384, 0.2);
}, false);

export const buildPadaria = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  // piso de ladrilho, paredes com azulejo até meia altura, teto
  tbox(group, ttm("hzs_pfloor", P.tileTex("hzs_pfloor", "#e8dcc0", "#c9775a", "#a89878", 8)), 0, -0.05, 0, 10, 0.1, 9, 2);
  const wall = ttm("hzs_pwall", P.wallTex("hzs_pwall", { top: "#f6e6c4", bot: "#efd9ae", trim: "#8a4a20", wainscot: "#3fa9a5", wainH: 0.42, wear: 0.18, grime: 0.28 }));
  tbox(group, wall, 0, 1.6, -4.1, 10, 3.2, 0.2, 3); tbox(group, wall, -5, 1.6, -0.5, 0.2, 3.2, 7.4, 3); tbox(group, wall, 5, 1.6, -0.5, 0.2, 3.2, 7.4, 3);
  box(group, tt("#efe2c8"), 0, 3.22, -0.5, 10, 0.06, 7.4);
  for (let i = 0; i < 4; i++) box(group, tt("#d8c8a8"), 0, 3.15, -3.4 + i * 1.8, 10, 0.08, 0.12); // vigas
  // letreiro + cardápio + aviso + relógio + calendário
  box(group, ttm("hzs_pdsign", P.signTex("hzs_pdsign", "PADARIA DO ZÉ", { bg: "#8a4a20", fg: "#fff0c8", sub: "DESDE 1987", border: "#16120e" })), 0, 2.75, -3.98, 4.2, 0.9, 0.1);
  box(group, ttm("hzs_menu", menuTex()), -3.3, 2.35, -3.98, 1.6, 1.0, 0.06);
  box(group, ttm("hzs_aviso", avisoTex()), 3.4, 2.4, -3.98, 0.9, 0.6, 0.03);
  cyl(group, tt("#f6f2ea"), 4.88, 2.5, -1.4, 0.3, 0.06, 20, 0, Math.PI / 2); for (const [a, l] of [[0.3, 0.2], [2.0, 0.14]]) box(group, tt("#16120e"), 4.84, 2.5 + Math.cos(a) * l / 2, -1.4 + Math.sin(a) * l / 2, 0.02, l, 0.025, 0, a);
  box(group, ttm("hzs_pcal", P.posterTex("hzs_pcal", "NOV", "#f6f2ea", "#c8302a", "star")), -4.88, 2.0, -2.2, 0.03, 0.62, 0.46, Math.PI / 2);
  // prateleiras de pão (fundo): 3 níveis de madeira, pães, baguetes, pacotes
  const wood = ttm("hzs_pshelf", P.woodTex("hzs_pshelf", "#a87a52", "#7a5434", 3));
  for (let n = 0; n < 3; n++) { const y = 0.95 + n * 0.5; tbox(group, wood, -0.6, y, -3.75, 5.6, 0.06, 0.5, 2);
    for (let i = 0; i < 14; i++) { const x = -3.2 + i * 0.38 + hash(i, n) * 0.06; if (n === 1 && i % 3 === 0) cyl(group, tt("#d89040"), x, y + 0.1, -3.7, 0.07, 0.42, 8, 0, Math.PI / 2 - 0.2); else sph(group, tt(i % 2 ? "#d89040" : "#c87a30"), x, y + 0.12, -3.72, 0.13, 1.35, 0.78, 0.85, 10); } }
  for (const x of [-3.4, 2.2]) box(group, tt("#7a5434"), x, 1.45, -3.75, 0.08, 1.4, 0.5);
  for (let i = 0; i < 6; i++) box(group, tt(["#f2c84a", "#e8504a", "#3a9a5a"][i % 3]), 2.7 + (i % 3) * 0.32, 1.1 + Math.floor(i / 3) * 0.35, -3.8, 0.26, 0.3, 0.16); // pacotes de biscoito
  tbox(group, ttm("hzs_estrado", P.woodTex("hzs_estrado", "#7a5434", "#5a3a24", 8)), 0, 0.13, -2.3, 7.6, 0.28, 2.2, 2); // estrado atrás do balcão
  // chapa + máquina de café + pia (atrás do balcão, à direita)
  box(group, tt("#9aa0a8"), 2.3, 0.48, -2.7, 1.6, 0.96, 0.7); box(group, tt("#2a2a30"), 2.3, 0.99, -2.7, 1.5, 0.06, 0.62);
  for (let i = 0; i < 4; i++) box(group, tt("#e8b060"), 1.85 + i * 0.3, 1.05, -2.7, 0.22, 0.05, 0.14); // pão na chapa
  const steam: THREE.Mesh[] = []; for (let i = 0; i < 3; i++) { const s = sph(group, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.18, depthWrite: false, fog: false }), 1.95 + i * 0.4, 1.3, -2.7, 0.12, 1, 1.6, 1, 8); s.layers.set(NOINK); steam.push(s); }
  box(group, tt("#c8302a"), 3.8, 1.3, -3.2, 0.7, 0.6, 0.5); box(group, tt("#2a2a30"), 3.8, 1.05, -2.98, 0.5, 0.1, 0.1); cyl(group, tt("#f6f2ea"), 3.7, 1.08, -2.95, 0.05, 0.08, 10); cyl(group, tt("#f6f2ea"), 3.9, 1.08, -2.95, 0.05, 0.08, 10);
  box(group, tt("#b8bcc6"), 3.8, 0.5, -3.2, 1.0, 1.0, 0.7);
  // BALCÃO: corpo de madeira + vitrine de vidro com doces + tampo
  tbox(group, ttm("hzs_pbal", P.woodTex("hzs_pbal", "#8a5a34", "#5a3a24", 6, true)), 0, 0.45, -1.0, 6.2, 0.9, 0.7, 2);
  box(group, tt("#f2efe6"), 0, 1.05, -1.0, 6.4, 0.06, 0.8);
  box(group, glow("#e8f6fa", 0.18), 2.0, 1.3, -0.98, 2.0, 0.46, 0.64); for (const x of [1.0, 3.0]) box(group, tt("#9aa0a8"), x, 1.3, -0.98, 0.04, 0.48, 0.66); box(group, tt("#9aa0a8"), 2.0, 1.54, -0.98, 2.04, 0.03, 0.66);
  for (let i = 0; i < 8; i++) { const x = 1.25 + (i % 4) * 0.5, z = -1.12 + Math.floor(i / 4) * 0.26; if (i % 2) sph(group, tt(["#f0a0b8", "#f6e0a0", "#8a5a34"][i % 3]), x, 1.15, z, 0.09, 1.3, 0.7, 1, 10); else cyl(group, tt(["#e8504a", "#f6f2ea", "#3a9a5a"][i % 3]), x, 1.13, z, 0.1, 0.1, 12); }
  // caixa registradora, guardanapo, pote de bala, açucareiro, CADERNINHO
  box(group, tt("#3a4658"), -1.9, 1.2, -1.0, 0.5, 0.26, 0.42); box(group, tt("#2a2a30"), -1.9, 1.42, -1.12, 0.36, 0.2, 0.06, 0, -0.4); box(group, glow("#7fe08a"), -1.9, 1.43, -1.09, 0.28, 0.08, 0.01, 0, -0.4);
  box(group, tt("#f6f2ea"), -0.9, 1.13, -0.85, 0.14, 0.1, 0.1); cyl(group, glow("#e8f6fa", 0.4), -1.3, 1.17, -0.8, 0.1, 0.22, 12); for (let i = 0; i < 6; i++) sph(group, tt(["#e8504a", "#f2c84a", "#3a9a5a"][i % 3]), -1.3 + (hash(i, 2) - 0.5) * 0.1, 1.1 + i * 0.03, -0.8, 0.03);
  cyl(group, tt("#e8e4da"), -0.55, 1.14, -0.8, 0.07, 0.14, 12);
  const cad = grp(group, CAD[0], CAD[1], CAD[2]); cad.name = "caderninho";
  box(cad, tt("#8a5a34"), 0, 0, 0, 0.34, 0.02, 0.26); box(cad, ttm("hzs_cadm", caderninhoTex()), 0, 0.012, 0, 0.32, 0.005, 0.24); cyl(cad, tt("#f2c032"), 0.22, 0.015, 0.02, 0.012, 0.18, 6, 0, Math.PI / 2);
  // banquinhos em frente ao balcão + geladeira de refri + TV + ventilador + luminárias
  for (let i = 0; i < 4; i++) { const x = -2.4 + i * 1.3; cyl(group, tt("#9aa0a8"), x, 0.38, -0.2, 0.04, 0.76, 8); cyl(group, tt("#c8302a"), x, 0.78, -0.2, 0.2, 0.08, 16); cyl(group, tt("#9aa0a8"), x, 0.02, -0.2, 0.18, 0.04, 12); }
  box(group, tt("#e8e4da"), -4.4, 1.0, -2.6, 0.9, 2.0, 0.8); box(group, glow("#cfeaf6", 0.5), -4.0, 1.05, -2.6, 0.04, 1.6, 0.66); for (let n = 0; n < 4; n++) for (let i = 0; i < 4; i++) cyl(group, tt(["#c8302a", "#3a9a5a", "#f2c84a", "#2e86d8"][(i + n) % 4]), -4.15, 0.45 + n * 0.4, -2.85 + i * 0.16, 0.05, 0.26, 8);
  box(group, ttm("hzs_frsign", P.signTex("hzs_frsign", "GELADO", { bg: "#2e86d8", fg: "#ffffff" }, 512, 160)), -4.4, 2.1, -2.2, 0.8, 0.22, 0.04);
  box(group, tt("#2a2a30"), 4.5, 2.6, -3.2, 0.06, 0.06, 0.4); box(group, tt("#1e1e24"), 4.3, 2.55, -3.2, 0.1, 0.55, 0.85, 0.5); box(group, glow("#5fd0a0"), 4.24, 2.55, -3.2, 0.02, 0.45, 0.75, 0.5); // TV (jogo)
  const fan = grp(group, 0, 3.0, -0.4); cyl(fan, tt("#9aa0a8"), 0, 0.08, 0, 0.03, 0.18, 6); cyl(fan, tt("#e8e4da"), 0, -0.04, 0, 0.12, 0.1, 12); for (let i = 0; i < 4; i++) box(fan, tt("#a87a52"), Math.cos((i * Math.PI) / 2) * 0.45, -0.06, Math.sin((i * Math.PI) / 2) * 0.45, 0.7, 0.02, 0.16, (-i * Math.PI) / 2);
  for (const x of [-2.2, 0, 2.2]) { cyl(group, tt("#2a2a30"), x, 2.9, -1.4, 0.01, 0.6, 4); cyl(group, tt("#2e7a5a"), x, 2.55, -1.4, 0.22, 0.18, 14, 0, 0, 0.06); sph(group, glow("#ffe2a0"), x, 2.46, -1.4, 0.08); }
  // fachada de vidro (frente) + porta + rua lá fora
  for (const [x, w] of [[-3.8, 2.4], [1.3, 7.4]] as const) { box(group, tt("#2a2a30"), x, 0.2, 3.2, w, 0.4, 0.1); box(group, tt("#2a2a30"), x, 3.0, 3.2, w, 0.4, 0.1); }
  for (const x of [-5, -2.6, -1.4, 1.5, 4.9]) box(group, tt("#2a2a30"), x, 1.6, 3.2, 0.1, 3.2, 0.12);
  const out = mat("hzs_pout", () => new THREE.MeshBasicMaterial({ map: P.ctex("hzs_pout", 2048, 768, (g, r) => { P.vgrad(g, 0, 0, 2048, 768, [[0, "#8cc8f0"], [0.55, "#d8ecf4"], [0.56, "#c8c0b4"], [1, "#9a948a"]]);
    let x = 0; while (x < 2048) { const w = 160 + r() * 180, h = 220 + r() * 160; g.fillStyle = ["#f0b8a0", "#a8d0e8", "#f0d890", "#b8e0b0"][Math.floor(r() * 4)]; g.fillRect(x, 430 - h, w, h); g.fillStyle = "#f6f2ea"; for (let yy = 430 - h + 30; yy < 400; yy += 70) for (let xx = x + 20; xx < x + w - 40; xx += 60) g.fillRect(xx, yy, 34, 40); x += w + 6; } }, false), fog: false }));
  const op = plane(group, out, 0, 1.6, 7, 16, 6, Math.PI); op.layers.set(NOINK);
  plane(group, new THREE.MeshBasicMaterial({ color: "#d8f0f8", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), 0, 1.6, 3.2, 10, 3.0, Math.PI);
  box(group, tt("#7a4a2a"), -2.0, 1.05, 3.22, 1.1, 2.1, 0.04); box(group, glow("#e8f6fa", 0.4), -2.0, 1.4, 3.2, 0.8, 1.2, 0.05);
  return { name: "padaria", group, light: LIGHT.interior,
    tick: (_d, f) => { fan.rotation.y = f * 0.35; steam.forEach((s, i) => { const u = ((f * 0.012 + i / 3) % 1); s.position.y = 1.15 + u * 0.7; s.scale.setScalar(0.6 + u); ((s.material as THREE.MeshBasicMaterial).opacity = 0.2 * (1 - u)); }); void noise1; } };
};
