import * as THREE from "three";
import { V3, hash } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, rivets, hazard, plateSeam, signTex, grain, G2 } from "./canvas";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);

export const mbox = (w: number, h: number, d: number) => {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.getAttribute("uv") as THREE.BufferAttribute;
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]); }
  return g;
};
const flipWinding = (g: THREE.BufferGeometry) => {
  if (g.index) { const a = g.index.array as Uint16Array | Uint32Array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } g.index.needsUpdate = true; return; }
  for (const name of Object.keys(g.attributes)) {
    const at = g.getAttribute(name) as THREE.BufferAttribute, n = at.itemSize, arr = at.array as Float32Array;
    for (let t = 0; t < at.count; t += 3) for (let c = 0; c < n; c++) { const i1 = (t + 1) * n + c, i2 = (t + 2) * n + c, tmp = arr[i1]; arr[i1] = arr[i2]; arr[i2] = tmp; }
    at.needsUpdate = true;
  }
};

export const plateGeo = (outer: [number, number][], holes: [number, number][][], t: number, o: V3, eu: V3, ev: V3, en: V3) => {
  const sh = new THREE.Shape(outer.map(([u, v]) => new THREE.Vector2(u, v)));
  for (const h of holes) sh.holes.push(new THREE.Path(h.map(([u, v]) => new THREE.Vector2(u, v))));
  const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 4 });
  const M = new THREE.Matrix4().makeBasis(v3(eu), v3(ev), v3(en)).setPosition(v3(o));
  g.applyMatrix4(M);
  if (M.determinant() < 0) flipWinding(g);
  g.computeVertexNormals();
  return g;
};
const rect = (u0: number, v0: number, u1: number, v1: number): [number, number][] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const KHAKI = "#c6ae76", RUST = "#c8642a";
let khakiCache: THREE.Texture | null = null;

export const khakiTex = () => khakiCache ??= paintTex(1024, 1024, (g) => {
  g.fillStyle = KHAKI; g.fillRect(0, 0, 1024, 1024);
  strokes(g, 1024, 1024, 220, 7, "rgba(255,240,200,0.10)", 160, 10, 0, 0.08);
  strokes(g, 1024, 1024, 160, 9, "rgba(110,86,46,0.10)", 140, 9, 0, 0.08);
  mottle(g, 1024, 1024, 700, 3, 0.1, 0.07, 22, "96,74,40");
  for (const p of [0, 512]) { plateSeam(g, p, 0, p, 1024, 6); plateSeam(g, 0, p, 1024, p, 6); }
  for (const p of [18, 494, 530]) { rivets(g, 20, 1004, p, 46, 6); }
  for (let i = 0; i < 26; i++) { const x = hash(i * 3.1) * 1024, y = hash(i * 5.7) * 900; const gr = g.createLinearGradient(x, y, x, y + 160); gr.addColorStop(0, "rgba(120,70,30,0.22)"); gr.addColorStop(1, "rgba(120,70,30,0)"); g.fillStyle = gr; g.fillRect(x - 3, y, 6 + hash(i) * 6, 160); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(255,246,220,0.3)"; g.lineWidth = 1.5; const x = hash(i * 7.3) * 1024, y = hash(i * 1.9) * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + hash(i) * 50, y + (hash(i * 2) - 0.5) * 20); g.stroke(); }
}, [0.5, 0.5]);
const skirtTexCache = new Map<string, THREE.Texture>();

const skirtTex = (lenM: number, hM: number) => {
  const key = `${lenM}x${hM}`;
  const hit = skirtTexCache.get(key); if (hit) return hit;
  const W = Math.round(lenM * 220), H = Math.round(hM * 220);
  const t = paintTex(W, H, (g) => {
    g.fillStyle = "#c4ab72"; g.fillRect(0, 0, W, H);
    strokes(g, W, H, Math.round(W / 6), 21, "rgba(255,240,200,0.12)", 90, 6, 0, 0.06);
    hazard(g, 0, H * 0.2, W, H * 0.6, 110, 0.46, RUST);
    g.fillStyle = "#a08a58"; g.fillRect(0, 0, W, H * 0.17); g.fillRect(0, H * 0.83, W, H * 0.17);
    g.strokeStyle = "rgba(60,44,24,0.7)"; g.lineWidth = 4; for (const y of [H * 0.17, H * 0.83]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    rivets(g, 14, W - 14, H * 0.085, 40, 5.5); rivets(g, 14, W - 14, H * 0.915, 40, 5.5);
    mottle(g, W, H, Math.round(W * 0.6), 5, 0.12, 0.06, 14, "90,66,36");
    const gr = g.createLinearGradient(0, H * 0.55, 0, H); gr.addColorStop(0, "rgba(96,72,44,0)"); gr.addColorStop(1, "rgba(96,72,44,0.5)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#4a3525"; g.lineWidth = 7; g.strokeRect(3, 3, W - 6, H - 6);
  });
  skirtTexCache.set(key, t); return t;
};
const chromeTex = () => paintTex(64, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, "#8e979e"); gr.addColorStop(0.3, "#e8eef2"); gr.addColorStop(0.42, "#ffffff"); gr.addColorStop(0.55, "#c4ccd2"); gr.addColorStop(1, "#6e767c");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  g.fillStyle = "rgba(90,60,30,0.25)"; for (let i = 0; i < 10; i++) g.fillRect(0, 200 + i * 5, 64, 2);
});
const gaugeTex = () => paintTex(256, 256, (g) => {
  g.fillStyle = "#3a3428"; g.fillRect(0, 0, 256, 256);
  g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fillStyle = "#f3ead2"; g.fill(); g.lineWidth = 14; g.strokeStyle = "#2a2420"; g.stroke();
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.8 + (i / 8) * 1.4); g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 74, 128 + Math.sin(a) * 74); g.lineWidth = 7; g.stroke(); }
  g.beginPath(); g.arc(128, 128, 92, Math.PI * 1.85, Math.PI * 2.2); g.lineWidth = 12; g.strokeStyle = "#d8452e"; g.stroke();
  g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(-0.6) * 84, 128 + Math.sin(-0.6) * 84); g.lineWidth = 8; g.strokeStyle = "#d8452e"; g.stroke();
  g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fillStyle = "#2a2420"; g.fill();
});
const streakTex = () => paintTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineCap = "round";
  g.lineWidth = 16; g.beginPath(); g.moveTo(40, 200); g.lineTo(150, 50); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(92, 222); g.lineTo(196, 80); g.stroke();
});
const decalTex = (kind: "dent" | "blast" | "crease") => paintTex(256, kind === "blast" ? 128 : 256, (g) => {
  const W = 256, H = kind === "blast" ? 128 : 256;
  g.clearRect(0, 0, W, H);
  if (kind === "dent") {
    g.fillStyle = "rgba(70,52,28,0.55)"; g.beginPath(); g.ellipse(128, 136, 90, 62, 0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,240,206,0.45)"; g.beginPath(); g.ellipse(112, 116, 74, 46, 0.2, Math.PI * 1.1, Math.PI * 1.9); g.lineTo(112, 116); g.fill();
    g.strokeStyle = "rgba(60,40,20,0.7)"; g.lineWidth = 5; g.beginPath(); g.ellipse(128, 136, 90, 62, 0.2, 0.2, 2.6); g.stroke();
  } else if (kind === "blast") {
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "rgba(200,200,196,0)"); gr.addColorStop(0.15, "rgba(206,206,200,0.95)"); gr.addColorStop(0.85, "rgba(196,196,190,0.95)"); gr.addColorStop(1, "rgba(200,200,196,0)");
    g.fillStyle = gr; g.fillRect(0, 10, W, H - 20);
    g.globalCompositeOperation = "source-atop";
    strokes(g, W, H, 140, 31, "rgba(250,250,248,0.6)", 60, 2, 0, 0.05); strokes(g, W, H, 120, 37, "rgba(120,110,96,0.35)", 50, 2, 0, 0.05);
    grain(g, W, H, 300, 41, ["rgba(150,110,60,0.6)", "rgba(110,90,60,0.5)"], 2.2);
    g.globalCompositeOperation = "source-over";
  } else {
    g.strokeStyle = "rgba(60,40,22,0.8)"; g.lineWidth = 7; g.beginPath(); g.moveTo(10, 150); g.quadraticCurveTo(100, 110, 246, 128); g.stroke();
    g.strokeStyle = "rgba(255,240,206,0.6)"; g.lineWidth = 4; g.beginPath(); g.moveTo(12, 140); g.quadraticCurveTo(100, 100, 244, 118); g.stroke();
  }
});

