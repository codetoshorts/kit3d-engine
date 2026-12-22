import * as THREE from "three";
import { INK, hash } from "./palette";
import { toonMat, inked as inkedChar, ink as inkChar, SET_LINE, ToonOpts } from "./toon";
import { painted } from "./painted";

const SET_INK = 0.0065;
const inked = (geo: THREE.BufferGeometry, mat: THREE.Material, width: number, smooth = false, shadow = true) => inkedChar(geo, mat, width, smooth, shadow, SET_LINE);
const ink = (mesh: THREE.Mesh, width: number, smooth = false) => inkChar(mesh, width, smooth, SET_LINE);
const UMBER = new THREE.Color(SET_LINE);

export const SET_SHADOW = { sharp: { value: 0.2 } };
const DIR_SHADOW = "getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )";
const sharpShadows = (sh: { fragmentShader: string; uniforms: Record<string, THREE.IUniform> }) => {
  const chunk = THREE.ShaderChunk.lights_fragment_begin;
  if (!chunk.includes(DIR_SHADOW)) return;
  sh.uniforms.uSetSharp = SET_SHADOW.sharp;
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <shadowmap_pars_fragment>", "#include <shadowmap_pars_fragment>\nuniform float uSetSharp;\nfloat kitSharp(float s) { return smoothstep(0.5 - uSetSharp, 0.5 + uSetSharp, s); }")
    .replace("#include <lights_fragment_begin>", chunk.replace(DIR_SHADOW, `kitSharp( ${DIR_SHADOW} )`));
};

