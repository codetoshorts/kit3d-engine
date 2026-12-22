import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { INK } from "./palette";

const gradCache = new Map<string, THREE.DataTexture>();

export const RAMP = { thr: 0.42, shade: 0.13 };

export const gradient = (bands: 2 | 3 = 2, thr = RAMP.thr, shade = RAMP.shade) => {
  const key = `${bands}:${thr}:${shade}`;
  const hit = gradCache.get(key);
  if (hit) return hit;
  const n = 64, data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5) / n;
    const st = (e: number) => (c < e ? 0 : 1);
    const v = bands === 2 ? shade + (1 - shade) * st(thr) : shade + (1 - shade) * (0.5 * st(thr - 0.08) + 0.5 * st(thr + 0.1));
    data.set([v * 255, v * 255, v * 255, 255], i * 4);
  }
  const t = new THREE.DataTexture(data, n, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  gradCache.set(key, t);
  return t;
};

export type ToonOpts = { color?: THREE.ColorRepresentation; map?: THREE.Texture | null; bands?: 2 | 3; side?: THREE.Side; transparent?: boolean; opacity?: number };
export const toonMat = (o: ToonOpts = {}) => {
  const m = new THREE.MeshToonMaterial({ color: o.color ?? "#ffffff", map: o.map ?? null, gradientMap: gradient(o.bands ?? 2), side: o.side ?? THREE.FrontSide });
  if (o.transparent) { m.transparent = true; m.opacity = o.opacity ?? 1; }
  return m;
};

export const OUTLINE = {
  color: { value: new THREE.Color(INK) }, screen: { value: 0.3 }, ref: { value: 6.0 },
  px: { value: 432 }, s0: { value: 0.337 }, exp: { value: 0.45 }, viewH: { value: 1920 }, minK: { value: 1.22 },
};

export const SET_LINE = "#4a3525";
const outlineMats = new Map<string, THREE.ShaderMaterial>();
export const outlineMat = (width: number, col?: THREE.ColorRepresentation) => {
  const k = `${Math.round(width * 10000)}|${col ?? ""}`;
  const hit = outlineMats.get(k);
  if (hit) return hit;
  const charMode = col === SET_LINE ? 0 : 1;
  const m = new THREE.ShaderMaterial({
    uniforms: { uWidth: { value: width }, uColor: col !== undefined ? { value: new THREE.Color(col) } : OUTLINE.color, uScreen: OUTLINE.screen, uRef: OUTLINE.ref,
      uPx: OUTLINE.px, uS0: OUTLINE.s0, uExp: OUTLINE.exp, uViewH: OUTLINE.viewH, uMinK: OUTLINE.minK, uMode: { value: charMode } },
    vertexShader: `uniform float uWidth, uScreen, uRef, uPx, uS0, uExp, uViewH, uMode, uMinK;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  float d = max(-mv.z, 0.05);
  float w = uWidth * mix(1.0, d / uRef, uScreen);
  if (uMode > 0.5) {
    float P11 = projectionMatrix[1][1], S = P11 / d;
    float px = uWidth * uPx * max(pow(S / uS0, uExp), uMinK);   // never thinner than ~6 px on a head in a wide shot
    w = px * 2.0 * d / (uViewH * P11);
  }
  // hand-inked: the width wanders ~+-10 % along the surface (a slow swell + a finer wobble)
  vec3 q = position * 9.0;
  w *= 1.0 + 0.07 * sin(q.x * 2.3 + q.y * 3.1) * sin(q.z * 2.7 - q.y * 1.9 + 1.3) + 0.035 * sin(q.x * 11.0 + q.y * 7.3 - q.z * 9.1);
  mv.xyz += n * w;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform vec3 uColor;
void main() { gl_FragColor = vec4(uColor, 1.0);
  #include <colorspace_fragment>
}`,
    side: THREE.BackSide,
  });
  outlineMats.set(k, m);
  return m;
};

export const outlinePx = (w: number, d: number, P11: number) => w * OUTLINE.px.value * Math.max(OUTLINE.minK.value, Math.pow(P11 / Math.max(d, 0.05) / OUTLINE.s0.value, OUTLINE.exp.value));

export const KIT_VIEW: { cam: THREE.PerspectiveCamera | null; h: number } = { cam: null, h: 1920 };

export const smoothHull = (g: THREE.BufferGeometry) => {
  const c = new THREE.BufferGeometry();
  c.setAttribute("position", g.getAttribute("position").clone());
  if (g.index) c.setIndex(g.index.clone());
  const w = mergeVertices(c, 1e-4);
  w.computeVertexNormals();
  return w;
};

export const ink = (mesh: THREE.Mesh, width: number, smooth = false, col?: THREE.ColorRepresentation) => {
  const hull = new THREE.Mesh(smooth ? smoothHull(mesh.geometry) : mesh.geometry, outlineMat(width, col));
  hull.name = "ink";
  hull.castShadow = false;
  hull.receiveShadow = false;
  hull.userData.isInk = true;
  mesh.add(hull);
  return hull;
};

export const inked = (geo: THREE.BufferGeometry, mat: THREE.Material, width: number, smooth = false, shadow = true, col?: THREE.ColorRepresentation) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow;
  m.receiveShadow = true;
  if (width > 0) ink(m, width, smooth, col);
  return m;
};

export const KIT_LIGHTS = (scene: THREE.Object3D, o: { sunDir?: [number, number, number]; area?: number; mapSize?: number; amb?: number } = {}) => {

  const amb = new THREE.AmbientLight("#dcdfea", (o.amb ?? 0.32) * Math.PI);
  const sun = new THREE.DirectionalLight("#ffe8c4", 0.92 * Math.PI);
  const d = o.sunDir ?? [-0.66, 0.68, 0.3];
  sun.position.set(d[0] * 20, d[1] * 20, d[2] * 20);
  sun.castShadow = true;
  const a = o.area ?? 7;
  Object.assign(sun.shadow.camera, { left: -a, right: a, top: a, bottom: -a, near: 1, far: 60 });
  sun.shadow.mapSize.set(o.mapSize ?? 4096, o.mapSize ?? 4096);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.015;
  sun.shadow.radius = 1;
  scene.add(amb, sun, sun.target);
  return { amb, sun };
};
