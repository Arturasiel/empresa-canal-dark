// SET 4 · AGÊNCIA DO BANCO Z (interior). Porta giratória de vidro (gira sozinha), fila com pedestais e fita, painel
// "SENHA", caixas com vidro, caixas eletrônicos, MESA DO SEU VÁLTER (monitor, plaquinha "GERENTE", cadeiras), relógio de
// parede, pôsteres, plantas e CÂMERA DE SEGURANÇA no teto (objeto "camSeg"; gira com d.camSeg em graus: 0 = olha o salão, -45 = a mesa do gerente).
// Fundo z = -4,5 (caixas); porta giratória em z = +4; mesa do gerente à direita (x ≈ 4). Câmera dentro, olhando -z.
import * as THREE from "three";
import * as P from "../../paint";
import { box, tbox, cyl, sph, plane, grp, tt, ttm, glow, hash, mat } from "../../build";
import { NOINK } from "../../post/ink";
import { HzSet, LIGHT, SET, cam, rel, V3 } from "./base";

const I = SET.agencia;
const DESK: V3 = [4.1, 0, -1.4];
export const AGENCIA = {
  marks: { valter: rel(I, [4.1, 0, -2.15]), cliente: rel(I, [4.1, 0, -0.45]), mesa: rel(I, DESK), porta: rel(I, [0, 0, 4.0]), camSeg: rel(I, [5.3, 3.2, 3.2]), senha: rel(I, [-1.6, 2.6, -4.4]),
    fila: [0, 1, 2, 3, 4].map((i) => rel(I, [-2.6 + (i % 2) * 0.1, 0, 1.6 - i * 0.9])) as V3[], caixa: rel(I, [-1.2, 0, -3.6]), atm: rel(I, [-4.6, 0, 0.6]) },
  cams: {
    geral: cam(I, [-0.6, 1.85, 3.0], [1.6, 1.25, -2.0], 52, "aberto de dentro: fila, caixas, mesa do gerente à direita"),
    dollyPorta: cam(I, [0.4, 1.55, 3.4], [4.1, 1.25, -1.4], 36, "dolly da porta de vidro até a mesa do Válter (avance pos)"),
    gravata: cam(I, [3.65, 1.55, -0.2], [4.1, 1.35, -2.15], 34, "close no Válter / gravata (por cima do ombro do cliente)"),
    camSeg: cam(I, [5.2, 3.05, 3.1], [2.0, 1.0, 0.0], 62, "POV da câmera de segurança (grão + fisheye no grade)"),
    fila: cam(I, [-1.2, 1.3, 2.8], [-2.6, 1.2, -1.0], 36, "ao longo da fila"),
    porta: cam(I, [0, 1.5, 7.5], [0, 1.4, 4.0], 40, "de fora pra dentro: atravessar a porta giratória"),
  },
};

