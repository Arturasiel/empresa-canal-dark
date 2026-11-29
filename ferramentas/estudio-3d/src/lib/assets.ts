// Biblioteca de assets CC0 (public/assets/<pack>/, catálogo em public/assets/CATALOGO.md).
// loadKit(["kenney-car-kit/police", ...]) carrega uma vez (cache por página). useKit() segura o render (delayRender)
// até tudo chegar. place() clona o modelo, troca os materiais por toon de 2 tons (twoTone) com a paleta do kit
// (textura colormap.png em filtro "nearest") e aplica tinta/paleta opcional: o InkPass contorna sozinho.
import * as THREE from "three";
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { twoTone } from "./post/shade";

const loader = new GLTFLoader();
const ready = new Map<string, THREE.Group>();
const pending = new Map<string, Promise<void>>();

export const loadKit = (names: string[]) => Promise.all(names.map((n) => {
  if (ready.has(n)) return Promise.resolve();
  let p = pending.get(n);
  if (!p) {
    p = loader.loadAsync(staticFile(`assets/${n}.glb`)).then((g) => { ready.set(n, g.scene); }).catch((e) => { console.error("asset", n, e); });
    pending.set(n, p);
  }
  return p;
})).then(() => undefined);

/** true once every asset is loaded; holds the Remotion frame meanwhile */
export const useKit = (names: string[]) => {
  const [ok, setOk] = useState(() => names.every((n) => ready.has(n)));
  const [handle] = useState(() => (ok ? null : delayRender("assets " + names.length, { timeoutInMilliseconds: 120000 })));
  useEffect(() => {
    if (ok) return;
    loadKit(names).then(() => { setOk(true); if (handle !== null) continueRender(handle); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return ok;
};
export const hasAsset = (n: string) => ready.has(n);

const matCache = new Map<string, THREE.Material>();
type Tint = THREE.ColorRepresentation | ((orig: THREE.Color, name: string) => THREE.ColorRepresentation | null);
export type PlaceOpt = { pos?: [number, number, number]; rotY?: number; scale?: number | [number, number, number]; tint?: Tint; key?: string; shadow?: boolean };

/** clone an asset into parent with toon materials. tint: one colour multiplies everything, or a function that maps
 *  each original material colour/name to a new colour (palette swap); return null to keep. */
export const place = (name: string, parent: THREE.Object3D, o: PlaceOpt = {}) => {
  const src = ready.get(name);
  const obj = src ? src.clone(true) : new THREE.Group();
  if (!src) console.warn("asset missing", name);
  obj.traverse((c) => {
    const m = c as THREE.Mesh;
    if (!m.isMesh) return;
    const conv = (orig: THREE.Material) => {
      const s = orig as THREE.MeshStandardMaterial;
      const tintKey = typeof o.tint === "function" ? (o.key ?? "fn") : String(o.tint ?? "");
      const k = s.uuid + "|" + tintKey;
      let nm = matCache.get(k);
      if (!nm) {
        const col = s.color ? s.color.clone() : new THREE.Color(1, 1, 1);
        if (typeof o.tint === "function") { const t = o.tint(col, s.name); if (t !== null) col.set(t); }
        else if (o.tint !== undefined) col.multiply(new THREE.Color(o.tint));
        if (s.map) { s.map.magFilter = THREE.NearestFilter; s.map.minFilter = THREE.NearestFilter; s.map.generateMipmaps = false; s.map.colorSpace = THREE.SRGBColorSpace; s.map.needsUpdate = true; }
        nm = twoTone(new THREE.MeshLambertMaterial({ color: col, map: s.map ?? null, side: s.side }));
        matCache.set(k, nm);
      }
      return nm;
    };
    m.material = Array.isArray(m.material) ? m.material.map(conv) : conv(m.material);
    m.castShadow = m.receiveShadow = o.shadow ?? true;
  });
  if (o.pos) obj.position.set(...o.pos);
  if (o.rotY) obj.rotation.y = o.rotY;
  if (o.scale !== undefined) { if (typeof o.scale === "number") obj.scale.setScalar(o.scale); else obj.scale.set(...o.scale); }
  parent.add(obj);
  return obj;
};
/** bounding box size of an asset (file units) */
export const assetSize = (name: string) => { const s = ready.get(name); const v = new THREE.Vector3(); if (s) new THREE.Box3().setFromObject(s).getSize(v); return v; };
