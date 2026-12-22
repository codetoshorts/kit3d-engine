import * as THREE from "three";
import { V3, hash, clamp, lerp } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, letters, G2 } from "./canvas";
import { glowSprite } from "./props";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);

export const AIRLINER = {
  R: 3.0, z0: -30, z1: 30, noseLen: 9, tail: 15,

  ws: { z0: 22.7, z1: 25.5, th0: 0.07, th1: 1.08 },

  bulk: 19.6,

  capSeat: [0.92, 0.95, 21.6] as V3, foSeat: [-0.92, 0.95, 21.6] as V3,

  fair: { yb: -3.45, a: 2.45, z0: -7.5, z1: 6.5, top: -1.6 },

  main: { pivot: [1.25, -2.55, -1.2] as V3, leg: 2.6, bz: 0.78, tx: 0.46, tyreR: 0.64, tyreW: 0.42 },

  door: { x0: 0.2, x1: 2.15, z0: -3.6, z1: 1.2 },
  nose: { pivot: [0, -2.35, 16.2] as V3, leg: 3.0, tyreR: 0.46, tyreW: 0.3, tx: 0.3 },
  noseDoor: { w: 1.05, z0: 14.9, z1: 17.6 },

  pod: { x: 8.6, y: -2.4, z: 4.6, len: 6.2, r: 1.42 },

  wing: { x0: 2.4, y0: -1.55, z0: 5.2, c0: 9.6, x1: 27, c1: 2.6, sweep: 0.62, dih: 0.087, t0: 1.0, t1: 0.28 },

  doors: [18.2, -19.2], sillY: -0.95,

  stance: 5.79,

  onPods: 3.82,
};
const A = AIRLINER;
export const fuseAt = (z: number) => {
  const R = A.R, zn = A.z1 - A.noseLen, zt = A.z0 + A.tail;
  if (z > zn) { const u = clamp((z - zn) / A.noseLen); return { r: R * Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.2))), yc: -0.26 * R * u * u }; }
  if (z >= zt) return { r: R, yc: 0 };
  const v = clamp((zt - z) / A.tail);
  return { r: R * (1 - 0.84 * Math.pow(v, 1.3)), yc: 0.55 * R * Math.pow(v, 1.6) };
};
export const skinPt = (z: number, th: number, dr = 0): V3 => { const f = fuseAt(z), r = Math.max(0.02, f.r + dr); return [r * Math.sin(th), f.yc + r * Math.cos(th), z]; };

export type AirlinerPaint = { skin?: string; belly?: string; cheat?: string; tail?: string };
const skinTexCache = new Map<string, THREE.Texture>();