const senhaTex = () => P.ctex("hzs_senha", 1024, 384, (g) => {
  g.fillStyle = "#101418"; g.fillRect(0, 0, 1024, 384); g.strokeStyle = "#2a2a30"; g.lineWidth = 20; g.strokeRect(0, 0, 1024, 384);
  g.fillStyle = "#ff4a3a"; g.font = `bold 90px ${P.FONT}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("SENHA", 50, 120); g.fillText("CAIXA", 50, 270);
  g.fillStyle = "#ffb040"; g.textAlign = "right"; g.font = `bold 130px ${P.FONT}`; g.fillText("042", 974, 120); g.fillText("3", 974, 270);
}, false);
const nameplateTex = () => P.ctex("hzs_plate", 512, 128, (g) => { g.fillStyle = "#2a2a30"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#e8c040"; g.font = `bold 42px ${P.FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GERENTE · VÁLTER", 256, 66); }, false);
const monitorTex = () => P.ctex("hzs_mon", 512, 320, (g) => { P.vgrad(g, 0, 0, 512, 320, [[0, "#1f6ad0"], [1, "#0f3a80"]]); g.fillStyle = "#ffffff"; g.font = `bold 40px ${P.FONT}`; g.textAlign = "center"; g.fillText("BANCO Z", 256, 70); g.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 5; i++) g.fillRect(60, 110 + i * 38, 260 + (i % 2) * 120, 14); g.fillStyle = "#ff4a3a"; g.fillRect(380, 110, 80, 80); }, false);

export const buildAgencia = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  tbox(group, ttm("hzs_afloor2", P.tileTex("hzs_afloor2", "#dfe4ea", "#8a9cb0", "#6a7a8c", 6)), 0, -0.05, 0, 12, 0.1, 10, 2);
  const wall = ttm("hzs_awall", P.wallTex("hzs_awall", { top: "#cfe2ea", bot: "#b4cad8", trim: "#1f6ad0", wainscot: "#4a6a8a", wainH: 0.18, stripe: "#1f6ad0", wear: 0.06, grime: 0.12 }));
  tbox(group, wall, 0, 1.75, -4.6, 12, 3.5, 0.2, 3); tbox(group, wall, -6, 1.75, -0.3, 0.2, 3.5, 8.8, 3); tbox(group, wall, 6, 1.75, -0.3, 0.2, 3.5, 8.8, 3);
  box(group, tt("#f2f4f6"), 0, 3.52, -0.3, 12, 0.06, 8.8);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) box(group, glow("#f4fbff"), -4 + i * 4, 3.47, -3.4 + j * 2.0, 1.4, 0.03, 0.5); // luminárias de teto
  for (const x of [-3, 3]) { box(group, tt("#cfd8e0"), x, 1.75, 1.0, 0.5, 3.5, 0.5); box(group, tt("#1f6ad0"), x, 0.1, 1.0, 0.56, 0.2, 0.56); } // pilastras
  // logo grande + senha + relógio + pôsteres
  box(group, ttm("hzs_alogo", P.signTex("hzs_alogo", "BANCO Z", { bg: "#1f6ad0", fg: "#ffffff", sub: "SEU DINHEIRO EM BOAS MÃOS", border: "#16120e" })), 1.6, 2.95, -4.48, 4.0, 0.95, 0.08);
  box(group, ttm("hzs_senha", senhaTex()), -1.6, 2.6, -4.44, 1.6, 0.6, 0.12); box(group, tt("#2a2a30"), -1.6, 2.6, -4.5, 1.7, 0.7, 0.08);
  const clk = grp(group, 5.88, 2.6, -1.4); cyl(clk, tt("#f6f2ea"), 0, 0, 0, 0.36, 0.06, 24, 0, Math.PI / 2); torusRim(clk);
  const hh = box(clk, tt("#16120e"), -0.03, 0.07, 0, 0.02, 0.16, 0.03); const mh = box(clk, tt("#16120e"), -0.035, 0.12, 0, 0.02, 0.26, 0.025); void hh; void mh;
  box(group, ttm("hzs_ap1", P.posterTex("hzs_ap1", "INVISTA", "#1f6ad0", "#ffffff", "arrow")), -5.88, 2.0, -2.4, 0.03, 0.9, 0.68, Math.PI / 2);
  box(group, ttm("hzs_ap2", P.posterTex("hzs_ap2", "POUPE", "#3a9a5a", "#ffffff", "coin")), -5.88, 2.0, -1.2, 0.03, 0.9, 0.68, Math.PI / 2);
  box(group, ttm("hzs_ap3", P.posterTex("hzs_ap3", "CASA", "#f2c84a", "#16120e", "house")), 5.88, 2.0, 0.8, 0.03, 0.9, 0.68, -Math.PI / 2);
  // caixas (guichês) com vidro e plaquinhas
  tbox(group, ttm("hzs_acx", P.woodTex("hzs_acx", "#5a6a80", "#3e4a5c", 6, true)), -0.6, 0.55, -3.7, 7.4, 1.1, 0.7, 2); box(group, tt("#f2f4f6"), -0.6, 1.12, -3.6, 7.6, 0.05, 0.9);
  for (let i = 0; i < 4; i++) { const x = -3.6 + i * 2.0; box(group, glow("#dff2fa", 0.3), x, 1.75, -3.7, 1.7, 1.2, 0.03); box(group, tt("#9aa0a8"), x - 0.86, 1.75, -3.7, 0.05, 1.22, 0.08);
    box(group, ttm("hzs_cx" + i, P.signTex("hzs_cx" + i, "CAIXA " + (i + 1), { bg: i === 2 ? "#3a9a5a" : "#2a2a30", fg: "#ffffff" }, 512, 160)), x, 2.48, -3.7, 0.8, 0.24, 0.04);
    box(group, tt("#3a4658"), x + 0.3, 1.3, -3.95, 0.4, 0.3, 0.05, 0.3); }
  // fila: pedestais + fita azul
  const posts: V3[] = [[-3.2, 0, 2.2], [-3.2, 0, -1.6], [-2.0, 0, 2.2], [-2.0, 0, -1.6], [-3.2, 0, 0.3], [-2.0, 0, 0.3]];
  for (const [x, , z] of posts) { cyl(group, tt("#c8c4b8"), x, 0.48, z, 0.035, 0.96, 8); cyl(group, tt("#9aa0a8"), x, 0.02, z, 0.16, 0.04, 14); sph(group, tt("#c8c4b8"), x, 0.97, z, 0.05); }
  for (const x of [-3.2, -2.0]) for (const [z0, z1] of [[2.2, 0.3], [0.3, -1.6]]) box(group, tt("#1f6ad0"), x, 0.9, (z0 + z1) / 2, 0.02, 0.06, Math.abs(z0 - z1) - 0.1);
  // caixas eletrônicos (parede esquerda)
  for (let i = 0; i < 3; i++) { const z = 1.6 - i * 1.1; box(group, tt("#3a4658"), -5.55, 1.0, z, 0.7, 2.0, 0.8); box(group, glow("#7fe0ff"), -5.19, 1.35, z, 0.02, 0.36, 0.48); box(group, tt("#1f6ad0"), -5.19, 1.95, z, 0.03, 0.2, 0.8); box(group, tt("#2a2a30"), -5.15, 0.95, z, 0.12, 0.05, 0.4); }
  // MESA DO GERENTE + cadeiras + monitor + plaquinha + planta + divisória de vidro
  { const [x, , z] = DESK; tbox(group, ttm("hzs_adesk", P.woodTex("hzs_adesk", "#8a5a34", "#5a3a24", 5)), x, 0.76, z, 1.9, 0.06, 0.9, 2); box(group, tt("#5a3a24"), x, 0.38, z - 0.35, 1.8, 0.76, 0.06);
    for (const dx of [-0.9, 0.9]) box(group, tt("#5a3a24"), x + dx, 0.38, z, 0.06, 0.76, 0.86);
    box(group, tt("#2a2a30"), x + 0.45, 1.05, z - 0.22, 0.6, 0.4, 0.04); box(group, ttm("hzs_mon", monitorTex()), x + 0.45, 1.05, z - 0.195, 0.54, 0.34, 0.01); box(group, tt("#2a2a30"), x + 0.45, 0.83, z - 0.25, 0.08, 0.12, 0.08);
    box(group, ttm("hzs_plate", nameplateTex()), x - 0.3, 0.84, z + 0.3, 0.5, 0.12, 0.04, 0, -0.3); box(group, tt("#f6f2ea"), x - 0.55, 0.8, z, 0.3, 0.02, 0.22); box(group, tt("#2a2a30"), x + 0.05, 0.8, z + 0.1, 0.4, 0.02, 0.14); // papel + teclado
    cyl(group, tt("#f6f2ea"), x - 0.75, 0.84, z - 0.2, 0.05, 0.12, 10); // caneca
    box(group, tt("#2a2a30"), x, 0.5, z - 0.75, 0.55, 0.08, 0.5); box(group, tt("#2a2a30"), x, 0.95, z - 0.98, 0.55, 0.85, 0.08); cyl(group, tt("#9aa0a8"), x, 0.25, z - 0.75, 0.03, 0.5, 6); // cadeira do gerente
    for (const dx of [-0.45, 0.45]) { box(group, tt("#1f6ad0"), x + dx, 0.45, z + 0.95, 0.46, 0.06, 0.44); box(group, tt("#1f6ad0"), x + dx, 0.72, z + 1.16, 0.46, 0.5, 0.06); for (const ex of [-0.2, 0.2]) cyl(group, tt("#9aa0a8"), x + dx + ex, 0.22, z + 0.95, 0.02, 0.44, 6); }
    cyl(group, tt("#c9775a"), x + 1.4, 0.22, z - 0.6, 0.2, 0.44, 12); for (let i = 0; i < 5; i++) sph(group, tt(["#3a8a3a", "#4a9a3e"][i % 2]), x + 1.4 + (hash(i, 3) - 0.5) * 0.3, 0.7 + i * 0.12, z - 0.6 + (hash(i, 4) - 0.5) * 0.3, 0.2, 1, 1.3, 1, 8);
    box(group, glow("#dff2fa", 0.18), x - 1.3, 1.1, z + 0.2, 0.04, 2.2, 2.6); box(group, tt("#9aa0a8"), x - 1.3, 0.05, z + 0.2, 0.08, 0.1, 2.6); box(group, tt("#9aa0a8"), x - 1.3, 2.2, z + 0.2, 0.08, 0.06, 2.6); }
  // atrás do gerente: estante de pastas, cofre do BANCO Z, quadro "META DO MÊS"
  { const x = DESK[0]; box(group, tt("#5a3a24"), x, 1.0, -4.35, 1.6, 2.0, 0.4); for (let n = 0; n < 3; n++) for (let i = 0; i < 9; i++) box(group, tt(["#1f6ad0", "#c8302a", "#3a9a5a", "#f2c84a"][(i + n) % 4]), x - 0.68 + i * 0.17, 0.5 + n * 0.6, -4.2, 0.13, 0.4, 0.3);
    box(group, tt("#4a5260"), x + 1.4, 0.55, -4.1, 0.9, 1.1, 0.8); cyl(group, tt("#c8c4b8"), x + 1.4, 0.6, -3.69, 0.2, 0.04, 20, Math.PI / 2); for (let i = 0; i < 4; i++) box(group, tt("#2a2a30"), x + 1.4 + Math.cos(i * 1.57) * 0.12, 0.6 + Math.sin(i * 1.57) * 0.12, -3.67, 0.03, 0.03, 0.03); box(group, tt("#e8c040"), x + 1.4, 0.98, -3.69, 0.5, 0.1, 0.01);
    box(group, ttm("hzs_meta", P.ctex("hzs_meta", 640, 480, (g) => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 640, 480); g.fillStyle = "#16120e"; g.font = `bold 56px ${P.FONT}`; g.textAlign = "center"; g.fillText("META DO MÊS", 320, 70); const hs = [80, 120, 100, 170, 230, 330]; hs.forEach((h, i) => { g.fillStyle = i === 5 ? "#3a9a5a" : "#1f6ad0"; g.fillRect(60 + i * 90, 440 - h, 60, h); }); g.strokeStyle = "#c8302a"; g.lineWidth = 8; g.beginPath(); g.moveTo(60, 330); g.lineTo(600, 120); g.stroke(); g.lineWidth = 16; g.strokeStyle = "#16120e"; g.strokeRect(0, 0, 640, 480); }, false)), x, 2.55, -4.48, 1.1, 0.82, 0.03); }
  // bancos de espera + bebedouro + lixeira + vasos
  for (let i = 0; i < 3; i++) { box(group, tt("#9aa6b4"), 0.2 + i * 0.6, 0.45, 2.6, 0.5, 0.06, 0.5); box(group, tt("#9aa6b4"), 0.2 + i * 0.6, 0.72, 2.84, 0.5, 0.5, 0.05); } box(group, tt("#5a6a80"), 0.8, 0.22, 2.6, 1.9, 0.06, 0.1);
  box(group, tt("#e8eef2"), 5.6, 0.55, 2.4, 0.4, 1.1, 0.4); cyl(group, glow("#bfe8ff", 0.6), 5.6, 1.3, 2.4, 0.15, 0.4, 12);
  for (const [x, z] of [[-5.5, 3.6], [5.5, 3.6], [-5.5, -4.1]] as const) { cyl(group, tt("#f6f2ea"), x, 0.3, z, 0.25, 0.6, 12); for (let i = 0; i < 4; i++) sph(group, tt("#3a8a3a"), x + (hash(i, x) - 0.5) * 0.3, 0.8 + i * 0.18, z, 0.25, 1, 1.4, 1, 8); }
  // PORTA GIRATÓRIA + fachada de vidro (frente) + rua lá fora
  const door = grp(group, 0, 0, 4.0);
  cyl(group, tt("#2a2a30"), 0, 2.6, 4.0, 1.25, 0.12, 24); cyl(group, tt("#2a2a30"), 0, 0.02, 4.0, 1.25, 0.04, 24);
  cyl(group, mat("hzs_drum", () => new THREE.MeshBasicMaterial({ color: "#d8f0f8", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })), 0, 1.3, 4.0, 1.22, 2.5, 28);
  for (let a = 0; a < 4; a++) { const w = grp(door, 0, 0, 0, (a * Math.PI) / 2); box(w, tt("#2a2a30"), 0.6, 1.3, 0, 1.18, 0.05, 0.05); box(w, tt("#2a2a30"), 0.6, 2.5, 0, 1.18, 0.05, 0.05); box(w, tt("#2a2a30"), 1.18, 1.3, 0, 0.05, 2.45, 0.05);
    plane(w, mat("hzs_pane", () => new THREE.MeshBasicMaterial({ color: "#cfeaf6", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })), 0.6, 1.3, 0, 1.15, 2.4); }
  cyl(door, tt("#9aa0a8"), 0, 1.3, 0, 0.05, 2.5, 8);
  for (const s of [-1, 1]) { box(group, glow("#dff2fa", 0.2), s * 3.6, 1.75, 4.0, 4.6, 3.5, 0.04); for (const x of [1.3, 3.6, 5.9]) box(group, tt("#2a2a30"), s * x, 1.75, 4.0, 0.08, 3.5, 0.1); }
  box(group, tt("#2a2a30"), 0, 3.4, 4.0, 12, 0.2, 0.12); box(group, tt("#2a2a30"), 0, 0.05, 4.0, 12, 0.1, 0.12);
  const out = mat("hzs_aout", () => new THREE.MeshBasicMaterial({ map: P.ctex("hzs_aout", 2048, 768, (g, r) => { P.vgrad(g, 0, 0, 2048, 768, [[0, "#8cc8f0"], [0.6, "#d8ecf4"], [0.61, "#c8c0b4"], [1, "#9a948a"]]);
    let x = 0; while (x < 2048) { const w = 160 + r() * 180, h = 240 + r() * 160; g.fillStyle = ["#f0b8a0", "#a8d0e8", "#f0d890", "#b8e0b0"][Math.floor(r() * 4)]; g.fillRect(x, 470 - h, w, h); x += w + 6; } }, false), fog: false }));
  const op = plane(group, out, 0, 1.8, 9, 22, 7, Math.PI); op.layers.set(NOINK);
  // CÂMERA DE SEGURANÇA (gira com d.camSeg)
  const cs = grp(group, 5.3, 3.35, 3.2); cs.name = "camSeg"; box(cs, tt("#e8eef2"), 0, 0.08, 0, 0.12, 0.16, 0.12);
  const head = grp(cs, 0, -0.06, 0); head.name = "camSegHead"; box(head, tt("#f2f4f6"), 0, 0, -0.16, 0.2, 0.18, 0.42); cyl(head, tt("#16120e"), 0, 0, -0.38, 0.07, 0.04, 14, Math.PI / 2); sph(head, glow("#ff3a2a"), 0.07, 0.07, -0.37, 0.018);
  return { name: "agencia", group, light: LIGHT.agencia,
    tick: (d, f) => { door.rotation.y = f * 0.012; const a = (d.camSeg ?? 0) * Math.PI / 180; head.rotation.y = 1.0 + a; head.rotation.x = -0.35; } };
};
function torusRim(p: THREE.Object3D) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 28), tt("#2a2a30")); t.rotation.y = Math.PI / 2; p.add(t); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; box(p, tt("#16120e"), -0.035, Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0.01, 0.05, 0.015); } }
