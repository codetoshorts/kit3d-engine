import * as THREE from "three";
import { V3, hash } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, grain, signTex } from "./canvas";
import { mbox } from "./vehicle";
import { debrisPiece } from "./weather";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);

export const fieldTex = (seed = 1, gold = "#c8a24a") => paintTex(1024, 1024, (g) => {
  g.fillStyle = gold; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? "rgba(150,110,40,0.22)" : "rgba(255,230,150,0.14)"; g.fillRect(0, i * 32, 1024, 16); }
  strokes(g, 1024, 1024, 1400, seed, "rgba(255,236,160,0.22)", 26, 3, -1.45, 0.25);
  strokes(g, 1024, 1024, 1200, seed + 5, "rgba(120,86,30,0.22)", 22, 3, -1.6, 0.25);
  mottle(g, 1024, 1024, 500, seed, 0.12, 0.08, 60, "110,80,30", "255,240,180");
});
export const fieldGround = (size = 3000, rep = 220, gold?: string) => {
  const t = fieldTex(1, gold); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), setMat({ map: t }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.name = "field";
  return m;
};
const roadTex = (seed = 2) => paintTex(512, 1024, (g) => {
  g.fillStyle = "#a88a62"; g.fillRect(0, 0, 512, 1024);
  strokes(g, 512, 1024, 300, seed, "rgba(255,236,200,0.16)", 120, 8, Math.PI / 2, 0.08);
  for (const x of [150, 362]) { g.fillStyle = "rgba(96,70,44,0.42)"; g.fillRect(x - 28, 0, 56, 1024); g.fillStyle = "rgba(255,236,200,0.18)"; g.fillRect(x - 34, 0, 6, 1024); }
  g.fillStyle = "rgba(120,140,70,0.5)"; g.fillRect(246, 0, 20, 1024);
  grain(g, 512, 1024, 2600, seed, ["rgba(80,60,40,0.55)", "rgba(230,214,180,0.6)", "rgba(140,120,96,0.6)"], 3);
  for (let i = 0; i < 6; i++) { const x = 80 + hash(i * 3.1) * 350, y = hash(i * 5.3) * 1024; g.fillStyle = "rgba(90,104,110,0.65)"; g.beginPath(); g.ellipse(x, y, 40 + hash(i) * 40, 16 + hash(i * 2) * 14, 0, 0, 7); g.fill(); g.fillStyle = "rgba(220,230,226,0.4)"; g.beginPath(); g.ellipse(x - 10, y - 4, 22, 5, 0, 0, 7); g.fill(); }
  for (const x of [0, 512]) { g.fillStyle = "rgba(110,130,60,0.7)"; g.fillRect(x - 40, 0, 80, 1024); }
  mottle(g, 512, 1024, 300, seed, 0.12, 0.06, 30, "90,66,40");
});

export const dirtRoad = (len = 600, w = 6.5, tile = 14) => {
  const t = roadTex(); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, len / tile);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), setMat({ map: t }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true; m.name = "road";
  const verge = new THREE.Mesh(new THREE.PlaneGeometry(w + 4.5, len), setMat({ color: "#8a8a48" })); verge.rotation.x = -Math.PI / 2; verge.position.y = 0.006; verge.receiveShadow = true;
  const g = new THREE.Group(); g.add(verge, m); return g;
};

const tuftGeo = () => {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + hash(i) * 0.6, r = 0.12 + hash(i * 3) * 0.12, h = 0.85 + hash(i * 5) * 0.3, lean = 0.08 + hash(i * 7) * 0.1;
    const st = new THREE.CylinderGeometry(0.006, 0.011, h, 4); st.translate(0, h / 2, 0); st.rotateZ(lean); st.rotateY(a); st.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    const hd = new THREE.SphereGeometry(1, 6, 4); hd.scale(0.026, 0.085, 0.026); hd.translate(0, h + 0.06, 0); hd.rotateZ(lean); hd.rotateY(a); hd.translate(Math.cos(a) * r, 0, Math.sin(a) * r);
    parts.push(st.toNonIndexed(), hd.toNonIndexed());
  }
  for (const p of parts) p.deleteAttribute("uv");
  const g = mergeGeometries(parts)!; g.computeVertexNormals(); return g;
};
export type WheatRig = { mesh: THREE.InstancedMesh; update: (t: number, wind: number, dir?: [number, number], gust?: number) => void };