const skinTex = (P: Required<AirlinerPaint>) => {
  const key = JSON.stringify(P); const hit = skinTexCache.get(key); if (hit) return hit;
  const W = 4096, H = 1024, L = A.z1 - A.z0;
  const X = (z: number) => ((z - A.z0) / L) * W, Y = (th: number) => ((th + Math.PI) / (2 * Math.PI)) * H;
  const t = paintTex(W, H, (g) => {
    g.fillStyle = P.skin; g.fillRect(0, 0, W, H);

    for (const sd of [-1, 1]) { const y0 = Y(sd * 2.25), y1 = Y(sd * Math.PI); g.fillStyle = P.belly; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); }
    mottle(g, W, H, 2600, 3, 0.07, 0.05, 26, "70,64,56", "255,252,244");

    g.strokeStyle = "rgba(90,84,74,0.32)"; g.lineWidth = 2.5;
    for (let z = A.z0 + 2; z < A.z1; z += 2.2) { g.beginPath(); g.moveTo(X(z), 0); g.lineTo(X(z), H); g.stroke(); }
    for (const th of [-2.6, -1.9, -0.6, 0.6, 1.9, 2.6]) { g.beginPath(); g.moveTo(0, Y(th)); g.lineTo(W, Y(th)); g.stroke(); }
    g.fillStyle = "rgba(80,74,66,0.35)";
    for (let z = A.z0 + 1; z < A.z1; z += 0.35) for (const th of [-2.62, -1.92, -0.62, 0.62, 1.92, 2.62]) g.fillRect(X(z) - 1.5, Y(th) - 6, 3, 3);

    for (let i = 0; i < 40; i++) { const z = -10 + hash(i) * 20, th = (hash(i * 3) > 0.5 ? 1 : -1) * (2.0 + hash(i * 5) * 1.0); g.fillStyle = "rgba(60,52,44,0.10)"; g.fillRect(X(z) - 60 - hash(i * 7) * 120, Y(th) - 3, 60 + hash(i * 7) * 120, 6); }

    for (const sd of [-1, 1]) {
      const a = Y(sd * 1.5), b = Y(sd * 1.68);
      g.fillStyle = P.cheat; g.fillRect(X(A.z0 + 6), Math.min(a, b), X(A.z1 - 2.5) - X(A.z0 + 6), Math.abs(b - a));
      g.fillStyle = "rgba(120,80,10,0.35)"; g.fillRect(X(A.z0 + 6), Math.max(a, b) - 3, X(A.z1 - 2.5) - X(A.z0 + 6), 3);
    }

    for (const sd of [-1, 1]) for (let z = -21; z < 17; z += 0.95) {
      if (A.doors.some((d) => Math.abs(z - d) < 1.0)) continue;
      const cx = X(z), cy = Y(sd * 1.2), w = 0.42 / L * W, h = (0.17 / (2 * Math.PI)) * H;
      g.fillStyle = "#3a4656"; g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); g.fill();
      g.fillStyle = "rgba(200,220,236,0.55)"; g.beginPath(); g.ellipse(cx - w * 0.12, cy - h * 0.15 * sd, w * 0.18, h * 0.2, 0, 0, 7); g.fill();
      g.strokeStyle = "rgba(90,84,74,0.55)"; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, w / 2 + 2, h / 2 + 2, 0, 0, 7); g.stroke();
    }

    for (const sd of [-1, 1]) for (const d of A.doors) {
      const x0 = X(d - 0.6), x1 = X(d + 0.6), y0 = Y(sd * 0.72), y1 = Y(sd * 1.72);
      g.strokeStyle = "rgba(70,64,56,0.8)"; g.lineWidth = 4; g.beginPath(); g.roundRect(x0, Math.min(y0, y1), x1 - x0, Math.abs(y1 - y0), 14); g.stroke();
      g.fillStyle = "#3a4656"; g.beginPath(); g.ellipse((x0 + x1) / 2, Y(sd * 1.05), (x1 - x0) * 0.18, 14, 0, 0, 7); g.fill();
      g.fillStyle = "rgba(70,64,56,0.8)"; g.fillRect((x0 + x1) / 2 - 12, Y(sd * 1.35) - 3, 24, 6);
    }

    for (const sd of [-1, 1]) {
      g.fillStyle = "#2a3440";
      g.beginPath(); g.moveTo(X(21.0), Y(sd * 0.9)); g.lineTo(X(22.55), Y(sd * 0.82)); g.lineTo(X(22.55), Y(sd * 1.28)); g.lineTo(X(21.2), Y(sd * 1.34)); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(X(19.7), Y(sd * 0.95)); g.lineTo(X(20.8), Y(sd * 0.92)); g.lineTo(X(20.95), Y(sd * 1.3)); g.lineTo(X(19.8), Y(sd * 1.34)); g.closePath(); g.fill();
    }
    g.fillStyle = "#3a3632";
    g.fillRect(X(A.ws.z0) - 14, Y(-A.ws.th1) - 14, X(A.ws.z1) - X(A.ws.z0) + 28, Y(A.ws.th1) - Y(-A.ws.th1) + 28);

    g.fillStyle = "rgba(120,110,96,0.25)"; g.fillRect(X(28.3), 0, W - X(28.3), H);
  });
  skinTexCache.set(key, t); return t;
};
const doorTex = (() => {
  let t: THREE.Texture | null = null;
  return () => t ??= paintTex(512, 1024, (g) => {
    g.fillStyle = "#8e8c86"; g.fillRect(0, 0, 512, 1024);
    mottle(g, 512, 1024, 300, 9, 0.1, 0.06, 18);
    g.strokeStyle = "#c8261e"; g.lineWidth = 34; g.strokeRect(17, 17, 478, 990);
    g.save(); g.translate(256, 470); g.rotate(-Math.PI / 2);
    letters(g, "WHEELS", 0, -112, 118, "#f4efe2", { seed: 3, maxW: 800 });
    letters(g, "IN HERE", 0, 20, 118, "#f4efe2", { seed: 9, maxW: 800 });
    g.restore();

    g.fillStyle = "#f4efe2"; g.beginPath(); g.moveTo(256, 690); g.lineTo(360, 810); g.lineTo(296, 810); g.lineTo(296, 940); g.lineTo(216, 940); g.lineTo(216, 810); g.lineTo(152, 810); g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,30,26,0.5)"; g.lineWidth = 5; g.stroke();
  });
})();

const fuseGeo = (zA: number, zB: number, dr: number, holes: [number, number, number, number][], nz = 150, nt = 72) => {
  const zs = new Set<number>(); for (let i = 0; i <= nz; i++) zs.add(zA + ((zB - zA) * i) / nz);
  const ts = new Set<number>(); for (let j = 0; j <= nt; j++) ts.add(-Math.PI + (2 * Math.PI * j) / nt);
  for (const [z0, z1, t0, t1] of holes) {
    for (const z of [z0, z1]) if (z > zA && z < zB) zs.add(z);
    for (const t of [t0, t1]) ts.add(t);

    for (let k = 1; k < 4; k++) zs.add(z0 + ((z1 - z0) * k) / 4);
  }
  const Z = [...zs].sort((a, b) => a - b), T = [...ts].sort((a, b) => a - b);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const z of Z) for (const t of T) { const p = skinPt(z, t, dr); pos.push(...p); uv.push((z - A.z0) / (A.z1 - A.z0), (t + Math.PI) / (2 * Math.PI)); }
  const nT = T.length;
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < nT - 1; j++) {
    const zm = (Z[i] + Z[i + 1]) / 2, tm = (T[j] + T[j + 1]) / 2;
    if (holes.some(([z0, z1, t0, t1]) => zm > z0 && zm < z1 && tm > t0 && tm < t1)) continue;
    const a = i * nT + j, b = a + 1, c = a + nT, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};

