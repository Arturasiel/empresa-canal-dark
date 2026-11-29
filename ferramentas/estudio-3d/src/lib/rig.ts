// Rig de planos: base da câmera + canais de velocidade integrados (cam.ts) + emendas (dissolve / corte / oclusor).
// Uso: const R = assemble(TOTAL, shots, joints); R.camAt(id, f); R.layersAt(f) -> camadas a desenhar (dissolve = 2).
// Regra: o meio do dissolve cai na palavra-âncora (at = quadro da palavra, len 4–6 q no estilo RicksClips).
import { Move, Off, Baked, bake } from "./cam";

export type V3 = [number, number, number];
export type Base = { pos: V3; look: V3; fov: number };
export type ShotCam = { a: number; b: number; base: (f: number) => Base; moves: Move[]; offs?: Off[]; zoom: "dolly" | "fov"; floor?: number };
/** dissolve: os dois planos misturados em len q, centrados em at · cut: troca seca em at · wipe: oclusor cruza a lente */
export type Joint = { at: number; len: number; kind: "dissolve" | "cut" | "wipe"; why?: string };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };

const v3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const L3 = v3;
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** alpha of the incoming shot during a dissolve (linear for short ones, smoothstep for long ones) */
export const alphaCurve = (u: number, len: number) => (len <= 6 ? u : u * u * (3 - 2 * u));

export function assemble(total: number, shots: Omit<ShotCam, "a" | "b">[], joints: Joint[]) {
  if (shots.length !== joints.length + 1) throw new Error(`rig: ${shots.length} shots vs ${joints.length} joints`);
  const bounds = [0, ...joints.map((j) => j.at), total];
  const S: ShotCam[] = shots.map((s, i) => ({ ...s, a: bounds[i], b: bounds[i + 1] }));
  const baked: Baked[] = S.map((s, i) => {
    const lenIn = i ? joints[i - 1].len : 0, lenOut = i < joints.length ? joints[i].len : 0;
    // integrate from a bit before the shot starts, so a dissolve's incoming half is already moving
    return bake(s.moves, s.offs ?? [], s.a - Math.ceil(lenIn / 2) - 14, s.b + Math.ceil(lenOut / 2) + 2);
  });
  // optical-zoom shots: pan/tilt are measured in image px at the CURRENT focal length, so the angle integrates
  // px / (fpx · zoom). Pre-integrate corrected x/y per shot (frame-exact, out-of-order safe).
  const corr = S.map((s, i) => {
    if (s.zoom !== "fov") return null;
    const a = s.a - 30, b = s.b + 10, bk = baked[i], xs = [0], ys = [0];
    for (let f = a; f < b; f++) { const k = Math.exp(bk(f).z), d0 = bk(f), d1 = bk(f + 1); xs.push(xs[xs.length - 1] + (d1.x - d0.x) / k); ys.push(ys[ys.length - 1] + (d1.y - d0.y) / k); }
    return (f: number) => { const j = Math.max(0, Math.min(xs.length - 1, Math.round(f) - a)); return { x: xs[j], y: ys[j] }; };
  });
  const camAt = (id: number, f: number): Cam => {
    const s = S[id - 1], b = s.base(f);
    const bk = { ...baked[id - 1](f) };
    const cf = corr[id - 1]; if (cf) { const c = cf(f); bk.x = c.x; bk.y = c.y; }
    let dir: V3 = [b.look[0] - b.pos[0], b.look[1] - b.pos[1], b.look[2] - b.pos[2]];
    let dist = Math.hypot(...dir); dir = [dir[0] / dist, dir[1] / dist, dir[2] / dist];
    const hl = Math.hypot(dir[0], dir[2]) || 1, fwd: V3 = [dir[0] / hl, 0, dir[2] / hl], right: V3 = [-fwd[2], 0, fwd[0]];
    let pos: V3 = [b.pos[0] - fwd[0] * bk.k + right[0] * bk.s, b.pos[1] + bk.u, b.pos[2] - fwd[2] * bk.k + right[2] * bk.s];
    let look: V3 = [b.look[0] - fwd[0] * bk.k + right[0] * bk.s, b.look[1] + bk.u, b.look[2] - fwd[2] * bk.k + right[2] * bk.s];
    let fov = b.fov;
    const sZ = Math.exp(bk.z), sO = Math.exp(bk.oz);
    if (s.zoom === "dolly") pos = v3(look, pos, 1 / sZ); else fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / sZ) * 180) / Math.PI;
    fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / sO) * 180) / Math.PI;
    const fpx = 640 / Math.tan((b.fov * Math.PI) / 360);
    const yaw = -(bk.x + bk.ox) / fpx, pitch = bk.y / fpx;
    dir = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]]; dist = Math.hypot(...dir);
    const az = Math.atan2(dir[0], dir[2]) + yaw;
    let el = Math.asin(Math.max(-1, Math.min(1, dir[1] / dist))) + pitch;
    el = Math.max(-1.55, Math.min(1.55, el));
    look = [pos[0] + Math.sin(az) * Math.cos(el) * dist, pos[1] + Math.sin(el) * dist, pos[2] + Math.cos(az) * Math.cos(el) * dist];
    if (s.floor !== undefined && pos[1] < s.floor) { look = [look[0], look[1] + s.floor - pos[1], look[2]]; pos = [pos[0], s.floor, pos[2]]; }
    return { pos, look, fov, roll: bk.r + bk.or };
  };
  /** layers at frame f: base (alpha 1) and, inside a dissolve, the incoming shot on top */
  const layersAt = (f: number): { id: number; alpha: number }[] => {
    for (let i = 0; i < joints.length; i++) {
      const j = joints[i];
      if (j.kind !== "dissolve") continue;
      const s = j.at - j.len / 2;
      if (f >= s && f < s + j.len) return [{ id: i + 1, alpha: 1 }, { id: i + 2, alpha: alphaCurve((f - s + 0.5) / j.len, j.len) }];
    }
    const i = bounds.findIndex((b, k) => f >= b && f < bounds[k + 1]);
    return [{ id: Math.max(1, i + 1), alpha: 1 }];
  };
  /** wipe progress (0..1) for shot id at f, or null */
  const wipeAt = (id: number, f: number): number | null => {
    for (let i = 0; i < joints.length; i++) {
      const j = joints[i]; if (j.kind !== "wipe") continue;
      const s = j.at - j.len / 2;
      if (id === i + 1 && f >= s && f < j.at) return (f - s) / j.len;
      if (id === i + 2 && f >= j.at && f < s + j.len) return (f - s) / j.len;
    }
    return null;
  };
  return { shots: S, bounds, baked, camAt, layersAt, wipeAt };
}
