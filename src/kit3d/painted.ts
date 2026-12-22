// Optional painted textures. The sets paint their own textures in code; if you add your own JPGs (with a license that lets you use
// them) to public/kit3d/tex/<name>.jpg, load them once before the first frame and set.ts uses them instead:
//   const h = delayRender("kit3d tex"); loadPainted((n) => staticFile(`kit3d/tex/${n}.jpg`)).then(() => continueRender(h));
// Missing files are skipped and never block the render.
import * as THREE from "three";

export const PAINTED_NAMES = ["brick", "cobble", "facade", "crate", "sky", "metal", "dirt"] as const;
export type PaintedName = (typeof PAINTED_NAMES)[number];
export const PAINTED: Partial<Record<PaintedName, THREE.Texture>> = {};

/** load every painted texture that exists (missing files are skipped) */
export const loadPainted = (url: (name: PaintedName) => string) => {
  const loader = new THREE.TextureLoader();
  return Promise.all(PAINTED_NAMES.map((n) => new Promise<void>((res) => {
    loader.load(url(n), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; PAINTED[n] = t; res(); }, undefined, () => res());
  })));
};
/** a repeat-wrapped copy of a painted texture (null if it was not loaded) */
export const painted = (n: PaintedName, rx = 1, ry = 1) => {
  const t = PAINTED[n];
  if (!t) return null;
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
};