export const wingGeo = (o: { x0: number; y0: number; z0: number; c0: number; x1: number; c1: number; sweep: number; dih: number; t0: number; t1: number; side?: 1 | -1; stations?: number }) => {
  const side = o.side ?? 1, K = 14, S = o.stations ?? 6;
  const foil: [number, number][] = [];
  for (let i = 0; i <= K; i++) { const s = (1 - Math.cos((i / K) * Math.PI)) / 2; foil.push([s, 0.62 * Math.sqrt(Math.max(0, s)) * (1 - s) * 2.2]); }
  for (let i = K - 1; i >= 1; i--) { const s = (1 - Math.cos((i / K) * Math.PI)) / 2; foil.push([s, -0.38 * Math.sqrt(Math.max(0, s)) * (1 - s) * 2.2]); }
  const N = foil.length, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let k = 0; k <= S; k++) {
    const u = k / S, x = lerp(o.x0, o.x1, u), c = lerp(o.c0, o.c1, u), t = lerp(o.t0, o.t1, u);
    const le = o.z0 - (x - o.x0) * Math.tan(o.sweep), y = o.y0 + (x - o.x0) * Math.tan(o.dih);
    for (let i = 0; i < N; i++) { const [s, h] = foil[i]; pos.push(side * x, y + h * t, le - s * c); uv.push(u, i / N); }
  }

  const ux = o.x1, uc = o.c1, ule = o.z0 - (ux - o.x0) * Math.tan(o.sweep), uy = o.y0 + (ux - o.x0) * Math.tan(o.dih);
  const tip = pos.length / 3; pos.push(side * ux, uy, ule - uc * 0.45); uv.push(1, 0.5);
  for (let k = 0; k < S; k++) for (let i = 0; i < N; i++) {
    const a = k * N + i, b = k * N + ((i + 1) % N), c = a + N, d = b + N;
    if (side > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  for (let i = 0; i < N; i++) { const a = S * N + i, b = S * N + ((i + 1) % N); if (side > 0) idx.push(a, b, tip); else idx.push(a, tip, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};

const fairingGeo = () => {
  const F = A.fair, h = F.top - F.yb, rc = 0.7;
  const sh = new THREE.Shape();
  sh.moveTo(-F.a + rc, F.yb); sh.lineTo(F.a - rc, F.yb); sh.quadraticCurveTo(F.a, F.yb, F.a, F.yb + rc); sh.lineTo(F.a * 0.86, F.top); sh.lineTo(-F.a * 0.86, F.top); sh.lineTo(-F.a, F.yb + rc); sh.quadraticCurveTo(-F.a, F.yb, -F.a + rc, F.yb);
  const g = new THREE.ExtrudeGeometry(sh, { depth: F.z1 - F.z0, bevelEnabled: false, steps: 24, curveSegments: 6 });
  g.translate(0, 0, F.z0);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  const mid = (F.z0 + F.z1) / 2, half = (F.z1 - F.z0) / 2, flat = half - 3.2;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), s = clamp((Math.abs(z - mid) - flat) / (half - flat));
    p.setX(i, p.getX(i) * (1 - 0.55 * s * s));
    p.setY(i, F.top - (F.top - p.getY(i)) * (1 - 0.82 * s * s));
  }
  void h; g.computeVertexNormals();
  return g;
};

const podGeo = (r: number, len: number) => {
  const pts: THREE.Vector2[] = [];
  const prof: [number, number][] = [[0.82, 0.5], [0.93, 0.47], [0.99, 0.42], [1.0, 0.3], [0.99, 0.0], [0.94, -0.25], [0.84, -0.42], [0.74, -0.5]];
  for (const [rr, z] of prof) pts.push(new THREE.Vector2(rr * r, z * len));
  const g = new THREE.LatheGeometry(pts.reverse(), 36);
  g.rotateX(Math.PI / 2);
  return g;
};

export type AirlinerRig = {
  root: THREE.Group; body: THREE.Group; skin: THREE.Mesh; skinMat: THREE.MeshToonMaterial; fairing: THREE.Mesh; fairMat: THREE.MeshToonMaterial;
  glass: THREE.Mesh[]; liner: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; fin: THREE.Mesh; finMat: THREE.MeshToonMaterial;
  pods: THREE.Group[]; podLips: THREE.Mesh[]; gear: THREE.Group[]; bogies: THREE.Group[]; tyres: THREE.Mesh[]; noseGear: THREE.Group; doors: THREE.Group[]; noseDoor: THREE.Group;
  slides: THREE.Group[]; ghost: THREE.Group; ghostLegs: THREE.Group[]; xray: { group: THREE.Group; plane: THREE.Mesh; tex: THREE.Texture; frame: THREE.Mesh };
  panel: THREE.Mesh; strobes: THREE.Sprite[]; lights: THREE.Sprite[];
};
export type AirlinerState = {
   gear?: number; noseGear?: number;
   doors?: number; noseDoorK?: number;
   squash?: number; bogie?: number;
   slides?: [number, number, number, number];
   xray?: number;
   ghost?: number;
   spin?: number;
   tail?: string;
   beacon?: number;
};
export const airliner = (paint: AirlinerPaint = {}): AirlinerRig => {
  const P: Required<AirlinerPaint> = { skin: "#e6e0d4", belly: "#a9a59c", cheat: "#d9a21e", tail: "#d9a21e", ...paint };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skinMat = setMat({ map: skinTex(P) }) as THREE.MeshToonMaterial;
  const W = A.ws;
  const holes: [number, number, number, number][] = [[W.z0, W.z1, -W.th1, -W.th0], [W.z0, W.z1, W.th0, W.th1]];
  const skin = inkd(fuseGeo(A.z0, A.z1, 0, holes), skinMat, 0.03, false);
  skin.castShadow = true; body.add(skin);

  const liner = new THREE.Group(); body.add(liner);
  { const lm = toonMat({ color: "#24363a", side: THREE.BackSide });
    const lg = fuseGeo(A.bulk, A.z1 - 0.15, -0.1, [], 40, 48); const l = new THREE.Mesh(lg, lm); liner.add(l);
    const f = fuseAt(A.bulk); const bd = new THREE.Mesh(new THREE.CircleGeometry(f.r - 0.05, 40), toonMat({ color: "#1e2c30" })); bd.position.set(0, f.yc, A.bulk); liner.add(bd);

    const gl = inkd(new THREE.BoxGeometry(3.2, 0.32, 0.9), toonMat({ color: "#2a2e32" }), 0.01); gl.position.set(0, 1.45, 24.4); liner.add(gl);
    const pt = paintTex(512, 128, (g) => { g.fillStyle = "#1c2226"; g.fillRect(0, 0, 512, 128); for (let i = 0; i < 9; i++) { g.fillStyle = "#0e1418"; g.beginPath(); g.arc(40 + i * 54, 64, 22, 0, 7); g.fill(); g.fillStyle = ["#7ad0a0", "#f2b04a", "#e8e0c8"][i % 3]; g.fillRect(36 + i * 54, 50, 8, 18); } });
    const pn = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), new THREE.MeshBasicMaterial({ map: pt })); pn.position.set(0, 1.12, 24.35); pn.rotation.y = Math.PI; liner.add(pn);
  }

  const glass: THREE.Mesh[] = [];
  { const gm = new THREE.MeshBasicMaterial({ color: "#9cc4d8", transparent: true, opacity: 0.16, depthWrite: false });
    for (const [t0, t1] of [[-W.th1, -W.th0], [W.th0, W.th1]]) {
      const pos: number[] = [], idx: number[] = []; const nz = 8, nt = 12;
      for (let i = 0; i <= nz; i++) for (let j = 0; j <= nt; j++) pos.push(...skinPt(lerp(W.z0, W.z1, i / nz), lerp(t0, t1, j / nt), 0.01));
      for (let i = 0; i < nz; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + 1, c = a + nt + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, gm); m.renderOrder = 6; body.add(m); glass.push(m);
    }
    const fm = toonMat({ color: "#3a3632" });
    const post = (pts: V3[], r: number) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); const m = inkd(new THREE.TubeGeometry(c, 24, r, 8, false), fm, 0.008); body.add(m); };
    post([0, 1, 2, 3, 4].map((k) => skinPt(lerp(W.z0, W.z1, k / 4), 0, 0.02)), 0.09);
    for (const sd of [-1, 1]) {
      post([0, 1, 2, 3, 4, 5, 6].map((k) => skinPt(W.z0, sd * lerp(0, W.th1, k / 6), 0.02)), 0.07);
      post([0, 1, 2, 3, 4, 5, 6].map((k) => skinPt(W.z1, sd * lerp(0, W.th1, k / 6), 0.02)), 0.07);
      post([0, 1, 2, 3, 4].map((k) => skinPt(lerp(W.z0, W.z1, k / 4), sd * W.th1, 0.02)), 0.07);
    }
  }

  const fairMat = setMat({ color: P.belly }) as THREE.MeshToonMaterial;
  const fairing = inkd(fairingGeo(), fairMat, 0.022, false); body.add(fairing);

  const wingMat = setMat({ color: "#d9d3c7" });
  const wingL = inkd(wingGeo({ ...A.wing, side: 1 }), wingMat, 0.025, false); body.add(wingL);
  const wingR = inkd(wingGeo({ ...A.wing, side: -1 }), wingMat, 0.025, false); body.add(wingR);

  for (const sd of [-1, 1] as const) {
    const ln = new THREE.Mesh(wingGeo({ ...A.wing, x0: 4, x1: 24, c0: 1.0, c1: 0.5, z0: A.wing.z0 - (4 - A.wing.x0) * Math.tan(A.wing.sweep) - A.wing.c0 * 0.72, t0: A.wing.t0 * 0.9, t1: A.wing.t1 * 1.1, side: sd, stations: 4 }), toonMat({ color: "#c6c0b4" }));
    ln.position.y = 0.012; body.add(ln);
  }
  for (const sd of [-1, 1] as const) { const st = inkd(wingGeo({ x0: 0.8, y0: 1.1, z0: -21.5, c0: 5.4, x1: 10.5, c1: 2.0, sweep: 0.6, dih: 0.12, t0: 0.5, t1: 0.16, side: sd, stations: 3 }), wingMat, 0.018, false); body.add(st); }
  const finMat = setMat({ color: P.tail }) as THREE.MeshToonMaterial;
  const fin = inkd(wingGeo({ x0: 0.5, y0: 0, z0: -18.8, c0: 8.6, x1: 10.5, c1: 3.2, sweep: 0.72, dih: 0, t0: 0.55, t1: 0.2, stations: 3 }), finMat, 0.022, false);
  fin.rotation.z = Math.PI / 2; fin.position.set(0, 1.0, 0); body.add(fin);

  const pods: THREE.Group[] = [], podLips: THREE.Mesh[] = [];
  const podMat = setMat({ color: "#dcd6ca" }), lipMat = toonMat({ color: "#b4b0a8" }), dark = toonMat({ color: "#26282a" });
  for (const sd of [1, -1]) {
    const g = new THREE.Group(); g.position.set(sd * A.pod.x, A.pod.y, A.pod.z); body.add(g); pods.push(g);
    const cowl = inkd(podGeo(A.pod.r, A.pod.len), podMat, 0.022, false); g.add(cowl);
    const lip = inkd(new THREE.TorusGeometry(A.pod.r * 0.86, 0.13, 10, 36), lipMat, 0.012); lip.position.z = A.pod.len * 0.5; g.add(lip); podLips.push(lip);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(A.pod.r * 0.84, 36), dark); fan.position.z = A.pod.len * 0.42; g.add(fan);
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.8, 18), toonMat({ color: "#e8e2d4" })); spin.rotation.x = Math.PI / 2; spin.position.z = A.pod.len * 0.46; g.add(spin);
    const cone = inkd(new THREE.ConeGeometry(0.55, 1.4, 18), toonMat({ color: "#8a847a" }), 0.01); cone.rotation.x = -Math.PI / 2; cone.position.z = -A.pod.len * 0.6; g.add(cone);
    const py = inkd(new THREE.BoxGeometry(0.42, 1.4, 4.2), podMat, 0.012); py.position.set(0, A.pod.r * 0.85, -0.9); py.rotation.x = 0.06; g.add(py);
  }

  const tyreMat = toonMat({ color: "#2a2826" }), strutMat = toonMat({ color: "#c8c6c0" }), hubMat = toonMat({ color: "#e0ddd6" });
  const tyres: THREE.Mesh[] = [];
  const tyre = (r: number, w: number) => { const g = new THREE.Group(); const t = inkd(new THREE.CylinderGeometry(r, r, w, 22), tyreMat, 0.016); t.rotation.z = Math.PI / 2; g.add(t); tyres.push(t); const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, w + 0.02, 16), hubMat); h.rotation.z = Math.PI / 2; g.add(h); return g; };
  const gear: THREE.Group[] = [], bogies: THREE.Group[] = [];
  for (const sd of [1, -1]) {
    const g = new THREE.Group(); g.position.set(sd * A.main.pivot[0], A.main.pivot[1], A.main.pivot[2]); body.add(g); gear.push(g);
    const leg = inkd(new THREE.CylinderGeometry(0.2, 0.24, A.main.leg, 12), strutMat, 0.012); leg.position.y = -A.main.leg / 2; g.add(leg);
    const brace = inkd(new THREE.CylinderGeometry(0.08, 0.08, 2.0, 8), strutMat, 0.008); brace.position.set(-sd * 0.5, -0.9, 0.4); brace.rotation.z = sd * 0.5; g.add(brace);
    const bog = new THREE.Group(); bog.position.y = -A.main.leg; g.add(bog); bogies.push(bog);
    const beam = inkd(new THREE.BoxGeometry(0.24, 0.24, 2 * A.main.bz + 0.4), strutMat, 0.01); bog.add(beam);
    for (const bz of [-A.main.bz, A.main.bz]) for (const tx of [-A.main.tx, A.main.tx]) { const t = tyre(A.main.tyreR, A.main.tyreW); t.position.set(tx, 0, bz); bog.add(t); }
  }
  const noseGear = new THREE.Group(); noseGear.position.set(...A.nose.pivot); body.add(noseGear);
  { const leg = inkd(new THREE.CylinderGeometry(0.15, 0.18, A.nose.leg, 10), strutMat, 0.01); leg.position.y = -A.nose.leg / 2; noseGear.add(leg);
    for (const tx of [-A.nose.tx, A.nose.tx]) { const t = tyre(A.nose.tyreR, A.nose.tyreW); t.position.set(tx, -A.nose.leg, 0); noseGear.add(t); } }

  const doors: THREE.Group[] = [];
  const dm = toonMat({ map: doorTex() }), dEdge = toonMat({ color: "#8e8c86" });
  for (const sd of [1, -1]) {
    const D = A.door, w = D.x1 - D.x0, len = D.z1 - D.z0;
    const g = new THREE.Group(); g.position.set(sd * D.x1, A.fair.yb - 0.005, (D.z0 + D.z1) / 2); body.add(g); doors.push(g);
    const p = inkd(new THREE.BoxGeometry(w, 0.07, len), dEdge, 0.01); p.position.x = -sd * w / 2; g.add(p);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, len - 0.02), dm); under.rotation.x = Math.PI / 2; under.rotation.z = sd > 0 ? Math.PI : 0; under.position.set(-sd * w / 2, -0.04, 0); g.add(under);
  }
  const noseDoor = new THREE.Group();
  { const N = A.noseDoor, len = N.z1 - N.z0, fy = fuseAt((N.z0 + N.z1) / 2);
    noseDoor.position.set(N.w / 2, fy.yc - fy.r - 0.005, (N.z0 + N.z1) / 2); body.add(noseDoor);
    const p = inkd(new THREE.BoxGeometry(N.w, 0.06, len), dEdge, 0.008); p.position.x = -N.w / 2; noseDoor.add(p);
    const t = paintTex(256, 512, (g) => { g.fillStyle = "#8e8c86"; g.fillRect(0, 0, 256, 512); g.strokeStyle = "#c8261e"; g.lineWidth = 26; g.strokeRect(13, 13, 230, 486); });
    const u = new THREE.Mesh(new THREE.PlaneGeometry(N.w - 0.02, len - 0.02), toonMat({ map: t })); u.rotation.x = Math.PI / 2; u.position.set(-N.w / 2, -0.035, 0); noseDoor.add(u); }

  const slides: THREE.Group[] = [];
  const yel = toonMat({ color: "#f2c21e" }), yel2 = toonMat({ color: "#e0a810" });
  for (const d of [A.doors[0], A.doors[0], A.doors[1], A.doors[1]].map((z, i) => [z, i % 2 ? -1 : 1] as const)) {
    const [z, sd] = d; const g = new THREE.Group(); g.position.set(sd * (A.R - 0.05) * Math.sin(1.25), A.sillY, z); body.add(g); slides.push(g);
    const inner = new THREE.Group(); inner.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(inner);
    const L = 6.2;
    const bed = inkd(new THREE.BoxGeometry(1.5, 0.18, L), yel2, 0.012); bed.position.set(0, 0, L / 2); inner.add(bed);
    for (const sx of [-0.8, 0.8]) { const tb = inkd(new THREE.CylinderGeometry(0.22, 0.22, L, 12), yel, 0.012); tb.rotation.x = Math.PI / 2; tb.position.set(sx, 0.16, L / 2); inner.add(tb); }
    inner.userData.len = L; g.userData.inner = inner; g.visible = false;
  }

  const ghost = new THREE.Group(); body.add(ghost); ghost.visible = false;
  const gm = new THREE.MeshBasicMaterial({ color: "#7ef2c4", transparent: true, opacity: 0.75, depthWrite: false, wireframe: true });
  const gs = new THREE.MeshBasicMaterial({ color: "#7ef2c4", transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending });
  const ghostLegs: THREE.Group[] = [];
  for (const [p, len, nose] of [[[A.main.pivot[0], A.main.pivot[1], A.main.pivot[2]], A.main.leg, false], [[-A.main.pivot[0], A.main.pivot[1], A.main.pivot[2]], A.main.leg, false], [A.nose.pivot, A.nose.leg, true]] as const) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); ghost.add(g); ghostLegs.push(g); g.userData.nose = nose; g.userData.side = Math.sign(p[0]);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, len, 8, 3), gs); leg.position.y = -len / 2; g.add(leg);
    const legW = new THREE.Mesh(leg.geometry, gm); legW.position.copy(leg.position); g.add(legW);
    const nT = nose ? 2 : 4;
    for (let i = 0; i < nT; i++) { const r = nose ? A.nose.tyreR : A.main.tyreR, tg = new THREE.CylinderGeometry(r, r, 0.4, 16, 1); const tx = (i % 2 ? 1 : -1) * (nose ? A.nose.tx : A.main.tx), tz = nose ? 0 : (i < 2 ? -1 : 1) * A.main.bz;
      for (const m of [gs, gm]) { const t = new THREE.Mesh(tg, m); t.rotation.z = Math.PI / 2; t.position.set(tx, -len, tz); g.add(t); } }
  }

  const xrayTex = paintTex(2048, 512, (g) => xrayPaint(g, 2048, 512));
  xrayTex.wrapS = THREE.ClampToEdgeWrapping;
  const xg = new THREE.Group(); body.add(xg); xg.visible = false;
  const xplane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: xrayTex, transparent: false }));
  xplane.rotation.x = -Math.PI / 2; xg.add(xplane);
  const xframe = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.0, 4, 1), new THREE.MeshBasicMaterial({ color: "#ffd060" })); xframe.visible = false; xg.add(xframe);

  const lights = [glowSprite("#ff3a2a", 1.2), glowSprite("#3aff6a", 1.2), glowSprite("#ffffff", 1.0)];
  lights[0].position.set(A.wing.x1 + 0.2, A.wing.y0 + (A.wing.x1 - A.wing.x0) * Math.tan(A.wing.dih), A.wing.z0 - (A.wing.x1 - A.wing.x0) * Math.tan(A.wing.sweep) - 1.2);
  lights[1].position.copy(lights[0].position).setX(-lights[0].position.x);
  lights[2].position.set(0, 0.4, A.z0 + 0.4);
  const strobes = [glowSprite("#ff4a3a", 1.6), glowSprite("#ff4a3a", 1.6)];
  strobes[0].position.set(0, A.fair.yb - 0.15, -9); strobes[1].position.set(0, A.R + 0.15, -4);
  for (const s of [...lights, ...strobes]) body.add(s);
  const rig: AirlinerRig = { root, body, skin, skinMat, fairing, fairMat, glass, liner, wingL, wingR, fin, finMat, pods, podLips, gear, bogies, tyres, noseGear, doors, noseDoor, slides, ghost, ghostLegs,
    xray: { group: xg, plane: xplane, tex: xrayTex, frame: xframe }, panel: skin, strobes, lights };
  rig.root.userData.tail = P.tail;
  poseAirliner(rig, {});
  return rig;
};