export const wheat = (o: { x: [number, number]; z: [number, number]; n: number; skip?: (x: number, z: number) => boolean; seed?: number; scale?: number }) => {
  const geo = tuftGeo(), mat = toonMat({ color: "#ffffff" });
  const ps: { x: number; z: number; s: number; r: number; k: number }[] = [];
  for (let i = 0; ps.length < o.n && i < o.n * 4; i++) {
    const x = o.x[0] + hash(i * 1.37 + (o.seed ?? 1)) * (o.x[1] - o.x[0]), z = o.z[0] + hash(i * 2.71 + (o.seed ?? 1)) * (o.z[1] - o.z[0]);
    if (o.skip?.(x, z)) continue;
    ps.push({ x, z, s: (0.85 + hash(i * 4.3) * 0.4) * (o.scale ?? 1), r: hash(i * 5.9) * Math.PI * 2, k: hash(i * 7.7) });
  }
  const mesh = new THREE.InstancedMesh(geo, mat, ps.length); mesh.castShadow = false; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const golds = ["#d8b050", "#e2c066", "#c89a3e", "#ecca74", "#b88c38"].map((c) => new THREE.Color(c));
  ps.forEach((p, i) => mesh.setColorAt(i, golds[Math.floor(p.k * golds.length)]));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), ax = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const update = (t: number, wind: number, dir: [number, number] = [1, 0], gust = 0.25) => {
    const dl = Math.hypot(dir[0], dir[1]) || 1; ax.set(dir[1] / dl, 0, -dir[0] / dl);
    ps.forEach((p, i) => {
      const fl = Math.sin(t * (3 + p.k * 3) + p.x * 0.4 + p.z * 0.3) * gust * (0.3 + wind);
      q.setFromAxisAngle(ax, Math.min(1.45, (wind * 1.3 + fl * 0.4) * (0.8 + 0.4 * p.k))); qy.setFromAxisAngle(Y, p.r); q.multiply(qy);
      P.set(p.x, 0, p.z); S.setScalar(p.s); M.compose(P, q, S); mesh.setMatrixAt(i, M);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0, 0.1);
  return { mesh, update } as WheatRig;
};

export type FenceRig = { group: THREE.Group; posts: THREE.Group[]; wires: THREE.Mesh[]; xs: number[]; update: (lift: (i: number, z: number) => number, t?: number) => void };

export const fence = (o: { x: number; z0: number; z1: number; step?: number; seed?: number }) => {
  const group = new THREE.Group(), posts: THREE.Group[] = [], xs: number[] = [], step = o.step ?? 3.2;
  const pm = toonMat({ color: "#7a5a3a" });
  for (let z = o.z0; z <= o.z1; z += step) {
    const g = new THREE.Group(); g.position.set(o.x + (hash(z) - 0.5) * 0.15, 0, z);
    const p = inkd(mbox(0.12, 1.3, 0.12), pm, 0.006); p.position.y = 0.6; p.rotation.z = (hash(z * 3) - 0.5) * 0.08; g.add(p);
    group.add(g); posts.push(g); xs.push(z);
  }
  const wm = toonMat({ color: "#5a5652" }), wires: THREE.Mesh[] = [];
  for (let i = 0; i < posts.length - 1; i++) for (const y of [0.45, 0.8, 1.12]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 3), wm); w.userData = { i, y }; group.add(w); wires.push(w);
  }
  const A = new THREE.Vector3(), B = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const update = (lift: (i: number, z: number) => number, t = 0) => {
    posts.forEach((g, i) => {
      const k = lift(i, xs[i]);
      g.position.y = k * (2 + 6 * k); g.rotation.set(k * (1.2 + hash(i) * 2) + k * t * 3, k * hash(i * 2) * 3, k * (hash(i * 3) - 0.5) * 3);
    });
    for (const w of wires) {
      const { i, y } = w.userData as { i: number; y: number };
      const a = posts[i], b = posts[i + 1];
      A.set(0, y, 0).applyMatrix4(a.matrix.compose(a.position, a.quaternion.setFromEuler(a.rotation), a.scale)); B.set(0, y, 0).applyMatrix4(b.matrix.compose(b.position, b.quaternion.setFromEuler(b.rotation), b.scale));
      w.position.copy(A).lerp(B, 0.5); w.scale.set(1, A.distanceTo(B), 1); w.quaternion.setFromUnitVectors(up, B.clone().sub(A).normalize());
      w.visible = lift(i, xs[i]) < 0.05 && lift(i + 1, xs[i + 1]) < 0.05;
    }
  };
  update(() => 0);
  return { group, posts, wires, xs, update } as FenceRig;
};

