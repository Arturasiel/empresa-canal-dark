// SET 11 · BRASÍLIA (longo 002 hz-qi, Cap 3). Sala de reunião genérica: MESA DO TAMANHO DE UM ÔNIBUS (12 m, madeira
// escura, cadeiras de couro e microfones de haste), pilhas de PASTAS VERMELHAS "URGENTE", a pasta "ASSUNTOS NÃO
// URGENTES" com carimbo URGENTE, janelão com céu de cerrado (sem prédio real, sem bandeira, sem brasão), relógio, planta.
// Mesa ao longo de x (x = −6..+6, z = −1); o HEROI numa ponta (x −6,9), a Doutora Celeste na outra (x +6,9). Janela em z = −5.
// d.pastasVoam (0..1): as pastas de cima da mesa sobem girando (canto 2, confete).
import * as THREE from "three";
import * as P from "../../paint";
import { box, tbox, cyl, sph, plane, grp, tt, ttm, glow, hash, mat } from "../../build";
import { NOINK } from "../../post/ink";
import { HzSet, cam, rel, V3 } from "./base";
import { SET_QI, LIGHT_QI, QiDesc } from "./qibase";

const I = SET_QI.brasilia;
const TZ = -1, TOP = 0.78;
export const BRASILIA = {
  marks: { hzPonta: rel(I, [-6.95, 0, TZ]), celeste: rel(I, [6.95, 0, TZ]), hzMesa: rel(I, [0, TOP, TZ]), pastaNaoUrgente: rel(I, [5.4, TOP + 0.03, TZ - 0.5]), mesaTopo: rel(I, [0, TOP, TZ]),
    janela: rel(I, [0, 2.0, -4.9]), cadeiras: [-4.5, -3, -1.5, 0, 1.5, 3, 4.5].flatMap((x) => [rel(I, [x, 0, TZ - 1.75]), rel(I, [x, 0, TZ + 1.75])]) as V3[] },
  cams: {
    geral: cam(I, [0, 3.0, 4.7], [0, 0.8, TZ - 0.5], 58, "aberto: a mesa-ônibus inteira, janelão de cerrado ao fundo"),
    dollyMesa: cam(I, [-8.8, 1.45, TZ], [7, 1.15, TZ], 38, "dolly pela mesa da ponta do HEROI até a Celeste (avance x)"),
    ombroHz: cam(I, [-7.7, 1.5, TZ + 0.5], [6.95, 1.25, TZ], 26, "por cima do ombro do HEROI: Celeste minúscula na outra ponta"),
    celeste: cam(I, [5.3, 1.35, TZ + 0.9], [6.95, 1.35, TZ], 34, "médio da Celeste na ponta dela (pasta aberta)"),
    cima: cam(I, [0, 10, TZ + 0.5], [0, 0, TZ], 62, "plongée total: a mesa do tamanho de um ônibus"),
    pasta: cam(I, [5.0, 1.3, TZ + 0.2], [5.4, TOP, TZ - 0.5], 30, "inserto: pasta ASSUNTOS NÃO URGENTES / URGENTE"),
    janela: cam(I, [0, 1.6, 3.2], [0, 2.0, -6], 44, "contra a janela (silhuetas contra o cerrado)"),
  },
};