const xrayPaint = (g: G2, W: number, H: number) => {
  g.fillStyle = "#1e2a3a"; g.fillRect(0, 0, W, H);
  const bays = 7, bw = W / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bw;
    const gr = g.createLinearGradient(x0, 0, x0, H); gr.addColorStop(0, "#2c3c52"); gr.addColorStop(1, "#18222e"); g.fillStyle = gr; g.fillRect(x0 + 10, 30, bw - 20, H - 60);
    g.strokeStyle = "#8ab4d8"; g.lineWidth = 10; g.strokeRect(x0 + 10, 30, bw - 20, H - 60);

    g.fillStyle = "#4a6a8a"; g.fillRect(x0 + bw - 22, 30, 18, H - 60);
    for (let k = 0; k < 3; k++) { g.fillStyle = "#1e2a3a"; g.beginPath(); g.arc(x0 + bw - 13, 110 + k * 140, 22, 0, 7); g.fill(); }
    g.fillStyle = "#6a8aa8"; g.beginPath(); g.arc(x0 + bw * 0.5, H - 90, 26, 0, 7); g.fill(); g.strokeStyle = "#9ac0e0"; g.lineWidth = 5; g.stroke();
    g.strokeStyle = "#5a7a9a"; g.lineWidth = 8; g.beginPath(); g.moveTo(x0 + 20, H - 70); g.lineTo(x0 + bw - 30, H - 70); g.stroke();
  }

  const x0 = (bays - 1) * bw;
  const pg = g.createLinearGradient(0, H - 150, 0, H - 30); pg.addColorStop(0, "#ffcc4a"); pg.addColorStop(1, "#d8861a");
  g.fillStyle = pg; g.beginPath(); g.ellipse(x0 + bw * 0.5, H - 70, bw * 0.4, 46, 0, 0, 7); g.fill();
  g.strokeStyle = "rgba(255,240,180,0.8)"; g.lineWidth = 4; g.beginPath(); g.ellipse(x0 + bw * 0.45, H - 74, bw * 0.22, 18, 0, 0, 7); g.stroke();
  g.fillStyle = "#f4efe2"; g.beginPath(); g.ellipse(x0 + bw * 0.62, H - 84, 34, 18, 0.3, 0, 7); g.fill(); g.strokeStyle = "#2b2420"; g.lineWidth = 5; g.stroke();
  g.strokeStyle = "#f4efe2"; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + bw - 40, 60); g.lineTo(x0 + bw - 40, H - 40); g.stroke();
  for (const [lab, y] of [["F", 80], ["E", H - 70]] as const) { g.beginPath(); g.moveTo(x0 + bw - 58, y); g.lineTo(x0 + bw - 40, y); g.stroke(); letters(g, lab, x0 + bw - 84, y, 64, "#ffe9a8", { seed: 5 }); }
};

