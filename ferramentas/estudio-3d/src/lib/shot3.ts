// v3 (04/11/2026) · "vida": câmera por plano no padrão da replica20 + guarda de enquadramento quadro a quadro +
// atuação forte. SÓ ADIÇÃO: shot.ts/buildShort continuam iguais para quem já usa.
//   Câmera (unidades do cam.ts: z %/q, x px/q a 720x1280, s m/q):
//   - whipOut/whipIn: chicote na emenda. Pan de 50–90 px/q como OFFSET (não integra), rolagem ∝ velocidade;
//     o plano seguinte nasce na MESMA velocidade e freia até a base (pouso exato no enquadramento da base).
//   - gear: push com marcha (degrau ×2,5 por 11 q, queda em 4 q) por cima de uma deriva.
//   - through: atravessar o sujeito no pico (z sobe até 8–17 %/q no meio do dissolve).
//   - truck: dolly lateral (canal s) para parallax; fgCard põe um objeto de 1º plano cortado pela borda.
//   - slide (close): a câmera anda de lado com o olhar TRAVADO no rosto (base), no lugar da órbita.
//   Guarda: depois da câmera e da atuação, projeta os personagens (cartões 600x1000 com âncora no pé, e os slots
//   extras pedidos) e, se algum sair da área segura, recua (fov) e reaponta. Correção dilatada ±R q e suavizada
//   (o operador antecipa), mais um resíduo instantâneo: personagem nunca fica cortado pela borda.
import { Move, Off, keysV, scaleMove, truckPx } from "./cam";
import { assemble, Joint, Base, V3 } from "./rig";
import { blinkLid, stepSway, hash, lagged } from "./acting";
import type { ShotDef } from "./shot";
import type { StageDesc } from "./stage";
import type { CardSpec } from "./card";
import type { Pose, Mouth } from "./toonchar";

// ---------------------------------------------------------------- câmera
/** perfil de velocidade do chicote: 0 até a rampa, pico no meio da emenda */
const whipV = (J: number, L: number, peak: number, n: number, side: "out" | "in") => (f: number) => {
  const h = L / 2;
  if (side === "out") { const a = J - h - n; if (f < a) return 0; if (f < J - h) return peak * ((f - a) / n) ** 2; return peak; }
  const e = J + h + n; if (f > e) return 0; if (f > J + h) return peak * ((e - f) / n) ** 1.6; return peak;
};
/** chicote saindo do plano: offset de pan (px) que integra o perfil; rolagem ∝ velocidade (k °/(px/q)) */
export const whipOut = (J: number, L: number, peak = 70, n = 6, k = 0.045): Off[] => {
  const v = whipV(J, L, peak, n, "out"), a = Math.floor(J - L / 2 - n);
  const acc: number[] = [0]; for (let f = a; f < J + L / 2 + 4; f++) acc.push(acc[acc.length - 1] + v(f));
  const o = (f: number) => (f <= a ? 0 : acc[Math.min(acc.length - 1, Math.round(f) - a)] + Math.max(0, Math.round(f) - a - (acc.length - 1)) * peak);
  return [{ ch: "x", o }, { ch: "r", o: (f) => -k * v(Math.round(f)) }];
};
/** chicote entrando: nasce na velocidade do anterior e freia em n q depois da emenda (offset 0 no pouso) */
export const whipIn = (J: number, L: number, peak = 70, n = 9, k = 0.045): Off[] => {
  const v = whipV(J, L, peak, n, "in"), e = Math.ceil(J + L / 2 + n), s0 = Math.floor(J - L / 2 - 6);
  const acc: number[] = [0]; for (let f = e; f > s0; f--) acc.push(acc[acc.length - 1] + v(f - 1));
  const o = (f: number) => { const i = e - Math.round(f); if (i <= 0) return 0; return -(acc[Math.min(acc.length - 1, i)] + Math.max(0, i - (acc.length - 1)) * peak); };
  return [{ ch: "x", o }, { ch: "r", o: (f) => -k * v(Math.round(f)) }];
};
/** push com marcha: deriva `base` %/q de a até b; em fG degrau ×k por `hold` q e queda em `fall` q */
export const gear = (a: number, b: number, base: number, fG: number, k = 2.5, hold = 11, fall = 4): Move[] => [
  keysV("z", [[a, base * 0.6], [a + 6, base], [b, base]]),
  keysV("z", [[fG - 1, 0], [fG, base * (k - 1)], [fG + hold, base * (k - 1)], [fG + hold + fall, 0]]),
];
/** atravessar: z acelera até `peak` %/q no meio da emenda J (comece ~14 q antes) */
export const through = (J: number, L: number, peak = 12, lead = 14): Move =>
  keysV("z", [[J - lead, 0], [J - lead / 2, peak * 0.25], [J - 2, peak * 0.8], [J, peak], [J + L / 2 + 3, peak]]);