export const TRUCK = {
  len: 7.2, halfW: 1.46, sill: 0.82, shoulder: 2.38, roof: 3.02, roofHalfW: 1.08, rear: -3.5, noseBot: 3.72, noseTop: 3.3, wsTop: 2.6,
  wheelR: 0.62, wheelX: 1.2, wheelZ: 2.4,
  skirtH: 0.95, skirtUp: 0.74, skirtX: 1.6, skirtLen: 6.7, frontZ: 3.86, rearZ: -3.62,
  spikeX: 1.78, spikeZ: 3.2, spikeR: 0.085,

  seatDriver: [0.66, 0.86, 1.72] as V3, seatPassenger: [-0.66, 0.86, 1.72] as V3,

  winZ: [1.0, 2.62] as [number, number], winY: [1.46, 2.3] as [number, number],
  doorZ: [0.92, 2.78] as [number, number], doorY: [0.94, 2.34] as [number, number],
  leverPivot: [-1.04, 1.2, 2.34] as V3, leverLen: 0.62,
};
export type TruckState = {

  skirts?: [number, number, number, number];

  spikes?: [number, number, number, number];
  door?: number;
  hatch?: number;
  mast?: boolean;
  lever?: number;
  lever2?: number;
  lights?: number;
  hazard?: number;
  tail?: number;
  lot?: boolean;
  sold?: number;
  wheelSpin?: number;
  rock?: [number, number];
};
export type TruckRig = {
  root: THREE.Group; body: THREE.Group; hull: THREE.Mesh[]; skirts: THREE.Group[]; spikes: THREE.Group[]; door: THREE.Group; hatch: THREE.Group;
  mast: THREE.Group; stub: THREE.Group; lever: THREE.Group; lever2: THREE.Group; wheels: THREE.Group[]; heads: THREE.MeshBasicMaterial; haz: THREE.MeshBasicMaterial;
  tail: THREE.MeshBasicMaterial; lot: THREE.Group; sold: THREE.Group; interior: THREE.Group; glass: THREE.Mesh[];

  streaks: THREE.Mesh[];

  wipers: THREE.Mesh[];

  pts: { leverHandle: () => THREE.Vector3; lever2Handle: () => THREE.Vector3; wheel: V3; strap: V3; slate: V3; note: V3; signOnWs: V3 };
  slate: THREE.Group; note: THREE.Group; strapMesh: THREE.Mesh;
};
const darkSteel = () => toonMat({ color: "#4e5052" });
const rubber = () => toonMat({ color: "#2c2824" });
const glassMat = () => new THREE.MeshBasicMaterial({ color: "#9cc4ae", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });

