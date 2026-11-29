// SET 0 · QUARTO DO HEROI à noite (reaproveitado do hzpix S0, aprovado) + porta, guarda-roupa, luminária de teto.
// Sala aberta pra +z (câmera fica em z > 0). Parede do fundo z = -3.1 (janela com a cidade à noite), paredes x = ±3.6.
import * as THREE from "three";
import * as P from "../../paint";
import { box, tbox, cyl, plane, grp, tt, ttm, glow, mat, hash } from "../../build";
import { NOINK } from "../../post/ink";
import { noise1 } from "../../fluid";
import { HzSet, LIGHT, SET, cam, rel, V3 } from "./base";

const I = SET.quarto;
const BED: V3 = [-1.2, 0.5, -1.55];
/** marcas (absolutas). hzCama = pé do cartão do HEROI sentado na beira da cama (legs "sit", pé no chão, como no hzpix). */
export const QUARTO = {
  marks: { hzCama: rel(I, [-1.2, 0, -1.4]), hzEmPe: rel(I, [0.2, 0, -0.6]), janela: rel(I, [1.6, 1.65, -3.0]), criado: rel(I, [0.6, 0.62, -2.6]), porta: rel(I, [3.5, 0, -1.2]), celularCama: rel(I, [-0.7, 0.62, -1.9]) },
  cams: {
    geral: cam(I, [0.6, 1.55, 3.4], [-0.5, 1.0, -1.8], 40, "aberto do quarto (cama, janela, criado)"),
    cama: cam(I, [0.5, 0.95, 1.7], [-1.0, 1.15, -1.55], 40, "médio do HEROI na cama (hzpix P1)"),
    fp: cam(I, [-1.2, 1.18, -1.3], [-1.15, 0.75, 1.7], 52, "1ª pessoa sentado na cama (use hzFpCard)"),
    janela: cam(I, [1.6, 1.7, -1.4], [1.6, 1.68, -6], 44, "drone saindo pela janela (avance z até -3.6 e suba)"),
    porta: cam(I, [-1.5, 1.4, 0.8], [3.4, 1.2, -1.2], 38, "plano da porta do quarto"),
  },
};

const cityNightTex = () => P.ctex("hzp_citynight", 2048, 1024, (g, r) => {
  P.vgrad(g, 0, 0, 2048, 1024, [[0, "#0d1230"], [0.6, "#2a2f6a"], [1, "#6a4a7a"]]);
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * 2048, r() * 500, 3, 3); }
  g.fillStyle = "#f6f0d8"; g.beginPath(); g.arc(1600, 220, 90, 0, 7); g.fill(); g.fillStyle = "#2a2f6a"; g.beginPath(); g.arc(1640, 200, 80, 0, 7); g.fill();
  for (let k = 0; k < 2; k++) { let x = -20; while (x < 2048) { const w = 90 + r() * 160, h = (k ? 300 : 200) + r() * (k ? 380 : 300); g.fillStyle = k ? "#151a3a" : "#232a55"; g.fillRect(x, 1024 - h, w, h); g.strokeStyle = "#0a0d20"; g.lineWidth = 4; g.strokeRect(x, 1024 - h, w, h);
      for (let yy = 1024 - h + 20; yy < 1000; yy += 34) for (let xx = x + 12; xx < x + w - 20; xx += 30) if (r() < 0.35) { g.fillStyle = r() > 0.3 ? "#ffd27a" : "#9fe0ff"; g.fillRect(xx, yy, 14, 18); }
      x += w + 4; } }
}, false);

