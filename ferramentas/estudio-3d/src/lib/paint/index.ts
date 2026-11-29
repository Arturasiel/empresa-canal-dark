// Texturas pintadas à mão em canvas (cache por chave), para o mundo 3D no estilo RicksClips:
// gradiente vertical em toda parede, desgaste nas bordas, manchas, veios, rejunte com variação por peça,
// vidro com reflexo diagonal, letreiros com contorno grosso, cartazes, notas de dinheiro.
// Regra: nada chapado. Toda superfície grande leva (1) gradiente de luz, (2) variação por peça (jit),
// (3) desgaste/sujeira nas bordas, (4) traço de nanquim fino nos encaixes.
import * as THREE from "three";

export type G = CanvasRenderingContext2D;
export type R = () => number;
export const INK = "#16120e";
export const FONT = "'Arial Black', Arial, sans-serif";
export const SERIF = "'Cooper Black', 'Rockwell Extra Bold', Georgia, serif";

export const rng = (seed: number): R => {
  let s = (Math.abs(Math.floor(seed)) * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const hashStr = (k: string) => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 1000003; return h; };
const cache = new Map<string, THREE.CanvasTexture>();
/** blur radius (px per 1024 px of texture) applied after painting; 0 = crisp */
export let SOFT = 0.5;
export const setSoft = (v: number) => { SOFT = v; };
/** cached canvas texture; draw gets a seeded rng */
export const ctex = (key: string, w: number, h: number, draw: (g: G, r: R, w: number, h: number) => void, repeat = true) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d")!; draw(g, rng(hashStr(key)), w, h);
    if (SOFT > 0) { // painted softness: the reference surfaces are soft gouache, not crisp vector noise
      const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h; const tg = tmp.getContext("2d")!; tg.drawImage(cv, 0, 0);
      g.clearRect(0, 0, w, h); g.filter = `blur(${(SOFT * Math.max(w, h)) / 1024}px)`; g.drawImage(tmp, 0, 0); g.filter = "none";
    }
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};
/** clone with its own repeat */
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };

// ---------------- colour helpers ----------------
const _c = new THREE.Color(), _h = { h: 0, s: 0, l: 0 };
/** jitter in HSL (lightness x(1±dv), hue ±dh°, sat x(1±ds)) -> css hex */
export const jit = (r: R, hex: string, dv = 0.08, dh = 4, ds = 0.12) => {
  _c.set(hex).getHSL(_h); const k = (a: number) => 1 + (r() * 2 - 1) * a;
  _c.setHSL((_h.h + ((r() * 2 - 1) * dh) / 360 + 1) % 1, Math.min(1, _h.s * k(ds)), Math.min(0.97, _h.l * k(dv)));
  return "#" + _c.getHexString();
};
/** lighten (k>0) / darken (k<0) in HSL lightness, slight hue shift to warm (light) / cool (shade) */
export const tone = (hex: string, k: number) => {
  _c.set(hex).getHSL(_h);
  const l = Math.max(0, Math.min(0.98, _h.l + k)), hs = k > 0 ? -0.008 : 0.012;
  _c.setHSL((_h.h + hs * Math.abs(k) * 4 + 1) % 1, Math.min(1, _h.s * (k < 0 ? 1.08 : 0.96)), l);
  return "#" + _c.getHexString();
};

