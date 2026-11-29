// SET 5 · CASA DA MÃE (sala + cozinha conjugadas, bem brasileira). Piso de cerâmica bege, parede verde-clara com barrado,
// sofá com manta de crochê, rack com TV, ventilador de pé, mesa com toalha xadrez, BOLETO DO ALUGUEL ("3 MESES"),
// filtro de barro, MICRO-ONDAS novo (objeto "microondas", a gag do "golpe"), geladeira com ímãs, fogão, janela com cortina,
// PORTA DE ENTRADA com vidro canelado (d.porta 0..1 = sombra de juba no vidro: o Leão chegando).
// Fundo z = -3,6 (cozinha); porta na parede esquerda (x = -4,4); câmera dentro, olhando -z.
import * as THREE from "three";
import * as P from "../../paint";
import { box, tbox, cyl, sph, plane, grp, tt, ttm, glow, hash, mat } from "../../build";
import { NOINK } from "../../post/ink";
import { HzSet, LIGHT, SET, cam, rel, V3 } from "./base";

const I = SET.casa;
const MESA: V3 = [-0.9, 0, -1.4], MICRO: V3 = [2.6, 1.08, -3.25];
export const CASA = {
  marks: { mae: rel(I, [-0.2, 0, -0.9]), hz: rel(I, [0.9, 0, -0.3]), mesa: rel(I, MESA), boleto: rel(I, [-0.9, 0.8, -1.35]), microondas: rel(I, MICRO), porta: rel(I, [-4.35, 0, 0.6]), sofa: rel(I, [-2.6, 0.45, 1.6]), tv: rel(I, [3.9, 1.1, 1.4]) },
  cams: {
    geral: cam(I, [1.4, 1.7, 3.6], [-0.6, 1.1, -1.6], 44, "aberto: mesa, cozinha ao fundo, porta à esquerda"),
    ombroMae: cam(I, [-0.45, 1.6, -0.45], [0.9, 1.15, 0.0], 36, "por cima do ombro da mãe olhando o celular do HEROI"),
    micro: cam(I, [2.0, 1.3, -2.2], [2.6, 1.15, -3.25], 32, "inserto do micro-ondas (selo GOLPE?)"),
    boleto: cam(I, [-0.9, 1.45, -0.75], [-0.9, 0.8, -1.4], 34, "boleto do aluguel na mesa"),
    porta: cam(I, [-1.6, 1.55, 1.4], [-4.35, 1.4, 0.6], 38, "porta de entrada por cima do ombro do HEROI (sombra de juba: d.porta)"),
  },
};

