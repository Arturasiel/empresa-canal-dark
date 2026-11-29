// Cartões 2D (personagens, props, efeitos) dentro do mundo 3D: textura de canvas redesenhada só quando a chave muda
// (cache por chave, reciclagem por tamanho), malha por "slot" reaproveitada entre quadros, camada NOINK (o InkPass
// não contorna o retângulo; o cartão tem contorno próprio). Orientação: yaw (em pé, gira só em y), bill (encara a
// lente), flat (deitado, encara +y: vista de cima), fixed (rotação dada).
import * as THREE from "three";
import { NOINK } from "./post/ink";

export type P2 = [number, number];
export const rad = (d: number) => (d * Math.PI) / 180;

/** caneta de cartão: contorno grosso próprio (estilo cartoon), tudo em px do espaço de desenho */
export class Pen {
  /** k scales every INK stroke (outlines, ink lines) but not coloured fills: big close-up cards use k < 1 so the
   *  contour keeps the world's line weight on screen (art direction: ~6–9 px at 1080x1920). */
  k = 1;
  constructor(public g: CanvasRenderingContext2D, public ol = 13, public ink = "#16120e") {}
  path(pts: P2[], close = true) { const g = this.g; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); if (close) g.closePath(); }
  fillPath(pts: P2[], fill: string, ol = this.ol) { this.path(pts); const g = this.g; g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = ol * this.k; g.strokeStyle = this.ink; g.lineJoin = "round"; g.stroke(); } }
  ell(x: number, y: number, rx: number, ry: number, fill: string | null, ol = this.ol, a = 0) {
    const g = this.g; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); } if (ol) { g.lineWidth = ol * this.k; g.strokeStyle = this.ink; g.stroke(); }
  }
  line(pts: P2[], w: number, col = this.ink) { const g = this.g; this.path(pts, false); g.lineWidth = col === this.ink ? w * this.k : w; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); }
  /** limb with outline: draws ink then colour on top */
  limb(pts: P2[], w: number, col: string) { const k = this.k; this.k = 1; this.line(pts, w + 14 * k); this.k = k; this.line(pts, w, col); }
  dot(x: number, y: number, r: number, col = this.ink) { const g = this.g; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); }
  curve(pts: P2[], w: number, col = this.ink) { // smooth quadratic through midpoints
    const g = this.g; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const m: P2 = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    const l = pts[pts.length - 1]; g.lineTo(l[0], l[1]); g.lineWidth = col === this.ink ? w * this.k : w; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
  }
}
/** two-segment limb from joint o: angles from straight down (deg), side -1 left / +1 right */
export const limb2 = (o: P2, a1: number, a2: number, l1: number, l2: number, side: number): [P2, P2] => {
  const e: P2 = [o[0] + side * Math.sin(rad(a1)) * l1, o[1] + Math.cos(rad(a1)) * l1];
  const t = a1 + a2;
  return [e, [e[0] + side * Math.sin(rad(t)) * l2, e[1] + Math.cos(rad(t)) * l2]];
};

export type Face = "yaw" | "bill" | "flat" | "fixed";
export type CardSpec = {
  slot: string; key: string; w: number; h: number; draw: (g: CanvasRenderingContext2D) => void;
  pos: [number, number, number]; size: number; anchor?: number; // anchor: 0 = top, 1 = bottom of the card sits at pos
  face?: Face; rot?: [number, number, number]; spin?: number; tint?: THREE.ColorRepresentation | [number, number, number];
  soft?: boolean; order?: number; opacity?: number; dx?: number; // dx: horizontal offset in card heights (screen-right)
};
const GEO = new THREE.PlaneGeometry(1, 1);
type Slot = { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; used: boolean };

export class CardLayer {
  root = new THREE.Group();
  slots = new Map<string, Slot>();
  tex = new Map<string, { t: THREE.CanvasTexture; cv: HTMLCanvasElement; last: number }>();
  frame = 0;
  private texFor(c: CardSpec) {
    const key = c.key + "|" + c.w + "x" + c.h;
    let e = this.tex.get(key);
    if (!e) {
      let reuse: { t: THREE.CanvasTexture; cv: HTMLCanvasElement; last: number } | undefined, rk = "";
      if (this.tex.size > 64) for (const [k, v] of this.tex) if (v.last < this.frame - 1 && v.cv.width === c.w && v.cv.height === c.h && (!reuse || v.last < reuse.last)) { reuse = v; rk = k; }
      if (reuse) this.tex.delete(rk);
      const cv = reuse ? reuse.cv : document.createElement("canvas");
      cv.width = c.w; cv.height = c.h;
      const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.w, c.h); c.draw(g);
      const t = reuse ? reuse.t : new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
      e = { t, cv, last: this.frame }; this.tex.set(key, e);
    }
    e.last = this.frame;
    return e.t;
  }
  update(cards: CardSpec[], cam: THREE.PerspectiveCamera, frame: number, tint = new THREE.Color(1, 1, 1)) {
    this.frame = frame;
    for (const s of this.slots.values()) s.used = false;
    for (const c of cards) {
      let s = this.slots.get(c.slot);
      if (!s) {
        const mat = new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide });
        const soft = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
        const mesh = new THREE.Mesh(GEO, mat); mesh.layers.set(NOINK); mesh.frustumCulled = false; this.root.add(mesh);
        s = { mesh, mat, soft, used: true }; this.slots.set(c.slot, s);
      }
      s.used = true;
      const t = this.texFor(c);
      const m = c.soft ? s.soft : s.mat;
      if (m.map !== t) { m.map = t; m.needsUpdate = true; }
      s.mesh.material = m;
      if (Array.isArray(c.tint)) m.color.setRGB(...c.tint); else if (c.tint) m.color.set(c.tint); else m.color.copy(tint);
      m.opacity = c.opacity ?? 1;
      s.mesh.renderOrder = c.order ?? 2;
      const h = c.size, w = (h * c.w) / c.h;
      s.mesh.scale.set(w, h, 1);
      const face = c.face ?? "yaw";
      const anchor = c.anchor ?? 1;
      s.mesh.position.set(...c.pos);
      if (face === "flat") {
        s.mesh.rotation.set(-Math.PI / 2, 0, c.spin ?? 0);
        s.mesh.position.z += 0; // anchor ignored for flat cards (pos = centre)
      } else if (face === "fixed") {
        s.mesh.rotation.set(...(c.rot ?? [0, 0, 0]));
      } else if (face === "bill") {
        s.mesh.quaternion.copy(cam.quaternion); s.mesh.rotateZ(c.spin ?? 0);
      } else {
        s.mesh.rotation.set(0, Math.atan2(cam.position.x - c.pos[0], cam.position.z - c.pos[2]), 0, "YXZ");
      }
      if (face !== "flat") {
        const up = new THREE.Vector3(0, 1, 0).applyQuaternion(s.mesh.quaternion), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(s.mesh.quaternion);
        s.mesh.position.addScaledVector(up, (anchor - 0.5) * h).addScaledVector(rt, (c.dx ?? 0) * h);
      }
      s.mesh.visible = true;
    }
    for (const s of this.slots.values()) if (!s.used) s.mesh.visible = false;
  }
  dispose() { for (const e of this.tex.values()) e.t.dispose(); this.tex.clear(); }
}