// ---------------- painting primitives ----------------
export const vgrad = (g: G, x: number, y: number, w: number, h: number, stops: [number, string][]) => {
  const gr = g.createLinearGradient(0, y, 0, y + h); for (const [t, c] of stops) gr.addColorStop(t, c); g.fillStyle = gr; g.fillRect(x, y, w, h);
};
export const hgrad = (g: G, x: number, y: number, w: number, h: number, stops: [number, string][]) => {
  const gr = g.createLinearGradient(x, 0, x + w, 0); for (const [t, c] of stops) gr.addColorStop(t, c); g.fillStyle = gr; g.fillRect(x, y, w, h);
};
export const rrect = (g: G, x: number, y: number, w: number, h: number, k: number) => { g.beginPath(); g.roundRect(x, y, w, h, k); };
/** soft blotch (paint unevenness / dirt) */
export const blotch = (g: G, x: number, y: number, rad: number, col: string, a: number, sx = 1) => {
  g.save(); g.translate(x, y); g.scale(sx, 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
  gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2); g.restore();
};
/** edge wear: darker rim + chipped light spots + a few scratches. amount 0..1 */
export const wear = (g: G, r: R, w: number, h: number, amount = 0.5, dark = "rgba(60,35,25,1)", light = "rgba(255,248,230,1)") => {
  g.save();
  const e = Math.min(w, h) * 0.18;
  for (const [x0, y0, x1, y1] of [[0, 0, 0, e], [0, h, 0, h - e], [0, 0, e, 0], [w, 0, w - e, 0]] as const) {
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, dark); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = 0.22 * amount; g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  const n = Math.round(40 * amount * (w * h) / (512 * 512));
  for (let i = 0; i < n; i++) blotch(g, r() * w, r() * h, 10 + r() * 50, dark, 0.05 + 0.07 * r(), 0.6 + r());
  for (let i = 0; i < n * 0.3; i++) { // chips near the edges
    const side = Math.floor(r() * 4), t = r();
    const x = side === 0 ? t * w : side === 1 ? t * w : side === 2 ? r() * 10 : w - r() * 10;
    const y = side === 0 ? r() * 10 : side === 1 ? h - r() * 10 : t * h;
    g.globalAlpha = 0.35; g.fillStyle = light; g.beginPath(); g.ellipse(x, y, 2 + r() * 6, 1 + r() * 3, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 0.12 * amount; g.strokeStyle = dark; g.lineWidth = 1.5;
  for (let i = 0; i < n * 0.2; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 14); g.stroke(); }
  g.restore();
};
/** rain streaks / grime running down from the top (and up from the floor) */
export const grime = (g: G, r: R, w: number, h: number, amount = 0.5, col = "rgba(70,45,30,1)") => {
  g.save();
  for (let i = 0; i < 30 * amount; i++) { const x = r() * w, len = h * (0.1 + r() * 0.35); const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.06 + r() * 0.06; g.fillStyle = gr; g.fillRect(x, 0, 3 + r() * 10, len); }
  const gr = g.createLinearGradient(0, h, 0, h * 0.8); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.18 * amount; g.fillStyle = gr; g.fillRect(0, h * 0.8, w, h * 0.2);
  g.restore();
};
/** light paint speckle so big fills never read as flat */
export const speckle = (g: G, r: R, w: number, h: number, n = 900, a = 0.035) => {
  g.save(); for (let i = 0; i < n; i++) { g.globalAlpha = a * r(); g.fillStyle = r() > 0.5 ? "#ffffff" : "#000000"; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } g.restore();
};
export const inkLine = (g: G, pts: [number, number][], w = 3, col = INK, a = 0.9) => {
  g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); g.restore();
};