export type PowerRig = { group: THREE.Group; poles: THREE.Group[]; update: (lean: number, t?: number) => void };
export const powerLine = (o: { x: number; z0: number; z1: number; step?: number; h?: number }) => {
  const group = new THREE.Group(), poles: THREE.Group[] = [], step = o.step ?? 46, h = o.h ?? 9;
  const wood = toonMat({ color: "#6a4e34" }), ins = toonMat({ color: "#e6e0d2" });
  for (let z = o.z0; z <= o.z1; z += step) {
    const g = new THREE.Group(); g.position.set(o.x, 0, z);
    const p = inkd(new THREE.CylinderGeometry(0.13, 0.18, h, 8), wood, 0.012); p.position.y = h / 2; g.add(p);
    const arm = inkd(mbox(2.6, 0.16, 0.16), wood, 0.01); arm.position.y = h - 0.6; g.add(arm);
    for (const x of [-1.1, 0, 1.1]) { const i2 = inkd(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 8), ins, 0.006); i2.position.set(x, h - 0.4, 0); g.add(i2); }
    group.add(g); poles.push(g);
  }
  const wm = toonMat({ color: "#2e2a28" });
  const wires: { m: THREE.Mesh; i: number; x: number }[] = [];
  for (let i = 0; i < poles.length - 1; i++) for (const x of [-1.1, 0, 1.1]) { const m = new THREE.Mesh(new THREE.BufferGeometry(), wm); group.add(m); wires.push({ m, i, x }); }
  const update = (lean: number, t = 0) => {
    poles.forEach((g, i) => { g.rotation.x = -lean * (0.8 + 0.4 * hash(i)) - Math.sin(t * 3 + i) * 0.02 * lean; });
    for (const w of wires) {
      const a = poles[w.i], b = poles[w.i + 1];
      a.updateMatrix(); b.updateMatrix();
      const A = new THREE.Vector3(w.x, h - 0.3, 0).applyMatrix4(a.matrix), B = new THREE.Vector3(w.x, h - 0.3, 0).applyMatrix4(b.matrix);
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(A.clone().lerp(B, u).add(new THREE.Vector3(Math.sin(t * 4 + w.i) * lean * 0.6 * Math.sin(u * Math.PI), -1.3 * Math.sin(u * Math.PI), 0))); }
      w.m.geometry.dispose(); w.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.022, 3);
    }
  };
  update(0);
  return { group, poles, update } as PowerRig;
};

