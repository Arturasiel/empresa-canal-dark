// SET 1 · MUNDO DENTRO DO CELULAR (reaproveitado do hzpix S1, aprovado): notificações = lajes flutuantes, ESCADA de Pix
// (dia k = 2^(k-1)), ícones de app = prédios-cubo, barra de status no céu, papel de parede noturno com lua, PILHA de maços
// que cresce (d.pile, em m) e montanha de dinheiro (d.heap 0..1). Exporta moneyBlock/heap/notifSlab/brl pra outros sets.
import * as THREE from "three";
import * as P from "../../paint";
import { box, cyl, sph, plane, grp, tt, ttm, glow, hash, basicMap, mat, sky } from "../../build";
import { NOINK } from "../../post/ink";
import { HzSet, LIGHT, SET, cam, rel, V3 } from "./base";

const I = SET.celular;
const N0L: V3 = [0, 0.5, 0], MPL: V3 = [-2.0, 0.5, -0.3], HZ1L: V3 = [1.3, 0.5, 0.35];
export const brl = (v: number) => "R$ " + Math.floor(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (v < 1000 ? ",00" : "");
/** escada de notificações: dia k (2..10) = 2^(k-1) reais. pos = topo da laje (absoluto) */
export const STAIR: { k: number; pos: V3 }[] = [2, 3, 4, 5, 6, 7, 8, 9, 10].map((k, i) => ({ k, pos: rel(I, [3.4 + i * 1.2, 0.5 + (i + 1) * 1.05, -4 - i * 3.2]) }));
export const CELULAR = {
  marks: { n0: rel(I, N0L), pilha: rel(I, MPL), hz: rel(I, HZ1L), statusBar: rel(I, [0, 30, -70]), lua: rel(I, [-60, 70, -160]) },
  cams: {
    geral: cam(I, [5.2, 2.6, 6.2], [-0.4, 1.4, -1.2], 44, "aberto: HEROI na laje, pilha, escada subindo ao fundo"),
    escada: cam(I, [-3.0, 6.0, 8.0], [8.0, 5.0, -14], 40, "grua/drone subindo a escada de Pix"),
    pilha: cam(I, [2.6, 1.0, 3.4], [-2.0, 2.4, -0.3], 36, "contra-plongée na pilha de dinheiro (suba o look com d.pile)"),
    orbita: cam(I, [-0.3 + 5.6, 1.6, 0], [-0.3, 1.15, 0], 40, "órbita em volta do HEROI (gire pos em torno de look)"),
    ceu: cam(I, [0, 4, 10], [0, 26, -70], 50, "olhando a barra de status no céu"),
  },
};

export const notifTex = (key: string, title: string, value: string, when: string, icon: "pix" | "leao" = "pix", w = 1400, h = 520) => P.ctex("hzp_nt" + key, w, h, (g, r) => {
  P.vgrad(g, 0, 0, w, h, [[0, "#fbfcff"], [1, "#e6ecf6"]]);
  g.fillStyle = "rgba(0,0,0,0.04)"; for (let i = 0; i < 6; i++) g.fillRect(0, i * (h / 6), w, 2);
  const ix = 60, iy = 70, s = 200;
  if (icon === "pix") { g.fillStyle = "#32bcad"; P.rrect(g, ix, iy, s, s, 46); g.fill(); g.lineWidth = 10; g.strokeStyle = P.INK; g.stroke();
    g.save(); g.translate(ix + s / 2, iy + s / 2); g.rotate(Math.PI / 4); g.fillStyle = "#ffffff"; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.fillRect(dx * 34 - 22, dy * 34 - 22, 44, 44); } g.restore(); }
  else { g.fillStyle = "#e8b62e"; g.beginPath(); g.arc(ix + s / 2, iy + s / 2, s / 2, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = P.INK; g.stroke(); g.fillStyle = "#141317"; g.beginPath(); g.arc(ix + s / 2, iy + s / 2 + 8, s * 0.3, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#f7f7f2"; g.beginPath(); g.arc(ix + s / 2 - 22, iy + s / 2, 10, 0, 7); g.arc(ix + s / 2 + 22, iy + s / 2, 10, 0, 7); g.fill(); g.fillStyle = "#8a5a34"; g.beginPath(); g.moveTo(ix + s / 2 - 12, iy + s / 2 + 22); g.lineTo(ix + s / 2 + 12, iy + s / 2 + 22); g.lineTo(ix + s / 2, iy + s / 2 + 36); g.fill(); }
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillStyle = "#5a6478"; g.font = `bold 64px ${P.FONT}`; g.fillText(icon === "pix" ? "BANCO Z" : "LEÃO", 310, 112);
  g.fillStyle = "#8a93a6"; g.font = `bold 52px ${P.FONT}`; g.textAlign = "right"; g.fillText(when, w - 60, 112); g.textAlign = "left";
  g.fillStyle = P.INK; g.font = `bold 92px ${P.FONT}`; g.fillText(title, 310, 240);
  g.fillStyle = icon === "pix" ? "#1a8a50" : "#c8401a"; g.font = `bold 150px ${P.FONT}`; let fs = 150; while (g.measureText(value).width > w - 360 && fs > 40) { fs -= 6; g.font = `bold ${fs}px ${P.FONT}`; } g.fillText(value, 310, 390);
  g.lineWidth = 14; g.strokeStyle = P.INK; P.rrect(g, 7, 7, w - 14, h - 14, 70); g.stroke();
  P.wear(g, r, w, h, 0.12);
}, false);
const sideTex = () => P.ctex("hzp_side", 512, 128, (g) => { P.vgrad(g, 0, 0, 512, 128, [[0, "#f2f5fb"], [1, "#b9c4d8"]]); g.fillStyle = "rgba(60,80,120,0.25)"; g.fillRect(0, 118, 512, 10); }, false);
const APPC = ["#3fbf6a", "#2e86d8", "#e8504a", "#f0c020", "#8a4ac8", "#ff7ab0", "#32bcad", "#4a6ad8"]; // sem laranja (laranja é do HEROI)
const appTex = (k: number) => P.ctex("hzs_app" + k, 512, 512, (g, r) => {
  const c = APPC[k % APPC.length];
  P.vgrad(g, 0, 0, 512, 512, [[0, P.tone(c, 0.1)], [1, P.tone(c, -0.1)]]);
  g.strokeStyle = "#ffffff"; g.fillStyle = "#ffffff"; g.lineWidth = 30; g.lineCap = "round"; g.lineJoin = "round";
  const m = k % 8;
  if (m === 0) { g.beginPath(); g.ellipse(256, 240, 150, 120, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(170, 340); g.lineTo(140, 420); g.lineTo(230, 355); g.stroke(); }
  else if (m === 1) { g.strokeRect(130, 170, 252, 190); g.beginPath(); g.moveTo(130, 170); g.lineTo(256, 280); g.lineTo(382, 170); g.stroke(); }
  else if (m === 2) { g.beginPath(); g.arc(256, 260, 110, 0, 7); g.stroke(); g.beginPath(); g.arc(256, 260, 40, 0, 7); g.fill(); g.strokeRect(120, 150, 272, 220); }
  else if (m === 3) { g.beginPath(); g.moveTo(200, 360); g.lineTo(200, 150); g.lineTo(340, 120); g.lineTo(340, 330); g.stroke(); g.beginPath(); g.arc(175, 365, 40, 0, 7); g.fill(); g.beginPath(); g.arc(315, 335, 40, 0, 7); g.fill(); }
  else if (m === 4) { g.beginPath(); g.arc(256, 210, 90, Math.PI, 0); g.lineTo(256, 400); g.closePath(); g.stroke(); g.beginPath(); g.arc(256, 210, 30, 0, 7); g.fill(); }
  else if (m === 5) { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(150, 170 + i * 85); g.lineTo(360, 170 + i * 85); g.stroke(); } }
  else if (m === 6) { g.save(); g.translate(256, 256); g.rotate(Math.PI / 4); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillRect(dx * 60 - 40, dy * 60 - 40, 80, 80); g.restore(); }
  else { g.font = `bold 300px ${P.FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 256, 270); }
  g.lineWidth = 16; g.strokeStyle = P.INK; P.rrect(g, 8, 8, 496, 496, 110); g.stroke(); P.wear(g, r, 512, 512, 0.15);
}, false);
const statusTex = () => P.ctex("hzp_status", 2048, 160, (g) => {
  g.fillStyle = "#101426"; P.rrect(g, 0, 0, 2048, 160, 80); g.fill();
  g.fillStyle = "#ffffff"; g.font = `bold 96px ${P.FONT}`; g.textBaseline = "middle"; g.fillText("00:00", 90, 84);
  for (let i = 0; i < 4; i++) g.fillRect(1500 + i * 46, 110 - i * 22, 30, 22 + i * 22);
  g.fillText("5G", 1700, 84); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(1830, 46, 150, 76); g.fillStyle = "#47ff8a"; g.fillRect(1842, 58, 126, 52); g.fillStyle = "#ffffff"; g.fillRect(1982, 70, 14, 28);
}, false);
const moneySide = () => P.ctex("hzp_msid", 512, 256, (g, r) => {
  g.fillStyle = "#9fcb8e"; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 5) { g.fillStyle = r() > 0.5 ? "#c8e4b8" : "#7fb36f"; g.fillRect(0, y, 512, 2); }
  for (const x of [80, 330]) { g.fillStyle = "#f2efe2"; g.fillRect(x, 0, 70, 256); g.strokeStyle = "#5a7a4a"; g.lineWidth = 3; g.strokeRect(x, -2, 70, 260); }
  for (let y = 0; y <= 256; y += 64) P.inkLine(g, [[0, y], [512, y]], 3, "#4a6a3a", 0.7);
});
const moneyTop = () => P.moneyTex().top;
/** bloco de dinheiro (maços): lados com camadas, topo com nota */
export const moneyBlock = (p: THREE.Object3D, x: number, y: number, z: number, sx: number, sy: number, sz: number, tile = 0.8) => {
  const side = ttm("hzp_ms" + sx.toFixed(2) + "x" + sy.toFixed(2), P.rep(moneySide(), Math.max(1, sx / tile), Math.max(1, sy / (tile * 0.5))));
  const side2 = ttm("hzp_ms" + sz.toFixed(2) + "x" + sy.toFixed(2), P.rep(moneySide(), Math.max(1, sz / tile), Math.max(1, sy / (tile * 0.5))));
  const top = ttm("hzp_mt" + sx.toFixed(2) + "x" + sz.toFixed(2), P.rep(moneyTop(), Math.max(1, sx / tile), Math.max(1, sz / (tile * 0.5))));
  const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), [side2, side2, top, top, side, side]); o.position.set(x, y, z); p.add(o); return o;
};
/** montanha de dinheiro: domo de blocos, centro c (relativo ao pai), raio R, altura H */
export const heap = (p: THREE.Object3D, c: V3, R: number, H: number, seed: number) => {
  const g = grp(p, c[0], c[1], c[2]); const n = 7;
  for (let t = 0; t < n; t++) { const k = 1 - t / n, rr = R * k * 0.85, y = (H * t) / n, h = (H / n) * 1.15, m = t === n - 1 ? 1 : Math.max(3, Math.round(7 * k));
    for (let j = 0; j < m; j++) { const a = (j / m) * 6.283 + hash(seed + t, j) * 0.8, d = m === 1 ? 0 : rr * (0.45 + 0.35 * hash(j, t + seed)), w = Math.max(1.2, rr * (0.75 + 0.4 * hash(t, j + seed)));
      const b = moneyBlock(g, Math.cos(a) * d, y + h / 2, Math.sin(a) * d, w, h, w * 0.7, 1.4); b.rotation.y = hash(j + 3, t + seed) * 3.14; b.rotation.z = (hash(j, t + 9) - 0.5) * 0.12; } }
  for (let i = 0; i < 18; i++) { const a = hash(i, seed) * 6.28, d = R * (0.85 + 0.35 * hash(i, 3)); const b = moneyBlock(g, Math.cos(a) * d, 0.2, Math.sin(a) * d, 0.9, 0.4, 0.5); b.rotation.y = a * 3; }
  return g;
};
/** laje-notificação (topo em y) */
export const notifSlab = (p: THREE.Object3D, key: string, title: string, value: string, when: string, x: number, y: number, z: number, w = 7, d = 2.6, icon: "pix" | "leao" = "pix") => {
  const top = basicMap("hzp_nt" + key, notifTex(key, title, value, when, icon)); const side = ttm("hzp_side", sideTex());
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, d), [side, side, mat("hzp_ntm" + key, () => new THREE.MeshBasicMaterial({ map: top.map! })), side, side, side]); o.position.set(x, y - 0.25, z); p.add(o);
  const gl = plane(p, glow("#9fe0ff", 0.25), x, y - 0.52, z, w * 1.1, d * 1.2, 0, Math.PI / 2); gl.layers.set(NOINK);
  return o;
};

export const buildCelular = (root: THREE.Object3D): HzSet => {
  const O = rel(I, [0, 0, 0]), group = grp(root, O[0], 0, 0);
  const grid = P.ctex("hzp_grid", 1024, 1024, (g) => { P.vgrad(g, 0, 0, 1024, 1024, [[0, "#1a1f4a"], [1, "#141838"]]); g.strokeStyle = "rgba(120,200,255,0.35)"; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke(); } });
  const gm = mat("hzp_gridm", () => new THREE.MeshBasicMaterial({ map: P.rep(grid, 40, 40), fog: false })); const gp = plane(group, gm, 0, -6, 0, 400, 400, 0, -Math.PI / 2); gp.layers.set(NOINK);
  notifSlab(group, "d1", "Pix recebido", "R$ 4,00", "dia 3", N0L[0], N0L[1], N0L[2]);
  for (const s of STAIR) notifSlab(group, "d" + s.k, "Pix · dia " + s.k, brl(2 ** (s.k - 1)), "dia " + s.k, s.pos[0] - O[0], s.pos[1], s.pos[2], 5.2, 2.0);
  for (let i = 0; i < 5; i++) notifSlab(group, "o" + i, "Pix recebido", brl(2 ** i), "ontem", -9 - i * 2.5, 1.5 + i * 1.6, -6 - i * 4, 5, 1.9);
  for (let i = 0; i < 16; i++) { const cx = -36 + (i % 8) * 10 + (i > 7 ? 5 : 0), cz = -46 - Math.floor(i / 8) * 14, h = 7 + hash(i, 3) * 4, y = -6 + h / 2 + (i > 7 ? 6 : 0);
    const m = ttm("hzs_appm" + i, appTex(i)); const side = tt(P.tone(APPC[i % 8], -0.15));
    const o = new THREE.Mesh(new THREE.BoxGeometry(h, h, h), [side, side, side, side, m, side]); o.position.set(cx, y, cz); group.add(o); }
  const sb = mat("hzp_sbm", () => new THREE.MeshBasicMaterial({ map: statusTex(), transparent: true, fog: false })); const sp = plane(group, sb, 0, 30, -70, 110, 8.6); sp.layers.set(NOINK);
  sky(group, [0, 0, 0], "#0c0f2e", "#5a3a8a", 300, [-0.5, 0.45, -1], "#9fd0ff", 0.6);
  sph(group, glow("#f6f0d8"), -60, 70, -160, 12); sph(group, glow("#5a3a8a"), -54, 74, -158, 11);
  for (let i = 0; i < 70; i++) { const a = hash(i, 1) * Math.PI * 1.6 - Math.PI * 1.3, e = 0.15 + hash(i, 2) * 0.9, R = 220; const o = sph(group, glow("#ffffff"), Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R, 0.5 + hash(i, 4) * 0.8, 1, 1, 1, 6); o.layers.set(NOINK); }
  // moedas flutuando (camada do meio, pra profundidade)
  for (let i = 0; i < 14; i++) { const c = cyl(group, tt("#e8c040"), -14 + hash(i, 7) * 30, 3 + hash(i, 8) * 10, -10 - hash(i, 9) * 20, 0.6, 0.12, 18, Math.PI / 2 * hash(i, 3), hash(i, 4)); void c; }
  const pile: THREE.Object3D[] = [];
  for (let i = 0; i < 70; i++) { const o = moneyBlock(group, MPL[0], MPL[1] + 0.25 + i * 0.5, MPL[2], 1.0, 0.5, 0.55); o.visible = false; pile.push(o); }
  for (let t = 0; t < 4; t++) { const w = 2.2 + t * 1.6, h = 3 - t * 0.6; const o = moneyBlock(group, MPL[0], MPL[1] + h / 2, MPL[2], w, h, w * 0.8); o.visible = false; o.userData.tier = t; pile.push(o); }
  const big = heap(group, [MPL[0], 0.5, MPL[2] - 2], 11, 30, 77);
  return { name: "celular", group, light: LIGHT.celular,
    tick: (d) => {
      const H = d.pile ?? 0; let i = 0; for (const o of pile) { const t = o.userData.tier as number | undefined; if (t === undefined) { o.visible = H > 0.05 && i * 0.5 < H; i++; } else o.visible = H >= [6, 12, 20, 30][t]; }
      const u = d.heap ?? 0; big.visible = u > 0.01; big.scale.set(0.4 + 0.6 * Math.min(1, u * 1.4), Math.max(0.01, u), 0.4 + 0.6 * Math.min(1, u * 1.4));
    } };
};