// ---------------- surfaces ----------------
export type WallOpt = { top: string; bot: string; trim?: string; wainscot?: string; wainH?: number; stripe?: string; panels?: number; wear?: number; grime?: number };
/** plaster/painted wall: vertical light gradient, optional wainscot + chair rail, panel seams, wear + grime */
export const wallTex = (key: string, o: WallOpt, w = 1024, h = 1024) => ctex("wall" + key, w, h, (g, r) => {
  vgrad(g, 0, 0, w, h, [[0, o.top], [1, o.bot]]);
  for (let i = 0; i < 18; i++) blotch(g, r() * w, r() * h, 80 + r() * 160, r() > 0.5 ? tone(o.top, 0.06) : tone(o.bot, -0.06), 0.25, 0.5 + r());
  if (o.panels) for (let i = 1; i < o.panels; i++) { const x = (i / o.panels) * w; inkLine(g, [[x, 0], [x, h]], 3, tone(o.bot, -0.25), 0.5); inkLine(g, [[x + 3, 0], [x + 3, h]], 2, tone(o.top, 0.1), 0.5); }
  if (o.stripe) { g.fillStyle = o.stripe; g.fillRect(0, h * 0.12, w, h * 0.035); inkLine(g, [[0, h * 0.12], [w, h * 0.12]], 3); inkLine(g, [[0, h * 0.155], [w, h * 0.155]], 3); }
  if (o.wainscot) {
    const y = h * (1 - (o.wainH ?? 0.36));
    vgrad(g, 0, y, w, h - y, [[0, tone(o.wainscot, 0.04)], [1, tone(o.wainscot, -0.08)]]);
    for (let x = 0; x < w; x += w / 8) { g.fillStyle = tone(o.wainscot, -0.1); g.fillRect(x + 8, y + 18, w / 8 - 16, h - y - 36); g.fillStyle = tone(o.wainscot, 0.03); g.fillRect(x + 12, y + 22, w / 8 - 24, h - y - 44); }
    g.fillStyle = o.trim ?? tone(o.wainscot, -0.15); g.fillRect(0, y - 10, w, 14); inkLine(g, [[0, y - 10], [w, y - 10]], 3); inkLine(g, [[0, y + 4], [w, y + 4]], 2);
  }
  if (o.trim) { g.fillStyle = o.trim; g.fillRect(0, h - 26, w, 26); inkLine(g, [[0, h - 26], [w, h - 26]], 3); }
  speckle(g, r, w, h, 300, 0.03);
  wear(g, r, w, h, o.wear ?? 0.4); grime(g, r, w, h, o.grime ?? 0.3);
});
/** wood planks with grain, knots, per-plank tint, ink seams */
export const woodTex = (key: string, base: string, dark: string, planks = 6, vertical = false, w = 1024, h = 1024) => ctex("wood" + key, w, h, (g, r) => {
  if (vertical) { g.translate(w, 0); g.rotate(Math.PI / 2); }
  const pw = h / planks;
  for (let i = 0; i < planks; i++) {
    const c = jit(r, base, 0.08, 3, 0.1), y = i * pw;
    vgrad(g, 0, y, w, pw, [[0, tone(c, 0.05)], [1, tone(c, -0.05)]]);
    g.strokeStyle = dark; for (let k = 0; k < 9; k++) { g.globalAlpha = 0.18 + 0.15 * r(); g.lineWidth = 1 + r() * 2.5; const yy = y + r() * pw, a = r() * 6; g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= w; x += 32) g.lineTo(x, yy + Math.sin(x * 0.01 + a) * pw * 0.08); g.stroke(); }
    g.globalAlpha = 1;
    if (r() > 0.4) { const kx = r() * w, ky = y + pw * (0.3 + 0.4 * r()); g.fillStyle = dark; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(kx, ky, 10 + r() * 10, 5 + r() * 4, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    inkLine(g, [[0, y], [w, y]], 4, INK, 0.75); inkLine(g, [[0, y + 4], [w, y + 4]], 2, tone(base, 0.15), 0.6);
    const jx = r() * w; inkLine(g, [[jx, y], [jx, y + pw]], 3, INK, 0.6);
  }
  if (vertical) g.setTransform(1, 0, 0, 1, 0, 0);
  wear(g, r, w, h, 0.35);
});
/** floor/wall tiles: per-tile jitter, grout, bevel highlight, optional checker */
export const tileTex = (key: string, a: string, b: string, grout: string, n = 8, w = 1024) => ctex("tile" + key, w, w, (g, r) => {
  g.fillStyle = grout; g.fillRect(0, 0, w, w); const s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const c = jit(r, (i + j) % 2 ? b : a, 0.05, 2, 0.08), x = i * s + 3, y = j * s + 3;
    vgrad(g, x, y, s - 6, s - 6, [[0, tone(c, 0.04)], [1, tone(c, -0.04)]]);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(x, y, s - 6, 3); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x, y + s - 9, s - 6, 3);
  }
  wear(g, r, w, w, 0.3);
});
/** brick courses with mortar, per-brick colour, a few darker/burnt bricks */
export const brickTex = (key: string, col: string, mortar: string, rows = 16, w = 1024) => ctex("brick" + key, w, w, (g, r) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, w); const bh = w / rows, bw = bh * 2.2;
  for (let j = 0; j < rows; j++) for (let x = (j % 2) * -bw / 2; x < w; x += bw) {
    const c = r() > 0.92 ? tone(col, -0.12) : jit(r, col, 0.08, 4, 0.1);
    vgrad(g, x + 3, j * bh + 3, bw - 6, bh - 6, [[0, tone(c, 0.05)], [1, tone(c, -0.05)]]);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + 3, j * bh + bh - 6, bw - 6, 3);
  }
  wear(g, r, w, w, 0.4); grime(g, r, w, w, 0.35);
});
/** fabric (seat/cloth) with weave + stitched seams + soft folds */
export const fabricTex = (key: string, col: string, stripe?: string, w = 512) => ctex("fab" + key, w, w, (g, r) => {
  vgrad(g, 0, 0, w, w, [[0, tone(col, 0.05)], [1, tone(col, -0.06)]]);
  g.globalAlpha = 0.04; g.fillStyle = "#000"; for (let y = 0; y < w; y += 4) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, w); g.globalAlpha = 1;
  if (stripe) for (let x = 0; x < w; x += w / 6) { g.fillStyle = stripe; g.globalAlpha = 0.5; g.fillRect(x, 0, w / 24, w); g.globalAlpha = 1; }
  for (let i = 0; i < 5; i++) blotch(g, r() * w, r() * w, 60 + r() * 80, "rgba(0,0,0,1)", 0.08, 0.4);
  g.setLineDash([8, 8]); inkLine(g, [[0, w * 0.5], [w, w * 0.5]], 2, tone(col, 0.25), 0.8); g.setLineDash([]);
});
/** stucco / desert render wall */
export const stuccoTex = (key: string, top: string, bot: string, w = 1024) => ctex("stucco" + key, w, w, (g, r) => {
  vgrad(g, 0, 0, w, w, [[0, top], [1, bot]]);
  for (let i = 0; i < 700; i++) { g.globalAlpha = 0.04; g.fillStyle = r() > 0.5 ? tone(top, 0.12) : tone(bot, -0.12); g.beginPath(); g.arc(r() * w, r() * w, 1 + r() * 3, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1; wear(g, r, w, w, 0.4); grime(g, r, w, w, 0.4);
});
export const asphaltTex = (key = "asph", col = "#6d6a72", w = 1024) => ctex("asph" + key, w, w, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 3000; i++) { g.globalAlpha = 0.06; g.fillStyle = r() > 0.5 ? "#8a8790" : "#4e4b54"; g.fillRect(r() * w, r() * w, 2, 2); }
  for (let i = 0; i < 14; i++) blotch(g, r() * w, r() * w, 60 + r() * 120, r() > 0.5 ? "#3e3b44" : "#9a97a0", 0.12, 0.5 + r());
  g.globalAlpha = 0.5; g.strokeStyle = "#3a3740"; g.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1;
});
/** sidewalk slabs */
export const sidewalkTex = (key: string, col = "#e2cfae", w = 1024) => ctex("walk" + key, w, w, (g, r) => {
  g.fillStyle = tone(col, -0.15); g.fillRect(0, 0, w, w); const s = w / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const c = jit(r, col, 0.05); vgrad(g, i * s + 4, j * s + 4, s - 8, s - 8, [[0, tone(c, 0.04)], [1, tone(c, -0.04)]]); }
  speckle(g, r, w, w, 500, 0.04); wear(g, r, w, w, 0.35);
});