export const setMat = (o: ToonOpts = {}) => {
  const m = toonMat(o);
  if (!o.map) {
    m.onBeforeCompile = (sh) => sharpShadows(sh);
    m.customProgramCacheKey = () => "kit3d-set-sharp-f2";
    return m;
  }
  m.onBeforeCompile = (sh) => {
    sharpShadows(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  {
    const vec3 LUM = vec3(0.2126, 0.7152, 0.0722);
    float l0 = dot(sampledDiffuseColor.rgb, LUM);
    float k = 1.0 - smoothstep(0.006, 0.032, l0);
    if (k > 0.0) {
      vec2 px = 1.0 / vec2(textureSize(map, 0));
      vec3 bg = sampledDiffuseColor.rgb; float bl = l0;
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7853982;
        for (int j = 1; j <= 2; j++) {
          vec3 c = texture2D(map, vMapUv + vec2(cos(a), sin(a)) * px * (3.5 * float(j))).rgb;
          float cl = dot(c, LUM);
          if (cl > bl) { bl = cl; bg = c; }
        }
      }
      vec3 line = mix(bg, vec3(${UMBER.r.toFixed(4)}, ${UMBER.g.toFixed(4)}, ${UMBER.b.toFixed(4)}), 0.65);
      sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, line, k);
    }
  }
  diffuseColor *= sampledDiffuseColor;
#endif`);
  };
  m.customProgramCacheKey = () => "kit3d-set-soft-f2";
  return m;
};
type G = CanvasRenderingContext2D;
const canvasTex = (w: number, h: number, draw: (g: G) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const mottle = (g: G, w: number, h: number, n: number, seed: number, dark = 0.07, light = 0.05, rMax = 16) => {
  for (let i = 0; i < n; i++) {
    const k = hash(seed + i * 3.3);
    g.fillStyle = k > 0.5 ? `rgba(40,28,18,${dark * hash(i * 1.9 + seed)})` : `rgba(255,245,220,${light * hash(i * 2.7 + seed)})`;
    g.beginPath(); g.arc(hash(seed + i) * w, hash(seed + i * 7.1) * h, 2 + hash(seed + i * 1.7) * rMax, 0, 7); g.fill();
  }
};
const crack = (g: G, x: number, y: number, len: number, seed: number, w = 2.5) => {
  g.beginPath(); g.moveTo(x, y);
  let a = hash(seed) * Math.PI * 2;
  for (let i = 0; i < 6; i++) { a += (hash(seed + i * 5.1) - 0.5) * 1.2; x += Math.cos(a) * len / 6; y += Math.sin(a) * len / 6; g.lineTo(x, y); }
  g.strokeStyle = "rgba(20,16,14,0.7)"; g.lineWidth = w; g.stroke();
};

export const skyDome = (radius = 90) => {
  const pt = painted("sky", 2, 1);
  if (pt) {
    const geo = new THREE.SphereGeometry(radius, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.62);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pt, side: THREE.BackSide, depthWrite: false, fog: false }));
    m.renderOrder = -10;
    const pos = geo.getAttribute("position") as THREE.BufferAttribute, uv = geo.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / radius; uv.setY(i, THREE.MathUtils.clamp((y + 0.15) / 1.0, 0.02, 0.98)); }
    return m;
  }
  const t = canvasTex(2048, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#2450b0"); gr.addColorStop(0.55, "#4a7fd0"); gr.addColorStop(0.85, "#9cbde0"); gr.addColorStop(1, "#dfe2d6");
    g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
    for (let c = 0; c < 14; c++) {
      const cx = hash(c * 9.1) * 2048, cy = 190 + hash(c * 4.3) * 170, sw = 140 + hash(c * 2.2) * 220;
      for (let i = 0; i < 26; i++) {
        const x = cx + (hash(c * 31 + i) - 0.5) * sw, y = cy + (hash(c * 17 + i * 3) - 0.5) * sw * 0.22, r = 22 + hash(c + i * 7) * 46;
        g.fillStyle = `rgba(250,246,236,${0.18 + 0.2 * hash(i * 3 + c)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        g.fillStyle = "rgba(150,160,190,0.09)"; g.beginPath(); g.arc(x, y + r * 0.45, r * 0.8, 0, Math.PI); g.fill();
      }
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false }));
  m.renderOrder = -10;
  return m;
};

export const skyTexture = (top = "#1f3f8f", bottom = "#9fb6d4") => canvasTex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); });

export const cobbleTexture = (seed = 1) => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#4a3f33"; g.fillRect(0, 0, 1024, 1024);
  const rows = 16;
  for (let r = 0; r < rows; r++) for (let c = -1; c < 13; c++) {
    const k = hash(seed + r * 13 + c * 7);
    const x = c * 84 + (r % 2) * 42 + (k - 0.5) * 10, y = r * 64 + (hash(r * 3 + c) - 0.5) * 8;
    const w = 72 + hash(r + c * 5) * 10, h = 54 + hash(r * 5 + c) * 6;
    const tone = ["#a8946f", "#9c8a6c", "#8f8778", "#b09c78", "#a2917a", "#8a7d68"][Math.floor(k * 6)];
    g.fillStyle = tone; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, 18); g.fill();
    g.fillStyle = "rgba(255,240,210,0.16)"; g.beginPath(); g.roundRect(x + 10, y + 8, w - 26, (h - 16) * 0.45, 12); g.fill();
    g.strokeStyle = "rgba(25,18,12,0.55)"; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, 18); g.stroke();
  }
  mottle(g, 1024, 1024, 3000, seed * 5.7, 0.14, 0.05, 8);
  for (let i = 0; i < 9; i++) { g.fillStyle = "rgba(92,70,44,0.25)"; g.beginPath(); g.ellipse(hash(i * 4.4) * 1024, hash(i * 8.8) * 1024, 90 + hash(i) * 120, 50 + hash(i * 2) * 70, hash(i * 3) * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) crack(g, hash(i * 6.1) * 1024, hash(i * 2.9) * 1024, 50 + hash(i) * 60, i * 9.3);
}, [40, 40]);

export const brickTexture = (seed = 2) => canvasTex(1024, 1024, (g) => {
  g.fillStyle = "#3e3228"; g.fillRect(0, 0, 1024, 1024);
  const bh = 1024 / 16, bw = 1024 / 6;
  for (let r = 0; r < 16; r++) for (let c = -1; c < 7; c++) {
    const x = c * bw + (r % 2) * bw * 0.5, y = r * bh, k = hash(seed + r * 31 + c * 7);
    g.fillStyle = ["#a8553e", "#9a4c38", "#b4654a", "#8e4a3a", "#b0704f", "#9c5a44", "#7f4535"][Math.floor(k * 7)];
    const j = (hash(r * 7 + c) - 0.5) * 4;
    g.beginPath(); g.roundRect(x + 5 + j, y + 5, bw - 10, bh - 10, 4); g.fill();
    g.fillStyle = "rgba(255,220,180,0.12)"; g.fillRect(x + 8, y + 7, bw - 20, 6);
    g.strokeStyle = "rgba(20,14,10,0.5)"; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x + 5 + j, y + 5, bw - 10, bh - 10, 4); g.stroke();
    if (hash(r * 11 + c * 3) > 0.85) { g.fillStyle = "#3e3228"; g.beginPath(); g.arc(x + bw * hash(c + r), y + bh * 0.3, 7, 0, 7); g.fill(); }
  }
  mottle(g, 1024, 1024, 2600, seed * 3.1, 0.14, 0.04, 6);
  const gr = g.createLinearGradient(0, 600, 0, 1024); gr.addColorStop(0, "rgba(60,44,30,0)"); gr.addColorStop(1, "rgba(60,44,30,0.45)"); g.fillStyle = gr; g.fillRect(0, 600, 1024, 424);
  for (let i = 0; i < 8; i++) crack(g, hash(i * 3.7) * 1024, hash(i * 5.3) * 900, 80 + hash(i) * 90, i * 4.1, 3);
}, [2, 2]);

const facadeTexture = (base: string, seed: number, floors: number) => canvasTex(512, 512 * floors / 2, (g) => {
  const H = g.canvas.height;
  g.fillStyle = base; g.fillRect(0, 0, 512, H);
  mottle(g, 512, H, 1600, seed, 0.12, 0.05, 6);
  for (let f = 0; f < floors; f++) for (let w = 0; w < 2; w++) {
    const x = 70 + w * 240, y = f * 256 + 60;
    g.fillStyle = "#2a2a32"; g.fillRect(x, y, 130, 150);
    g.fillStyle = "rgba(120,150,180,0.35)"; g.fillRect(x + 8, y + 8, 54, 64); g.fillRect(x + 68, y + 8, 54, 64);
    g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(x, y, 130, 150);
    g.lineWidth = 5; g.beginPath(); g.moveTo(x + 65, y); g.lineTo(x + 65, y + 150); g.moveTo(x, y + 78); g.lineTo(x + 130, y + 78); g.stroke();
    g.fillStyle = "#7a6a58"; g.fillRect(x - 12, y + 150, 154, 16); g.strokeRect(x - 12, y + 150, 154, 16);
    if (hash(seed + f * 3 + w) > 0.6) { g.fillStyle = "#5a6a4a"; g.fillRect(x - 16, y - 4, 24, 160); g.fillRect(x + 122, y - 4, 24, 160); g.strokeRect(x - 16, y - 4, 24, 160); g.strokeRect(x + 122, y - 4, 24, 160); }
  }
  for (let i = 0; i < 6; i++) crack(g, hash(seed + i * 3) * 512, hash(seed + i * 7) * H, 60 + hash(i) * 70, seed + i, 3);
  const gr = g.createLinearGradient(0, H * 0.7, 0, H); gr.addColorStop(0, "rgba(60,44,30,0)"); gr.addColorStop(1, "rgba(60,44,30,0.5)"); g.fillStyle = gr; g.fillRect(0, H * 0.7, 512, H * 0.3);
});
const woodTexture = (stencil: string | null, seed: number) => canvasTex(256, 256, (g) => {
  g.fillStyle = "#a07a4a"; g.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 4; p++) {
    g.fillStyle = ["#a57d4c", "#96703f", "#ab8452", "#8f6a3c"][(p + seed) % 4]; g.fillRect(14, 14 + p * 57, 228, 54);
    g.strokeStyle = "rgba(60,38,20,0.45)"; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) { g.beginPath(); const y = 20 + p * 57 + i * 8 + hash(p * 9 + i + seed) * 4; g.moveTo(14, y); g.bezierCurveTo(90, y + 5 * hash(i + p), 170, y - 5 * hash(i * 2 + p), 242, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(14, 14 + p * 57, 228, 54);
  }
  g.strokeStyle = INK; g.lineWidth = 9; g.strokeRect(5, 5, 246, 246);
  g.fillStyle = "#2a2622"; for (const [x, y] of [[22, 22], [234, 22], [22, 234], [234, 234], [128, 22], [128, 234]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  if (stencil) { g.fillStyle = "rgba(30,26,22,0.72)"; g.font = "900 44px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(stencil, 128, 132); }
  mottle(g, 256, 256, 160, seed * 7.7, 0.2, 0.05, 10);
});
const metalTexture = (base: string, seed: number) => canvasTex(256, 128, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 128);
  mottle(g, 256, 128, 260, seed, 0.25, 0.08, 10);
  for (let i = 0; i < 10; i++) { g.fillStyle = "rgba(120,70,30,0.3)"; g.beginPath(); g.arc(hash(i + seed) * 256, hash(i * 3 + seed) * 128, 3 + hash(i) * 8, 0, 7); g.fill(); }
});

export const ground = (size = 60, tex?: THREE.Texture) => {

  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), setMat({ map: tex ?? painted("cobble", size / 1.6, size / 1.6) ?? cobbleTexture() }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  return m;
};
export const groundTexture = cobbleTexture;
export const wall = (w: number, h: number, d = 0.4, tex?: THREE.Texture) => {
  const t = tex ?? painted("brick", w / 1.6, h / 1.6) ?? brickTexture();
  if (!painted("brick")) t.repeat.set(w / 1.3, h / 1.3);
  const m = inked(new THREE.BoxGeometry(w, h, d), setMat({ map: t }), SET_INK, true);
  m.position.y = h / 2;
  const cap = inked(new THREE.BoxGeometry(w + 0.12, 0.14, d + 0.12), toonMat({ color: "#8f8270" }), SET_INK * 0.7, true);
  cap.position.y = h / 2 + 0.07; m.add(cap);
  return m;
};

export const building = (w: number, floors: number, d: number, base = "#b8a07c", seed = 1) => {
  const g = new THREE.Group();
  const h = floors * 3;
  const pf = painted("facade", w / 5, floors / 2);
  if (pf) { pf.offset.x = (seed * 0.37) % 1; }
  const tex = pf ?? facadeTexture(base, seed, floors); if (!pf) { tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(w / 2.6, 1); }
  const side = setMat({ map: tex });
  const b = inked(new THREE.BoxGeometry(w, h, d), side, SET_INK * 1.2, true); b.position.y = h / 2; g.add(b);
  const corn = inked(new THREE.BoxGeometry(w + 0.3, 0.3, d + 0.3), toonMat({ color: "#6e5f4c" }), SET_INK, true); corn.position.y = h + 0.15; g.add(corn);
  return g;
};
const crateTexCache = new Map<string, THREE.Texture>();
export const crate = (s = 0.7, stencil: string | null = null, seed = 0) => {
  const key = `${stencil}|${seed % 4}`;
  if (!crateTexCache.has(key)) crateTexCache.set(key, painted("crate") ?? woodTexture(stencil, seed % 4));
  const m = inked(new THREE.BoxGeometry(s, s, s), setMat({ map: crateTexCache.get(key)! }), SET_INK * 0.8, true);
  m.position.y = s / 2;
  return m;
};
export const barrel = (r = 0.32, h = 0.9, col = "#5c6a4a") => {
  const g = new THREE.Group();
  const pm = painted("metal", 2, 1);
  const b = inked(new THREE.CylinderGeometry(r, r * 0.96, h, 24), setMat({ map: pm ?? metalTexture(col, r * 100), color: pm ? new THREE.Color(col).lerp(new THREE.Color("#ffffff"), 0.65) : "#ffffff" }), SET_INK * 0.8, true);
  b.position.y = h / 2; g.add(b);
  for (const y of [0.15, 0.5, 0.85]) { const hoop = inked(new THREE.CylinderGeometry(r * 1.04, r * 1.04, 0.05, 24), toonMat({ color: "#3e3c38" }), SET_INK * 0.4, true); hoop.position.y = h * y; g.add(hoop); }
  return g;
};
export const sandbags = (n = 6, seed = 1) => {
  const g = new THREE.Group();
  const mat = setMat({ map: metalTexture("#a8956c", seed) });
  for (let i = 0; i < n; i++) {
    const row = i < Math.ceil(n * 0.6) ? 0 : 1, k = row ? i - Math.ceil(n * 0.6) : i;
    const geo = new THREE.SphereGeometry(1, 16, 10); geo.scale(0.32, 0.13, 0.2);
    const b = inked(geo, mat, SET_INK * 0.6);
    b.position.set(k * 0.6 - n * 0.18 + row * 0.3, 0.12 + row * 0.24, (hash(i + seed) - 0.5) * 0.06);
    b.rotation.y = (hash(i * 3 + seed) - 0.5) * 0.3;
    g.add(b);
  }
  return g;
};

export const rubble = (n = 14, spread = 0.9, seed = 1) => {
  const g = new THREE.Group();
  const mats = ["#9a4c38", "#8f8270", "#7a6a58", "#a8553e"].map((c) => toonMat({ color: c }));
  for (let i = 0; i < n; i++) {
    const s = 0.08 + hash(i * 2.1 + seed) * 0.16;
    const geo = hash(i + seed) > 0.4 ? new THREE.BoxGeometry(s * 1.8, s * 0.7, s) : new THREE.DodecahedronGeometry(s * 0.7, 0);
    const b = inked(geo, mats[i % 4], SET_INK * 0.35, true);
    const a = hash(i * 7 + seed) * Math.PI * 2, r = Math.sqrt(hash(i * 5 + seed)) * spread;
    b.position.set(Math.cos(a) * r, s * 0.3 + (1 - r / spread) * 0.18 * hash(i * 9), Math.sin(a) * r);
    b.rotation.set(hash(i) * 2, hash(i * 3) * 3, hash(i * 4) * 2);
    g.add(b);
  }
  return g;
};
export const lamp = (h = 3.2) => {
  const g = new THREE.Group();
  const iron = toonMat({ color: "#2e3236" });
  const pole = inked(new THREE.CylinderGeometry(0.05, 0.08, h, 12), iron, SET_INK * 0.6, true); pole.position.y = h / 2; g.add(pole);
  const foot = inked(new THREE.CylinderGeometry(0.14, 0.18, 0.3, 12), iron, SET_INK * 0.6, true); foot.position.y = 0.15; g.add(foot);
  const head = inked(new THREE.CylinderGeometry(0.16, 0.26, 0.34, 6), iron, SET_INK * 0.6, true); head.position.y = h + 0.1; g.add(head);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: "#f0d690" })); glow.position.y = h - 0.02; g.add(glow);
  return g;
};
export const signBoard = (text: string, w = 1.6, h = 0.6, col = "#56664a") => {
  const t = canvasTex(512, Math.round(512 * (h / w)), (g) => {
    const H = g.canvas.height;
    g.fillStyle = col; g.fillRect(0, 0, 512, H);
    mottle(g, 512, H, 200, 4.4, 0.2, 0.06, 14);
    g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 500, H - 12);
    g.fillStyle = "#e8dcc0"; g.font = `900 ${Math.round(H * 0.46)}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, H / 2 + 4);
    mottle(g, 512, H, 120, 7.7, 0.25, 0, 8);
  });
  const g = new THREE.Group();
  const side = toonMat({ color: col });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), [side, side, side, side, setMat({ map: t }), side]); b.castShadow = true; b.receiveShadow = true;
  ink(b, SET_INK * 0.7, true);
  g.add(b);
  return g;
};

