// SET 10 · DENTRO DA CABEÇA (longo 002 hz-qi). O cérebro como CIDADE-BIBLIOTECA noturna: avenida de torres-estante
// (lombadas de livro com janelas acesas), céu azul-noite com sinapses. Cada LEMBRANÇA = cubo de luz quente com uma
// janelinha da cena (cachorro, coxinha, mãe cantando, gol, aniversário de 10, caminho da escola, 7ª série = quarteirão
// de 6 cubos, o NOME "HEROI" no centro da praça). Cada PROBLEMA RESOLVIDO = bloco de equação azul-gelo que desce do céu
// como prédio (d.eqIn[k]) e empurra uma lembrança, que apaga e cai no escuro (d.memFall[i]). Tubo "VOCÊ" na praça (d.voce).
// Avenida ao longo de -z (x = 0), praça em z = -14. Câmera olhando -z.
import * as THREE from "three";
import * as P from "../../paint";
import { box, cyl, plane, grp, tt, glow, hash, sky } from "../../build";
import { NOINK } from "../../post/ink";
import { HzSet, cam, rel, V3 } from "./base";
import { SET_QI, LIGHT_QI, QiDesc } from "./qibase";
import { drawCachorro } from "../elenco";

const I = SET_QI.cabeca;
const PLAZA_Z = -14;
type MemKind = "cachorro" | "coxinha" | "maeCantando" | "gol" | "aniversario" | "caminhoEscola" | "nome" | "setima" | "bike" | "praia" | "videogame" | "natal" | "pipa" | "sorvete" | "avo" | "estrela";
/** lembranças: índice fixo -> tipo + posição relativa (centro do cubo) */
const MEMS: { k: MemKind; p: V3; s?: number }[] = [
  { k: "cachorro", p: [-2.2, 1.7, -4] }, { k: "coxinha", p: [2.3, 2.1, -5.5] }, { k: "maeCantando", p: [-2.4, 2.6, -8] }, { k: "gol", p: [2.5, 1.6, -9] },
  { k: "aniversario", p: [-2.0, 1.9, -11.5] }, { k: "caminhoEscola", p: [2.4, 2.8, -12] }, { k: "nome", p: [0, 2.3, PLAZA_Z], s: 1.4 },
  // 7ª série: quarteirão de 6 cubos à direita da praça
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: "setima" as MemKind, p: [6.6 + (i % 3) * 1.35, 1.4 + Math.floor(i / 3) * 1.35, -18 - (i % 2) * 0.5] as V3 })),
  // genéricas (preenchem a cidade)
  { k: "bike", p: [-2.6, 3.4, -2] }, { k: "praia", p: [2.2, 3.6, -2.5] }, { k: "videogame", p: [-4.2, 2.2, -16] }, { k: "natal", p: [-5.6, 3.2, -19] },
  { k: "pipa", p: [3.8, 4.2, -15.5] }, { k: "sorvete", p: [-2.6, 1.5, -21] }, { k: "avo", p: [2.0, 2.0, -22] }, { k: "estrela", p: [0, 4.6, -24] },
  { k: "estrela", p: [-6.4, 1.6, -11] }, { k: "bike", p: [6.2, 2.6, -8] }, { k: "praia", p: [-6.0, 4.0, -6] },
];
export const MEM_IDX = { cachorro: 0, coxinha: 1, maeCantando: 2, gol: 3, aniversario: 4, caminhoEscola: 5, nome: 6, setima: [7, 8, 9, 10, 11, 12] } as const;
/** onde cada bloco de equação pousa (relativo -> absoluto). k 0..5 (Cap 4: 6 blocos gigantes). */
const EQ_SLOTS: V3[] = [[-2.6, 0, -4.6], [2.8, 0, -5.8], [-2.8, 0, -8.6], [2.9, 0, -9.6], [-2.4, 0, -12.2], [2.8, 0, -12.6]];
export const CABECA = {
  marks: { hz: rel(I, [0, 0, -10.6]), praca: rel(I, [0, 0, PLAZA_Z]), nome: rel(I, MEMS[6].p), tubo: rel(I, [-3.6, 0, PLAZA_Z - 0.4]), setima: rel(I, [7.95, 2.1, -18.2]),
    mem: MEMS.map((m) => rel(I, m.p)), eqSlot: EQ_SLOTS.map((p) => rel(I, p)) },
  /** índices das lembranças com nome (use em d.mem / d.memFall) */
  mem: MEM_IDX,
  cams: {
    geral: cam(I, [0, 5.5, 9], [0, 2.2, -14], 46, "aberto da avenida: lembranças acesas dos dois lados, praça e nome ao fundo"),
    drone: cam(I, [0, 15, 8], [0, 0, -18], 50, "drone alto sobre a cidade-biblioteca (avance z pra voar)"),
    rua: cam(I, [1.2, 1.7, 3], [-0.8, 2.0, -6], 40, "altura do olho entre os cubos (dolly pela avenida)"),
    nome: cam(I, [0, 2.4, -9.5], [0, 2.3, PLAZA_Z], 34, "push no cubo do NOME no centro da praça"),
    tubo: cam(I, [-1.0, 2.4, -9.8], [-3.6, 2.6, PLAZA_Z - 0.4], 38, "o tubo VOCÊ % (barra que vira lugar)"),
    setima: cam(I, [3.4, 4.6, -12.5], [7.9, 2.0, -18.2], 40, "o quarteirão da 7ª série"),
    queda: cam(I, [1.6, 1.0, 0.5], [-2.2, 2.4, -6], 50, "lateral baixa: bloco desce, lembrança cai no escuro"),
  },
};

