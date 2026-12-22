import * as THREE from "three";
import { smoothHull } from "../toon";
import { INK, HEAD_SHADE_C, SKIN, SHADE_TO, CLOTH_SHADE, FLUSH_C } from "./draw2d";

export const UNIT = 0.00216 * 1.2;

export const CLASSIC_LIGHT = {
  sunW: new THREE.Vector3(-0.62, 0.68, 0.4).normalize(),
  sunV: { value: new THREE.Vector3(-0.6, 0.5, 0.6).normalize() },
  sunWU: { value: null as unknown as THREE.Vector3 },
  minPx: { value: 1.4 }, viewH: { value: 1920 },
};
CLASSIC_LIGHT.sunWU.value = CLASSIC_LIGHT.sunW;

export const CLASSIC_SHADE = {
  headSide: 2.75, clothSide: 4.2, headTone: "#d2c4d3", clothMix: 0.34,
  rim: { value: 0.62 }, rimK: { value: 0.8 }, castK: { value: 0.45 }, faceKeep: { value: 0.55 }, recvOff: { value: 0.9 }, recv: { value: 1 },

  soft: { value: 0.06 }, wrapLit: { value: 0.86 }, wrapShd: { value: 0.84 }, rimCol: { value: new THREE.Vector3(1.0, 0.86, 0.66) },
  hl: { value: 0.994 }, hlK: { value: 0.6 }, fill: { value: 0.3 },
};

export const CLASSIC_INK = {
  color: { value: new THREE.Color("#1a1326") }, ref: { value: 560 }, exp: { value: 0.35 }, k: { value: 1 },
};

export const classicView = (cam: THREE.Camera, viewH = 1920) => {
  cam.updateMatrixWorld();
  CLASSIC_LIGHT.sunV.value.copy(CLASSIC_LIGHT.sunW).transformDirection(cam.matrixWorldInverse);
  CLASSIC_LIGHT.viewH.value = viewH;
};

export type ClassicMatOpts = {
  mode: "head" | "cloth" | "solid";
  color?: THREE.ColorRepresentation;
  front?: THREE.Texture | null; back?: THREE.Texture | null; box?: [number, number, number, number];
  side?: number;
  thr?: number;
  shadeMix?: number;
  shadeCol?: THREE.ColorRepresentation;
  ry?: number;
};
export type ClassicMaterial = THREE.ShaderMaterial & { uniforms: Record<string, THREE.IUniform> };