const sm = (c: string) => toonMat({ color: c });
export const grainElevator = (s = 1) => {
  const g = new THREE.Group(), conc = sm("#d6d0c0");
  for (let i = 0; i < 4; i++) { const c = inkd(new THREE.CylinderGeometry(3.2, 3.2, 30, 20), conc, 0.06); c.position.set(i * 6.2, 15, 0); g.add(c); const cap = inkd(new THREE.CylinderGeometry(3.3, 3.2, 0.8, 20), sm("#a8a296"), 0.04); cap.position.set(i * 6.2, 30.4, 0); g.add(cap); }
  const hd = inkd(mbox(6, 10, 6), conc, 0.06); hd.position.set(-5, 34, 0); g.add(hd);
  const rf = inkd(mbox(6.6, 1, 6.6), sm("#8a3a2e"), 0.04); rf.position.set(-5, 39.5, 0); g.add(rf);
  g.scale.setScalar(s); return g;
};
export const windmill = (s = 1) => {
  const g = new THREE.Group(), steel = sm("#8a8e90");
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = inkd(new THREE.CylinderGeometry(0.08, 0.12, 12, 6), steel, 0.02); l.position.set(x * 0.9, 6, z * 0.9); l.rotation.set(-z * 0.07, 0, x * 0.07); g.add(l); }
  const rotor = new THREE.Group(); rotor.position.set(0, 12.5, 0.6); g.add(rotor);
  for (let i = 0; i < 14; i++) { const b = inkd(mbox(0.3, 2.4, 0.04), sm("#d8d4ca"), 0.012); b.position.y = 1.4; const p = new THREE.Group(); p.rotation.z = (i / 14) * Math.PI * 2; p.add(b); rotor.add(p); }
  const tail = inkd(mbox(0.05, 1.4, 2.6), sm("#c84a32"), 0.012); tail.position.set(0, 12.5, -1.6); g.add(tail);
  g.userData.rotor = rotor; g.scale.setScalar(s); return g;
};
export const barn = (s = 1, col = "#b23a2c") => {
  const g = new THREE.Group();
  const tex = paintTex(256, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 18) { c.fillStyle = "rgba(60,20,14,0.3)"; c.fillRect(x, 0, 3, 256); } c.strokeStyle = "#f2ead6"; c.lineWidth = 10; c.strokeRect(80, 120, 96, 136); c.beginPath(); c.moveTo(80, 120); c.lineTo(176, 256); c.moveTo(176, 120); c.lineTo(80, 256); c.stroke(); mottle(c, 256, 256, 120, 3, 0.2, 0.06, 12); });
  const b = inkd(mbox(10, 7, 14), toonMat({ map: tex }), 0.05); b.position.y = 3.5; g.add(b);
  const shape = new THREE.Shape([new THREE.Vector2(-5.4, 0), new THREE.Vector2(5.4, 0), new THREE.Vector2(4.2, 3), new THREE.Vector2(0, 5), new THREE.Vector2(-4.2, 3)]);
  const roof = inkd(new THREE.ExtrudeGeometry(shape, { depth: 14.6, bevelEnabled: false }), sm("#5a4a44"), 0.05); roof.position.set(0, 7, -7.3); g.add(roof);
  g.scale.setScalar(s); return g;
};
export const waterTower = (s = 1) => {
  const g = new THREE.Group(), st = sm("#c8ccd0");
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78, l = inkd(new THREE.CylinderGeometry(0.25, 0.3, 22, 6), st, 0.05); l.position.set(Math.cos(a) * 3, 11, Math.sin(a) * 3); g.add(l); }
  const tank = inkd(new THREE.SphereGeometry(5, 20, 12), st, 0.06); tank.position.y = 25; tank.scale.y = 0.75; g.add(tank);
  const cap = inkd(new THREE.ConeGeometry(2.2, 2, 12), st, 0.04); cap.position.y = 29.5; g.add(cap);
  g.scale.setScalar(s); return g;
};
export const cottonwoods = (n = 6, seed = 1, s = 1) => {
  const g = new THREE.Group(), lf = [sm("#5e7a3a"), sm("#6e8a42"), sm("#4e6a34")], tr = sm("#5a4632");
  for (let i = 0; i < n; i++) {
    const t = new THREE.Group(); t.position.set(i * 9 + hash(i + seed) * 4, 0, hash(i * 3 + seed) * 6);
    const trunk = inkd(new THREE.CylinderGeometry(0.4, 0.6, 7, 6), tr, 0.03); trunk.position.y = 3.5; t.add(trunk);
    for (let k = 0; k < 4; k++) { const b = inkd(new THREE.IcosahedronGeometry(3.4 + hash(i * 7 + k) * 1.6, 1), lf[(i + k) % 3], 0.04); b.position.set((hash(i + k * 3) - 0.5) * 4, 8 + k * 1.6 + hash(k + i) * 2, (hash(i * 2 + k) - 0.5) * 4); t.add(b); }
    t.scale.setScalar(s * (0.85 + hash(i * 9) * 0.4)); g.add(t);
  }
  return g;
};
export const farmhouse = (s = 1) => {
  const g = new THREE.Group();
  const b = inkd(mbox(9, 5, 7), sm("#e8e0cc"), 0.04); b.position.y = 2.5; g.add(b);
  const shape = new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(5, 0), new THREE.Vector2(0, 3.4)]);
  const roof = inkd(new THREE.ExtrudeGeometry(shape, { depth: 7.6, bevelEnabled: false }), sm("#4a4a50"), 0.04); roof.position.set(0, 5, -3.8); g.add(roof);
  g.scale.setScalar(s); return g;
};

export type CellarRig = { group: THREE.Group; door: THREE.Group; well: THREE.Vector3 };