export const dust = (n = 160, box: [number, number, number] = [8, 3, 8], seed = 1, o: { size?: number; color?: [number, number, number]; centre?: [number, number, number] } = {}) => {
  const pos = new Float32Array(n * 3), base = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const c0 = o.centre ?? [0, 0, 0];
  for (let i = 0; i < n; i++) base.set([c0[0] + (hash(i + seed) - 0.5) * box[0], c0[1] + 0.15 + hash(i * 3 + seed) * box[1], c0[2] + (hash(i * 7 + seed) - 0.5) * box[2]], i * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const sprite = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: sprite, size: o.size ?? 0.045, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true, vertexColors: true }));
  const tint = new THREE.Color().setRGB(...(o.color ?? [1.0, 0.78, 0.48]));
  const update = (f: number) => {
    const t = f / 30;
    for (let i = 0; i < n; i++) {
      const sp = 0.6 + hash(i * 5.7 + seed);
      pos[i * 3] = base[i * 3] + Math.sin(t * 0.5 * sp + i) * 0.18 + t * 0.04 * sp;
      pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.8 * sp + i * 1.7) * 0.12 + ((t * 0.05 * sp) % box[1]);
      pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.35 * sp + i * 0.5) * 0.18;
      const tw = 0.55 + 0.45 * Math.max(0, Math.sin(t * 2.2 * sp + i * 2.3));
      col[i * 3] = tint.r * tw; col[i * 3 + 1] = tint.g * tw; col[i * 3 + 2] = tint.b * tw;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };
  update(0);
  return { pts, update };
};