const GLSL_COL = `
vec3 toS(vec3 c) { c = max(c, vec3(0.0)); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
vec3 toL(vec3 c) { c = max(c, vec3(0.0)); return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
`;
const VERT = `
#include <common>
#include <shadowmap_pars_vertex>
uniform vec3 uSunW; uniform float uRecvOff;
varying vec3 vRest; varying vec3 vN; varying vec3 vV;
void main() {
  vRest = position;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = -mv.xyz;
  vN = normalMatrix * normal;
  vec3 transformedNormal = vN;
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  worldPosition.xyz += normalize(uSunW) * uRecvOff;   // past the figure's own thickness (no self-shadow; the same shadow ray)
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * mv;
}`;
const fragFor = (o: ClassicMatOpts) => `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform float uRim; uniform float uRimK; uniform float uCastK; uniform float uFaceKeep; uniform float uRecv;
uniform float uSoft; uniform float uWrapLit; uniform float uWrapShd; uniform vec3 uRimCol; uniform float uHl; uniform float uHlK; uniform float uFill;
uniform vec3 uColor; uniform vec3 uSunV; uniform float uSide; uniform float uThr; uniform float uMix; uniform vec3 uShadeTo; uniform vec3 uShadeK;
uniform sampler2D uFront; uniform sampler2D uBack; uniform vec4 uBox; uniform float uHasTex; uniform float uHasBack;
uniform float uFlush; uniform vec3 uFlushCol; uniform float uRy;
uniform sampler2D uFace; uniform float uHasFace; uniform vec2 uSlide;
uniform sampler2D uHairS; uniform float uHasHairS; uniform vec2 uHairA;
varying vec3 vRest; varying vec3 vN; varying vec3 vV;
${GLSL_COL}
void main() {
  vec3 base = uColor;
  float fl = 0.0;
  float faceA = 0.0;
  float hairA = 0.0;
  ${o.mode === "head" ? `
  if (uFlush > 0.001) {   // the rage flush climbs from the chin (a hard, slightly wavy edge)
    float yn = vRest.y / uRy;
    float edge = -1.08 + 2.3 * uFlush + 0.035 * sin(vRest.x / uRy * 11.0) * step(uFlush, 0.97);
    float aw = max(fwidth(yn), 1e-4) * 0.7;
    fl = 1.0 - smoothstep(edge - aw, edge + aw, yn);
    base = mix(base, uFlushCol, fl);
  }` : ""}
  if (uHasTex > 0.5) {
    vec2 uv = vec2((vRest.x - uBox.x) * uBox.z, (vRest.y - uBox.y) * uBox.w);
    // both drawings are sampled in uniform control flow (continuous uv: the mip level stays right at the front / back switch)
    vec4 tF = texture2D(uFront, uv), tB = texture2D(uBack, vec2(1.0 - uv.x, uv.y));
    vec4 t = (vRest.z >= 0.0 || uHasBack < 0.5) ? tF : tB;
    base = toL(mix(toS(base), t.rgb, t.a));          // composited in sRGB, like the 2D canvas
    hairA = t.a;
  }
  ${o.mode === "head" ? `
  if (uHasHairS > 0.5) {   // the side tufts behind the ears, projected from a view that follows the camera within limits (uHairA = +x side, -x side)
    vec2 cs1 = vec2(cos(uHairA.x), sin(uHairA.x)), cs2 = vec2(cos(uHairA.y), sin(uHairA.y));
    vec3 q1 = vec3(cs1.x * vRest.x - cs1.y * vRest.z, vRest.y, cs1.y * vRest.x + cs1.x * vRest.z);
    vec3 q2 = vec3(cs2.x * vRest.x - cs2.y * vRest.z, vRest.y, cs2.y * vRest.x + cs2.x * vRest.z);
    // both sampled in uniform control flow (each uv is continuous: the mip level stays right where the two sides meet)
    vec4 h1 = texture2D(uHairS, vec2((q1.x - uBox.x) * uBox.z, (q1.y - uBox.y) * uBox.w));
    vec4 h2 = texture2D(uHairS, vec2((q2.x - uBox.x) * uBox.z, (q2.y - uBox.y) * uBox.w));
    bool px = vRest.x >= 0.0;
    vec4 ts = px ? h1 : h2;
    float on = step(0.0, px ? q1.z : q2.z);
    base = toL(mix(toS(base), ts.rgb, ts.a * on));
    hairA = max(hairA, ts.a * on);
  }` : ""}
  if (uHasFace > 0.5) {   // the face: a drawing on the front that slides a little towards the camera on a turn (uSlide = cos, sin)
    vec3 q = vec3(uSlide.x * vRest.x - uSlide.y * vRest.z, vRest.y, uSlide.y * vRest.x + uSlide.x * vRest.z);
    vec4 t2 = texture2D(uFace, vec2((q.x - uBox.x) * uBox.z, (q.y - uBox.y) * uBox.w));
    faceA = t2.a * step(0.0, q.z);
    base = toL(mix(toS(base), t2.rgb, faceA));
  }
  vec3 Vv = normalize(vV);
  vec3 Xv = normalize(cross(vec3(0.0, 1.0, 0.0), Vv));
  vec3 Yv = cross(Vv, Xv);
  vec2 s2 = vec2(dot(uSunV, Xv), dot(uSunV, Yv));
  s2 = length(s2) < 1e-3 ? vec2(-1.0, 0.4) : normalize(s2);
  s2.y = clamp(s2.y, 0.18, 0.62);
  s2 = normalize(s2);
  vec3 kl = normalize(uSide * (s2.x * Xv + s2.y * Yv) + Vv);
  vec3 n = normalize(vN);
  float kd = dot(n, kl);
  float aw2 = max(fwidth(kd), 1e-4) * 0.6;
  // a SOFT-EDGED two-tone step (a short gradient band, not a razor edge)
  float lit = smoothstep(uThr - uSoft - aw2, uThr + uSoft + aw2, kd);
  vec3 shd;
  ${o.mode === "head" ? `shd = base * mix(uShadeK, vec3(0.7, 0.62, 0.68), fl);` : `shd = toL(mix(toS(base), toS(uShadeTo), uMix));`}
  // the tones WRAP round the form: the lit side dims a little towards the terminator, the shadow deepens to a core away from it
  vec3 litC = base * mix(uWrapLit, 1.0, smoothstep(0.0, 0.55, kd));
  vec3 shdC = shd * mix(1.0, uWrapShd, smoothstep(0.0, 0.6, -kd));
  // the set's cast shadows (never the figure's own: see VERT), a sharp toon step on the PCF mask
  float env = 1.0;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    float sm = getShadowMask();
    float aw4 = max(fwidth(sm), 1e-3) * 0.5;
    env = mix(1.0, smoothstep(0.5 - aw4 - 0.04, 0.5 + aw4 + 0.04, sm), uRecv);
  #endif
  // a WARM rim (back light) inside the silhouette on the shadow side: separates the figure from the walls, the egg / bean read round
  float ndv = 1.0 - abs(dot(n, Vv));
  float aw3 = max(fwidth(ndv), 1e-4) * 0.8;
  float rimE = smoothstep(uRim - aw3, uRim + aw3, ndv);
  vec3 rimC = min(base * uRimCol * 1.04, vec3(1.0));
  vec3 lam = mix(shdC, litC, lit);
  lam = mix(lam, rimC, rimE * (1.0 - lit) * uRimK);
  // inside a building's cast shadow a soft fill keeps the form and a dimmer rim still separates it
  float fillK = smoothstep(uThr - uFill, uThr + uFill, kd);
  vec3 inCast = mix(shdC * 0.82, litC, fillK) * uCastK;
  inCast = mix(inCast, rimC * uCastK * 1.2, rimE * (1.0 - fillK) * 0.75);
  vec3 col = mix(inCast, lam, env);
  ${o.mode === "head" ? `col = mix(col, base * mix(1.0, uCastK, 1.0 - env), faceA * uFaceKeep * (1.0 - lit) * env);   // the face drawing stays readable
  // a small soft highlight round the key's half vector (shows wherever the skin is below white: the flush, a cast shadow, the hair)
  float sp = dot(n, normalize(kl + Vv));
  float awh = max(fwidth(sp), 1e-4) + 0.0015;
  float hl = smoothstep(uHl - awh, uHl + awh, sp) * (1.0 - faceA) * (1.0 - hairA) * uHlK;   // on the skin only (a hair-back glint read as a sticker)
  col = mix(col, max(col, vec3(1.0, 0.99, 0.97) * mix(uCastK * 1.7, 1.0, env)), hl);` : ""}
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
const blankTex = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, THREE.RGBAFormat); t.needsUpdate = true; return t; })();
const lin = (c: THREE.ColorRepresentation) => new THREE.Color(c);
export const classicMat = (o: ClassicMatOpts): ClassicMaterial => {
  const color = lin(o.color ?? (o.mode === "head" ? SKIN : "#ffffff"));
  const shadeCol = lin(o.shadeCol ?? CLASSIC_SHADE.headTone ?? HEAD_SHADE_C);
  const shadeK = new THREE.Vector3(shadeCol.r / Math.max(1e-4, color.r), shadeCol.g / Math.max(1e-4, color.g), shadeCol.b / Math.max(1e-4, color.b));
  const m = new THREE.ShaderMaterial({
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
      uSunW: CLASSIC_LIGHT.sunWU, uRecvOff: CLASSIC_SHADE.recvOff, uRim: CLASSIC_SHADE.rim, uRimK: CLASSIC_SHADE.rimK, uCastK: CLASSIC_SHADE.castK,
      uFaceKeep: CLASSIC_SHADE.faceKeep, uRecv: CLASSIC_SHADE.recv,
      uSoft: CLASSIC_SHADE.soft, uWrapLit: CLASSIC_SHADE.wrapLit, uWrapShd: CLASSIC_SHADE.wrapShd, uRimCol: CLASSIC_SHADE.rimCol,
      uHl: CLASSIC_SHADE.hl, uHlK: CLASSIC_SHADE.hlK, uFill: CLASSIC_SHADE.fill,
      uColor: { value: color }, uSunV: CLASSIC_LIGHT.sunV, uSide: { value: o.side ?? (o.mode === "head" ? CLASSIC_SHADE.headSide : CLASSIC_SHADE.clothSide) }, uThr: { value: o.thr ?? 0 },
      uMix: { value: o.shadeMix ?? CLASSIC_SHADE.clothMix ?? CLOTH_SHADE }, uShadeTo: { value: lin(SHADE_TO) }, uShadeK: { value: shadeK },
      uFront: { value: o.front ?? blankTex }, uBack: { value: o.back ?? blankTex }, uBox: { value: new THREE.Vector4(...(o.box ?? [0, 0, 1, 1])) },
      uHasTex: { value: o.front ? 1 : 0 }, uHasBack: { value: o.back ? 1 : 0 },
      uFlush: { value: 0 }, uFlushCol: { value: lin(FLUSH_C) }, uRy: { value: o.ry ?? 0.3 },
      uFace: { value: blankTex }, uHasFace: { value: 0 }, uSlide: { value: new THREE.Vector2(1, 0) },
      uHairS: { value: blankTex }, uHasHairS: { value: 0 }, uHairA: { value: new THREE.Vector2(0, 0) },
    },
    vertexShader: VERT,
    fragmentShader: fragFor(o),
    lights: true,
  }) as ClassicMaterial;
  return m;
};

export const projTex = (cv: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.NoColorSpace;
  t.premultiplyAlpha = false;
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};

const inkMats = new Map<number, THREE.ShaderMaterial>();
export const inkMatC = (widthM: number) => {
  const k = Math.round(widthM * 1e6);
  const hit = inkMats.get(k);
  if (hit) return hit;
  const m = new THREE.ShaderMaterial({
    uniforms: { uWidth: { value: widthM }, uColor: CLASSIC_INK.color, uMinPx: CLASSIC_LIGHT.minPx, uViewH: CLASSIC_LIGHT.viewH,
      uRef: CLASSIC_INK.ref, uExp: CLASSIC_INK.exp, uK: CLASSIC_INK.k },

    vertexShader: `uniform float uWidth, uMinPx, uViewH, uRef, uExp, uK;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  float d = max(-mv.z, 0.05);
  float P = uViewH * projectionMatrix[1][1] / (2.0 * d);          // pixels per metre at this depth
  float g = P <= uRef ? P : uRef * pow(P / uRef, uExp);
  float px = max(uWidth * g * uK, uMinPx);
  vec3 q = position * 9.0;
  float wob = 1.0 + 0.09 * sin(q.x * 2.3 + q.y * 3.1) * sin(q.z * 2.7 - q.y * 1.9 + 1.3) + 0.04 * sin(q.x * 11.0 + q.y * 7.3 - q.z * 9.1);
  mv.xyz += n * (px / P) * wob;
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform vec3 uColor;
void main() { gl_FragColor = vec4(uColor, 1.0);
  #include <colorspace_fragment>
}`,
    side: THREE.BackSide,
  });
  inkMats.set(k, m);
  return m;
};

export const inkC = (mesh: THREE.Mesh, widthM: number, weld = true, geo?: THREE.BufferGeometry) => {
  const hull = new THREE.Mesh(geo ?? (weld ? smoothHull(mesh.geometry) : mesh.geometry), inkMatC(widthM));
  hull.name = "ink"; hull.castShadow = false; hull.receiveShadow = false; hull.userData.isInk = true;
  mesh.add(hull);
  return hull;
};

export const INK_BASIC = new THREE.MeshBasicMaterial({ color: CLASSIC_INK.color.value });
const limbMats = new Map<number, THREE.ShaderMaterial>();

export const inkLimbMat = (r: number) => {
  const key = Math.round(r * 1e7);
  const hit = limbMats.get(key);
  if (hit) return hit;
  const m = new THREE.ShaderMaterial({
    uniforms: { uR: { value: r }, uColor: CLASSIC_INK.color, uViewH: CLASSIC_LIGHT.viewH, uRef: CLASSIC_INK.ref, uExp: CLASSIC_INK.exp },
    vertexShader: `uniform float uR, uViewH, uRef, uExp;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  float d = max(-mv.z, 0.05);
  float P = uViewH * projectionMatrix[1][1] / (2.0 * d);
  float g = P <= uRef ? P : uRef * pow(P / uRef, uExp);
  float rw = uR * length(modelViewMatrix[0].xyz);
  mv.xyz -= n * rw * (1.0 - g / P);
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform vec3 uColor;
void main() { gl_FragColor = vec4(uColor, 1.0);
  #include <colorspace_fragment>
}`,
  });
  limbMats.set(key, m);
  return m;
};

export const surfaceGeo = (f: (d: THREE.Vector3) => THREE.Vector3, wSeg = 72, hSeg = 48) => {
  const g = new THREE.SphereGeometry(1, wSeg, hSeg, -Math.PI / 2, Math.PI * 2);
  const pos = g.getAttribute("position") as THREE.BufferAttribute, nrm = g.getAttribute("normal") as THREE.BufferAttribute;
  const d = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  const e = 1e-3;
  const at = (v: THREE.Vector3) => f(v.clone().normalize());
  for (let i = 0; i < pos.count; i++) {
    d.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    t1.set(0, 1, 0).cross(d); if (t1.lengthSq() < 1e-6) t1.set(1, 0, 0).cross(d); t1.normalize();
    t2.copy(d).cross(t1).normalize();
    a.copy(at(d.clone().addScaledVector(t1, e))).sub(at(d.clone().addScaledVector(t1, -e)));
    b.copy(at(d.clone().addScaledVector(t2, e))).sub(at(d.clone().addScaledVector(t2, -e)));
    n.crossVectors(a, b).normalize();
    const p = f(d.clone());
    if (n.dot(p) < 0) n.negate();
    pos.setXYZ(i, p.x, p.y, p.z); nrm.setXYZ(i, n.x, n.y, n.z);
  }
  pos.needsUpdate = true; nrm.needsUpdate = true;
  g.computeBoundingSphere();
  return g;
};