// ---------------- glass, signs, posters ----------------
export type GlassOpt = { sky?: string; hor?: string; frame?: string; cols?: number; rows?: number; mull?: number; tint?: string; inside?: string };
/** window glass grid: sky gradient tint, diagonal reflection bands, frame/mullions with ink, a darker interior */
export const glassTex = (key: string, o: GlassOpt = {}, w = 512, h = 512) => ctex("glass" + key, w, h, (g, r) => {
  const cols = o.cols ?? 1, rows = o.rows ?? 1, m = o.mull ?? 10, cw = w / cols, rh = h / rows;
  g.fillStyle = o.frame ?? "#e9e2d0"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = i * cw + m / 2, y = j * rh + m / 2, ww = cw - m, hh = rh - m;
    vgrad(g, x, y, ww, hh, [[0, o.sky ?? "#5fb6c8"], [0.55, o.tint ?? "#2f8a9e"], [1, o.inside ?? "#1f5f72"]]);
    g.save(); g.beginPath(); g.rect(x, y, ww, hh); g.clip();
    g.globalAlpha = 0.35; g.fillStyle = o.hor ?? "#d8f4f6";
    const off = r() * ww; for (const [dx, bw] of [[0, 0.18], [0.32, 0.07], [0.5, 0.04]] as const) { g.beginPath(); g.moveTo(x + off * 0.3 + dx * ww, y + hh); g.lineTo(x + off * 0.3 + dx * ww + bw * ww, y + hh); g.lineTo(x + off * 0.3 + dx * ww + bw * ww + hh * 0.7, y); g.lineTo(x + off * 0.3 + dx * ww + hh * 0.7, y); g.fill(); }
    g.globalAlpha = 0.18; g.fillStyle = "#ffffff"; g.fillRect(x, y, ww, hh * 0.08);
    g.restore();
    g.strokeStyle = "#1d3a44"; g.lineWidth = 3; g.globalAlpha = 0.6; g.strokeRect(x, y, ww, hh); g.globalAlpha = 1;
  }
}, false);
export type SignOpt = { bg: string; fg: string; sub?: string; subFg?: string; font?: string; italic?: boolean; border?: string; outline?: string; radius?: number; shadow?: string; stripe?: string };
/** shop sign / plaque: rounded board with ink border, gradient, big text with outline + drop shadow, optional subtitle */
export const signTex = (key: string, text: string, o: SignOpt, w = 1024, h = 320) => ctex("sign" + key, w, h, (g, r) => {
  const k = o.radius ?? h * 0.12;
  g.fillStyle = INK; rrect(g, 0, 0, w, h, k); g.fill();
  g.fillStyle = o.border ?? tone(o.bg, -0.2); rrect(g, 8, 8, w - 16, h - 16, k * 0.9); g.fill();
  rrect(g, 22, 22, w - 44, h - 44, k * 0.7); g.save(); g.clip(); vgrad(g, 22, 22, w - 44, h - 44, [[0, tone(o.bg, 0.07)], [1, tone(o.bg, -0.07)]]);
  if (o.stripe) { g.fillStyle = o.stripe; g.fillRect(22, h * 0.72, w - 44, h * 0.1); }
  wear(g, r, w, h, 0.3); g.restore();
  g.strokeStyle = INK; g.lineWidth = 4; rrect(g, 22, 22, w - 44, h - 44, k * 0.7); g.stroke();
  const fs = Math.round(h * (o.sub ? 0.42 : 0.55)), ty = o.sub ? h * 0.44 : h * 0.53;
  g.font = `${o.italic ? "italic " : ""}bold ${fs}px ${o.font ?? FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  let s = fs; while (g.measureText(text).width > w * 0.86 && s > 10) { s -= 4; g.font = `${o.italic ? "italic " : ""}bold ${s}px ${o.font ?? FONT}`; }
  g.fillStyle = o.shadow ?? "rgba(0,0,0,0.35)"; g.fillText(text, w / 2 + 5, ty + 6);
  g.lineWidth = Math.max(6, s * 0.12); g.strokeStyle = o.outline ?? INK; g.lineJoin = "round"; g.strokeText(text, w / 2, ty); g.fillStyle = o.fg; g.fillText(text, w / 2, ty);
  if (o.sub) { g.font = `bold ${Math.round(h * 0.15)}px ${FONT}`; g.fillStyle = o.subFg ?? o.fg; g.fillText(o.sub, w / 2, h * 0.78); }
}, false);
/** small poster / flyer: background, title, simple motif, tape corners */
export const posterTex = (key: string, title: string, bg: string, fg: string, motif: "coin" | "house" | "arrow" | "star" | "face" = "star", w = 384, h = 512) => ctex("post" + key, w, h, (g, r) => {
  vgrad(g, 0, 0, w, h, [[0, tone(bg, 0.06)], [1, tone(bg, -0.08)]]);
  g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = fg; g.font = `bold ${Math.round(w * 0.14)}px ${FONT}`; g.textAlign = "center"; g.fillText(title, w / 2, h * 0.2);
  const cx = w / 2, cy = h * 0.58, R0 = w * 0.25; g.lineWidth = 7;
  if (motif === "coin") { g.fillStyle = "#f2c14e"; g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.font = `bold ${R0}px ${FONT}`; g.fillText("$", cx, cy + R0 * 0.35); }
  else if (motif === "house") { g.fillStyle = "#f06449"; g.beginPath(); g.moveTo(cx - R0, cy); g.lineTo(cx, cy - R0); g.lineTo(cx + R0, cy); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff6d8"; g.fillRect(cx - R0 * 0.7, cy, R0 * 1.4, R0); g.strokeRect(cx - R0 * 0.7, cy, R0 * 1.4, R0); }
  else if (motif === "arrow") { g.fillStyle = "#5fd068"; g.beginPath(); g.moveTo(cx - R0, cy + R0 * 0.6); g.lineTo(cx, cy - R0 * 0.2); g.lineTo(cx + R0 * 0.3, cy + R0 * 0.2); g.lineTo(cx + R0, cy - R0 * 0.7); g.lineTo(cx + R0, cy + R0 * 0.1); g.stroke(); }
  else if (motif === "face") { g.fillStyle = "#f7dcc8"; g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(cx - R0 * 0.35, cy - R0 * 0.1, 8, 0, 7); g.arc(cx + R0 * 0.35, cy - R0 * 0.1, 8, 0, 7); g.fill(); g.beginPath(); g.arc(cx, cy + R0 * 0.2, R0 * 0.4, 0.2, Math.PI - 0.2); g.stroke(); }
  else { g.fillStyle = "#ffd23f"; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? R0 * 0.45 : R0, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = "rgba(240,235,200,0.8)"; g.fillRect(-10, 10, 70, 26); g.fillRect(w - 60, 10, 70, 26);
  wear(g, r, w, h, 0.5);
}, false);
/** striped awning with scalloped hem (alpha) — map it on a slanted plane */
export const awningTex = (key: string, a: string, b: string, stripes = 8, w = 512, h = 256) => ctex("awn" + key, w, h, (g) => {
  const sw = w / stripes, hem = h * 0.8;
  for (let i = 0; i < stripes; i++) { vgrad(g, i * sw, 0, sw, hem, [[0, tone(i % 2 ? a : b, -0.1)], [1, tone(i % 2 ? a : b, 0.06)]]); }
  for (let i = 0; i < stripes; i++) { g.fillStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(i * sw, hem); g.arc(i * sw + sw / 2, hem, sw / 2, Math.PI, 0, true); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, hem); for (let i = 0; i < stripes; i++) g.arc(i * sw + sw / 2, hem, sw / 2, Math.PI, 0, true); g.stroke();
  for (let i = 1; i < stripes; i++) inkLine(g, [[i * sw, 0], [i * sw, hem]], 2, INK, 0.5);
}, false);
/** banknote faces for money bricks: side (stack edges) and top (note + paper band) */
export const moneyTex = () => ({
  top: ctex("moneyTop", 512, 256, (g, r) => {
    vgrad(g, 0, 0, 512, 256, [[0, "#cfe8bf"], [1, "#a9d39a"]]);
    g.strokeStyle = "#3f7f4a"; g.lineWidth = 6; g.strokeRect(14, 14, 484, 228); g.lineWidth = 2; g.strokeRect(26, 26, 460, 204);
    g.fillStyle = "#e6f2dc"; g.beginPath(); g.ellipse(256, 128, 62, 78, 0, 0, 7); g.fill(); g.strokeStyle = "#3f7f4a"; g.lineWidth = 4; g.stroke();
    g.fillStyle = "#3f7f4a"; g.font = `bold 52px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("100", 90, 70); g.fillText("100", 422, 190); g.font = `bold 70px ${FONT}`; g.fillText("$", 256, 132);
    g.fillStyle = "#f2efe2"; g.fillRect(212, 0, 88, 256); g.strokeStyle = "#5a7a4a"; g.lineWidth = 3; g.strokeRect(212, -2, 88, 260);
    g.fillStyle = "#7a5a2a"; g.font = `bold 22px ${FONT}`; g.save(); g.translate(256, 128); g.rotate(-Math.PI / 2); g.fillText("$10,000", 0, 0); g.restore();
    wear(g, r, 512, 256, 0.3);
  }, false),
  side: ctex("moneySide", 512, 128, (g, r) => {
    g.fillStyle = "#9fcb8e"; g.fillRect(0, 0, 512, 128);
    for (let y = 0; y < 128; y += 4) { g.fillStyle = r() > 0.5 ? "#c8e4b8" : "#7fb36f"; g.fillRect(0, y, 512, 2); }
    g.fillStyle = "#f2efe2"; g.fillRect(212, 0, 88, 128); g.strokeStyle = "#5a7a4a"; g.lineWidth = 3; g.strokeRect(212, -2, 88, 132);
  }, false),
});
/** soft painted cloud (billboard, alpha) */
export const cloudTex = (seed: number, lit = "#fbf8f1", mid = "#e1e5f3", shade = "#bfc8e6") => ctex("cloud" + seed, 1024, 512, (g, r) => {
  const blobs: [number, number, number][] = []; for (let i = 0; i < 9; i++) blobs.push([200 + r() * 620, 250 + (r() - 0.5) * 120 - Math.sin((i / 8) * Math.PI) * 60, 90 + r() * 90]);
  g.fillStyle = INK; for (const [x, y, rr] of blobs) { g.beginPath(); g.arc(x, y, rr + 5, 0, 7); g.fill(); }
  for (const [x, y, rr] of blobs) { const gr = g.createRadialGradient(x - rr * 0.3, y - rr * 0.4, rr * 0.2, x, y, rr); gr.addColorStop(0, lit); gr.addColorStop(0.7, mid); gr.addColorStop(1, shade); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
  g.fillStyle = shade; g.globalAlpha = 0.6; g.fillRect(150, 330, 724, 60); g.globalAlpha = 1;
  g.clearRect(0, 360, 1024, 152);
}, false);
