// SET 12 · TELÃO DO MUNDO (longo 002 hz-qi, Cap 4 e flash-forward do Cap 1). Salão escuro com um PAREDÃO de 193
// janelinhas de videochamada (rostos-cartão simples, coloridos, cabeça preta do universo HEROI), o HEROI pequeno na frente,
// num palco redondo com holofote. Uma janelinha tem "MICROFONE DESLIGADO" (gag). d.aplauso (0..1): rostos felizes,
// braços pra cima e papel picado caindo (sábado 19:00). d.telaoLuz (0..1) escurece o paredão.
// Paredão em z = −8 (30,6 x 16,2 m, base y = 1,1); palco do HEROI em (0, 0,25, 0). Câmera olhando −z.
import * as THREE from "three";
import * as P from "../../paint";
import { box, cyl, plane, grp, tt, glow, hash, mat } from "../../build";
import { NOINK } from "../../post/ink";
import { HzSet, cam, rel, V3 } from "./base";
import { SET_QI, LIGHT_QI, QiDesc } from "./qibase";

const I = SET_QI.telao;
const COLS = 17, ROWS = 12, CW = 1.8, CH = 1.35, WZ = -8, WY0 = 1.1, N = 193;
const W = COLS * CW, H = ROWS * CH, STAGE = 0.25;
/** célula -> centro (relativo) da janelinha i (0..192, linha a linha de cima pra baixo) */
const cell = (i: number): V3 => { const c = i % COLS, r = Math.floor(i / COLS); return [-W / 2 + (c + 0.5) * CW, WY0 + H - (r + 0.5) * CH, WZ + 0.06]; };
const MIC_OFF = 5 * COLS + 11;
export const TELAO = {
  marks: { hz: rel(I, [0, STAGE, 0]), parede: rel(I, [0, WY0 + H / 2, WZ]), micOff: rel(I, cell(MIC_OFF)), janela: Array.from({ length: N }, (_, i) => rel(I, cell(i))) as V3[] },
  /** índice da janelinha com o microfone desligado */
  micOff: MIC_OFF, n: N,
  cams: {
    geral: cam(I, [0, 2.4, 10], [0, 6.5, WZ], 52, "aberto: o paredão inteiro e o HEROI pequenininho no palco"),
    costas: cam(I, [0.8, 1.7, 4.6], [0, 4.5, WZ], 46, "atrás do HEROI (de costas) olhando o paredão"),
    grua: cam(I, [0, 1.3, 2.4], [0, 1.2, 0], 40, "grua: começa no HEROI e recua/sobe até o paredão (anime pos.z e pos.y)"),
    drone: cam(I, [0, 13, 18], [0, 3, WZ * 0.5], 50, "drone recuando alto: HEROI minúsculo e sozinho no aplauso"),
    micOff: cam(I, [cell(MIC_OFF)[0] - 0.6, cell(MIC_OFF)[1] - 0.2, WZ + 3.2], cell(MIC_OFF), 34, "close na janelinha do MICROFONE DESLIGADO"),
    lado: cam(I, [9, 2.2, 4], [-2, 5, WZ], 46, "lateral: o paredão em diagonal e o HEROI"),
  },
};

const FACE_BG = ["#f2c232", "#5ab85a", "#e8506a", "#9a6ad8", "#3ac8b8", "#4a8ad8", "#e8e4d8", "#c8402a", "#d86aa8", "#7ad0f0", "#f0a46a", "#8ac85a"];
const SHIRT = ["#2e86d8", "#e8506a", "#f2c232", "#3a9a5a", "#9a6ad8", "#f6f4ee", "#1f9aa8", "#c8402a", "#4a5a7a"];
const wallTex = (happy: boolean) => P.ctex("hzq_telao" + (happy ? "F" : "N"), 2040, 1080, (g, r) => {
  g.fillStyle = "#05060e"; g.fillRect(0, 0, 2040, 1080);
  const cw = 120, ch = 90;
  for (let i = 0; i < COLS * ROWS; i++) { const x = (i % COLS) * cw, y = Math.floor(i / COLS) * ch;
    if (i >= N) { g.fillStyle = "#10121c"; g.fillRect(x + 3, y + 3, cw - 6, ch - 6); continue; }
    g.save(); g.beginPath(); g.rect(x + 3, y + 3, cw - 6, ch - 6); g.clip();
    const bg = FACE_BG[Math.floor(hash(i, 1) * FACE_BG.length)]; P.vgrad(g, x, y, cw, ch, [[0, P.tone(bg, 0.12)], [1, P.tone(bg, -0.1)]]);
    const cx = x + cw / 2 + (hash(i, 2) - 0.5) * 16, sh = SHIRT[Math.floor(hash(i, 3) * SHIRT.length)];
    g.fillStyle = sh; g.strokeStyle = "#16120e"; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, y + ch + 8, 34, 30, 0, Math.PI, 0); g.fill(); g.stroke();
    if (happy) { for (const s of [-1, 1]) { g.strokeStyle = "#16120e"; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + s * 24, y + ch - 10); g.lineTo(cx + s * 40, y + 22); g.stroke(); g.fillStyle = "#141317"; g.beginPath(); g.arc(cx + s * 41, y + 19, 6, 0, 7); g.fill(); } }
    const hy = y + ch * 0.48 - (happy ? 4 : 0);
    g.fillStyle = "#141317"; g.beginPath(); g.ellipse(cx, hy, 21, 20, 0, 0, 7); g.fill(); g.stroke();
    const hair = Math.floor(hash(i, 4) * 4); if (hair === 1) { g.beginPath(); g.arc(cx, hy - 20, 8, 0, 7); g.fill(); } if (hair === 2) { for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(cx + k * 8, hy - 18, 6, 0, 7); g.fill(); } } if (hair === 3) { g.beginPath(); g.moveTo(cx - 18, hy - 10); g.lineTo(cx - 6, hy - 30); g.lineTo(cx + 2, hy - 16); g.lineTo(cx + 12, hy - 30); g.lineTo(cx + 18, hy - 10); g.fill(); }
    g.fillStyle = "#f7f7f2"; g.strokeStyle = "#f7f7f2"; g.lineWidth = 3;
    if (happy) { for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 8, hy + 1, 4, Math.PI, 0); g.stroke(); } g.beginPath(); g.moveTo(cx - 8, hy + 9); g.quadraticCurveTo(cx, hy + 17, cx + 8, hy + 9); g.closePath(); g.fill(); }
    else { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 8, hy, 3.5, 5, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(cx - 5, hy + 11); g.lineTo(cx + 5, hy + 11); g.stroke(); }
    if (i === MIC_OFF) { g.fillStyle = "rgba(10,10,16,0.75)"; g.fillRect(x + 3, y + ch - 22, cw - 6, 19); g.fillStyle = "#ff4a3a"; g.font = "bold 9px Arial"; g.textAlign = "center"; g.save(); g.translate(x + cw / 2, y + ch - 9); g.scale(Math.min(1, (cw - 12) / g.measureText("MICROFONE DESLIGADO").width), 1); g.fillText("MICROFONE DESLIGADO", 0, 0); g.restore();
      g.strokeStyle = "#ff4a3a"; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 10, y + 10, 10, 16, 5); g.stroke(); g.beginPath(); g.moveTo(x + 7, y + 30); g.lineTo(x + 24, y + 7); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(x + 3, y + 3, cw - 6, 12);
    g.restore(); g.strokeStyle = "#2a2e3e"; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, cw - 4, ch - 4); }
}, false);

