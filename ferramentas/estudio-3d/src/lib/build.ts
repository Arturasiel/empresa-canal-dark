// Primitivas de construção de cenário (genéricas; o cenário em si é sempre novo por vídeo).
// Materiais toon de 2 tons (twoTone) com cache por chave; caixas com UV em metros (tbox); céu em gradiente NOINK.
import * as THREE from "three";
import { twoTone, untone } from "./post/shade";
import { NOINK } from "./post/ink";
import * as P from "./paint";

export type O3 = THREE.Object3D;
const M = new Map<string, THREE.Material>();
export const mat = <T extends THREE.Material>(k: string, make: () => T): T => { let m = M.get(k) as T; if (!m) { m = make(); M.set(k, m); } return m; };
export const tt = (col: string) => mat("b_tt" + col, () => twoTone(new THREE.MeshLambertMaterial({ color: col })));
export const ttm = (k: string, map: THREE.Texture, col = "#ffffff", extra: THREE.MeshLambertMaterialParameters = {}) => mat("b_ttm" + k, () => twoTone(new THREE.MeshLambertMaterial({ map, color: col, ...extra })));
export const cutm = (k: string, map: THREE.Texture, col = "#ffffff") => ttm(k, map, col, { alphaTest: 0.5, side: THREE.DoubleSide });
export const glow = (col: string, op = 1) => mat("b_glow" + col + op, () => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1, fog: false }));
export const basicMap = (k: string, map: THREE.Texture, extra: THREE.MeshBasicMaterialParameters = {}) => mat("b_bm" + k, () => new THREE.MeshBasicMaterial({ map, ...extra }));
const UBOX = new THREE.BoxGeometry(1, 1, 1);
export const box = (p: O3, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0, rx = 0, rz = 0) => {
  const o = new THREE.Mesh(UBOX, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); p.add(o); return o;
};
/** caixa com UV em metros/tile (a textura não estica) */
export const tbox = (p: O3, m: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, tile = 4, ry = 0) => {
  const geo = new THREE.BoxGeometry(sx, sy, sz); const uv = geo.attributes.uv as THREE.BufferAttribute, n = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const w = ax > 0.5 ? sz : sx, h = ay > 0.5 ? sz : sy; uv.setXY(i, (uv.getX(i) * w) / tile, (uv.getY(i) * h) / tile); }
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o;
};
export const cyl = (p: O3, m: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 14, rx = 0, rz = 0, r2 = r) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, seg), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); p.add(o); return o;
};
export const sph = (p: O3, m: THREE.Material, x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1, seg = 16) => {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg >> 1)), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o;
};
export const cone = (p: O3, m: THREE.Material, x: number, y: number, z: number, r: number, h: number, seg = 8, rx = 0, rz = 0) => {
  const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); p.add(o); return o;
};
export const torus = (p: O3, m: THREE.Material, x: number, y: number, z: number, R: number, r: number, rx = 0, ry = 0, rz = 0) => {
  const o = new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, 40), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o;
};
export const plane = (p: O3, m: THREE.Material, x: number, y: number, z: number, w: number, h: number, ry = 0, rx = 0, rz = 0) => {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o;
};
export const grp = (p: O3, x: number, y: number, z: number, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
export const hash = (a: number, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

export const skyMat = (top: string, hor: string, glowDir?: [number, number, number], glowCol = "#ffd9a0", glowK = 0) => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: untone(top) }, hor: { value: untone(hor) }, gdir: { value: new THREE.Vector3(...(glowDir ?? [0, 0.2, -1])).normalize() }, gcol: { value: untone(glowCol) }, gk: { value: glowK } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; uniform vec3 gdir; uniform vec3 gcol; uniform float gk; varying vec3 vP; void main(){ float h = clamp(vP.y*1.4+0.04,0.0,1.0); vec3 c = mix(hor, top, pow(h,0.65)); c += gk*gcol*pow(max(0.0,dot(vP,gdir)),18.0); gl_FragColor = vec4(c,1.0); }",
});
/** céu em esfera NOINK; raio < distância até o cenário vizinho */
export const sky = (p: O3, o: [number, number, number], top: string, hor: string, r = 180, glowDir?: [number, number, number], glowCol?: string, glowK = 0) => {
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12), skyMat(top, hor, glowDir, glowCol, glowK)); s.position.set(o[0], 0, o[2]); s.layers.set(NOINK); s.frustumCulled = false; s.renderOrder = -10; p.add(s); return s;
};
export const cloud = (p: O3, seed: number, x: number, y: number, z: number, w: number, lit = "#fdfaf3", mid = "#e6e9f4", sh = "#c3cbe6") => {
  const m = mat("b_cloud" + seed + lit, () => new THREE.MeshBasicMaterial({ map: P.cloudTex(seed, lit, mid, sh), transparent: true, depthWrite: false, fog: false }));
  const c = plane(p, m, x, y, z, w, w / 2); c.layers.set(NOINK); c.renderOrder = -5; return c;
};
/** cartão de fundo pintado (NOINK) para silhuetas distantes */
export const backdrop = (p: O3, k: string, map: THREE.Texture, x: number, y: number, z: number, w: number, h: number) => {
  const m = mat("b_bd" + k, () => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false }));
  const c = plane(p, m, x, y, z, w, h); c.layers.set(NOINK); c.renderOrder = -6; return c;
};