const mastModel = () => {
  const g = new THREE.Group(), m = darkSteel(), w = toonMat({ color: "#e6e2d6" });
  const pole = inkd(new THREE.CylinderGeometry(0.035, 0.05, 1.6, 10), m, 0.008); pole.position.y = 0.8; g.add(pole);
  const hub = inkd(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), m, 0.006); hub.position.y = 1.66; g.add(hub);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, arm = inkd(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), m, 0.004);
    arm.rotation.z = Math.PI / 2; arm.position.set(Math.cos(a) * 0.17, 1.68, Math.sin(a) * 0.17); arm.rotation.y = -a; g.add(arm);
    const cup = inkd(new THREE.SphereGeometry(0.07, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), w, 0.006); cup.rotation.x = Math.PI / 2; cup.rotation.z = a; cup.position.set(Math.cos(a) * 0.34, 1.68, Math.sin(a) * 0.34); g.add(cup);
  }
  const vane = inkd(mbox(0.5, 0.18, 0.02), w, 0.006); vane.position.set(0, 1.35, -0.2); g.add(vane);
  const bx = inkd(mbox(0.22, 0.18, 0.16), toonMat({ color: "#d8d2c0" }), 0.006); bx.position.set(0, 1.05, 0.05); g.add(bx);
  return g;
};
const stubModel = () => {
  const g = new THREE.Group(), m = darkSteel();
  const pts = [new THREE.Vector2(0.05, 0), new THREE.Vector2(0.045, 0.22), new THREE.Vector2(0.03, 0.3), new THREE.Vector2(0.0, 0.26)];
  const s = inkd(new THREE.LatheGeometry(pts, 7), m, 0.008); g.add(s);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(0.1, 0.32, 0.05), new THREE.Vector3(0.16, 0.22, 0.1)]), 8, 0.008, 4), toonMat({ color: "#c8452e" })); g.add(wire);
  return g;
};
const leverModel = (col: string, tag: string | null) => {
  const g = new THREE.Group();
  const rod = inkd(new THREE.CylinderGeometry(0.022, 0.028, TRUCK.leverLen, 10), toonMat({ color: "#5a5a5e" }), 0.006); rod.position.y = TRUCK.leverLen / 2; g.add(rod);
  const knob = inkd(new THREE.SphereGeometry(0.075, 16, 12), toonMat({ color: col }), 0.01); knob.position.y = TRUCK.leverLen; knob.scale.set(1, 1.25, 1); g.add(knob);
  const base = inkd(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12), darkSteel(), 0.006); g.add(base);
  if (tag) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), new THREE.MeshBasicMaterial({ map: signTex([tag], 0.34, 0.13, { kind: "board", bg: "#f4ecd2", fg: "#b8261e", border: "#2b2420", seed: tag.length }), side: THREE.DoubleSide }));
    t.position.set(0, TRUCK.leverLen * 0.62, 0.035); g.add(t);
    const t2 = t.clone(); t2.rotation.y = Math.PI; t2.position.z = -0.035; g.add(t2);
  }
  return g;
};

