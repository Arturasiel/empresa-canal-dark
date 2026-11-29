// Câmera como velocidade integrada (LIVRO-DE-REGRAS-v2 §4.0/4.1). Cada plano = base (pos, alvo, fov) + canais de
// velocidade somados e integrados por soma de prefixos (pré-calculados no carregamento: o Remotion renderiza fora de ordem).
// Canais: z = zoom do sujeito %/q (dolly ou ótico) · x = pan px/q · y = tilt px/q (+ = sobe) · r = rolagem °/q
//         k = recua m/q (eixo horizontal da vista da base) · u = sobe m/q · s = lateral m/q (+ = direita).
// Offsets (bump) não integram. px medidos a 720x1280 (fpx = 640 / tan(vfov/2)).
export type Ch = "z" | "x" | "y" | "r" | "k" | "u" | "s";
export type Prof = (f: number) => number;
export type Move = { ch: Ch; v: Prof };
export type Off = { ch: "z" | "r" | "x"; o: Prof };
export const CHS: Ch[] = ["z", "x", "y", "r", "k", "u", "s"];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (u: number, k = 2) => Math.pow(clamp01(u), k);

/** ataque A q, platô P q, freio B q (linear) ou ×k/q (brake número), cauda = drift */
export function asym(f0: number, peak: number, A: number, P: number, B: number,
  o: { attack?: "lin" | "in" | "expo"; brake?: "lin" | number; drift?: number; until?: number } = {}): Prof {
  const d = o.drift ?? 0;
  return (f) => {
    const t = f - f0; if (t < 0) return 0;
    if (o.until !== undefined && f >= o.until) return 0;
    if (t < A) return o.attack === "lin" ? (peak * (t + 1)) / A : peak * ramp((t + 1) / A, o.attack === "expo" ? 3 : 2);
    if (t < A + P) return peak;
    const n = t - A - P;
    if (typeof o.brake === "number") return d + (peak - d) * o.brake ** n;
    return n < B ? d + (peak - d) * (1 - (n + 1) / B) : d;
  };
}
/** chegar: acelera longo, freia curto; o freio termina em fW */
export const arrive = (fW: number, ch: Ch, peak: number, A = 20, B = 8): Move => ({ ch, v: asym(fW - A - B, peak, A, 0, B, { attack: "in" }) });
/** revelar: ataque curto, freio longo (linear ou exponencial) */
export const reveal = (fEv: number, ch: Ch, peak: number, A = 2, B = 37, brake: "lin" | number = "lin", P = 0): Move =>
  ({ ch, v: asym(fEv, peak, A, P, B, { attack: "lin", brake }) });
/** velocidade inicial que decai ×k/q (q0 já em movimento / B herdando velocidade) */
export const decayFrom = (f0: number, ch: Ch, v0: number, k: number, until = 1e9): Move =>
  ({ ch, v: (f) => (f < f0 || f >= until ? 0 : v0 * k ** (f - f0)) });
/** deriva de base (seno ao longo do intervalo) */
export const drift = (a: number, b: number, ch: Ch, peak: number, edge = 0.1): Move =>
  ({ ch, v: (f) => (f < a || f >= b ? 0 : edge + (peak - edge) * Math.sin((Math.PI * (f - a)) / (b - a))) });
/** pêndulo de tempestade: rolagem ±amp° de período T q (velocidade = derivada, ≤ 2°/q) */
export const pendulum = (a: number, b: number, amp: number, T: number, ph = 0): Move =>
  ({ ch: "r", v: (f) => (f < a || f >= b ? 0 : amp * ((2 * Math.PI) / T) * Math.cos((2 * Math.PI * (f - a)) / T + ph)) });
/** solavanco de 1 q: +dz % no quadro f, decai ×0,75/q (nunca alterna sinal) */
export const bump = (f: number, dz = 4.5, rot = 0): Off[] => {
  const o: Off[] = [{ ch: "z", o: (g) => (g < f || g > f + 8 ? 0 : dz * 0.75 ** (g - f)) }];
  if (rot) o.push({ ch: "r", o: (g) => (g < f || g > f + 8 ? 0 : rot * 0.75 ** (g - f)) });
  return o;
};
/** linear ramp of a channel between two frames (for slow constant moves) */
export const lin = (a: number, b: number, ch: Ch, v: number): Move => ({ ch, v: (f) => (f >= a && f < b ? v : 0) });

export type Baked = (f: number) => Record<Ch, number> & { oz: number; or: number; ox: number };
/** prefix sums per channel over [a, b) (z in log units) */
export function bake(moves: Move[], offs: Off[], a: number, b: number): Baked {
  const acc: Record<Ch, number[]> = { z: [0], x: [0], y: [0], r: [0], k: [0], u: [0], s: [0] };
  for (let f = a; f < b; f++) for (const ch of CHS) {
    const v = moves.reduce((s, m) => (m.ch === ch ? s + m.v(f) : s), 0);
    const arr = acc[ch];
    arr.push(arr[arr.length - 1] + (ch === "z" ? Math.log1p(v / 100) : v));
  }
  return (f: number) => {
    const i = Math.max(0, Math.min(b - a, Math.round(f) - a));
    const r = {} as Record<Ch, number>;
    for (const ch of CHS) r[ch] = acc[ch][i];
    const sum = (c: string) => offs.reduce((s, o) => (o.ch === c ? s + o.o(f) : s), 0);
    return Object.assign(r, { oz: Math.log1p(sum("z") / 100), or: sum("r"), ox: sum("x") });
  };
}
/** measured per-frame velocity of a baked channel (for QA / matching) */
export const velOf = (bk: Baked, f: number, ch: Ch) => bk(f + 1)[ch] - bk(f)[ch];

