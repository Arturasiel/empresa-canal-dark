// CANAL_D · SETS COMPARTILHADOS + mundo pronto (HzSetsWorld).
//   import { HzSetsWorld, SET, QUARTO, CELULAR, RUA, PADARIA, AGENCIA, CASA, setDesc } from "../../lib/hz/sets";
//   const make = () => new HzSetsWorld();                      // liga o set onde a câmera está (x / 1600)
//   <ShotView w={1920} h={1080} make={make} describe={...} />  // describe devolve HzDesc (câmera absoluta)
// Set próprio do capítulo: new HzSetsWorld({ 10: (root) => ({ name, group, light: LIGHT.dia, tick }) }) e câmeras em x ≈ 16000.
import * as THREE from "three";
import { TONE, untone } from "../../post/shade";
import { CardLayer, CardSpec } from "../../card";
import * as P from "../../paint";
import { StageDesc, StageWorld, applyCam } from "../../stage";
import { noise1, castShadow } from "../../fluid";
import { HzSet, HzDesc, HzCam, SET_X, LIGHT } from "./base";
import { buildQuarto } from "./quarto";
import { buildCelular } from "./celular";
import { buildRua } from "./rua";
import { buildPadaria } from "./padaria";
import { buildAgencia } from "./agencia";
import { buildCasa } from "./casa";
import { buildCabeca } from "./cabeca";
import { buildBrasilia } from "./brasilia";
import { buildTelao } from "./telao";

export * from "./base";
export { QUARTO, buildQuarto } from "./quarto";
export { CELULAR, STAIR, brl, moneyBlock, heap, notifSlab, notifTex, buildCelular } from "./celular";
export { RUA, buildRua } from "./rua";
export { PADARIA, buildPadaria } from "./padaria";
export { AGENCIA, buildAgencia } from "./agencia";
export { CASA, buildCasa } from "./casa";
// 002 (hz-qi): 10 dentro da cabeça · 11 Brasília · 12 telão do mundo
export * from "./qibase";
export { CABECA, MEM_IDX, buildCabeca } from "./cabeca";
export { BRASILIA, buildBrasilia } from "./brasilia";
export { TELAO, buildTelao } from "./telao";

type Builder = (root: THREE.Object3D) => HzSet;
export const BUILDERS: Record<number, Builder> = { 0: buildQuarto, 1: buildCelular, 2: buildRua, 3: buildPadaria, 4: buildAgencia, 5: buildCasa, 10: buildCabeca, 11: buildBrasilia, 12: buildTelao };
const isChar = (c: CardSpec) => (c.anchor ?? 1) === 1 && Math.abs(c.w / c.h - 0.6) < 0.01 && (c.opacity ?? 1) > 0.05;

/** StageDesc pronto a partir de uma câmera-base sugerida (cams de cada set). Ajuste cam/focus/cards depois. */
export const setDesc = (c: HzCam, set: HzSet["light"], extra: Partial<HzDesc> = {}): HzDesc => ({
  light: "day", bg: set.bg, grade: set.grade, cam: { pos: c.pos, look: c.look, fov: c.fov, roll: 0 }, focus: c.look, cInf: 6, cards: [], ...extra,
});

/** Mundo com os 6 sets do longo (constrói sob demanda) + sets extras do capítulo (índice -> builder). */
export class HzSetsWorld implements StageWorld {
  root = new THREE.Group(); cards = new CardLayer(); dir = new THREE.DirectionalLight("#ffffff", 1);
  f = 0; s = -1; dim = 0; sets: Record<number, HzSet> = {}; builders: Record<number, Builder>;
  /** cInfK: multiplica o desfoque do fundo (hzpix usa 0,28) */
  constructor(extra: Record<number, Builder> = {}, public cInfK = 0.28) { this.builders = { ...BUILDERS, ...extra }; this.root.add(this.dir, this.dir.target, this.cards.root); }
  /** índice do set pela câmera */
  static setOf = (x: number) => Math.round(x / SET_X);
  ensure(s: number): HzSet {
    if (this.sets[s]) return this.sets[s];
    const b = this.builders[s]; if (!b) throw new Error("HzSetsWorld: set " + s + " não existe");
    const s0 = P.SOFT; P.setSoft(0.4); const S = b(this.root); P.setSoft(s0);
    if (S.follow) this.root.add(S.follow);
    this.sets[s] = S; return S;
  }
  get cur(): HzSet { return this.sets[this.s]; }
  applyLight() {
    const L = this.cur?.light ?? LIGHT.dia, k = (1 + 0.05 * noise1(this.f, 2, 0.22)) * (1 - 0.62 * this.dim), dd = this.dim;
    TONE.uLitCol.value.set(L.lit[0] * k, L.lit[1] * k, L.lit[2] * k); TONE.uShadeCol.value.set(L.shade[0] * (1 - 0.5 * dd), L.shade[1] * (1 - 0.5 * dd), L.shade[2] * (1 - 0.4 * dd));
    TONE.uSat.value = L.sat; TONE.uShadeLift.value.set(...L.lift); TONE.uLambert.value = 0.36; TONE.uSideK.value = 0.88; TONE.uTerm.value = 0.35; TONE.uBounce.value.set(0, 0, 0);
  }
  update(d: StageDesc, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const D = d as HzDesc; this.f = f; this.dim = D.dim ?? 0; d.cInf = d.cInf * this.cInfK; applyCam(cam, d.cam);
    const s = HzSetsWorld.setOf(d.cam.pos[0]); this.s = s; const S = this.ensure(s);
    for (const [i, R] of Object.entries(this.sets)) { const on = Number(i) === s; R.group.visible = on; if (R.follow) R.follow.visible = on; }
    if (S.follow) S.follow.position.copy(cam.position);
    S.tick?.(D, f, cam);
    // luz direcional acompanhando a câmera (como no hznota)
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)); if (right.lengthSq() < 1e-4) right.set(1, 0, 0); right.normalize();
    const Ld = new THREE.Vector3().addScaledVector(right, -0.5).addScaledVector(new THREE.Vector3(fwd.x, 0, fwd.z), -0.45).add(new THREE.Vector3(0, 0.75, 0)).normalize(); this.dir.position.copy(cam.position).addScaledVector(Ld, 50); this.dir.target.position.copy(cam.position);
    scene.background = untone(d.bg); scene.fog = null;
    const sh: CardSpec[] = [], ns = D.noShadow ?? [], ox = s * SET_X, sun = S.light.sun;
    for (const q of d.cards) { if (!isChar(q) || ns.includes(q.slot)) continue; if (S.shadowMinZ !== undefined && q.pos[2] < S.shadowMinZ) continue;
      const shd = castShadow(q, f, [sun[0] + ox, sun[1], sun[2]], q.slot.length, 0.3); shd.pos = [shd.pos[0], q.pos[1] + 0.02 + q.size * 0.01, shd.pos[2]]; sh.push(shd); }
    const br = (1 + 0.05 * noise1(f, 2, 0.22)) * (1 - 0.45 * this.dim) * S.light.cards;
    this.cards.update([...sh, ...d.cards], cam, f, new THREE.Color(br, br, br));
  }
  dispose() { this.cards.dispose(); }
}