export const dustPuff = (n = 10, seed = 1, size = 0.34) => {
  const g = new THREE.Group();
  const tex = canvasTex(160, 160, (c) => {
    const lobes: [number, number, number][] = [[80, 92, 44], [52, 98, 30], [108, 96, 32], [66, 66, 32], [98, 64, 30]];
    c.fillStyle = "#4a3525";
    for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.fill(); }
    c.fillStyle = "#efe2c4";
    for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = "rgba(255,250,236,0.9)";
    for (const [x, y, r] of lobes.slice(3)) { c.beginPath(); c.arc(x - r * 0.25, y - r * 0.3, r * 0.45, 0, 7); c.fill(); }
  });
  const sprites: THREE.Sprite[] = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    s.material.rotation = hash(i * 4.1 + seed) * Math.PI * 2;
    s.visible = false; s.renderOrder = 3; sprites.push(s); g.add(s);
  }
  const update = (f: number, f0: number, at: [number, number, number], axis: [number, number] = [1, 0], len = 1.0, life = 16) => {
    const t = Math.floor(Math.max(0, f - f0) / 2) * 2;
    const on = f >= f0 && f - f0 < life;
    const al = Math.hypot(axis[0], axis[1]) || 1, ax = axis[0] / al, az = axis[1] / al;
    sprites.forEach((s, i) => {
      s.visible = on;
      if (!on) return;
      const k = Math.min(1, t / life), out = 1 - (1 - k) ** 2;
      const along = (hash(i * 1.7 + seed) - 0.5) * len, side = (i % 2 ? 1 : -1) * (0.25 + 0.75 * hash(i * 2.3 + seed));
      const sp = 0.6 + 0.8 * hash(i * 3.9 + seed);
      const ox = ax * along + (-az) * side * sp * 0.75 * out + ax * Math.sign(along) * 0.25 * out;
      const oz = az * along + ax * side * sp * 0.75 * out + az * Math.sign(along) * 0.25 * out;
      s.position.set(at[0] + ox, at[1] + 0.06 + size * 0.35 + 0.28 * out * hash(i * 5.3 + seed), at[2] + oz);
      const sc = size * (0.45 + 1.15 * out) * (0.7 + 0.6 * hash(i * 6.1 + seed));
      s.scale.set(sc, sc, 1);
      s.material.opacity = 1 - k ** 2.2;
    });
  };
  return { group: g, update };
};