export const armoredTruck = (): TruckRig => {
  const T = TRUCK, root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const hullMat = setMat({ map: khakiTex() });
  const hull: THREE.Mesh[] = [];
  const addHull = (geo: THREE.BufferGeometry, w = 0.016) => { const m = inkd(geo, hullMat, w); body.add(m); hull.push(m); return m; };
  const t = 0.08, W = T.halfW, Wr = T.roofHalfW;

  addHull(plateGeo(rect(-W, T.rear, W, T.noseBot), [], t, [0, T.sill, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0]), 0.012);

  const sideOutline = (sg: 1 | -1): [number, number][] => [[sg * -T.rear, T.sill], [sg * -T.noseBot, T.sill], [sg * -T.noseTop, T.shoulder], [sg * -T.rear, T.shoulder]];
  const porthole = (sg: 1 | -1) => rect(sg * 1.75, 1.7, sg * 1.05, 2.18).map(([u, v]) => [u, v] as [number, number]);
  addHull(plateGeo(sideOutline(-1), [rect(T.winZ[0], T.winY[0], T.winZ[1], T.winY[1]), rect(-1.75, 1.7, -1.05, 2.18)], t, [-W + t, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]));
  addHull(plateGeo(sideOutline(1), [rect(-T.doorZ[1], T.doorY[0], -T.doorZ[0], T.doorY[1]), porthole(1)], t, [W - t, 0, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0]));

  const sl = Math.hypot(W - Wr, T.roof - T.shoulder), ev = (W - Wr) / sl, eh = (T.roof - T.shoulder) / sl;
  addHull(plateGeo([[-T.rear, 0], [-T.noseTop, 0], [-T.wsTop, sl], [-T.rear, sl]], [], t, [W - 0.04, T.shoulder, 0], [0, 0, -1], [-ev, eh, 0], [eh, ev, 0]));
  addHull(plateGeo([[T.rear, 0], [T.noseTop, 0], [T.wsTop, sl], [T.rear, sl]], [], t, [-W + 0.04, T.shoulder, 0], [0, 0, 1], [ev, eh, 0], [-eh, ev, 0]));

  addHull(plateGeo(rect(-Wr, -T.wsTop, Wr, -T.rear), [rect(-0.36, 0.1, 0.36, 0.82)], t, [0, T.roof, 0], [1, 0, 0], [0, 0, -1], [0, 1, 0]));

  addHull(plateGeo([[-W, T.sill], [W, T.sill], [W, T.shoulder], [Wr, T.roof], [-Wr, T.roof], [-W, T.shoulder]], [], t, [0, 0, T.rear], [-1, 0, 0], [0, 1, 0], [0, 0, -1]));

  const wl = Math.hypot(T.noseTop - T.wsTop, T.roof - T.shoulder), wy = (T.roof - T.shoulder) / wl, wz = (T.wsTop - T.noseTop) / wl;
  const panes: [number, number][][] = [[[-1.16, 0.14], [-0.07, 0.14], [-0.07, wl - 0.13], [-0.88, wl - 0.13]], [[0.07, 0.14], [1.16, 0.14], [0.88, wl - 0.13], [0.07, wl - 0.13]]];
  addHull(plateGeo([[-W, 0], [W, 0], [Wr, wl], [-Wr, wl]], panes, t, [0, T.shoulder, T.noseTop], [1, 0, 0], [0, wy, wz], [0, -wz, wy]));
  const nl = Math.hypot(T.noseBot - T.noseTop, T.shoulder - T.sill), ny = (T.shoulder - T.sill) / nl, nz = (T.noseTop - T.noseBot) / nl;
  const nose = addHull(plateGeo(rect(-W, 0, W, nl), [], t, [0, T.sill, T.noseBot], [1, 0, 0], [0, ny, nz], [0, -nz, ny]));
  void nose;

  const glass: THREE.Mesh[] = [], streaks: THREE.Mesh[] = [];
  const gm = glassMat(), sm = new THREE.MeshBasicMaterial({ map: streakTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.9 });
  const pane = (w: number, h: number, pos: V3, rot: V3, basis?: [V3, V3, V3]) => {
    const g = new THREE.Group(); g.position.set(...pos);
    if (basis) g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(basis[0]), v3(basis[1]), v3(basis[2]))); else g.rotation.set(rot[0], rot[1], rot[2], "YXZ");
    const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), gm); a.renderOrder = 5; g.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, h * 0.8), sm); b.position.set(-w * 0.12, 0, 0.003); b.renderOrder = 6; g.add(b); streaks.push(b);
    glass.push(a); return g;
  };
  body.add(pane(T.winZ[1] - T.winZ[0], T.winY[1] - T.winY[0], [-W + 0.03, (T.winY[0] + T.winY[1]) / 2, (T.winZ[0] + T.winZ[1]) / 2], [0, -Math.PI / 2, 0]));
  body.add(pane(0.7, 0.48, [-W + 0.03, 1.94, -1.4], [0, -Math.PI / 2, 0]), pane(0.7, 0.48, [W - 0.03, 1.94, -1.4], [0, Math.PI / 2, 0]));
  for (const sd of [-1, 1]) body.add(pane(0.98, wl - 0.3, [sd * 0.6, T.shoulder + wy * wl / 2 - wz * 0.03, T.noseTop + wz * wl / 2 + wy * 0.03], [0, 0, 0], [[1, 0, 0], [0, wy, wz], [0, -wz, wy]]));

  const heads = new THREE.MeshBasicMaterial({ color: "#b8b49c" }), haz = new THREE.MeshBasicMaterial({ color: "#8a6a2a" }), tail = new THREE.MeshBasicMaterial({ color: "#5a1a14" });
  for (const sd of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), heads); hl.position.set(sd * 0.92, 1.42, T.noseBot - (1.42 - T.sill) * (T.noseBot - T.noseTop) / (T.shoulder - T.sill) + 0.012); hl.rotation.x = -Math.atan2(T.noseBot - T.noseTop, T.shoulder - T.sill); body.add(hl);
    const rim = inkd(new THREE.TorusGeometry(0.18, 0.03, 8, 24), darkSteel(), 0.006); rim.position.copy(hl.position); rim.rotation.copy(hl.rotation); body.add(rim);
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), tail); tl.position.set(sd * 1.2, 1.3, T.rear - 0.085); tl.rotation.y = Math.PI; body.add(tl);
    const hz = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), haz); hz.position.set(sd * 1.2, 1.62, T.rear - 0.086); hz.rotation.y = Math.PI; body.add(hz);
    const hz2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), haz); hz2.position.set(sd * 0.9, T.roof + 0.1, -3.3); body.add(hz2);
  }
  for (let i = 0; i < 5; i++) { const bar = inkd(mbox(1.3, 0.05, 0.05), darkSteel(), 0.005); bar.position.set(0, 1.0 + i * 0.12, T.noseBot - (0.18 + i * 0.12) * (T.noseBot - T.noseTop) / (T.shoulder - T.sill) + 0.04); body.add(bar); }
  const bull = inkd(mbox(2.8, 0.14, 0.14), darkSteel(), 0.008); bull.position.set(0, 0.92, T.noseBot + 0.08); body.add(bull);

  const tur = new THREE.Group(); tur.position.set(0, T.roof, 1.55); body.add(tur);
  const tc = inkd(new THREE.CylinderGeometry(0.46, 0.52, 0.32, 20), hullMat, 0.012); tc.position.y = 0.16; tur.add(tc);
  const td = inkd(new THREE.SphereGeometry(0.46, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), hullMat, 0.012); td.position.y = 0.32; td.scale.y = 0.7; tur.add(td);
  const slit = new THREE.Mesh(mbox(0.42, 0.11, 0.06), toonMat({ color: "#26302c" })); slit.position.set(0, 0.42, 0.42); slit.rotation.x = 0.35; tur.add(slit);
  const mast = mastModel(); mast.position.set(0.55, T.roof, -2.7); body.add(mast);
  const stub = stubModel(); stub.position.copy(mast.position); body.add(stub);

  const hatch = new THREE.Group(); hatch.position.set(0, T.roof + 0.08, -0.08); body.add(hatch);
  const hp = inkd(mbox(0.8, 0.07, 0.8), hullMat, 0.01); hp.position.set(0, 0.035, -0.4); hatch.add(hp);
  const hh = inkd(mbox(0.3, 0.06, 0.06), darkSteel(), 0.005); hh.position.set(0, 0.1, -0.62); hatch.add(hh);

  const door = new THREE.Group(); door.position.set(W, 0, T.doorZ[1]); body.add(door);
  const dw = T.doorZ[1] - T.doorZ[0], dg = plateGeo(rect(0, T.doorY[0] + 0.02, dw - 0.02, T.doorY[1] - 0.02), [rect(0.18, T.winY[0] - 0.02, dw - 0.18, T.winY[1] - 0.04)], t, [-t, 0, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0]);
  const dm = inkd(dg, hullMat, 0.016); door.add(dm); hull.push(dm);
  door.add(pane(dw - 0.38, T.winY[1] - T.winY[0] - 0.04, [-t / 2, (T.winY[0] + T.winY[1]) / 2 - 0.02, -dw / 2], [0, Math.PI / 2, 0]));
  const handle = inkd(mbox(0.05, 0.06, 0.24), darkSteel(), 0.005); handle.position.set(0.03, 1.34, -dw + 0.3); door.add(handle);
  const strapMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1, 2.05, -0.55), new THREE.Vector3(-0.17, 1.86, -0.8), new THREE.Vector3(-0.1, 1.78, -1.05)]), 12, 0.03, 6), toonMat({ color: "#3a3430" }));
  door.add(strapMesh);

  const skirts: THREE.Group[] = [];
  const skirt = (len: number, pos: V3, rotY: number) => {
    const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY;
    const m = inkd(new THREE.BoxGeometry(0.07, T.skirtH, len), setMat({ map: skirtTex(len, T.skirtH) }), 0.014); m.position.y = T.skirtH / 2; g.add(m);

    const rams: THREE.Mesh[] = [];
    for (const z of [-len * 0.35, len * 0.35]) { const ram = inkd(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), toonMat({ color: "#d8dde0" }), 0.004); ram.position.set(0, T.skirtH + 0.01, z); ram.scale.y = 0.02; g.add(ram); rams.push(ram); }
    g.userData.rams = rams;
    body.add(g); skirts.push(g); return g;
  };
  skirt(T.skirtLen, [-T.skirtX, T.skirtUp, -0.05], 0);
  skirt(T.skirtLen, [T.skirtX, T.skirtUp, -0.05], 0);
  skirt(3.1, [0, T.skirtUp, T.frontZ], Math.PI / 2);
  skirt(3.1, [0, T.skirtUp, T.rearZ], Math.PI / 2);

  const spikes: THREE.Group[] = [];
  const chrome = toonMat({ map: chromeTex() });
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
    const g = new THREE.Group(); g.position.set(sx * T.spikeX, 0.95, sz * T.spikeZ); body.add(g);
    const sleeve = inkd(mbox(0.26, 0.62, 0.26), darkSteel(), 0.01); sleeve.position.y = 0.31; g.add(sleeve);
    const br = inkd(mbox(0.34, 0.12, 0.12), darkSteel(), 0.006); br.position.set(-sx * 0.2, 0.5, 0); g.add(br);
    const rod = new THREE.Group(); g.add(rod);
    const ram = inkd(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 12), darkSteel(), 0.008); ram.position.y = 1.1; g.add(ram);
    const rm = inkd(new THREE.CylinderGeometry(T.spikeR, T.spikeR, 2.0, 16), chrome, 0.008); rm.position.y = 0.85; rod.add(rm);
    const tip = inkd(new THREE.ConeGeometry(T.spikeR, 0.26, 16), chrome, 0.008); tip.rotation.x = Math.PI; tip.position.y = -0.28; rod.add(tip);
    spikes.push(g);
  }

  const wheels: THREE.Group[] = [];
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
    const g = new THREE.Group(); g.position.set(sx * T.wheelX, T.wheelR, sz * T.wheelZ); root.add(g);
    const tyre = inkd(new THREE.CylinderGeometry(T.wheelR, T.wheelR, 0.44, 24), rubber(), 0.012); tyre.rotation.z = Math.PI / 2; g.add(tyre);
    const hub = inkd(new THREE.CylinderGeometry(0.3, 0.3, 0.46, 16), toonMat({ color: "#8a7a52" }), 0.008); hub.rotation.z = Math.PI / 2; g.add(hub);
    for (let i = 0; i < 6; i++) { const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6), darkSteel()); lug.rotation.z = Math.PI / 2; const a = (i / 6) * Math.PI * 2; lug.position.set(0, Math.cos(a) * 0.18, Math.sin(a) * 0.18); g.add(lug); }
    wheels.push(g);
  }

  const interior = new THREE.Group(); body.add(interior);
  const seatMat = toonMat({ color: "#3e3a36" }), dash = toonMat({ color: "#5a5040" });
  for (const sd of [-1, 1]) {
    const cush = inkd(mbox(0.62, 0.16, 0.56), seatMat, 0.008); cush.position.set(sd * 0.66, 1.07, 1.66); interior.add(cush);
    const back = inkd(mbox(0.62, 0.86, 0.14), seatMat, 0.008); back.position.set(sd * 0.66, 1.52, 1.3); back.rotation.x = -0.14; interior.add(back);
    const base = inkd(mbox(0.4, 0.2, 0.4), darkSteel(), 0.006); base.position.set(sd * 0.66, 0.98, 1.66); interior.add(base);
  }
  const dsh = inkd(mbox(2.8, 0.44, 0.5), dash, 0.01); dsh.position.set(0, 1.62, 2.86); interior.add(dsh);
  const gm2 = new THREE.MeshBasicMaterial({ map: gaugeTex() });
  for (const [x, r] of [[0.42, 0.11], [0.72, 0.13], [1.0, 0.1], [-0.2, 0.09], [-0.42, 0.09]] as const) { const gg = new THREE.Mesh(new THREE.CircleGeometry(r, 24), gm2); gg.position.set(x, 1.72, 2.605); gg.rotation.y = Math.PI; interior.add(gg); }
  const col = inkd(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), darkSteel(), 0.005); col.position.set(0.66, 1.6, 2.56); col.rotation.x = 1.0; interior.add(col);
  const wheel = inkd(new THREE.TorusGeometry(0.22, 0.03, 8, 28), toonMat({ color: "#2e2a28" }), 0.006); wheel.position.set(0.66, 1.7, 2.38); wheel.rotation.x = -0.7; interior.add(wheel);
  const lever = leverModel("#d8302a", "SKIRTS"); lever.position.set(...TRUCK.leverPivot); interior.add(lever);
  const lever2 = leverModel("#f2c22a", "SPIKES"); lever2.position.set(TRUCK.leverPivot[0] + 0.2, TRUCK.leverPivot[1], TRUCK.leverPivot[2] - 0.08); interior.add(lever2);
  const lbox = inkd(mbox(0.5, 0.34, 0.4), dash, 0.008); lbox.position.set(TRUCK.leverPivot[0] + 0.12, TRUCK.leverPivot[1] - 0.17, TRUCK.leverPivot[2]); interior.add(lbox);
  const slate = new THREE.Group(); slate.position.set(0.0, 1.88, 2.74); slate.rotation.set(-0.5, Math.PI, 0); interior.add(slate);
  { const sb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.02), new THREE.MeshBasicMaterial({ map: signTex(["SCENE ONE", "TAKE ONE", "DIR: YOU"], 0.42, 0.3, { kind: "board", bg: "#2a2a2e", fg: "#f2efe6", border: "#f2efe6", sub: 0.82, seed: 9 }) }));
    slate.add(sb); ink(sb, 0.006);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.025), new THREE.MeshBasicMaterial({ map: paintTex(128, 20, (g: G2) => { g.fillStyle = "#f2efe6"; g.fillRect(0, 0, 128, 20); g.fillStyle = "#1e1e22"; for (let x = -10; x < 128; x += 24) { g.beginPath(); g.moveTo(x, 20); g.lineTo(x + 12, 20); g.lineTo(x + 22, 0); g.lineTo(x + 10, 0); g.fill(); } }) }));
    top.position.y = 0.19; top.rotation.z = 0.12; slate.add(top); }
  const note = new THREE.Group(); note.position.set(0.95, 1.95, 2.62); note.rotation.set(-0.15, Math.PI, 0.08); interior.add(note);
  { const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.2), new THREE.MeshBasicMaterial({ map: signTex(["DON'T", "OPEN", "DOOR"], 0.22, 0.2, { kind: "sticky", fg: "#2a2420", border: null, seed: 4 }), side: THREE.DoubleSide })); note.add(nm); }
  const thermos = inkd(new THREE.CylinderGeometry(0.07, 0.07, 0.32, 12), toonMat({ color: "#3e7a5a" }), 0.006); thermos.position.set(-0.1, 1.06, 1.85); thermos.rotation.z = Math.PI / 2; interior.add(thermos);

  for (const [x, y, z, w, h, d, c] of [[-0.8, 1.1, -1.0, 0.7, 0.4, 0.6, "#3a4448"], [0.7, 1.1, -1.4, 0.8, 0.45, 0.7, "#5a4a32"], [0.0, 1.05, -2.4, 1.4, 0.3, 0.7, "#2e3236"]] as const) { const b = inkd(mbox(w, h, d), toonMat({ color: c }), 0.006); b.position.set(x, y, z); interior.add(b); }

  const lot = new THREE.Group(); body.add(lot);
  const dent = new THREE.MeshBasicMaterial({ map: decalTex("dent"), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  for (const [x, y, z, s, ry] of [[W + 0.012, 1.3, -1.0, 0.5, Math.PI / 2], [W + 0.012, 1.9, -2.6, 0.36, Math.PI / 2], [-W - 0.012, 1.15, -2.2, 0.45, -Math.PI / 2], [0.6, 1.5, T.rear - 0.09, 0.4, Math.PI]] as const) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.8), dent); d.position.set(x, y, z); d.rotation.y = ry; lot.add(d);
  }
  const blast = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.9), new THREE.MeshBasicMaterial({ map: decalTex("blast"), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  blast.position.set(W + 0.013, 1.25, -0.2); blast.rotation.y = Math.PI / 2; lot.add(blast);
  const crease = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.5), new THREE.MeshBasicMaterial({ map: decalTex("crease"), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  crease.position.set(0.02, 1.25, -0.95); crease.rotation.y = Math.PI / 2; door.add(crease);
  const straw = toonMat({ color: "#e8c25a" });
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.32 + hash(i) * 0.25, 4), straw); const a = (i / 14) * Math.PI * 2; s.position.set(Math.cos(a) * 0.5, T.roof + 0.06, 1.55 + Math.sin(a) * 0.5); s.rotation.set((hash(i * 3) - 0.5) * 2.2, 0, (hash(i * 5) - 0.5) * 2.2); lot.add(s); }

  const wsN = new THREE.Vector3(0, -wz, wy), wsP = (u: number, v: number) => new THREE.Vector3(u, T.shoulder + wy * v, T.noseTop + wz * v).addScaledVector(wsN, t + 0.012);
  const signOn = wsP(-0.6, 0.4);
  const fs = new THREE.Group(); fs.position.copy(signOn); fs.lookAt(signOn.clone().add(wsN)); lot.add(fs);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.52), new THREE.MeshBasicMaterial({ map: signTex(["FOR SALE.", "USED ONCE.", "SOME WIND DAMAGE."], 0.86, 0.52, { kind: "cardboard", fg: "#2a2018", border: null, sub: 0.62, seed: 12 }) }));
  fs.add(card);
  const wiper = inkd(mbox(0.9, 0.035, 0.035), darkSteel(), 0.004); wiper.position.copy(wsP(-0.55, 0.2)); wiper.rotation.copy(fs.rotation); wiper.rotateZ(0.12); body.add(wiper);
  const wiper2 = wiper.clone(); wiper2.position.copy(wsP(0.55, 0.2)); body.add(wiper2);
  const wipers = [wiper, wiper2];
  const sold = new THREE.Group(); fs.add(sold);
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.34), new THREE.MeshBasicMaterial({ map: signTex(["SOLD"], 0.8, 0.34, { kind: "board", bg: "#d8261e", fg: "#fff6e8", border: "#2b1a14", seed: 5 }) }));
  sb.position.z = 0.012; sb.rotation.z = -0.08; sold.add(sb);
  const rig: TruckRig = {
    root, body, hull, skirts, spikes, door, hatch, mast, stub, lever, lever2, wheels, heads, haz, tail, lot, sold, interior, glass, streaks, wipers, slate, note, strapMesh,
    pts: {
      leverHandle: () => lever.localToWorld(new THREE.Vector3(0, TRUCK.leverLen, 0)),
      lever2Handle: () => lever2.localToWorld(new THREE.Vector3(0, TRUCK.leverLen, 0)),
      wheel: [0.66, 1.7, 2.38], strap: [W - 0.17, 1.86, T.doorZ[1] - 0.8], slate: [0, 1.88, 2.74], note: [0.95, 1.95, 2.62], signOnWs: [signOn.x, signOn.y, signOn.z],
    },
  };
  poseTruck(rig, {});
  return rig;
};
const ink = (m: THREE.Mesh, w: number) => { const h = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: "#2b2420", side: THREE.BackSide })); h.scale.setScalar(1 + w * 6); m.add(h); };