export const poseAirliner = (R: AirlinerRig, s: AirlinerState) => {
  const k = clamp(s.gear ?? 0, -0.2, 1.2), kn = clamp(s.noseGear ?? s.gear ?? 0, -0.2, 1.2);
  const d = clamp(s.doors ?? (k > 0.001 ? 1 : 0), 0, 1.15), dn = clamp(s.noseDoorK ?? (kn > 0.001 ? 1 : 0), 0, 1.15);
  R.gear.forEach((g, i) => { const sd = i === 0 ? 1 : -1; g.rotation.z = -sd * (Math.PI / 2) * (1 - k); g.visible = k > 0.003; });
  R.bogies.forEach((b) => { b.rotation.z = 0; b.rotation.x = s.bogie ?? 0; b.scale.set(1, 1 - 0.18 * (s.squash ?? 0), 1); });
  R.noseGear.rotation.x = -(Math.PI / 2) * (1 - kn); R.noseGear.visible = kn > 0.003;
  R.tyres.forEach((t) => (t.rotation.x = s.spin ?? 0));
  R.doors.forEach((g, i) => { const sd = i === 0 ? 1 : -1; g.rotation.z = sd * 1.45 * d; });
  R.noseDoor.rotation.z = 1.4 * dn;
  (s.slides ?? [0, 0, 0, 0]).forEach((v, i) => {
    const g = R.slides[i], inner = g.userData.inner as THREE.Group; g.visible = v > 0.01;
    inner.scale.set(clamp(v * 1.2, 0.2, 1), clamp(v * 1.3, 0.2, 1), Math.max(0.02, v));
    inner.rotation.x = lerp(1.25, 0.6, clamp(v));
  });
  R.ghost.visible = (s.ghost ?? -1) >= 0;
  if (R.ghost.visible) R.ghostLegs.forEach((g) => { const gk = clamp(s.ghost!); if (g.userData.nose) g.rotation.x = -(Math.PI / 2) * (1 - gk); else g.rotation.z = -(g.userData.side as number) * (Math.PI / 2) * (1 - gk); });
  R.fairMat.transparent = R.ghost.visible; R.fairMat.opacity = R.ghost.visible ? 0.35 : 1; R.fairMat.depthWrite = !R.ghost.visible;
  R.finMat.color.set(s.tail ?? (R.root.userData.tail as string));
  const xr = s.xray ?? -1; R.xray.group.visible = xr >= 0;
  if (xr >= 0) {

    const w = A.wing, span = 6.2, x = lerp(w.x1 - 1.2 - span / 2, w.x0 + 4.6 + span / 2, clamp(xr));
    const le = w.z0 - (x - w.x0) * Math.tan(w.sweep), c = lerp(w.c0, w.c1, (x - w.x0) / (w.x1 - w.x0));
    const y = w.y0 + (x - w.x0) * Math.tan(w.dih) + lerp(w.t0, w.t1, (x - w.x0) / (w.x1 - w.x0)) * 0.5 + 0.03;
    R.xray.group.position.set(x, y, le - c * 0.52); R.xray.group.rotation.set(0, -w.sweep * 0.55, -w.dih);
    R.xray.plane.scale.set(span, c * 0.62, 1);

    const u0 = (w.x1 - (x + span / 2)) / (w.x1 - w.x0 - 4.0), u1 = (w.x1 - (x - span / 2)) / (w.x1 - w.x0 - 4.0);
    R.xray.tex.repeat.set(Math.max(0.05, u1 - u0), 1); R.xray.tex.offset.set(clamp(u0, 0, 1), 0);
  }
  const b = s.beacon ?? 0; R.strobes.forEach((st) => { st.visible = b > 0.05; st.material.opacity = b; });
};