export const buildQuarto = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  const PAL = { wallN: "#3b4a7a", wallN2: "#2c375e" };
  tbox(group, ttm("hzp_floor", P.woodTex("hzp_floor", "#8a5a3a", "#5a3a24", 7)), 0, -0.05, 0, 8, 0.1, 8, 3);
  const wall = ttm("hzp_wall", P.wallTex("hzp_wall", { top: PAL.wallN, bot: PAL.wallN2, trim: "#22284a", wear: 0.15, grime: 0.2 }));
  tbox(group, wall, 0, 1.5, -3.1, 8, 3, 0.2, 3); tbox(group, wall, -3.6, 1.5, 0, 0.2, 3, 8, 3); tbox(group, wall, 3.6, 1.5, 0, 0.2, 3, 8, 3);
  box(group, tt("#22284a"), 0, 0.06, -2.98, 8, 0.12, 0.06);
  box(group, tt("#2a3258"), 0, 3.02, 0, 8, 0.06, 8); // teto (só aparece em contra-plongée)
  // janela + cidade à noite
  const wx = 1.6, wy = 1.65; for (const [x, y, w, h] of [[wx, wy + 0.72, 1.9, 0.12], [wx, wy - 0.72, 2.0, 0.14], [wx - 0.92, wy, 0.1, 1.5], [wx + 0.92, wy, 0.1, 1.5], [wx, wy, 0.06, 1.4]] as const) box(group, tt("#e9e2d0"), x, y, -2.98, w, h, 0.14);
  const bd = mat("hzp_bdcity", () => new THREE.MeshBasicMaterial({ map: cityNightTex(), fog: false })); const cp = plane(group, bd, wx, wy, -3.6, 6, 3); cp.layers.set(NOINK);
  box(group, tt("#c9775a"), wx - 1.25, 1.6, -2.9, 0.35, 2.0, 0.08); box(group, tt("#c9775a"), wx + 1.25, 1.6, -2.9, 0.35, 2.0, 0.08); box(group, tt("#9aa0a8"), wx, 2.62, -2.9, 3.0, 0.04, 0.04);
  // cama
  const bw = ttm("hzp_bedw", P.woodTex("hzp_bedw", "#6a4430", "#43281a", 4));
  tbox(group, bw, BED[0], 0.2, -2.3, 2.6, 0.4, 1.6, 2);
  tbox(group, ttm("hzp_matt", P.fabricTex("hzp_matt", "#e8e4ea")), BED[0], 0.45, -2.3, 2.5, 0.12, 1.5, 1.5);
  tbox(group, ttm("hzp_blank", P.fabricTex("hzp_blank", "#3fa9a5", "#2a7f80")), BED[0] + 0.3, 0.53, -2.2, 1.9, 0.1, 1.45, 1.2);
  box(group, tt("#f6efe0"), BED[0] - 0.95, 0.6, -2.35, 0.5, 0.16, 1.1);
  tbox(group, bw, BED[0] - 1.32, 0.6, -2.3, 0.1, 1.2, 1.6, 2);
  // criado-mudo + abajur + despertador
  box(group, tt("#8a5a3a"), 0.6, 0.3, -2.6, 0.6, 0.6, 0.5); box(group, tt("#5a3a24"), 0.6, 0.35, -2.34, 0.5, 0.04, 0.02);
  cyl(group, tt("#e9e2d0"), 0.55, 0.7, -2.6, 0.06, 0.2, 10); const lamp = cyl(group, glow("#ffd59a"), 0.55, 0.92, -2.6, 0.2, 0.26, 14, 0, 0, 0.12);
  box(group, tt("#c8302a"), 0.78, 0.66, -2.5, 0.16, 0.12, 0.08); box(group, glow("#ff5a4a"), 0.78, 0.66, -2.455, 0.12, 0.06, 0.01);
  // pôsteres, prateleira, tapete, tênis, mochila, mesa de estudo
  box(group, ttm("hzp_post1", P.posterTex("hzp_post1", "Z", "#f0c020", "#16120e", "star")), BED[0] - 0.3, 1.7, -2.99, 0.7, 0.92, 0.02);
  box(group, ttm("hzp_post2", P.posterTex("hzp_post2", "GOL!", "#3a9a5a", "#fff8e8", "coin")), -2.8, 1.75, -2.99, 0.55, 0.72, 0.02);
  box(group, tt("#8a5a3a"), -3.45, 1.4, -0.6, 0.3, 0.05, 1.4); for (let i = 0; i < 9; i++) box(group, tt(["#c8302a", "#2e86d8", "#f0c020", "#3a9a5a", "#8a4ac8"][i % 5]), -3.42, 1.55, -1.2 + i * 0.14, 0.2, 0.26 + (i % 3) * 0.03, 0.1);
  cyl(group, ttm("hzp_rug", P.fabricTex("hzp_rug", "#c9775a", "#edb53f")), -0.6, 0.012, -0.2, 1.4, 0.02, 24);
  for (const s of [-1, 1]) box(group, tt("#f6f2ea"), 0.4 + s * 0.13, 0.05, -0.3, 0.11, 0.1, 0.3);
  box(group, tt("#2e5aa8"), 1.5, 0.3, -1.9, 0.5, 0.6, 0.3); box(group, tt("#1e3a78"), 1.5, 0.25, -1.73, 0.36, 0.3, 0.05);
  box(group, tt("#e9e2d0"), 2.4, 0.4, -2.7, 1.2, 0.8, 0.6); for (let i = 0; i < 4; i++) box(group, tt(["#f6f2ea", "#c8302a", "#2e86d8", "#f0c020"][i]), 2.1 + i * 0.2, 0.86, -2.7, 0.16, 0.12, 0.4);
  // novo: porta (parede direita), guarda-roupa, luminária de teto, tomada com carregador, roupa na cadeira
  box(group, tt("#7a4a2a"), 3.48, 1.05, -1.2, 0.06, 2.1, 0.95); box(group, tt("#e9e2d0"), 3.46, 1.1, -1.2, 0.08, 2.24, 1.1); cyl(group, tt("#d8c070"), 3.42, 1.0, -0.85, 0.04, 0.04, 8, 0, Math.PI / 2);
  tbox(group, ttm("hzs_wardrobe", P.woodTex("hzs_wardrobe", "#a87a52", "#7a5434", 3, true)), -3.2, 1.1, 1.6, 0.7, 2.2, 1.6, 2); box(group, tt("#5a3a24"), -2.84, 1.1, 1.6, 0.02, 2.0, 0.03); for (const z of [1.5, 1.7]) box(group, tt("#d8c070"), -2.83, 1.1, z, 0.03, 0.18, 0.03);
  cyl(group, tt("#e9e2d0"), 0, 2.95, -0.6, 0.02, 0.12, 6); cyl(group, glow("#fff2d0", 0.9), 0, 2.86, -0.6, 0.28, 0.08, 18);
  box(group, tt("#f6f2ea"), 0.95, 0.35, -3.0, 0.08, 0.1, 0.02); for (let s = 0; s < 6; s++) box(group, tt("#f6f2ea"), 0.95 + s * 0.05, 0.3 - s * 0.04, -2.95 + s * 0.03, 0.02, 0.02, 0.06);
  box(group, tt("#8a5a3a"), 2.4, 0.45, -1.9, 0.45, 0.04, 0.45); for (const [x, z] of [[2.2, -1.7], [2.6, -1.7], [2.2, -2.1], [2.6, -2.1]]) box(group, tt("#5a3a24"), x, 0.22, z, 0.04, 0.45, 0.04); box(group, tt("#8a5a3a"), 2.4, 0.75, -2.1, 0.45, 0.6, 0.04);
  box(group, tt("#3a7ad8"), 2.4, 0.5, -1.85, 0.42, 0.06, 0.36, 0.2); // moletom azul jogado na cadeira
  for (let i = 0; i < 5; i++) box(group, tt(["#f0c020", "#3fa9a5", "#c8302a"][i % 3]), -3.0 + hash(i, 2) * 0.3, 0.04 + i * 0.05, 0.5, 0.35, 0.05, 0.28, hash(i, 5)); // pilha de gibis
  return { name: "quarto", group, light: LIGHT.noite,
    tick: (d, f) => { const on = d.lamp ?? 1; (lamp.material as THREE.MeshBasicMaterial).color.setRGB(on * 1, on * (0.84 + 0.04 * noise1(f, 4, 0.6)) + (1 - on) * 0.15, on * 0.6 + (1 - on) * 0.2); } };
};