/** chegada do atravessar no plano seguinte: nasce mais aberto e já avançando (velocidade `peak` %/q), freia em n q
 *  depois da emenda e POUSA exatamente no enquadramento da base (offset de zoom, não integra) */
export const throughIn = (J: number, L: number, peak = 6, n = 14): Off => {
  const e = Math.ceil(J + L / 2 + n), s0 = Math.floor(J - L / 2 - 8);
  const v = (f: number) => (f >= e ? 0 : f <= J ? peak : peak * ((e - f) / (e - J)) ** 1.4);
  const acc: number[] = [0]; for (let f = e; f > s0; f--) acc.push(acc[acc.length - 1] + Math.log1p(v(f - 1) / 100));
  return { ch: "z", o: (f) => { const i = e - Math.round(f); if (i <= 0) return 0; const R = acc[Math.min(acc.length - 1, i)] + Math.max(0, i - (acc.length - 1)) * Math.log1p(peak / 100); return (Math.exp(-R) - 1) * 100; } };
};
/** dolly lateral em sino (px/q de imagem no sujeito a `dist` m) */
export const truck = (a: number, b: number, px: number, dist: number, fov: number, ease = 0.25): Move => {
  const r = Math.round((b - a) * ease);
  return scaleMove(keysV("s", [[a, 0], [a + r, px], [b - r, px], [b, 0]]), truckPx(1, dist, fov));
};
/** dolly lateral de ida e volta (replica20 P9): ida em sino até `px`, volta ~20 % mais lenta e mais curta */
export const truckIV = (a: number, b: number, px: number, dist: number, fov: number): Move => {
  const m = Math.round(a + (b - a) * 0.48), q1 = Math.round((m - a) * 0.45), q2 = Math.round((b - m) * 0.5);
  return scaleMove(keysV("s", [[a, 0], [a + q1, px], [m - 2, 0], [m, 0], [m + q2, -0.8 * px * 0.92], [b, 0]]), truckPx(1, dist, fov));
};
/** close: desloca só a posição (m, + = direita da vista) com o olhar travado no alvo da base */
export const slide = (base: (f: number) => Base, a: number, b: number, m: number, up = 0) => (f: number): Base => {
  const b0 = base(f), u0 = Math.max(0, Math.min(1, (f - a) / (b - a))), u = u0 * u0 * (3 - 2 * u0);
  const dx = b0.look[0] - b0.pos[0], dz = b0.look[2] - b0.pos[2], hl = Math.hypot(dx, dz) || 1;
  const rx = -dz / hl, rz = dx / hl, d = (u - 0.5) * m;
  return { ...b0, pos: [b0.pos[0] + rx * d, b0.pos[1] + up * (u - 0.5), b0.pos[2] + rz * d] as V3 };
};