export const placeAirliner = (R: AirlinerRig, at: V3, yaw = 0, pitch = 0, roll = 0) => {
  R.root.position.set(...at); R.root.rotation.order = "YXZ"; R.root.rotation.set(-pitch, yaw, -roll);
};

export type FighterRig = { root: THREE.Group; burner: THREE.Sprite; canopy: THREE.Mesh };
export const fighterJet = (): FighterRig => {
  const root = new THREE.Group(), grey = setMat({ color: "#b8bec4" }), dgrey = toonMat({ color: "#8a9096" });
  const prof: [number, number][] = [[0, 7.5], [0.35, 6.2], [0.7, 4.4], [0.95, 2.4], [1.0, 0], [0.98, -3.5], [0.8, -6.2], [0.65, -6.8]];
  const body = inkd(new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)).reverse(), 20).rotateX(Math.PI / 2), grey, 0.02, false);
  body.scale.set(1, 0.9, 1); root.add(body);
  for (const sd of [1, -1] as const) {
    const w = inkd(wingGeo({ x0: 0.5, y0: -0.2, z0: 1.8, c0: 6.0, x1: 5.2, c1: 1.4, sweep: 0.75, dih: -0.03, t0: 0.32, t1: 0.1, side: sd, stations: 2 }), grey, 0.014, false); root.add(w);
    const st = inkd(wingGeo({ x0: 0.5, y0: -0.1, z0: -4.6, c0: 2.6, x1: 2.9, c1: 1.0, sweep: 0.7, dih: 0, t0: 0.18, t1: 0.06, side: sd, stations: 2 }), grey, 0.01, false); root.add(st);
    const intake = inkd(new THREE.BoxGeometry(0.6, 0.8, 3.2), dgrey, 0.01); intake.position.set(sd * 0.95, -0.25, 1.6); root.add(intake);
  }
  const fin = inkd(wingGeo({ x0: 0.4, y0: 0, z0: -2.8, c0: 3.6, x1: 3.6, c1: 1.2, sweep: 0.8, dih: 0, t0: 0.22, t1: 0.08, stations: 2 }), grey, 0.012, false); fin.rotation.z = Math.PI / 2; root.add(fin);
  const cg = new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2); cg.scale(0.55, 0.62, 1.9);
  const canopy = inkd(cg, toonMat({ color: "#3a5468" }), 0.01); canopy.position.set(0, 0.62, 3.0); root.add(canopy);
  const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 1.2), new THREE.MeshBasicMaterial({ color: "#d8ecf6", transparent: true, opacity: 0.6 })); glint.position.set(0.22, 1.18, 3.2); glint.rotation.set(-Math.PI / 2 + 0.3, 0, 0.3); root.add(glint);
  const noz = inkd(new THREE.CylinderGeometry(0.62, 0.55, 0.8, 16, 1, true), dgrey, 0.01); noz.rotation.x = Math.PI / 2; noz.position.z = -6.9; root.add(noz);
  const burner = glowSprite("#ff9a3a", 2.6); burner.position.z = -7.6; root.add(burner);
  return { root, burner, canopy };
};