export const poseTruck = (R: TruckRig, s: TruckState) => {
  const T = TRUCK, sk = s.skirts ?? [0, 0, 0, 0];
  R.skirts.forEach((g, i) => {
    g.position.y = T.skirtUp + (-0.02 - T.skirtUp) * sk[i];
    const len = Math.max(0.02, T.skirtUp + 0.02 - g.position.y);
    for (const r of (g.userData.rams as THREE.Mesh[] | undefined) ?? []) { r.scale.y = len; r.position.y = T.skirtH + len / 2; r.visible = len > 0.04; }
  });
  const sp = s.spikes ?? [0, 0, 0, 0];
  R.spikes.forEach((g, i) => { (g.children[2] as THREE.Group).position.y = -1.32 * sp[i]; });
  R.door.rotation.y = -(s.door ?? 0);
  R.hatch.rotation.x = s.hatch ?? 0;
  R.mast.visible = s.mast ?? true; R.stub.visible = !(s.mast ?? true);
  R.lever.rotation.x = 0.35 - 1.1 * (s.lever ?? 0);
  R.lever2.rotation.x = 0.35 - 1.1 * (s.lever2 ?? 0);
  R.heads.color.set(s.lights ? new THREE.Color("#b8b49c").lerp(new THREE.Color("#fff2b0"), s.lights) : "#b8b49c");
  R.haz.color.set(new THREE.Color("#8a6a2a").lerp(new THREE.Color("#ffc23a"), s.hazard ?? 0));
  R.tail.color.set(new THREE.Color("#5a1a14").lerp(new THREE.Color("#ff3a2a"), s.tail ?? 0));
  R.lot.visible = !!s.lot;
  R.sold.visible = (s.sold ?? 0) > 0;
  R.sold.position.x = (1 - Math.min(1, s.sold ?? 0)) * 0.9;
  R.wheels.forEach((w) => (w.rotation.x = s.wheelSpin ?? 0));
  R.body.rotation.set(s.rock?.[1] ?? 0, 0, s.rock?.[0] ?? 0);
  R.body.position.y = 0;
};