export const buildTelao = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  // piso escuro brilhante + palco redondo
  plane(group, new THREE.MeshLambertMaterial({ color: "#14182c" }), 0, 0, 0, 60, 40, 0, -Math.PI / 2);
  for (let i = -6; i <= 6; i++) box(group, glow("#1e2848"), i * 3, 0.005, -2, 0.04, 0.01, 30);
  cyl(group, tt("#2a3050"), 0, STAGE / 2, 0, 1.7, STAGE, 32); cyl(group, glow("#8fe6ff"), 0, STAGE + 0.005, 0, 1.72, 0.01, 32); cyl(group, tt("#2a3050"), 0, STAGE + 0.01, 0, 1.64, 0.012, 32);
  // paredão (moldura + 193 janelinhas num atlas; neutro e feliz)
  box(group, tt("#1a1c26"), 0, WY0 + H / 2, WZ - 0.12, W + 0.8, H + 0.8, 0.2);
  const mN = new THREE.MeshBasicMaterial({ map: wallTex(false) }), mF = new THREE.MeshBasicMaterial({ map: wallTex(true) });
  const wall = plane(group, mN, 0, WY0 + H / 2, WZ, W, H);
  // caixas de som e treliça (laterais), holofote em cone sobre o palco (NOINK)
  for (const s of [-1, 1]) { box(group, tt("#1e2028"), s * (W / 2 + 1.6), 1.6, WZ + 1, 1.4, 3.2, 1.2); for (let k = 0; k < 3; k++) cyl(group, tt("#3a3e4a"), s * (W / 2 + 1.6), 0.7 + k * 0.95, WZ + 1.62, 0.32, 0.04, 16, Math.PI / 2);
    for (let k = 0; k < 8; k++) box(group, tt("#3a3e4a"), s * (W / 2 + 1.2), 2 + k * 2.2, WZ + 0.6, 0.12, 0.12, 0.12); box(group, tt("#3a3e4a"), s * (W / 2 + 1.2), 10, WZ + 0.6, 0.06, 18, 0.06); }
  const pool = cyl(group, mat("hzq_pool", () => new THREE.MeshBasicMaterial({ color: "#fff2c8", transparent: true, opacity: 0.18, depthWrite: false })), 0, STAGE + 0.02, 0, 1.5, 0.005, 32); pool.layers.set(NOINK); // luz do holofote no palco
  cyl(group, tt("#2a2a30"), 0, 14.2, 0, 0.35, 0.5, 12);
  // papel picado (aplauso)
  const conf = Array.from({ length: 140 }, (_, i) => { const m = box(group, glow(["#f2c232", "#e8506a", "#38d6f0", "#5ab85a", "#f6f4ee", "#9a6ad8"][i % 6]), 0, -10, 0, 0.12, 0.012, 0.08); m.visible = false; return m; });
  return { name: "telao", group, light: LIGHT_QI.telao,
    tick: (dd, f) => { const d = dd as QiDesc, a = Math.max(0, Math.min(1, d.aplauso ?? 0)), luz = d.telaoLuz ?? 1;
      wall.material = a > 0.5 ? mF : mN; (wall.material as THREE.MeshBasicMaterial).color.setScalar(0.15 + 0.85 * luz * (1 + 0.04 * Math.sin(f * 0.3)));
      conf.forEach((m, i) => { m.visible = a > 0; if (!a) return; const T = 140, t = ((f + hash(i, 1) * T) % T) / T; m.position.set((hash(i, 2) - 0.5) * 16, 12 - t * 12.5, (hash(i, 3) - 0.5) * 10 - 1); m.rotation.set(f * 0.2 + i, f * 0.13 + i * 2, f * 0.17); }); },
  };
};