const cerradoTex = () => P.ctex("hzq_cerrado", 2048, 1024, (g, r) => {
  P.vgrad(g, 0, 0, 2048, 1024, [[0, "#6ab4ec"], [0.55, "#bfe0f0"], [0.72, "#f4dcb0"], [1, "#f0c890"]]);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(255,255,255,0.7)"; const x = r() * 2048, y = 90 + r() * 260; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 46, y - (k % 2) * 16, 70, 30, 0, 0, 7); g.fill(); } }
  g.fillStyle = "#c8a46a"; g.fillRect(0, 760, 2048, 264); g.fillStyle = "#b08a50"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * 2048, 800 + r() * 200, 80 + r() * 120, 10 + r() * 14, 0, 0, 7); g.fill(); }
  g.fillStyle = "#a8945a"; g.beginPath(); g.moveTo(0, 770); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, 760 - 18 * Math.sin(x * 0.004) - 8 * r()); g.lineTo(2048, 800); g.lineTo(0, 800); g.fill();
  for (let i = 0; i < 18; i++) { const x = 60 + r() * 1930, y = 770 + r() * 140, s = 0.6 + r() * 0.8; // árvores tortas do cerrado
    g.strokeStyle = "#4a3424"; g.lineWidth = 8 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20 * s, y - 50 * s, x - 10 * s, y - 90 * s); g.stroke();
    g.fillStyle = r() < 0.5 ? "#5a7a3a" : "#6a8a42"; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x - 10 * s + (k - 1.5) * 26 * s, y - 100 * s - (k % 2) * 14 * s, 34 * s, 18 * s, 0, 0, 7); g.fill(); } }
}, false);
const folderTex = (txt: string, stamp?: string) => P.ctex("hzq_fd" + txt + (stamp ?? ""), 512, 384, (g) => {
  g.fillStyle = "#c8302a"; g.fillRect(0, 0, 512, 384); g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(0, 0, 60, 384);
  g.fillStyle = "#fbfaf4"; g.fillRect(70, 120, 380, 110); g.fillStyle = "#c8302a"; g.textAlign = "center"; g.textBaseline = "middle";
  let fs = 64; g.font = `bold ${fs}px ${P.FONT}`; while (g.measureText(txt).width > 360 && fs > 24) { fs -= 4; g.font = `bold ${fs}px ${P.FONT}`; } g.fillText(txt, 260, 176);
  if (stamp) { g.save(); g.translate(300, 300); g.rotate(-0.18); g.strokeStyle = "#16120e"; g.lineWidth = 10; g.strokeRect(-150, -42, 300, 84); g.fillStyle = "#16120e"; g.font = `bold 62px ${P.FONT}`; g.fillText(stamp, 0, 4); g.restore(); }
  g.strokeStyle = "#16120e"; g.lineWidth = 12; g.strokeRect(6, 6, 500, 372);
}, false);