// ---------------------------------------------------------------- guarda de enquadramento
export type Guard = { slots?: string[]; extra?: string[]; mx?: number; top?: number; bot?: number; free?: [number, number][]; off?: boolean };
type Cam = { pos: V3; look: V3; fov: number; roll: number };
const ASP = 1080 / 1920;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const crs = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const basis = (c: Cam) => {
  const fw = nrm(sub(c.look, c.pos)); let rt = nrm(crs(fw, [0, 1, 0])); let up = crs(rt, fw);
  const t = (-c.roll * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t);
  const r2: V3 = [rt[0] * ct + up[0] * st, rt[1] * ct + up[1] * st, rt[2] * ct + up[2] * st];
  const u2: V3 = [up[0] * ct - rt[0] * st, up[1] * ct - rt[1] * st, up[2] * ct - rt[2] * st];
  rt = r2; up = u2; return { fw, rt, up };
};
const isChar = (c: CardSpec) => (c.anchor ?? 1) === 1 && Math.abs(c.w / c.h - 0.6) < 0.01 && (c.opacity ?? 1) > 0.05;
/** cantos do personagem (corpo ≈ ±0,27·altura na horizontal, pé até 0,97·altura) */
const corners = (c: CardSpec, cam: Cam, B: ReturnType<typeof basis>): V3[] => {
  const h = c.size, w = (h * c.w) / c.h, ch = isChar(c);
  const hx = ch ? 0.48 * w : 0.5 * w, y0 = ch ? 0.0 : 0, y1 = h, anchor = c.anchor ?? 1;
  const face = c.face ?? "yaw";
  let rt: V3, up: V3;
  if (face === "bill") { rt = B.rt; up = B.up; } else if (face === "fixed") {
    const ry = c.rot?.[1] ?? 0; rt = [Math.cos(ry), 0, -Math.sin(ry)]; up = [0, 1, 0];
  } else { const d = nrm([cam.pos[0] - c.pos[0], 0, cam.pos[2] - c.pos[2]]); rt = [d[2], 0, -d[0]]; up = [0, 1, 0]; }
  const base: V3 = [c.pos[0] + up[0] * (anchor - 1) * h, c.pos[1] + up[1] * (anchor - 1) * h, c.pos[2] + up[2] * (anchor - 1) * h];
  const off = (c.dx ?? 0) * h; const bx: V3 = [base[0] + rt[0] * off, base[1] + rt[1] * off, base[2] + rt[2] * off];
  const P = (sx: number, sy: number): V3 => [bx[0] + rt[0] * sx + up[0] * sy, bx[1] + rt[1] * sx + up[1] * sy, bx[2] + rt[2] * sx + up[2] * sy];
  return [P(-hx, y0), P(hx, y0), P(-hx, y1), P(hx, y1), P(0, (y0 + y1) / 2)];
};
type Need = { s: number; px: number; nx: number; py: number; ny: number };
const NONE: Need = { s: 1, px: 0, nx: 0, py: 0, ny: 0 };
/** quanto falta: recuo s (≥1) e deslocamentos em NDC (+x direita / −x, +y topo / −y) */
const need = (cam: Cam, cards: CardSpec[], g: Guard): Need => {
  const B = basis(cam), tv = Math.tan((cam.fov * Math.PI) / 360), th = tv * ASP;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, any = false;
  for (const c of cards) {
    const want = g.slots ? g.slots.includes(c.slot) : isChar(c) || (g.extra ?? []).includes(c.slot);
    if (!want) continue;
    for (const p of corners(c, cam, B)) {
      const d = sub(p, cam.pos), z = dot(d, B.fw); if (z < 0.35) { any = false; return NONE; }
      const x = dot(d, B.rt) / (z * th), y = dot(d, B.up) / (z * tv);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); any = true;
    }
  }
  if (!any) return NONE;
  const mx = g.mx ?? 0.9, top = g.top ?? 0.93, bot = g.bot ?? -0.95;
  const s = Math.max(1, (x1 - x0) / (2 * mx), (y1 - y0) / (top - bot));
  x0 /= s; x1 /= s; y0 /= s; y1 /= s;
  return { s, px: Math.max(0, x1 - mx), nx: Math.max(0, -mx - x0), py: Math.max(0, y1 - top), ny: Math.max(0, bot - y0) };
};
const apply = (cam: Cam, n: Need, w: number): Cam => {
  if (w <= 0) return cam;
  const s = 1 + (n.s - 1) * w, B = basis(cam);
  const tv = Math.tan((cam.fov * Math.PI) / 360) * s, th = tv * ASP;
  const fov = (2 * Math.atan(tv) * 180) / Math.PI;
  const dx = (n.px - n.nx) * w * th, dy = (n.py - n.ny) * w * tv;
  const dist = Math.hypot(...sub(cam.look, cam.pos));
  const dir = nrm([B.fw[0] + B.rt[0] * dx + B.up[0] * dy, B.fw[1] + B.rt[1] * dx + B.up[1] * dy, B.fw[2] + B.rt[2] * dx + B.up[2] * dy]);
  return { ...cam, fov, look: [cam.pos[0] + dir[0] * dist, cam.pos[1] + dir[1] * dist, cam.pos[2] + dir[2] * dist] };
};

