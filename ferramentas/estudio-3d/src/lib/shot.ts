// Montagem de Short por planos (fase 2): definição de plano -> câmera (rig.assemble) + descrição por quadro.
// Vida do cartão: `alive` troca 1 detalhe do cartão (braço, olhar, inclinação) no começo das palavras, com
// espaçamento mínimo (~1,5–2 trocas/s), piscada calma e cabeça em degraus. Tudo função pura do quadro.
import { Move, Off } from "./cam";
import { assemble, Joint, Base, V3 } from "./rig";
import { blinkLid, stepSway, hash, talkMouth } from "./acting";
import { CardSpec } from "./card";
import { GradeParams } from "./post/grade";
import { Look, Pose, drawChar, poseKey, Mouth } from "./toonchar";
import type { StageDesc } from "./stage";

export type ShotDef<D extends StageDesc> = {
  light: string; bg: string; grade: GradeParams; zoom: "dolly" | "fov"; cInf: number;
  base: (f: number) => Base; moves: Move[]; offs?: Off[];
  focus: (f: number) => V3; act: (f: number, d: D) => void; live?: boolean;
  /** v2: órbita em graus ao redor do ponto olhado (S de velocidade, pico no meio); grua em m */ orbit?: number; crane?: number;
};

export const chr = (slot: string, L: Look, p: Pose, pos: V3, size = 1.9, res = 1.5, extra: Partial<CardSpec> = {}): CardSpec => ({
  slot, key: poseKey(L, p) + res, w: Math.round(600 * res), h: Math.round(1000 * res), draw: (g) => { g.scale(res, res); drawChar(g, L, p); }, pos, size, anchor: 1, ...extra,
});

/** vida automática: troca de detalhe nas palavras (mín. `gap` q), piscada calma, cabeça em degraus */
export const alive = (f: number, a: number, b: number, p: Pose, WF: number[], seed: number, gap = 15, amp = 1): Pose => {
  if (f < a || f >= b) return p;
  amp = Math.max(amp, 0.8) * 1.5; gap = Math.min(gap, 9);
  let last = -1e9, k = -1;
  for (const w of WF) { if (w < a) continue; if (w > f) break; if (w - last >= gap) { last = w; k++; } }
  if (k < 0) { const s = Math.floor((f - a) / gap); k = s; }
  let q = { ...p };
  if (k >= 0) {
    const r1 = hash(k, seed), r2 = hash(k, seed + 7), r3 = hash(k, seed + 13);
    q = { ...q, aL: [p.aL[0] + (r1 - 0.5) * 30 * amp, p.aL[1] + (r2 - 0.5) * 24 * amp], aR: [p.aR[0] + (r2 - 0.5) * 30 * amp, p.aR[1] + (r3 - 0.5) * 24 * amp], tilt: p.tilt + (r3 - 0.5) * 6 * amp };
    if (p.eyes === "dot") q.look = r1 < 0.3 ? -1 : r1 > 0.7 ? 1 : p.look;
  }
  if (k >= 0 && last > -1e8) { const t = f - last; const pk = t === 0 ? -0.045 : t === 1 ? 0.05 : t === 2 ? 0.02 : 0; q.sq = (q.sq ?? 1) * (1 + pk); if (t <= 1) q.tilt = q.tilt + (t === 0 ? -3 : 4) * amp * 0.5; }
  const lid = blinkLid(f, a, b, "calm", seed);
  if (lid && (q.eyes === "dot" || q.eyes === "side" || q.eyes === "glance" || q.eyes === "small" || q.eyes === "up")) q.eyes = lid;
  q.hx = p.hx + stepSway(f, a, b, 7, 11, seed);
  return q;
};
/** boca só na citação: troca a cada palavra no intervalo */
export const quote = (f: number, a: number, b: number, p: Pose, WF: number[], seed = 0, cycle: Mouth[] = ["open", "o", "flat", "smile"]): Pose => {
  const m = talkMouth(f, WF, a, b, cycle, seed); return m ? { ...p, mouth: m } : p;
};

export function buildShort<D extends StageDesc>(total: number, shots: ShotDef<D>[], joints: Joint[], blank: () => D) {
  // câmera sempre viva: deriva de push em sino ao longo do plano + pan lateral lento (sinal alterna por plano)
  const bnd = [0, ...joints.map((j) => j.at), total];
  const live = (i: number): Move[] => { const a = bnd[i] - 6, b = bnd[i + 1] + 6, L = b - a, sg = i % 2 ? 1 : -1;
    return [{ ch: "z", v: (f) => (f < a || f > b ? 0 : 0.04 + 0.1 * Math.sin((Math.PI * (f - a)) / L)) }, { ch: "x", v: (f) => (f < a || f > b ? 0 : sg * 0.9 * Math.min(1, 120 / L) * Math.sin((Math.PI * (f - a)) / L)) }, { ch: "y", v: (f) => (f < a || f > b ? 0 : 0.5 * Math.sin((2 * Math.PI * (f - a)) / L)) }]; };
  void live;
  const orb = (s: ShotDef<D>, i: number) => (f: number) => {
    const b0 = s.base(f), a = bnd[i] - 8, e = bnd[i + 1] + 8, u = Math.max(0, Math.min(1, (f - a) / (e - a)));
    const deg = (s.orbit ?? 24) * (i % 2 ? 1 : -1), sm = u * u * (3 - 2 * u), th = ((sm - 0.5) * deg * Math.PI) / 180;
    const dx = b0.pos[0] - b0.look[0], dz = b0.pos[2] - b0.look[2], c = Math.cos(th), si = Math.sin(th);
    const cr = (s.crane ?? 0.35) * (sm - 0.5);
    return { ...b0, pos: [b0.look[0] + dx * c - dz * si, b0.pos[1] + cr, b0.look[2] + dx * si + dz * c] as V3 };
  };
  const R = assemble(total, shots.map((s, i) => ({ base: orb(s, i), moves: s.moves, offs: s.offs, zoom: s.zoom })), joints);
  const describe = (id: number, f: number): D => {
    const s = shots[id - 1];
    const d = blank();
    d.light = s.light; d.bg = s.bg; d.grade = s.grade; d.cInf = s.cInf;
    d.cam = R.camAt(id, f); d.focus = s.focus(f); d.cards = [];
    s.act(f, d);
    return d;
  };
  return { R, describe, layersAt: R.layersAt, bounds: R.bounds };
}