export const truckInterior = (R: TruckRig, on: boolean) => { for (const m of R.hull) m.castShadow = !on; R.hatch.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = !on; }); };

export const WAGON = { len: 5.0, halfW: 0.98, sill: 0.34, belt: 1.0, roof: 1.5, wheelR: 0.36, wheelX: 0.86, wheelZ: 1.62, seatFront: 0.35, seatRear: -0.75 };
export type WagonState = { doors?: [number, number, number, number]; tarp?: number; wheelSpin?: number; tail?: number; heads?: number; bounce?: number; rock?: [number, number] };
export type WagonRig = { root: THREE.Group; body: THREE.Group; doors: THREE.Group[]; tarp: THREE.Mesh; wheels: THREE.Group[]; tail: THREE.MeshBasicMaterial; heads: THREE.MeshBasicMaterial; hubcaps: THREE.Mesh[] };
const MINT = "#9fd6bd";
const woodTex = () => paintTex(512, 128, (g) => {
  g.fillStyle = "#9a6a3c"; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(${i % 2 ? "70,44,22" : "190,140,86"},0.35)`; g.lineWidth = 2 + hash(i) * 3; g.beginPath(); const y = 8 + i * 8.5; g.moveTo(0, y); g.bezierCurveTo(170, y + 6 * hash(i * 2), 340, y - 6 * hash(i * 3), 512, y); g.stroke(); }
  g.strokeStyle = "#e8dcbc"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
  g.strokeStyle = "#4a3525"; g.lineWidth = 3; g.strokeRect(0, 0, 512, 128);
});
const plateTex = () => signTex(["YOURS"], 0.52, 0.16, { kind: "plate", bg: "#f6f0da", fg: "#1e3a6e", border: "#1e3a6e", seed: 7 });
export const stationWagon = (): WagonRig => {
  const Wg = WAGON, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const paint = setMat({ color: MINT }), white = toonMat({ color: "#eeeadf" }), chrome = toonMat({ color: "#d6dade" }), dark = toonMat({ color: "#2c2a28" });
  const W = Wg.halfW, L2 = Wg.len / 2;

  const lower = inkd(new THREE.BoxGeometry(2 * W, Wg.belt - Wg.sill, Wg.len, 1, 1, 1), paint, 0.012); lower.position.y = (Wg.belt + Wg.sill) / 2; body.add(lower);
  const hood = inkd(new THREE.BoxGeometry(2 * W - 0.04, 0.08, 1.3), paint, 0.008); hood.position.set(0, Wg.belt + 0.03, L2 - 0.65); body.add(hood);
  const woodM = toonMat({ map: woodTex() });
  for (const sd of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.34), woodM); p.position.set(sd * (W + 0.006), 0.7, -1.86); p.rotation.y = sd * Math.PI / 2; body.add(p); }

  const cabinZ0 = -L2 + 0.3, cabinZ1 = 0.75;
  const roof = inkd(new THREE.BoxGeometry(2 * W - 0.1, 0.07, cabinZ1 - cabinZ0 + 0.1), white, 0.01); roof.position.set(0, Wg.roof, (cabinZ0 + cabinZ1) / 2 - 0.05); body.add(roof);
  for (const sd of [-1, 1]) for (const z of [cabinZ1 - 0.12, -0.2, -1.2, cabinZ0 + 0.05]) {
    const p = inkd(new THREE.BoxGeometry(0.07, Wg.roof - Wg.belt, 0.08), white, 0.005); p.position.set(sd * (W - 0.06), (Wg.roof + Wg.belt) / 2, z); if (z > 0.5) p.rotation.x = 0.35; body.add(p);
  }
  const gls = new THREE.MeshBasicMaterial({ color: "#a8d0e0", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  for (const sd of [-1, 1]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(cabinZ1 - cabinZ0, Wg.roof - Wg.belt), gls); g.position.set(sd * (W - 0.06), (Wg.roof + Wg.belt) / 2, (cabinZ0 + cabinZ1) / 2); g.rotation.y = Math.PI / 2; g.renderOrder = 5; body.add(g); }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2 * W - 0.14, 0.56), gls); ws.position.set(0, (Wg.roof + Wg.belt) / 2, cabinZ1 + 0.05); ws.rotation.x = -0.35; ws.renderOrder = 5; body.add(ws);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(2 * W - 0.14, 0.48), gls); rw.position.set(0, (Wg.roof + Wg.belt) / 2, cabinZ0); rw.renderOrder = 5; body.add(rw);

  const seat = toonMat({ color: "#c8a878" });
  for (const z of [Wg.seatFront, Wg.seatRear]) { const s = inkd(mbox(2 * W - 0.2, 0.14, 0.5), seat, 0.006); s.position.set(0, 0.62, z - 0.1); body.add(s); const b = inkd(mbox(2 * W - 0.2, 0.5, 0.1), seat, 0.006); b.position.set(0, 0.92, z - 0.38); body.add(b); }
  const dsh = inkd(mbox(2 * W - 0.1, 0.18, 0.3), toonMat({ color: "#6a8a7c" }), 0.006); dsh.position.set(0, 1.02, cabinZ1 - 0.1); body.add(dsh);
  const whl = inkd(new THREE.TorusGeometry(0.17, 0.025, 6, 20), dark, 0.004); whl.position.set(0.45, 1.05, cabinZ1 - 0.3); whl.rotation.x = -0.9; body.add(whl);

  for (const z of [L2 + 0.04, -L2 - 0.04]) { const b = inkd(mbox(2 * W + 0.06, 0.12, 0.1), chrome, 0.008); b.position.set(0, 0.42, z); body.add(b); }
  const grille = inkd(mbox(1.2, 0.26, 0.04), chrome, 0.006); grille.position.set(0, 0.74, L2 + 0.01); body.add(grille);
  const heads = new THREE.MeshBasicMaterial({ color: "#d8d4bc" }), tail = new THREE.MeshBasicMaterial({ color: "#6a1a14" });
  for (const sd of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), heads); h.position.set(sd * 0.72, 0.74, L2 + 0.012); body.add(h);
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.3), tail); tl.position.set(sd * 0.86, 0.72, -L2 - 0.012); tl.rotation.y = Math.PI; body.add(tl);
  }
  const pm = new THREE.MeshBasicMaterial({ map: plateTex() });
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.16), pm); pf.position.set(0, 0.56, L2 + 0.1); body.add(pf);
  const pr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.16), pm); pr.position.set(0, 0.6, -L2 - 0.1); pr.rotation.y = Math.PI; body.add(pr);

  const doors: THREE.Group[] = [];
  for (const [sd, z0, z1] of [[1, 0.72, -0.25], [1, -0.3, -1.25], [-1, 0.72, -0.25], [-1, -0.3, -1.25]] as const) {
    const g = new THREE.Group(); g.position.set(sd * (W + 0.01), 0, z0); body.add(g);
    const pnl = inkd(mbox(0.05, Wg.belt - Wg.sill - 0.04, z0 - z1), paint, 0.006); pnl.position.set(0, (Wg.belt + Wg.sill) / 2, -(z0 - z1) / 2); g.add(pnl);
    const hdl = new THREE.Mesh(mbox(0.03, 0.04, 0.14), chrome); hdl.position.set(sd * 0.03, 0.9, -(z0 - z1) + 0.2); g.add(hdl);
    const wp = new THREE.Mesh(new THREE.PlaneGeometry(z0 - z1 - 0.08, 0.34), woodM); wp.position.set(sd * 0.03, 0.7, -(z0 - z1) / 2); wp.rotation.y = sd * Math.PI / 2; g.add(wp);
    doors.push(g);
  }

  const rack = inkd(mbox(1.6, 0.04, 2.2), dark, 0.004); rack.position.set(0, Wg.roof + 0.06, -0.6); body.add(rack);
  const tg = new THREE.SphereGeometry(1, 20, 12); tg.scale(0.78, 0.3, 1.05);
  const tarp = inkd(tg, setMat({ color: "#5e7aa0" }), 0.01); tarp.position.set(0, Wg.roof + 0.2, -0.6); body.add(tarp);
  for (const z of [-1.2, -0.6, 0.0]) { const rope = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 4, 24, Math.PI), toonMat({ color: "#d8c090" })); rope.position.set(0, Wg.roof + 0.1, z); rope.scale.set(1.25, 0.55, 1); body.add(rope); }

  const wheels: THREE.Group[] = [], hubcaps: THREE.Mesh[] = [];
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
    const g = new THREE.Group(); g.position.set(sx * Wg.wheelX, Wg.wheelR, sz * Wg.wheelZ); root.add(g);
    const ty = inkd(new THREE.CylinderGeometry(Wg.wheelR, Wg.wheelR, 0.26, 20), dark, 0.008); ty.rotation.z = Math.PI / 2; g.add(ty);
    const hc = inkd(new THREE.CylinderGeometry(0.2, 0.22, 0.28, 18), chrome, 0.005); hc.rotation.z = Math.PI / 2; g.add(hc); hubcaps.push(hc);
    wheels.push(g);
  }
  const rig = { root, body, doors, tarp, wheels, tail, heads, hubcaps };
  poseWagon(rig, {});
  return rig;
};
export const poseWagon = (R: WagonRig, s: WagonState) => {
  const d = s.doors ?? [0, 0, 0, 0];
  R.doors.forEach((g, i) => { g.rotation.y = (i < 2 ? -1 : 1) * d[i]; });
  R.tarp.scale.set(1 + 0.12 * (s.tarp ?? 0), 1 + 0.9 * (s.tarp ?? 0), 1 + 0.05 * (s.tarp ?? 0));
  R.tarp.position.y = WAGON.roof + 0.2 + 0.2 * (s.tarp ?? 0);
  R.wheels.forEach((w) => (w.rotation.x = s.wheelSpin ?? 0));
  R.tail.color.set(new THREE.Color("#6a1a14").lerp(new THREE.Color("#ff3a2a"), s.tail ?? 0));
  R.heads.color.set(new THREE.Color("#d8d4bc").lerp(new THREE.Color("#fff6c0"), s.heads ?? 0));
  R.body.position.y = s.bounce ?? 0;
  R.body.rotation.set(s.rock?.[1] ?? 0, 0, s.rock?.[0] ?? 0);
};