export const stormCellar = () => {
  const group = new THREE.Group();
  const grass = setMat({ map: paintTex(256, 256, (c) => { c.fillStyle = "#7a9444"; c.fillRect(0, 0, 256, 256); strokes(c, 256, 256, 600, 3, "rgba(200,220,120,0.35)", 14, 3, -1.5, 0.5); strokes(c, 256, 256, 500, 5, "rgba(50,70,30,0.35)", 12, 3, -1.6, 0.5); }, [3, 3]) });

  const mg = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); mg.scale(3.4, 1.9, 2.7);
  const mound = inkd(mg, grass, 0.012); mound.position.set(0, 0, -3.1); group.add(mound);
  const plank = toonMat({ map: paintTex(256, 256, (c) => { c.fillStyle = "#8a6a44"; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 42) { c.fillStyle = "rgba(50,32,18,0.5)"; c.fillRect(0, y, 256, 4); } strokes(c, 256, 256, 120, 7, "rgba(200,160,110,0.3)", 60, 2, 0, 0.1); mottle(c, 256, 256, 80, 2, 0.2, 0.05, 10); }) });

  const W = 2.3, D = 1.7, h0 = 0.5, h1 = 1.25;
  for (const sd of [-1, 1]) {
    const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(D, 0), new THREE.Vector2(D, h1), new THREE.Vector2(0, h0)]);
    const wl = inkd(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), plank, 0.008); wl.rotation.y = Math.PI / 2; wl.position.set(sd * W / 2 - (sd > 0 ? 0 : 0.12), 0, D * 0.5 + 0.4); group.add(wl);
  }
  const front = inkd(mbox(W, h0, 0.12), plank, 0.008); front.position.set(0, h0 / 2, D * 0.5 + 0.4); group.add(front);
  const well = new THREE.Mesh(mbox(W - 0.1, 2.6, D), new THREE.MeshBasicMaterial({ color: "#1e1812", side: THREE.BackSide })); well.position.set(0, -0.15, 0.4 - 0.0); group.add(well);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W, D * 1.1), new THREE.MeshBasicMaterial({ color: "#16120e" })); top.position.set(0, (h0 + h1) / 2 - 0.02, 0.4); top.rotation.x = -Math.PI / 2 - Math.atan2(h1 - h0, D); top.visible = false; group.add(top);
  const door = new THREE.Group(); door.position.set(0, h1, -D * 0.5 + 0.4); group.add(door);
  const dl = Math.hypot(D, h1 - h0);
  const leaf = inkd(mbox(W - 0.04, 0.08, dl), plank, 0.01); leaf.position.set(0, 0.04, dl / 2); door.add(leaf);
  door.rotation.x = Math.atan2(h1 - h0, D);
  const hdl = inkd(new THREE.TorusGeometry(0.1, 0.02, 6, 12), toonMat({ color: "#3a3a3e" }), 0.004); hdl.position.set(0, 0.1, dl * 0.8); hdl.rotation.x = Math.PI / 2; door.add(hdl);

  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.6), new THREE.MeshBasicMaterial({ map: signTex(["STORM CELLAR.", "KNOCK LOUD."], 1.4, 0.6, { kind: "board", bg: "#efe4c8", fg: "#2a2018", sub: 0.8, seed: 21 }) }));
  sign.position.set(W / 2 + 1.0, 1.25, 1.2); sign.rotation.y = -0.25; group.add(sign);
  const post = inkd(mbox(0.1, 1.3, 0.1), toonMat({ color: "#6a4e34" }), 0.006); post.position.set(W / 2 + 1.0, 0.6, 1.16); group.add(post);
  return { group, door, well: new THREE.Vector3(0, 0, 0.4) } as CellarRig;
};

export type RoadSignRig = { group: THREE.Group; bend: (k: number) => void };
export const roadSign = (lines: string[], o: { bg?: string; fg?: string; w?: number; h?: number } = {}) => {
  const group = new THREE.Group(), w = o.w ?? 1.5, h = o.h ?? 0.9;
  const post = new THREE.Group(); group.add(post);
  const lo = inkd(mbox(0.09, 1.4, 0.09), toonMat({ color: "#9aa0a4" }), 0.006); lo.position.y = 0.7; post.add(lo);
  const upper = new THREE.Group(); upper.position.y = 1.4; post.add(upper);
  const hi = inkd(mbox(0.09, 1.0, 0.09), toonMat({ color: "#9aa0a4" }), 0.006); hi.position.y = 0.5; upper.add(hi);
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [
   toonMat({ color: "#c8c8c8" }), toonMat({ color: "#c8c8c8" }), toonMat({ color: "#c8c8c8" }), toonMat({ color: "#c8c8c8" }),
    new THREE.MeshBasicMaterial({ map: signTex(lines, w, h, { kind: "metal", bg: o.bg ?? "#d8261e", fg: o.fg ?? "#fff6ea", border: "#f2ece0", seed: 17 }) }), toonMat({ color: "#a8a8a8" })]);
  board.position.y = 1.0 + h / 2 - 0.1; upper.add(board);
  const bend = (k: number) => { upper.rotation.x = -k * 2.4; upper.rotation.z = k * 0.3; };
  return { group, bend } as RoadSignRig;
};
export const hayBale = (seed = 1) => debrisPiece("bale", seed);
export const placeAt = (o: THREE.Object3D, p: V3, ry = 0) => { o.position.set(...p); o.rotation.y = ry; return o; };
