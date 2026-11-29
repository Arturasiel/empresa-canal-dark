// Palco genérico (cadeia de pós da replica20: InkPass -> lens blur -> bloom -> tone NEUTRAL -> grade -> grão).
// Cada vídeo dá um World (root, update, applyLight, dispose) e uma função describe(id, f) -> StageDesc.
// Dissolve = 2 canvas sobrepostos (layers do rig).
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./post/ink";
import { LensBlur, GrainEffect } from "./post/lensblur";
import { GradeEffect, GradeParams } from "./post/grade";
import type { CardSpec } from "./card";

export type V3 = [number, number, number];
export type StageDesc = {
  light: string; bg: string; grade: GradeParams;
  cam: { pos: V3; look: V3; fov: number; roll: number }; focus: V3; cInf: number; cards: CardSpec[];
  [k: string]: unknown;
};
export interface StageWorld {
  root: THREE.Group;
  update(d: StageDesc, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): void;
  applyLight(): void;
  dispose(): void;
}

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => { const H = w > h ? 1080 : 1920; setSize(Math.round((H * w) / Math.max(h, 1)), H); }; // bloom em resolução fixa (retrato 1920 / paisagem 1080)
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number; make: () => StageWorld; describe: (id: number, f: number) => StageDesc }> = ({ id, make, describe }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => make(), [make]);
  const d0 = describe(id, f);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 20, nearScale: 1.1 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(d0.grade, 1),
    grain: new GrainEffect({ amount: 0.018 }),
  }), [camera, scene]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { (fx.ink as unknown as { dispose?: () => void }).dispose?.(); world.dispose(); }, [fx, world]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.lens.pre} dispose={null} />
      <primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
      <primitive object={fx.grain} dispose={null} />
    </EffectComposer>
  ), [fx]);
  const cam = camera as THREE.PerspectiveCamera;
  const d = d0;
  const vk = vcropKeys(); VCX = vk ? vcropAt(vk, f) : null;
  world.update(d, f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fpt.set(...d.focus);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  const tagI = fx.ink as unknown as { _k?: number };
  if (tagI._k === undefined) { const m = vk ? 1.5 : 1; fx.ink.set({ widthNear: 5.1 * m, widthFar: 3.3 * m }); tagI._k = 1; }
  (fx.grain.uniforms.get("seed") as { value: number }).value = f;
  const tag = fx.grade as unknown as { _l?: GradeParams };
  if (tag._l !== d.grade) { fx.grade.set(d.grade); tag._l = d.grade; }
  scene.onBeforeRender = () => world.applyLight();
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
/** corte vertical de um longo 16:9 (Shorts de corte): props.vcrop = [[frame, centroX 0..1], ...] -> canvas 1080x1920 e
 *  câmera com setViewOffset numa janela do quadro 16:9 virtual (mesma composição do longo, resolução nativa). */
const vcropKeys = () => (getInputProps() as { vcrop?: [number, number][] }).vcrop;
let VCX: number | null = null;
const vcropAt = (k: [number, number][], f: number) => { if (f <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const [a, x0] = k[i - 1], [b, x1] = k[i]; return b === a ? x1 : x0 + ((x1 - x0) * (f - a)) / (b - a); } return k[k.length - 1][1]; };
/** w/h opcionais (padrão 1080x1920 vertical; CANAL_D usa 1920x1080) */
export const ShotView: React.FC<{ id: number; alpha: number; make: () => StageWorld; describe: (id: number, f: number) => StageDesc; w?: number; h?: number }> = ({ id, alpha, make, describe, w = 1080, h = 1920 }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={vcropKeys() ? 1080 : w} height={vcropKeys() ? 1920 : h} {...(dprOverride() ? { dpr: dprOverride() } : {})} gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.05, far: 2500 }}>
      <Inner id={id} make={make} describe={describe} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** câmera olhando para look a partir de pos, com rolagem (graus) */
export const applyCam = (cam: THREE.PerspectiveCamera, c: StageDesc["cam"]) => {
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((-c.roll * Math.PI) / 180);
  cam.fov = c.fov; cam.near = 0.05; cam.far = 2500;
  if (VCX !== null) { const FW = 1920 * 16 / 9, ox = Math.max(0, Math.min(FW - 1080, VCX * FW - 540)); cam.aspect = FW / 1920; cam.setViewOffset(FW, 1920, ox, 0, 1080, 1920); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
};