// ---------------------------------------------------------------- montagem
export type ShotDef3<D extends StageDesc> = ShotDef<D> & { guard?: Guard };
export function buildShort3<D extends StageDesc>(total: number, shots: ShotDef3<D>[], joints: Joint[], blank: () => D, R0 = 8) {
  const bnd = [0, ...joints.map((j) => j.at), total];
  // órbita/grua genéricas só se o plano pedir (v3: 0 por padrão)
  const orb = (s: ShotDef3<D>, i: number) => (f: number) => {
    const b0 = s.base(f); if (!s.orbit && !s.crane) return b0;
    const a = bnd[i] - 8, e = bnd[i + 1] + 8, u = Math.max(0, Math.min(1, (f - a) / (e - a)));
    const deg = (s.orbit ?? 0) * (i % 2 ? 1 : -1), sm = u * u * (3 - 2 * u), th = ((sm - 0.5) * deg * Math.PI) / 180;
    const dx = b0.pos[0] - b0.look[0], dz = b0.pos[2] - b0.look[2], c = Math.cos(th), si = Math.sin(th);
    const cr = (s.crane ?? 0) * (sm - 0.5);
    return { ...b0, pos: [b0.look[0] + dx * c - dz * si, b0.pos[1] + cr, b0.look[2] + dx * si + dz * c] as V3 };
  };
  const R = assemble(total, shots.map((s, i) => ({ base: orb(s, i), moves: s.moves, offs: s.offs, zoom: s.zoom })), joints);
  const weight = (i: number, f: number) => {
    const g = shots[i].guard; if (g?.off) return 0;
    let w = 1;
    for (const [a, b] of g?.free ?? []) { const t = f < a ? (a - f) / 4 : f > b ? (f - b) / 4 : 0; w = Math.min(w, Math.min(1, t)); }
    return w;
  };
  const raw = (i: number, f: number): Need => {
    const s = shots[i], d = blank(); d.cards = [];
    s.act(f, d);
    return need(R.camAt(i + 1, f), d.cards, s.guard ?? {});
  };
  const cache = new Map<string, Need>();
  const rawC = (i: number, f: number) => { const k = i + ":" + f; let v = cache.get(k); if (!v) { v = raw(i, f); if (cache.size > 4000) cache.clear(); cache.set(k, v); } return v; };
  const describe = (id: number, f: number): D => {
    const i = id - 1, s = shots[i];
    const d = blank();
    d.light = s.light; d.bg = s.bg; d.grade = s.grade; d.cInf = s.cInf;
    let cam = R.camAt(id, f); d.focus = s.focus(f); d.cards = [];
    s.act(f, d);
    const w = weight(i, f);
    if (w > 0) {
      // dilata (máximo em ±R0) e suaviza (média em ±R0): corrige inteiro onde precisa e antecipa
      const dil = (g: number) => { const m = { s: 1, px: 0, nx: 0, py: 0, ny: 0 }; for (let k = -R0; k <= R0; k++) { const n = rawC(i, g + k); m.s = Math.max(m.s, n.s); m.px = Math.max(m.px, n.px); m.nx = Math.max(m.nx, n.nx); m.py = Math.max(m.py, n.py); m.ny = Math.max(m.ny, n.ny); } return m; };
      const acc = { s: 0, px: 0, nx: 0, py: 0, ny: 0 }; let n = 0;
      for (let k = -R0; k <= R0; k++) { const m = dil(f + k); acc.s += m.s; acc.px += m.px; acc.nx += m.nx; acc.py += m.py; acc.ny += m.ny; n++; }
      cam = apply(cam, { s: acc.s / n, px: acc.px / n, nx: acc.nx / n, py: acc.py / n, ny: acc.ny / n }, w);
      // resíduo instantâneo (deveria ser ~0)
      const r = need(cam, d.cards, s.guard ?? {}); if (r.s > 1.0001 || r.px + r.nx + r.py + r.ny > 1e-4) cam = apply(cam, r, w);
    }
    d.cam = cam;
    return d;
  };
  return { R, describe, layersAt: R.layersAt, bounds: R.bounds, raw, weight };
}