export const buildBrasilia = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  tbox(group, ttm("hzq_carpete", P.fabricTex("hzq_carpete", "#4a5a78", "#40506c")), 0, -0.05, 0, 20, 0.1, 12, 3);
  const wall = ttm("hzq_bwall", P.wallTex("hzq_bwall", { top: "#efe6d4", bot: "#8a6a4a", trim: "#5a4028", wainscot: "#7a5a3a", wainH: 0.4, wear: 0.06, grime: 0.08 }));
  tbox(group, wall, -10, 1.9, 0, 0.2, 3.8, 12, 3); tbox(group, wall, 10, 1.9, 0, 0.2, 3.8, 12, 3); tbox(group, wall, 0, 1.9, 5.2, 20, 3.8, 0.2, 3);
  // parede da janela (z = −5): faixas em volta do janelão + cerrado lá fora
  box(group, tt("#e6dcc8"), -8.5, 1.9, -5, 3, 3.8, 0.2); box(group, tt("#e6dcc8"), 8.5, 1.9, -5, 3, 3.8, 0.2); box(group, tt("#e6dcc8"), 0, 0.3, -5, 14, 0.6, 0.2); box(group, tt("#e6dcc8"), 0, 3.6, -5, 14, 0.4, 0.2);
  for (let i = 0; i <= 7; i++) box(group, tt("#3a3a40"), -7 + i * 2, 1.95, -4.96, 0.08, 3.0, 0.1); box(group, tt("#3a3a40"), 0, 1.95, -4.96, 14, 0.06, 0.1);
  const bd = mat("hzq_cerr", () => new THREE.MeshBasicMaterial({ map: cerradoTex(), fog: false })); const cp = plane(group, bd, 0, 5.6, -14, 34, 17); cp.layers.set(NOINK);
  const forro: THREE.Object3D[] = [box(group, tt("#f4f0e6"), 0, 3.82, 0, 20, 0.06, 12)]; for (let i = 0; i < 4; i++) for (const z of [-2.6, 0.6]) forro.push(box(group, glow("#fff8e8"), -6 + i * 4, 3.77, z, 2.2, 0.03, 0.6));
  // mesa do tamanho de um ônibus
  const wood = ttm("hzq_mesa", P.woodTex("hzq_mesa", "#6a4028", "#4a2a18", 8));
  tbox(group, wood, 0, TOP - 0.04, TZ, 12.4, 0.08, 2.4, 3); box(group, tt("#3a2416"), 0, TOP - 0.12, TZ, 12.2, 0.1, 2.2);
  for (const x of [-5.6, -2, 2, 5.6]) box(group, tt("#3a2416"), x, 0.35, TZ, 0.5, 0.7, 1.4);
  // cadeiras de couro + microfones + copos
  for (const c of BRASILIA.marks.cadeiras) { const x = c[0] - rel(I, [0, 0, 0])[0], z = c[2], s = z < TZ ? -1 : 1;
    box(group, tt("#1e1e24"), x, 0.48, z, 0.6, 0.1, 0.6); box(group, tt("#1e1e24"), x, 0.95, z + s * 0.28, 0.6, 0.9, 0.1); cyl(group, tt("#5a5a62"), x, 0.24, z, 0.04, 0.48, 6);
    cyl(group, tt("#2a2a30"), x, TOP + 0.02, z - s * 1.0, 0.07, 0.03, 10); cyl(group, tt("#2a2a30"), x, TOP + 0.2, z - s * 1.0, 0.012, 0.36, 6); sph(group, tt("#2a2a30"), x, TOP + 0.4, z - s * 0.94, 0.035);
    cyl(group, glow("#cfeeff", 0.55), x + 0.3, TOP + 0.07, z - s * 0.95, 0.04, 0.14, 8); }
  for (const x of [-3, 3]) { cyl(group, glow("#cfeeff", 0.5), x, TOP + 0.14, TZ, 0.09, 0.28, 12); cyl(group, tt("#9aa0a8"), x, TOP + 0.3, TZ, 0.03, 0.05, 8); } // jarras d'água
  // pilhas de pastas vermelhas
  const fmat = ttm("hzq_fdU", folderTex("URGENTE")), stacks: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) { const x = -5.2 + (i % 8) * 1.45 + hash(i, 1) * 0.3, z = TZ + (i < 8 ? -0.6 : 0.6), n = 2 + Math.floor(hash(i, 2) * 9);
    for (let k = 0; k < n; k++) { const m = box(group, fmat, x, TOP + 0.03 + k * 0.05, z, 0.36, 0.045, 0.48, (hash(i, k) - 0.5) * 0.3); stacks.push(m); } }
  const nu = box(group, ttm("hzq_fdNU", folderTex("ASSUNTOS NÃO URGENTES", "URGENTE")), 5.4, TOP + 0.03, TZ - 0.5, 0.5, 0.04, 0.38, 0.1); nu.name = "pastaNaoUrgente";
  // relógio, planta, quadro abstrato (sem brasão), aparador
  const clk = grp(group, -9.88, 2.7, -1); cyl(clk, tt("#f6f2ea"), 0, 0, 0, 0.42, 0.06, 24, 0, Math.PI / 2); box(clk, tt("#16120e"), 0.04, 0.1, 0, 0.02, 0.22, 0.035); box(clk, tt("#16120e"), 0.04, 0, 0.12, 0.02, 0.035, 0.26);
  cyl(group, tt("#8a5a3a"), 8.8, 0.3, -4.0, 0.35, 0.6, 12); for (let i = 0; i < 7; i++) sph(group, tt(i % 2 ? "#3a8a4a" : "#2e7a40"), 8.8 + (hash(i, 1) - 0.5) * 0.7, 1.0 + hash(i, 2) * 0.9, -4.0 + (hash(i, 3) - 0.5) * 0.7, 0.3, 1, 1.4, 1, 8);
  box(group, ttm("hzq_quadro", P.posterTex("hzq_quadro", "", "#3a6a8a", "#f2c84a", "star")), 9.88, 2.2, 1.5, 0.04, 1.2, 1.6);
  tbox(group, ttm("hzq_apar", P.woodTex("hzq_apar", "#6a4028", "#4a2a18", 3, true)), -9.6, 0.45, 2.5, 0.6, 0.9, 2.4, 2); for (let k = 0; k < 6; k++) box(group, fmat, -9.6, 0.92 + k * 0.05, 2.5, 0.36, 0.045, 0.48, 0.1 * k);
  // pastas que voam (canto 2)
  const fly = Array.from({ length: 16 }, (_, i) => { const m = box(group, fmat, -5 + (i % 8) * 1.4, TOP + 0.5, TZ + (i < 8 ? -0.6 : 0.6), 0.36, 0.045, 0.48); m.visible = false; return m; });
  return { name: "brasilia", group, light: LIGHT_QI.brasilia,
    tick: (dd, f, c) => { for (const m of forro) m.visible = c.position.y < 3.7; // plongée de cima: tira o forro
      const u = Math.max(0, Math.min(1, (dd as QiDesc).pastasVoam ?? 0));
      fly.forEach((m, i) => { m.visible = u > 0; if (!u) return; const t = u * (0.7 + hash(i, 5) * 0.6); m.position.set(-5 + (i % 8) * 1.4 + Math.sin(i * 2.1 + f * 0.05) * t * 2.2, TOP + 0.4 + t * (2.4 + hash(i, 6) * 1.6) - t * t * 0.6, TZ + (i < 8 ? -0.6 : 0.6) + Math.cos(i * 1.7) * t * 1.6);
        m.rotation.set(f * 0.11 * (0.5 + hash(i, 7)) * u, f * 0.07 * u, f * 0.09 * (0.5 + hash(i, 8)) * u); }); },
  };
};