// ------------------------------------------------------------------ texturas
const spinesTex = (k: number) => P.ctex("hzq_spines" + k, 512, 1024, (g, r) => { // torre-estante: lombadas + janelas quentes
  g.fillStyle = "#101634"; g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 128) { let x = 8; while (x < 500) { const w = 14 + r() * 26, h = 80 + r() * 40; g.fillStyle = ["#1d2a5a", "#2a2050", "#173a52", "#30285e", "#1f3048"][Math.floor(r() * 5)]; g.fillRect(x, y + 124 - h, w, h);
      if (r() < 0.28) { g.fillStyle = r() < 0.7 ? "#ffcf6a" : "#8fe6ff"; g.fillRect(x + w * 0.25, y + 124 - h * 0.7, w * 0.5, h * 0.35); }
      x += w + 2; } g.fillStyle = "#0a0e22"; g.fillRect(0, y + 122, 512, 8); }
}, true);
const floorTex = () => P.ctex("hzq_chao", 512, 512, (g) => { g.fillStyle = "#0b1230"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(120,200,255,0.28)"; g.lineWidth = 3; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } g.strokeStyle = "rgba(255,200,110,0.10)"; g.lineWidth = 1.5; for (let i = 0; i <= 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } });
const eqTex = (k: number) => P.ctex("hzq_eq" + k, 512, 512, (g, r) => {
  P.vgrad(g, 0, 0, 512, 512, [[0, "#dffaff"], [1, "#6ad8f0"]]);
  const F = ["∫ eˣ dx = eˣ + C", "x² + y² = r²", "∑ 1/n² = π²/6", "Δ = b² − 4ac", "f'(x) = lim h→0", "a² + b² = c²", "e^{iπ} + 1 = 0", "√2 ≈ 1,4142", "P(A∩B)", "log₂ 1024 = 10"];
  g.fillStyle = "#0f3a5a"; g.textAlign = "left"; g.textBaseline = "middle";
  for (let i = 0; i < 7; i++) { g.font = `bold ${30 + Math.floor(r() * 18)}px Arial`; g.fillText(F[(k * 3 + i) % F.length], 24 + r() * 40, 50 + i * 66); }
  g.strokeStyle = "#0f3a5a"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 498); g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 5; g.strokeRect(22, 22, 468, 468);
}, false);
const memTex = (kind: MemKind, idx: number) => P.ctex("hzq_mem" + kind + idx, 256, 256, (g, r) => {
  P.vgrad(g, 0, 0, 256, 256, [[0, "#ffe6a8"], [1, "#f5a64a"]]);                                       // cubo quente
  g.fillStyle = "#fff6e0"; g.fillRect(28, 28, 200, 200); g.fillStyle = "#3a2a20"; g.fillRect(36, 36, 184, 184); // janelinha (moldura creme)
  g.save(); g.beginPath(); g.rect(36, 36, 184, 184); g.clip();
  const sky = (a: string, b: string) => P.vgrad(g, 36, 36, 184, 184, [[0, a], [1, b]]);
  const ink = "#16120e", c = 128;
  switch (kind) {
    case "cachorro": sky("#bfe6ff", "#9fd08a"); g.save(); g.translate(40, 70); g.scale(0.25, 0.25); drawCachorro(g, { feliz: true, rabo: 0.6 }); g.restore(); break;
    case "coxinha": sky("#ffe9c8", "#f2c88a"); g.fillStyle = "#f4f0e6"; g.beginPath(); g.ellipse(c, 186, 74, 18, 0, 0, 7); g.fill(); g.fillStyle = "#e0a040"; g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(c, 70); g.quadraticCurveTo(c + 64, 150, c + 44, 178); g.quadraticCurveTo(c, 196, c - 44, 178); g.quadraticCurveTo(c - 64, 150, c, 70); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(c - 18, 130, 8, 22, 0.3, 0, 7); g.fill(); break;
    case "maeCantando": sky("#ffd8e4", "#f6b0c4"); g.fillStyle = "#c0506e"; g.fillRect(c - 40, 150, 80, 80); g.fillStyle = "#f4ecd8"; g.fillRect(c - 26, 158, 52, 72); g.fillStyle = "#141317"; g.beginPath(); g.arc(c, 112, 40, 0, 7); g.fill(); g.beginPath(); g.arc(c, 66, 16, 0, 7); g.fill(); g.fillStyle = "#f7f7f2"; g.beginPath(); g.arc(c - 14, 110, 5, 0, 7); g.arc(c + 14, 110, 5, 0, 7); g.fill(); g.beginPath(); g.ellipse(c, 130, 8, 10, 0, 0, 7); g.fill();
      g.fillStyle = ink; g.font = "bold 44px Arial"; g.fillText("♪", 52, 90); g.fillText("♫", 182, 76); break;
    case "gol": sky("#bfe6ff", "#4aa84a"); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(54, 70, 148, 90); g.lineWidth = 2; for (let x = 60; x < 200; x += 14) { g.beginPath(); g.moveTo(x, 72); g.lineTo(x, 158); g.stroke(); } g.fillStyle = "#ffffff"; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(150, 130, 20, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(150, 130, 7, 0, 7); g.fill(); break;
    case "aniversario": sky("#e8d8ff", "#c8b0f0"); g.fillStyle = "#f6e0ec"; g.strokeStyle = ink; g.lineWidth = 6; g.fillRect(c - 70, 140, 140, 70); g.strokeRect(c - 70, 140, 140, 70); g.fillStyle = "#e0507a"; g.fillRect(c - 70, 140, 140, 16);
      g.fillStyle = "#f2c232"; g.font = "bold 56px Arial Black, Arial"; g.textAlign = "center"; g.strokeText("10", c, 122); g.fillText("10", c, 122); g.fillStyle = "#ff8a2a"; g.beginPath(); g.ellipse(c - 16, 66, 6, 10, 0, 0, 7); g.ellipse(c + 18, 66, 6, 10, 0, 0, 7); g.fill(); break;
    case "caminhoEscola": sky("#bfe6ff", "#9fd08a"); g.fillStyle = "#6d6a72"; g.beginPath(); g.moveTo(c - 20, 220); g.lineTo(c + 60, 220); g.lineTo(c + 8, 110); g.lineTo(c - 6, 110); g.fill(); g.strokeStyle = "#f6f2e6"; g.lineWidth = 5; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(c + 20, 220); g.lineTo(c + 1, 112); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#f2d8b0"; g.fillRect(140, 70, 70, 46); g.fillStyle = "#c8402a"; g.beginPath(); g.moveTo(134, 72); g.lineTo(175, 48); g.lineTo(216, 72); g.fill(); break;
    case "nome": sky("#fbf6e6", "#efe4c8"); g.strokeStyle = "rgba(60,90,150,0.35)"; g.lineWidth = 2; for (let y = 60; y < 220; y += 22) { g.beginPath(); g.moveTo(36, y); g.lineTo(220, y); g.stroke(); }
      g.strokeStyle = "#1f3a9a"; g.lineWidth = 12; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); // "HEROI" de caneta, torto
      g.moveTo(66, 82); g.lineTo(62, 176); g.moveTo(64, 130); g.lineTo(112, 126); g.moveTo(114, 78); g.lineTo(116, 172); g.moveTo(142, 86); g.lineTo(196, 82); g.lineTo(146, 170); g.lineTo(202, 166); g.stroke(); break;
    case "setima": sky("#3c6a52", "#2c5440"); g.fillStyle = "#e8f0e0"; g.font = "bold 70px Arial"; g.textAlign = "center"; g.fillText("7ª", c, 120); g.fillStyle = "#9a6a3a"; for (let i = 0; i < 3; i++) g.fillRect(52 + i * 56, 170, 40, 26); g.fillStyle = "rgba(232,240,224,0.5)"; g.fillRect(60, 140, 30 + (idx % 3) * 30, 6); break;
    case "bike": sky("#bfe6ff", "#f2e0b0"); g.strokeStyle = ink; g.lineWidth = 6; for (const x of [84, 172]) { g.beginPath(); g.arc(x, 168, 30, 0, 7); g.stroke(); } g.strokeStyle = "#2e86d8"; g.lineWidth = 8; g.beginPath(); g.moveTo(84, 168); g.lineTo(120, 120); g.lineTo(172, 168); g.moveTo(120, 120); g.lineTo(160, 120); g.lineTo(172, 168); g.stroke(); break;
    case "praia": sky("#8fd6ff", "#2e9ad0"); g.fillStyle = "#f6dfa0"; g.fillRect(36, 170, 184, 50); g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(170, 80, 22, 0, 7); g.fill(); break;
    case "videogame": sky("#2a2050", "#1a1438"); g.fillStyle = "#e8e4d8"; g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.roundRect(64, 110, 128, 70, 30); g.fill(); g.stroke(); g.fillStyle = "#c8302a"; g.beginPath(); g.arc(160, 140, 9, 0, 7); g.fill(); g.fillStyle = ink; g.fillRect(82, 136, 30, 8); g.fillRect(93, 125, 8, 30); break;
    case "natal": sky("#1a2a4a", "#2a3a5a"); g.fillStyle = "#2a8a4a"; g.beginPath(); g.moveTo(c, 56); g.lineTo(c + 60, 190); g.lineTo(c - 60, 190); g.fill(); g.fillStyle = "#f2c232"; g.beginPath(); g.arc(c, 56, 12, 0, 7); g.fill(); for (let i = 0; i < 7; i++) { g.fillStyle = ["#e8402a", "#f6f2e6", "#38d6f0"][i % 3]; g.beginPath(); g.arc(c - 34 + r() * 68, 110 + r() * 70, 6, 0, 7); g.fill(); } break;
    case "pipa": sky("#9fd8ff", "#cfeeff"); g.fillStyle = "#e8402a"; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(c, 56); g.lineTo(c + 44, 110); g.lineTo(c, 168); g.lineTo(c - 44, 110); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(c, 168); g.quadraticCurveTo(c + 30, 200, c - 10, 220); g.stroke(); break;
    case "sorvete": sky("#ffe0f0", "#ffd0e0"); g.fillStyle = "#e0a040"; g.beginPath(); g.moveTo(c - 30, 130); g.lineTo(c + 30, 130); g.lineTo(c, 210); g.fill(); g.fillStyle = "#f6c0d8"; g.beginPath(); g.arc(c, 118, 34, 0, 7); g.fill(); g.fillStyle = "#8a5424"; g.beginPath(); g.arc(c, 84, 26, 0, 7); g.fill(); break;
    case "avo": sky("#f2e8d0", "#e0d0b0"); g.fillStyle = "#6a8ac8"; g.fillRect(c - 40, 150, 80, 80); g.fillStyle = "#141317"; g.beginPath(); g.arc(c, 112, 40, 0, 7); g.fill(); g.fillStyle = "#e8e4dc"; g.beginPath(); g.arc(c, 74, 22, 0, 7); g.fill(); g.strokeStyle = "#d8d2c4"; g.lineWidth = 4; g.strokeRect(c - 30, 102, 24, 16); g.strokeRect(c + 6, 102, 24, 16); break;
    default: sky("#2a2f6a", "#4a3a7a"); g.fillStyle = "#ffe08a"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 26 : 62; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.fill();
  }
  g.restore();
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 6; g.strokeRect(10, 10, 236, 236);
}, false);
const haloTex = () => P.ctex("hzq_halo", 256, 256, (g) => { const rg = g.createRadialGradient(128, 128, 10, 128, 128, 128); rg.addColorStop(0, "rgba(255,200,120,0.9)"); rg.addColorStop(0.4, "rgba(255,170,80,0.35)"); rg.addColorStop(1, "rgba(255,150,60,0)"); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); }, false);
const labelTex = (txt: string) => P.ctex("hzq_lbl" + txt, 512, 160, (g) => { g.fillStyle = "#0b1230"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#8fe6ff"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 150); g.fillStyle = "#ffffff"; g.font = `bold 96px ${P.FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 84); }, false);

export const buildCabeca = (root: THREE.Object3D): HzSet => {
  const group = grp(root, rel(I, [0, 0, 0])[0], 0, 0);
  plane(group, new THREE.MeshBasicMaterial({ map: P.rep(floorTex(), 40, 40) }), 0, 0, -20, 160, 160, 0, -Math.PI / 2);
  sky(group, [0, 0, 0], "#03051a", "#1c2156", 150);
  // estrelas + neurônios distantes (NOINK)
  for (let i = 0; i < 160; i++) { const a = hash(i, 1) * Math.PI * 2, e = 0.12 + hash(i, 2) * 1.2, R = 120; const s = box(group, glow(i % 7 ? "#cfe0ff" : "#ffd27a"), Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R - 20, 0.5, 0.5, 0.5); s.layers.set(NOINK); }
  // torres-estante dos dois lados da avenida e em volta da praça
  const towers: THREE.Mesh[] = [];
  const tower = (x: number, z: number, h: number, w: number, d: number, i: number) => { const m = new THREE.MeshLambertMaterial({ map: P.rep(spinesTex(i % 3), Math.max(1, Math.round(w / 2.5)), Math.max(1, Math.round(h / 5))) }); const t = box(group, m, x, h / 2, z, w, h, d); towers.push(t);
    box(group, glow(i % 4 ? "#8fe6ff" : "#ffcf6a"), x, h + 0.04, z, w + 0.06, 0.08, d + 0.06); };
  let ti = 0;
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const z = 4 - k * 4.2 - (s > 0 ? 1.4 : 0); if (z < PLAZA_Z + 4 && z > PLAZA_Z - 5) continue; tower(s * (5.2 + hash(k, s + 3) * 1.6), z, 5 + hash(k, s) * 10, 2.4 + hash(k, 7) * 1.2, 2.6, ti++); }
  for (let i = 0; i < 14; i++) { const a = Math.PI * (0.15 + (i / 13) * 0.7), R = 16 + hash(i, 9) * 8; tower(Math.cos(a) * R * 1.3, PLAZA_Z - 12 - Math.sin(a) * R, 8 + hash(i, 4) * 16, 3 + hash(i, 5) * 2, 3, ti++); }
  // sinapses: arcos de luz entre topos de torres (NOINK)
  for (let i = 0; i < 10; i++) { const x0 = (hash(i, 11) - 0.5) * 20, z0 = -2 - hash(i, 12) * 26, L = 6 + hash(i, 13) * 8, n = 12; for (let k = 0; k < n; k++) { const u = k / n, x = x0 + u * L, y = 9 + Math.sin(u * Math.PI) * 3.5 + hash(i, 14) * 4; const seg = box(group, glow("#5ad8ff", 0.55), x, y, z0 - u * 3, L / n + 0.05, 0.05, 0.05, 0.2, 0, 0); seg.layers.set(NOINK); } }
  // praça: piso circular + tubo VOCÊ
  cyl(group, glow("#16224a"), 0, 0.02, PLAZA_Z, 5, 0.04, 40); cyl(group, glow("#8fe6ff"), 0, 0.03, PLAZA_Z, 5.1, 0.02, 40); cyl(group, glow("#16224a"), 0, 0.04, PLAZA_Z, 4.9, 0.04, 40);
  const tb = CABECA.marks.tubo, tx = tb[0] - rel(I, [0, 0, 0])[0], tz = tb[2];
  cyl(group, tt("#2a3258"), tx, 0.15, tz, 0.75, 0.3, 24); cyl(group, tt("#2a3258"), tx, 5.15, tz, 0.75, 0.3, 24);
  const tubeGlass = cyl(group, glow("#bfe8ff", 0.18), tx, 2.65, tz, 0.6, 4.7, 24); tubeGlass.renderOrder = 2;
  const fill = cyl(group, new THREE.MeshBasicMaterial({ color: "#ff9a3a" }), tx, 0.3, tz, 0.52, 1, 24); // escala y = nível
  for (let k = 1; k < 10; k++) box(group, glow("#ffffff", 0.7), tx + 0.61, 0.3 + k * 0.47, tz, 0.02, 0.03, 0.18);
  box(group, basicMap("hzq_lblvoce", labelTex("VOCÊ")), tx, 5.75, tz, 1.6, 0.5, 0.06);
  // lembranças
  const halo = new THREE.SpriteMaterial({ map: haloTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const mems = MEMS.map((m, i) => { const s = m.s ?? 1.1, mt = new THREE.MeshBasicMaterial({ map: memTex(m.k, i) }); const g = grp(group, m.p[0], m.p[1], m.p[2]);
    const cube = box(g, mt, 0, 0, 0, s, s, s, hash(i, 3) * 0.6 - 0.3); const hm = halo.clone(); const sp = new THREE.Sprite(hm); sp.scale.set(Math.min(2.3, s * 2.1), Math.min(2.3, s * 2.1), 1); sp.layers.set(NOINK); g.add(sp);
    cyl(g, glow("#ffcf6a", 0.5), 0, -m.p[1] / 2, 0, 0.02, m.p[1] - s / 2, 6); // fio de luz até o chão
    return { g, cube, mt, hm, base: m.p, s }; });
  // blocos de equação (prédios azul-gelo)
  const eqs = EQ_SLOTS.map((p, k) => { const m = new THREE.MeshBasicMaterial({ map: eqTex(k) }); const b = box(group, m, p[0], 60, p[2], 2.4, 4.2, 2.4, hash(k, 2) * 0.4 - 0.2); return { b, p }; });
  const ease = (u: number) => u * u * (3 - 2 * u);
  return { name: "cabeca", group, light: LIGHT_QI.cabeca,
    tick: (dd, f) => { const d = dd as QiDesc, city = d.cidade ?? 1;
      for (const t of towers) (t.material as THREE.MeshLambertMaterial).color.setScalar(0.35 + 0.65 * city);
      mems.forEach((M, i) => { const fall = Math.min(1, Math.max(0, d.memFall?.[i] ?? 0)); let b = Math.max(0, Math.min(1, d.mem?.[i] ?? 1)); if (i === MEM_IDX.nome && d.nome !== undefined) b = d.nome;
        b *= 1 - Math.min(1, fall * 2.2); const push = ease(Math.min(1, fall / 0.35)), drop = Math.max(0, fall - 0.3) / 0.7, side = M.base[0] >= 0 ? 1 : -1;
        M.g.position.set(M.base[0] + side * push * 2.2, M.base[1] - drop * drop * 26, M.base[2]); M.cube.rotation.z = drop * 2.5 * side; M.cube.rotation.x = drop * 1.4;
        M.g.visible = fall < 1; M.mt.color.setScalar(0.14 + 0.86 * b); M.hm.opacity = b * (0.32 + 0.05 * Math.sin(f * 0.15 + i)); });
      eqs.forEach((E, k) => { const u = Math.max(0, Math.min(1, d.eqIn?.[k] ?? 0)); E.b.visible = u > 0; const e = 1 - (1 - u) * (1 - u) * (1 - u); E.b.position.y = 60 - (60 - 2.1) * e; });
      const v = Math.max(0.001, Math.min(1, d.voce ?? 1)); fill.scale.y = v * 4.7; fill.position.y = 0.3 + (v * 4.7) / 2;
      (fill.material as THREE.MeshBasicMaterial).color.set(v > 0.35 ? "#ff9a3a" : "#ff5a3a"); },
  };
};
function basicMap(k: string, map: THREE.Texture) { return new THREE.MeshBasicMaterial({ map, name: k }); }