const boletoTex = () => P.ctex("hzs_boleto", 768, 512, (g, r) => {
  g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 768, 512); g.fillStyle = "#16120e"; g.font = `bold 46px ${P.FONT}`; g.textAlign = "left"; g.fillText("ALUGUEL", 40, 80);
  g.fillStyle = "#c8302a"; g.font = `bold 84px ${P.FONT}`; g.fillText("3 MESES", 40, 200); g.font = `bold 40px ${P.FONT}`; g.fillText("ATRASADO", 40, 260);
  g.fillStyle = "#16120e"; for (let i = 0; i < 60; i++) { const w = 2 + (hash(i, 3) > 0.6 ? 6 : 2); g.fillRect(40 + i * 11, 330, w, 120); }
  g.save(); g.translate(560, 140); g.rotate(-0.25); g.strokeStyle = "#c8302a"; g.lineWidth = 8; g.strokeRect(-110, -45, 220, 90); g.fillStyle = "#c8302a"; g.font = `bold 44px ${P.FONT}`; g.textAlign = "center"; g.fillText("VENCIDO", 0, 16); g.restore();
  P.wear(g, r, 768, 512, 0.25);
}, false);
const quadroTex = () => P.ctex("hzs_quadro", 512, 384, (g) => { P.vgrad(g, 0, 0, 512, 384, [[0, "#f6c888"], [0.55, "#f0a8a0"], [0.56, "#3a8aa8"], [1, "#2a6a88"]]); g.fillStyle = "#f6f0d8"; g.beginPath(); g.arc(256, 210, 50, Math.PI, 0); g.fill(); g.fillStyle = "#2e5a3a"; for (const x of [80, 420]) { g.fillRect(x, 120, 14, 100); g.beginPath(); g.ellipse(x + 7, 120, 60, 22, 0.2, 0, 7); g.fill(); } }, false);
const calTex = () => P.ctex("hzs_calcasa", 384, 512, (g) => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#3a8aa8"; g.fillRect(0, 0, 384, 200); g.fillStyle = "#c8302a"; g.font = `bold 60px ${P.FONT}`; g.textAlign = "center"; g.fillText("NOVEMBRO", 192, 280); g.fillStyle = "#9aa0a8"; for (let i = 0; i < 20; i++) g.fillRect(40 + (i % 5) * 64, 320 + Math.floor(i / 5) * 44, 40, 26); }, false);

export const buildCasa = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  tbox(group, ttm("hzs_cfloor", P.tileTex("hzs_cfloor", "#e8d8b8", "#dcc8a4", "#b8a888", 6)), 0, -0.05, 0, 9, 0.1, 9, 2);
  const wall = ttm("hzs_cwall", P.wallTex("hzs_cwall", { top: "#d4ecd0", bot: "#c4e0c0", trim: "#f6f2ea", wainscot: "#8ab8a0", wainH: 0.32, wear: 0.2, grime: 0.32 }));
  tbox(group, wall, 0, 1.4, -3.8, 9, 2.8, 0.2, 3); tbox(group, wall, -4.5, 1.4, 0, 0.2, 2.8, 7.6, 3); tbox(group, wall, 4.5, 1.4, 0, 0.2, 2.8, 7.6, 3);
  box(group, tt("#f2efe6"), 0, 2.82, 0, 9, 0.06, 7.6);
  // cozinha (fundo): azulejo, pia, fogão, geladeira, micro-ondas, filtro de barro, armário
  tbox(group, ttm("hzs_ctile", P.tileTex("hzs_ctile", "#f6f2ea", "#e8f0f4", "#b8c4cc", 10)), 1.6, 1.3, -3.68, 5.6, 0.8, 0.04, 2);
  tbox(group, ttm("hzs_cbal", P.woodTex("hzs_cbal", "#f2efe6", "#d8d2c4", 5, true)), 1.4, 0.45, -3.4, 4.4, 0.9, 0.6, 2); box(group, tt("#8a8478"), 1.4, 0.92, -3.4, 4.5, 0.05, 0.64);
  box(group, tt("#b8bcc6"), 0.3, 0.9, -3.4, 0.8, 0.04, 0.46); cyl(group, tt("#9aa0a8"), 0.3, 1.12, -3.6, 0.025, 0.4, 6); box(group, tt("#9aa0a8"), 0.3, 1.3, -3.5, 0.03, 0.03, 0.2);
  box(group, tt("#f6f2ea"), -0.9, 0.45, -3.4, 0.8, 0.9, 0.6); box(group, tt("#2a2a30"), -0.9, 0.93, -3.4, 0.76, 0.04, 0.56); for (const [dx, dz] of [[-0.2, -0.12], [0.2, -0.12], [-0.2, 0.12], [0.2, 0.12]]) cyl(group, tt("#16120e"), -0.9 + dx, 0.96, -3.4 + dz, 0.09, 0.02, 12); // fogão
  cyl(group, tt("#9aa0a8"), -0.7, 1.05, -3.3, 0.13, 0.18, 14); // panela
  box(group, tt("#f6f2ea"), 3.9, 0.95, -3.35, 0.8, 1.9, 0.7); box(group, tt("#d8d2c4"), 3.9, 1.3, -2.99, 0.76, 0.02, 0.02); box(group, tt("#9aa0a8"), 3.56, 1.0, -2.98, 0.04, 0.3, 0.04);
  for (let i = 0; i < 6; i++) box(group, tt(["#e8504a", "#f2c84a", "#3a9a5a", "#2e86d8"][i % 4]), 3.7 + (i % 3) * 0.16, 1.5 + Math.floor(i / 3) * 0.2, -2.99, 0.1, 0.1, 0.02); // ímãs
  const mic = grp(group, MICRO[0], MICRO[1], MICRO[2]); mic.name = "microondas";
  box(mic, tt("#e8eef2"), 0, 0.16, 0, 0.62, 0.34, 0.4); box(mic, glow("#2a3a48"), -0.08, 0.16, 0.205, 0.38, 0.24, 0.01); box(mic, tt("#2a2a30"), 0.22, 0.16, 0.205, 0.12, 0.26, 0.01); box(mic, glow("#7fe08a"), 0.22, 0.25, 0.212, 0.08, 0.04, 0.005);
  box(mic, tt("#f2c84a"), 0.2, 0.36, 0.1, 0.18, 0.02, 0.14); // etiqueta "NOVO" (ainda com o plástico)
  cyl(group, tt("#c9775a"), 1.6, 1.15, -3.45, 0.2, 0.42, 16); cyl(group, tt("#b8603a"), 1.6, 1.4, -3.45, 0.16, 0.08, 16); cyl(group, tt("#9aa0a8"), 1.6, 1.0, -3.24, 0.02, 0.06, 6, Math.PI / 2); // filtro de barro
  box(group, tt("#f2efe6"), 1.4, 2.2, -3.55, 4.4, 0.8, 0.4); for (let i = 0; i < 4; i++) box(group, tt("#d8d2c4"), -0.4 + i * 1.1, 2.2, -3.34, 0.02, 0.72, 0.02);
  // janela da cozinha com cortina
  box(group, tt("#f6f2ea"), -2.6, 1.7, -3.68, 1.4, 1.1, 0.06); box(group, glow("#bfe4f6"), -2.6, 1.7, -3.66, 1.2, 0.9, 0.02); for (const dx of [-0.55, 0.55]) box(group, tt("#f2c84a"), -2.6 + dx, 1.75, -3.6, 0.35, 1.2, 0.04);
  // mesa de jantar com toalha xadrez, cadeiras, BOLETO, fruteira, café
  { const [x, , z] = MESA; box(group, ttm("hzs_toalha", P.fabricTex("hzs_toalha", "#f6f2ea", "#c8302a")), x, 0.76, z, 1.6, 0.04, 1.0); box(group, ttm("hzs_toalha", P.fabricTex("hzs_toalha", "#f6f2ea", "#c8302a")), x, 0.6, z + 0.5, 1.6, 0.3, 0.02);
    for (const [dx, dz] of [[-0.7, -0.4], [0.7, -0.4], [-0.7, 0.4], [0.7, 0.4]]) box(group, tt("#7a5434"), x + dx, 0.37, z + dz, 0.06, 0.74, 0.06);
    for (const [dx, dz, r] of [[-0.6, 0.85, 0], [0.6, 0.85, 0], [0, -0.85, Math.PI]] as const) { const c = grp(group, x + dx, 0, z + dz, r); box(c, tt("#a87a52"), 0, 0.45, 0, 0.45, 0.05, 0.42); box(c, tt("#a87a52"), 0, 0.75, 0.2, 0.45, 0.55, 0.05); for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) box(c, tt("#7a5434"), a, 0.22, b, 0.04, 0.44, 0.04); }
    box(group, ttm("hzs_boleto", boletoTex()), x, 0.785, z + 0.05, 0.3, 0.004, 0.2, 0.25);
    cyl(group, tt("#c9775a"), x + 0.45, 0.82, z - 0.15, 0.2, 0.08, 16); for (let i = 0; i < 5; i++) sph(group, tt(["#e8504a", "#f2c84a", "#3a9a5a"][i % 3]), x + 0.4 + (hash(i, 1) - 0.5) * 0.2, 0.9, z - 0.15 + (hash(i, 2) - 0.5) * 0.2, 0.07);
    cyl(group, tt("#f6f2ea"), x - 0.45, 0.84, z - 0.2, 0.05, 0.1, 10); cyl(group, tt("#9aa0a8"), x - 0.6, 0.88, z - 0.25, 0.07, 0.2, 12); } // xícara + garrafa térmica
  // sala (frente): sofá com manta, almofadas, rack com TV, ventilador de pé, tapete, quadro, calendário, planta
  { const sx = -2.6, sz = 1.6; tbox(group, ttm("hzs_sofa", P.fabricTex("hzs_sofa", "#6a7ab8")), sx, 0.25, sz, 2.2, 0.5, 0.9, 2); tbox(group, ttm("hzs_sofa", P.fabricTex("hzs_sofa", "#6a7ab8")), sx, 0.7, sz + 0.38, 2.2, 0.6, 0.2, 2);
    for (const dx of [-1.1, 1.1]) box(group, tt("#5a6aa8"), sx + dx, 0.45, sz, 0.18, 0.5, 0.9);
    box(group, ttm("hzs_manta", P.fabricTex("hzs_manta", "#f6f2ea", "#f2c84a")), sx + 0.3, 0.86, sz + 0.4, 1.0, 0.24, 0.22); for (const dx of [-0.7, 0.7]) box(group, tt(dx < 0 ? "#e8504a" : "#f2c84a"), sx + dx, 0.62, sz + 0.2, 0.36, 0.3, 0.12, 0, -0.2); }
  tbox(group, ttm("hzs_rack", P.woodTex("hzs_rack", "#8a5a34", "#5a3a24", 4)), 3.9, 0.3, 1.4, 0.5, 0.6, 1.8, 2); box(group, tt("#16120e"), 3.85, 1.0, 1.4, 0.06, 0.66, 1.15); const tv = box(group, new THREE.MeshBasicMaterial({ color: "#3a6a8a" }), 3.81, 1.0, 1.4, 0.01, 0.58, 1.06); box(group, tt("#16120e"), 3.85, 0.64, 1.4, 0.1, 0.06, 0.3);
  const fan = grp(group, 2.8, 0, 2.6); cyl(fan, tt("#f6f2ea"), 0, 0.02, 0, 0.2, 0.04, 14); cyl(fan, tt("#f6f2ea"), 0, 0.6, 0, 0.025, 1.2, 6); const fh = grp(fan, 0, 1.25, 0, -2.4); cyl(fh, tt("#2e86d8"), 0, 0, 0.0, 0.08, 0.16, 12, Math.PI / 2); const blades = grp(fh, 0, 0, 0.12); for (let i = 0; i < 3; i++) box(blades, tt("#bfe0f4"), 0, 0, 0, 0.36, 0.1, 0.01, 0, 0, (i * Math.PI * 2) / 3); torusGrill(fh);
  cyl(group, ttm("hzs_ctap", P.fabricTex("hzs_ctap", "#c9775a", "#edb53f")), -1.0, 0.012, 1.4, 1.2, 0.02, 24);
  box(group, ttm("hzs_quadro2", quadroTex()), -4.38, 1.75, -1.6, 0.03, 0.6, 0.8, Math.PI / 2);
  box(group, ttm("hzs_calc", calTex()), 0.9, 1.8, -3.66, 0.36, 0.48, 0.02);
  cyl(group, tt("#c9775a"), 4.0, 0.2, -1.6, 0.18, 0.4, 12); for (let i = 0; i < 5; i++) sph(group, tt("#3a8a3a"), 4.0 + (hash(i, 6) - 0.5) * 0.3, 0.6 + i * 0.14, -1.6, 0.2, 1, 1.4, 1, 8);
  // PORTA DE ENTRADA (parede esquerda) com vidro canelado + sombra de juba (d.porta)
  const door = grp(group, -4.38, 0, 0.6);
  box(door, tt("#8a5a34"), 0.01, 1.05, 0, 0.06, 2.1, 0.95); box(door, tt("#f6f2ea"), -0.03, 1.1, 0, 0.08, 2.24, 1.1); box(door, tt("#6a4024"), 0.045, 0.6, 0, 0.01, 0.5, 0.7); cyl(door, tt("#d8c070"), 0.07, 1.0, 0.35, 0.04, 0.04, 8, 0, Math.PI / 2);
  const glass = box(door, mat("hzs_canel", () => new THREE.MeshBasicMaterial({ map: P.ctex("hzs_canel", 256, 512, (g) => { P.hgrad(g, 0, 0, 256, 512, [[0, "#e8f4f8"], [0.5, "#c8e0ec"], [1, "#e8f4f8"]]); g.globalAlpha = 0.35; for (let x = 0; x < 256; x += 16) { g.fillStyle = "#ffffff"; g.fillRect(x, 0, 6, 512); } }, false) })), 0.045, 1.5, 0, 0.01, 0.8, 0.5);
  const juba = new THREE.MeshBasicMaterial({ map: P.ctex("hzs_jubash", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "rgba(40,30,20,1)"; for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70, 40, 0, 7); g.fill(); } g.beginPath(); g.arc(128, 128, 80, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 56, 50, 22, 0, 7); g.fill(); } }, false), transparent: true, opacity: 0, depthWrite: false });
  const jp = plane(door, juba, 0.055, 1.55, 0, 0.5, 0.5, Math.PI / 2); jp.layers.set(NOINK); void glass;
  box(group, ttm("hzs_lar", P.signTex("hzs_lar", "LAR DOCE LAR", { bg: "#f6efe0", fg: "#8a4a20", border: "#8a4a20", italic: true }, 768, 200)), -4.38, 2.42, 0.6, 0.03, 0.22, 0.85, Math.PI / 2);
  box(group, tt("#8a5a34"), -4.38, 1.55, 1.45, 0.04, 0.08, 0.36); for (let i = 0; i < 3; i++) box(group, tt(["#d8c070", "#c8302a", "#2e86d8"][i]), -4.34, 1.45, 1.33 + i * 0.12, 0.02, 0.12, 0.04); // porta-chaves
  box(group, ttm("hzs_capacho", P.fabricTex("hzs_capacho", "#8a6a48", "#6a4a2a")), -3.9, 0.01, 0.6, 0.6, 0.02, 0.9);
  // luz de teto
  cyl(group, tt("#f6f2ea"), 0, 2.75, -0.6, 0.02, 0.12, 6); sph(group, glow("#fff2d0"), 0, 2.62, -0.6, 0.22, 1, 0.6, 1, 14);
  return { name: "casa", group, light: LIGHT.interior,
    tick: (d, f) => { blades.rotation.z = f * 0.6; fh.rotation.y = -2.4 + 0.6 * Math.sin(f * 0.03); juba.opacity = Math.max(0, Math.min(1, d.porta ?? 0)) * 0.85; (tv.material as THREE.MeshBasicMaterial).color.setRGB(0.25 + 0.3 * (d.tela ?? 0.3) + 0.05 * Math.sin(f * 0.7), 0.4 + 0.3 * (d.tela ?? 0.3), 0.55 + 0.3 * (d.tela ?? 0.3)); } };
};
function torusGrill(p: THREE.Object3D) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 6, 24), tt("#9aa0a8")); t.position.z = 0.12; p.add(t); }