// ---- totals: pick the peak so the integrated move covers exactly `total` (px, %, m) ----
const sumProf = (p: Prof, f0: number, n = 400) => { let s = 0; for (let f = f0; f < f0 + n; f++) s += p(f); return s; };
/** chegar com total exato (o freio termina em fW) */
export const arriveTotal = (fW: number, ch: Ch, total: number, A = 20, B = 8): Move => {
  const unit = asym(fW - A - B, 1, A, 0, B, { attack: "in" }); const k = total / sumProf(unit, fW - A - B, A + B + 2);
  return { ch, v: (f) => unit(f) * k };
};
/** revelar com total exato (ataque curto linear, freio linear de B q ou exponencial ×brake/q) */
export const revealTotal = (fEv: number, ch: Ch, total: number, A = 2, B = 37, brake: "lin" | number = "lin", P = 0, horizon = 120): Move => {
  const unit = asym(fEv, 1, A, P, B, { attack: "lin", brake }); const k = total / sumProf(unit, fEv, horizon);
  return { ch, v: (f) => (f - fEv < horizon ? unit(f) * k : 0) };
};
type V = [number, number, number];
/** pan/tilt in px (720x1280) that turn a camera at pos from look0 to target (fov = base vertical fov) */
export const aim = (pos: V, look0: V, target: V, fov: number) => {
  const d0 = [look0[0] - pos[0], look0[1] - pos[1], look0[2] - pos[2]], d1 = [target[0] - pos[0], target[1] - pos[1], target[2] - pos[2]];
  const az0 = Math.atan2(d0[0], d0[2]), az1 = Math.atan2(d1[0], d1[2]);
  const el0 = Math.asin(d0[1] / Math.hypot(d0[0], d0[1], d0[2])), el1 = Math.asin(d1[1] / Math.hypot(d1[0], d1[1], d1[2]));
  let da = az1 - az0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const fpx = 640 / Math.tan((fov * Math.PI) / 360);
  return { x: -da * fpx, y: (el1 - el0) * fpx };
};
/** horizontal-frame offset of a base camera after k (back), u (up), s (right) metres */
export const shifted = (pos: V, look: V, k: number, u: number, s = 0): V => {
  const dx = look[0] - pos[0], dz = look[2] - pos[2], h = Math.hypot(dx, dz) || 1, fx = dx / h, fz = dz / h;
  return [pos[0] - fx * k - fz * s, pos[1] + u, pos[2] - fz * k + fx * s];
};
/** cumulative, normalised integral of a velocity profile: 0 before f0, 1 after the move (lands exactly) */
export const progress = (p: Prof, f0: number, f1: number) => {
  const acc = [0]; for (let f = f0; f < f1; f++) acc.push(acc[acc.length - 1] + p(f));
  const tot = acc[acc.length - 1] || 1;
  return (f: number) => (f <= f0 ? 0 : f >= f1 ? 1 : acc[Math.round(f) - f0] / tot);
};
export const arriveProg = (fW: number, A = 20, B = 8) => progress(asym(fW - A - B, 1, A, 0, B, { attack: "in" }), fW - A - B, fW + 1);
export const revealProg = (fEv: number, A = 2, B = 37) => progress(asym(fEv, 1, A, 0, B, { attack: "lin" }), fEv, fEv + A + B + 1);

// ================= additions (replica20 training, 2026-11-03) =================
/** velocity straight from measured keys: [[frame, value], ...] linearly interpolated, 0 outside [first, last].
 *  This is the main tool to copy a reference: read cam_zoom_pct / cam_dx / cam_dy / cam_rot_deg off frames.csv
 *  (or the NOTAS) at the turning points and paste them here. */
export const keysV = (ch: Ch, keys: [number, number][]): Move => ({
  ch, v: (f) => {
    if (f < keys[0][0] || f > keys[keys.length - 1][0]) return 0;
    for (let i = 0; i < keys.length - 1; i++) {
      const [a, va] = keys[i], [b, vb] = keys[i + 1];
      if (f >= a && f <= b) { const u = b === a ? 1 : (f - a) / (b - a); const s = u; return va + (vb - va) * s; }
    }
    return 0;
  },
});
/** bell-shaped velocity (smooth up A frames, smooth down B frames) peaking at fPeak */
export const bell = (ch: Ch, fPeak: number, peak: number, A: number, B: number): Move =>
  keysV(ch, [[fPeak - A, 0], [fPeak, peak], [fPeak + B, 0]]);
/** px/q (720x1280 convention) of image motion -> metres/q of a truck for a subject at `dist` m with vertical fov */
export const truckPx = (px: number, dist: number, fov: number) => (px * dist * Math.tan((fov * Math.PI) / 360)) / 640;
/** roll that follows a pan: °/q = k · px/q (reference: 0.019 °/q per px/q) */
export const rollFollow = (pan: Move, k = 0.019): Move => ({ ch: "r", v: (f) => k * pan.v(f) });
/** scale a move (e.g. convert px/q keys into m/q for a truck) */
export const scaleMove = (m: Move, k: number, ch: Ch = m.ch): Move => ({ ch, v: (f) => k * m.v(f) });