// ---------------------------------------------------------------- atuação
/** vida forte: em cada palavra (mín. gap q) um beat de 1 q que alterna braço D / olhar+inclinação / braço E /
 *  sobrancelha+cabeça; braços com troca grande (±amp°, sinal alternado) e agacha 1 q. Piscada calma, cabeça em
 *  degraus, chapéu atrasado (hatDy com mola, termina depois do corpo). `lock` = não mexe nos braços (segurando). */
export const perform = (f: number, a: number, b: number, p: Pose, WF: number[], seed: number,
  o: { gap?: number; amp?: number; lock?: boolean; hat?: number; still?: boolean; face?: boolean } = {}): Pose => {
  if (f < a || f >= b) return p;
  const gap = o.gap ?? 7, amp = o.amp ?? 1;
  const beats: number[] = [];
  let last = -1e9;
  for (const w of WF) { if (w < a) continue; if (w > f) break; if (w - last >= gap) { last = w; beats.push(w); } }
  // silêncio longo: beat a cada 2·gap
  if (!beats.length || f - beats[beats.length - 1] > 3 * gap) { const s0 = beats.length ? beats[beats.length - 1] : a; for (let g = s0 + 2 * gap; g <= f; g += 2 * gap) beats.push(g); }
  let q = { ...p };
  const K = beats.length - 1;
  if (K >= 0) {
    // estado acumulado dos últimos 4 beats (cada tipo guarda sua última troca)
    for (let k = Math.max(0, K - 3); k <= K; k++) {
      const kind = (k + seed) % 4, r = hash(k, seed), sg = k % 8 < 4 ? 1 : -1;
      if (kind === 0 && !o.lock) q.aR = [p.aR[0] + sg * (22 + 22 * r) * amp, p.aR[1] + (r - 0.5) * 40 * amp];
      if (kind === 2 && !o.lock) q.aL = [p.aL[0] - sg * (22 + 22 * r) * amp, p.aL[1] + (0.5 - r) * 40 * amp];
      if (kind === 1) { q.tilt = p.tilt + sg * 5 * amp; if (p.eyes === "dot" || p.eyes === "side" || p.eyes === "glance") q.look = r < 0.5 ? -1 : 1; }
      if (kind === 3) { q.tilt = p.tilt - sg * 4 * amp; if (p.brows === "n") q.brows = "raise"; else if (p.brows === "raise") q.brows = "n"; else if (p.brows === "worry") q.brows = r < 0.5 ? "up" : "worry"; }
      // microexpressão (não é fala): a boca alterna com uma vizinha no beat de olhar, os olhos estreitam no de cabeça
      if (o.face !== false && kind === 1 && k === K) { const M: Record<string, Mouth> = { flat: "wavy", smirk: "smile", smile: "grin", frown: "flat", wavy: "flat", grin: "smirk", o: "tiny", teeth: "wavy" }; if (M[p.mouth]) q.mouth = M[p.mouth]; }
      if (o.face !== false && kind === 3 && k === K && (p.eyes === "dot" || p.eyes === "side")) q.eyes = r < 0.5 ? "squint" : "small";
    }
    const t = f - beats[K];
    const pk = t === 0 ? -0.05 : t === 1 ? 0.055 : t === 2 ? 0.02 : 0;
    q.sq = (q.sq ?? 1) * (1 + pk * Math.min(1, amp));
    if (o.hat !== 0) { const hk: [number, number][] = [[-1e9, 0]]; for (const w of beats.slice(-3)) hk.push([w, 0], [w + 1, -14 * (o.hat ?? 1)], [w + 2, 0]); q.hatDy = (p.hatDy ?? 0) + (p.hatDy ? 0 : lagged(f, hk, 2, 7, 0.3)); }
  }
  const lid = blinkLid(f, a, b, "calm", seed);
  if (lid && (q.eyes === "dot" || q.eyes === "side" || q.eyes === "glance" || q.eyes === "small" || q.eyes === "up")) q.eyes = lid;
  if (!o.still) q.hx = p.hx + stepSway(f, a, b, 8, 9, seed);
  return q;
};
/** objeto de 1º plano (cartão escuro, cortado pela borda) para parallax no dolly lateral */
export const fgCard = (slot: string, draw: (g: CanvasRenderingContext2D) => void, pos: V3, size: number, w = 400, h = 1000, extra: Partial<CardSpec> = {}): CardSpec =>
  ({ slot, key: "fg-" + slot, w, h, draw, pos, size, anchor: 1, face: "yaw", ...extra });
