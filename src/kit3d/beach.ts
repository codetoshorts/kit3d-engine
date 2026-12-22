import * as THREE from "three";
import { hash, lerp } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, signTex, letters, grain } from "./canvas";
import { mbox } from "./vehicle";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);

export const SAND = { wet: "#c08d58", dry: "#d8b07a", dark: "#9a6c40", light: "#e6c28c" };

export const flatSandTex = (seed = 1) => paintTex(1024, 1024, (g) => {
  g.fillStyle = SAND.wet; g.fillRect(0, 0, 1024, 1024);
  mottle(g, 1024, 1024, 700, seed, 0.1, 0.08, 60, "120,76,36", "250,214,160");

  for (let i = 0; i < 46; i++) {
    const y0 = (i / 46) * 1024 + hash(i + seed) * 8;
    for (const [col, off, w] of [["rgba(110,70,34,0.22)", 0, 7], ["rgba(252,222,170,0.22)", 6, 4]] as const) {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath();
      for (let x = -10; x <= 1034; x += 16) { const y = y0 + off + Math.sin(x * 0.012 + i * 1.7) * 7 + Math.sin(x * 0.041 + i) * 3; if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
    }
  }

  for (let i = 0; i < 90; i++) {
    const x = hash(i * 3.1 + seed) * 1024, y = hash(i * 5.7 + seed) * 1024;
    g.strokeStyle = "rgba(150,108,66,0.7)"; g.lineWidth = 3; g.beginPath();
    for (let k = 0; k < 14; k++) { const a = k * 0.9, r = 2 + k * 0.6; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke();
  }
  for (let i = 0; i < 70; i++) {
    const x = hash(i * 7.3 + seed) * 1024, y = hash(i * 2.9 + seed) * 1024, r = 3 + hash(i) * 6;
    g.fillStyle = ["#f4e8d6", "#e8cfc0", "#f0dcc4", "#d8c0d0"][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, hash(i * 9) * 3, 0, 7); g.fill();
    g.strokeStyle = "rgba(90,60,30,0.5)"; g.lineWidth = 1.5; g.stroke();
  }
  grain(g, 1024, 1024, 2400, seed, ["rgba(90,56,26,0.25)", "rgba(255,236,200,0.25)"], 1.6);
}, [1, 1]);

export const flatGround = (size = 2400, tile = 7) => {
  const t = flatSandTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(size / tile, size / tile);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), setMat({ color: "#ffffff", map: t }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.name = "flat";
  return m;
};

export const footprints = (a: [number, number], b: [number, number], n = 10, seed = 1) => {
  const g = new THREE.Group(), tex = paintTex(64, 128, (c) => { c.fillStyle = "rgba(96,60,28,0.55)"; c.beginPath(); c.ellipse(32, 72, 20, 42, 0, 0, 7); c.fill(); c.fillStyle = "rgba(250,220,170,0.3)"; c.beginPath(); c.ellipse(28, 66, 12, 28, 0, 0, 7); c.fill(); });
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), sd = i % 2 ? 1 : -1;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.3), mat);
    p.rotation.set(-Math.PI / 2, 0, -ang + (hash(i + seed) - 0.5) * 0.2);
    p.position.set(lerp(a[0], b[0], k) + Math.cos(ang) * 0.13 * sd, 0.004, lerp(a[1], b[1], k) - Math.sin(ang) * 0.13 * sd);
    g.add(p);
  }
  return g;
};

export const puddles = (list: [number, number, number, number][], sky = "#8ec4ec") => {
  const g = new THREE.Group();
  const tex = paintTex(256, 256, (c) => {
    const gr = c.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, sky); gr.addColorStop(0.75, sky); gr.addColorStop(0.9, "#d8ecf8"); gr.addColorStop(1, "rgba(200,170,120,0)");
    c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.6)"; c.beginPath(); c.ellipse(96, 104, 40, 9, -0.3, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(150, 150, 26, 6, -0.3, 0, 7); c.fill();
  });
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  for (const [x, z, rx, rz] of list) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.set(x, 0.005, z); g.add(m); }
  return g;
};

export const QUICK = { col: "#7a5234", dark: "#4e321e", light: "#a8784c", gloss: "#f4dcb8" };
const patchTex = () => paintTex(1024, 1024, (g) => {
  g.clearRect(0, 0, 1024, 1024);
  const gr = g.createRadialGradient(512, 512, 40, 512, 512, 512);
  gr.addColorStop(0, QUICK.col); gr.addColorStop(0.72, "#7e5636"); gr.addColorStop(0.86, "rgba(140,98,60,0.9)"); gr.addColorStop(0.96, "rgba(170,124,80,0.35)"); gr.addColorStop(1, "rgba(180,132,86,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(512, 512, 512, 0, 7); g.fill();

  g.save(); g.beginPath(); g.arc(512, 512, 440, 0, 7); g.clip();
  for (let i = 0; i < 60; i++) {
    const r = 60 + hash(i * 1.3) * 360, a0 = hash(i * 2.1) * 6.3, l = 0.4 + hash(i * 3.3) * 0.9;
    g.strokeStyle = i % 3 ? "rgba(60,36,18,0.18)" : "rgba(196,150,100,0.18)"; g.lineWidth = 6 + hash(i * 4.4) * 14; g.lineCap = "round";
    g.beginPath(); g.arc(512, 512, r, a0, a0 + l); g.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = 300 + hash(i * 5.1) * 420, y = 260 + hash(i * 6.2) * 500, w = 70 + hash(i * 7.3) * 120;
    const gg = g.createRadialGradient(x, y, 2, x, y, w); gg.addColorStop(0, "rgba(255,240,214,0.55)"); gg.addColorStop(1, "rgba(255,240,214,0)");
    g.fillStyle = gg; g.beginPath(); g.ellipse(x, y, w, w * 0.28, -0.5, 0, 7); g.fill();
  }
  g.restore();
});
const ringTex = () => paintTex(256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(60,34,16,0.55)"; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.strokeStyle = "rgba(250,224,180,0.6)"; g.lineWidth = 5; g.beginPath(); g.arc(128, 124, 116, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
});
export type PatchRig = {
  group: THREE.Group; disc: THREE.Mesh; collar: THREE.Mesh; collar2: THREE.Mesh;

  update: (t: number, o?: { bubbles?: number; wob?: number; rings?: [number, number, number, number][]; bubbleAt?: [number, number, number, number][] }) => void;

  setCollar: (i: 0 | 1, on: boolean, at?: [number, number], rx?: number, rz?: number, yaw?: number, lift?: number) => void;
};
export const quicksandPatch = (r = 2.6, seed = 1): PatchRig => {
  const group = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r * 1.1, 96), new THREE.MeshToonMaterial({ map: patchTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.006; disc.receiveShadow = true; disc.renderOrder = 1; group.add(disc);

  const bubMat = toonMat({ color: QUICK.light });
  const bubbles: THREE.Mesh[] = [];
  const hi = new THREE.MeshBasicMaterial({ color: "#fff0d8" });
  for (let i = 0; i < 9; i++) {
    const b = inkd(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), bubMat, 0.004, true, false);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), hi); h.position.set(-0.35, 0.7, 0.3); b.add(h);
    b.visible = false; group.add(b); bubbles.push(b);
  }
  const rTex = ringTex(), rings: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: rTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.visible = false; m.renderOrder = 2; group.add(m); rings.push(m); }

  const cg = new THREE.TorusGeometry(1, 0.22, 10, 40); cg.rotateX(Math.PI / 2); cg.scale(1, 0.5, 1);
  const collarMat = toonMat({ color: "#8a5e3a" });
  const collar = inkd(cg, collarMat, 0.006, true, false); collar.visible = false; group.add(collar);
  const collar2 = inkd(cg.clone(), collarMat, 0.006, true, false); collar2.visible = false; group.add(collar2);
  const update: PatchRig["update"] = (t, o = {}) => {
    const on = o.bubbles ?? 1;
    bubbles.forEach((b, i) => {
      const per = 2.2 + hash(i * 3.1 + seed) * 2.4, ph = hash(i * 7.7 + seed) * per, u = ((t + ph) % per) / per;
      const R = (0.6 + hash(i * 1.9 + seed) * 0.35) * r, a = hash(i * 5.3 + seed) * Math.PI * 2;
      const grow = u < 0.82 ? Math.sin((u / 0.82) * Math.PI * 0.5) : 0;
      b.visible = on > 0 && grow > 0.05;
      const s = (0.05 + 0.1 * hash(i * 4.4 + seed)) * grow;
      b.position.set(Math.cos(a) * R * 0.8, 0.004, Math.sin(a) * R * 0.8); b.scale.set(s, s * 0.75, s);
    });
    if (o.bubbleAt) o.bubbleAt.forEach(([x, z, size, k], i) => { const b = bubbles[i]; if (!b) return; b.visible = k > 0.02; b.position.set(x, 0.004, z); b.scale.set(size * k, size * k * 0.8, size * k); });
    const wob = o.wob ?? 0;
    disc.scale.set(1 + 0.02 * wob * Math.sin(t * 19), 1 + 0.02 * wob * Math.cos(t * 17), 1);
    disc.position.y = 0.006 + 0.01 * wob * Math.sin(t * 23);
    rings.forEach((m, i) => {
      const rr = o.rings?.[i];
      m.visible = !!rr && rr[0] >= 0 && rr[0] < 26;
      if (!rr || !m.visible) return;
      const k = rr[0] / 26, R = 0.2 + rr[3] * (1 - (1 - k) ** 2);
      m.position.set(rr[1], 0.012, rr[2]); m.scale.set(R, R, 1); (m.material as THREE.MeshBasicMaterial).opacity = 1 - k;
    });
  };
  const setCollar: PatchRig["setCollar"] = (i, on, at = [0, 0], rx = 0.3, rz = 0.2, yaw = 0, lift = 0) => {
    const c = i === 0 ? collar : collar2; c.visible = on; if (!on) return;
    c.position.set(at[0], 0.02 + lift, at[1]); c.rotation.set(0, yaw, 0); c.scale.set(rx, Math.min(rx, rz) * (1 + lift * 4), rz);
  };
  update(0);
  return { group, disc, collar, collar2, update, setCollar };
};

export type SeaRig = { group: THREE.Group; update: (foamZ: number, t: number) => void };

export const seaRig = (width = 2400, depth = 1400): SeaRig => {
  const group = new THREE.Group();
  const seaT = paintTex(512, 512, (g) => {
    g.fillStyle = "#2ab4bc"; g.fillRect(0, 0, 512, 512);
    mottle(g, 512, 512, 300, 4, 0.12, 0.12, 30, "10,90,110", "160,240,230");
    strokes(g, 512, 512, 140, 7, "rgba(230,255,250,0.35)", 60, 4, 0, 0.12);
  }, [width / 18, depth / 18]);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), toonMat({ map: seaT }));
  sea.rotation.x = -Math.PI / 2; sea.receiveShadow = true; group.add(sea);
  const foamT = paintTex(1024, 128, (g) => {
    g.clearRect(0, 0, 1024, 128);
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(0, 128);
    for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 46 + Math.sin(x * 0.05) * 14 + Math.sin(x * 0.13) * 6);
    g.lineTo(1024, 128); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.5)"; for (let i = 0; i < 80; i++) { g.beginPath(); g.arc(hash(i) * 1024, 20 + hash(i * 3) * 30, 3 + hash(i * 5) * 6, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(40,120,130,0.5)"; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= 1024; x += 8) g.lineTo(x, 46 + Math.sin(x * 0.05) * 14 + Math.sin(x * 0.13) * 6); g.stroke();
  }, [width / 14, 1]);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(width, 2.2), new THREE.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false }));
  foam.rotation.x = -Math.PI / 2; foam.rotation.z = Math.PI; foam.renderOrder = 2; group.add(foam);
  const wetT = paintTex(64, 64, (g) => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(120,80,44,0.0)"); gr.addColorStop(1, "rgba(110,72,40,0.55)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(width, 6), new THREE.MeshBasicMaterial({ map: wetT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  wet.rotation.x = -Math.PI / 2; wet.renderOrder = 1; group.add(wet);
  const update = (foamZ: number, t: number) => {
    sea.position.set(0, 0.02, foamZ + depth / 2 + 0.6);
    foam.position.set(0, 0.03, foamZ + 0.4 + 0.25 * Math.sin(t * 1.3));
    foamT.offset.x = t * 0.02;
    seaT.offset.set(t * 0.004, t * 0.01);
    wet.position.set(0, 0.008, foamZ - 2.6);
  };
  update(30, 0);
  return { group, update };
};

const sm = (c: string) => toonMat({ color: c });

export const dunes = (o: { x0: number; x1: number; z: number; h?: number; seed?: number }) => {
  const g = new THREE.Group(), seed = o.seed ?? 1, h = o.h ?? 4;
  const dm = setMat({ color: SAND.dry });
  const n = Math.ceil((o.x1 - o.x0) / 14);
  for (let i = 0; i < n; i++) {
    const m = inkd(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), dm, 0.04, true, true);
    const sx = 10 + hash(i + seed) * 8, sy = h * (0.6 + hash(i * 3 + seed) * 0.7), sz = 8 + hash(i * 5 + seed) * 4;
    m.scale.set(sx, sy, sz); m.position.set(o.x0 + i * 14 + hash(i * 7) * 4, 0, o.z - hash(i * 9 + seed) * 6); g.add(m);
  }

  const gN = n * 90, grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.9, 3), toonMat({ color: "#7a9a3e" }), gN);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let i = 0; i < gN; i++) {
    const x = o.x0 + hash(i * 1.7 + seed) * (o.x1 - o.x0), z = o.z - 9 + hash(i * 2.3 + seed) * 12;
    const dy = h * 0.8 * Math.max(0, Math.cos(((x - o.x0) % 14) / 14 * Math.PI - Math.PI / 2)) * Math.max(0, 1 - Math.abs(z - o.z + 3) / 9);
    E.set((hash(i * 3.3) - 0.5) * 0.5, 0, (hash(i * 4.4) - 0.5) * 0.5); Q.setFromEuler(E);
    const s = 0.8 + hash(i * 5.5) * 0.9;
    M.compose(new THREE.Vector3(x, dy + 0.3, z), Q, new THREE.Vector3(s, s, s)); grass.setMatrixAt(i, M);
    grass.setColorAt(i, new THREE.Color(["#7a9a3e", "#9aae52", "#6a8a34", "#b4b462"][i % 4]));
  }
  g.add(grass);

  const fm = sm("#a08060");
  for (let x = o.x0; x < o.x1; x += 0.9) { const s = new THREE.Mesh(mbox(0.08, 1.1, 0.03), fm); s.position.set(x, 0.5, o.z + 6 + Math.sin(x * 0.1) * 1.5); s.rotation.z = 0.08 * Math.sin(x); g.add(s); }
  const bw = inkd(mbox(2, 0.12, 22), sm("#b89a72"), 0.02, false); bw.position.set((o.x0 + o.x1) * 0.5 + 18, h * 0.7, o.z - 2); bw.rotation.x = -0.25; g.add(bw);
  return g;
};

export const beachHouse = (wall = "#f4d6c0", roof = "#5a7a9a", s = 1) => {
  const g = new THREE.Group();
  for (const [x, z] of [[-2.2, -2], [2.2, -2], [-2.2, 2], [2.2, 2]] as const) { const p = inkd(new THREE.CylinderGeometry(0.15, 0.15, 2.2, 6), sm("#8a7058"), 0.02); p.position.set(x, 1.1, z); g.add(p); }
  const b = inkd(mbox(5, 3, 4.6), sm(wall), 0.03, false); b.position.y = 3.7; g.add(b);
  const r = inkd(new THREE.ConeGeometry(4.2, 2.2, 4), sm(roof), 0.03, false); r.position.y = 6.3; r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.82); g.add(r);
  for (const x of [-1.2, 1.2]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sm("#6aa6d0")); w.position.set(x, 3.9, 2.31); g.add(w); }
  const d = inkd(mbox(5.6, 0.12, 1.6), sm("#b89a72"), 0.02, false); d.position.set(0, 2.25, 3.0); g.add(d);
  g.scale.setScalar(s); return g;
};

export const pier = (len = 80, s = 1) => {
  const g = new THREE.Group(), wood = sm("#8a6a4a"), deck = sm("#a88a62");
  const d = inkd(mbox(3, 0.3, len), deck, 0.04, false); d.position.set(0, 3.2, len / 2); g.add(d);
  for (let z = 2; z < len; z += 6) for (const x of [-1.3, 1.3]) { const p = inkd(new THREE.CylinderGeometry(0.18, 0.2, 3.4, 6), wood, 0.03); p.position.set(x, 1.6, z); g.add(p); }
  for (let z = 0; z < len; z += 3) for (const x of [-1.4, 1.4]) { const p = new THREE.Mesh(mbox(0.08, 0.9, 0.08), wood); p.position.set(x, 3.8, z); g.add(p); }
  const hut = inkd(mbox(4, 2.4, 4), sm("#e8e0d0"), 0.03, false); hut.position.set(0, 4.6, len - 2); g.add(hut);
  const hr = inkd(new THREE.ConeGeometry(3.2, 1.4, 4), sm("#c8432e"), 0.03, false); hr.position.set(0, 6.5, len - 2); hr.rotation.y = Math.PI / 4; g.add(hr);
  g.scale.setScalar(s); return g;
};

export const lighthouse = (s = 1) => {
  const g = new THREE.Group();
  const hill = inkd(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), sm("#7a8a4a"), 0.05); hill.scale.set(40, 14, 22); g.add(hill);
  const rock = inkd(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), sm("#8a8078"), 0.05); rock.scale.set(44, 6, 25); g.add(rock);
  const tw = new THREE.Group(); tw.position.y = 13; g.add(tw);
  const tex = paintTex(64, 256, (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#f4f0e6" : "#d8322a"; c.fillRect(0, i * 64, 64, 64); } });
  const t = inkd(new THREE.CylinderGeometry(1.4, 2.0, 12, 16), toonMat({ map: tex }), 0.05); t.position.y = 6; tw.add(t);
  const lamp = inkd(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 12), sm("#f6e6a0"), 0.04); lamp.position.y = 12.8; tw.add(lamp);
  const cap = inkd(new THREE.ConeGeometry(1.6, 1.4, 12), sm("#2a2a30"), 0.04); cap.position.y = 14.3; tw.add(cap);
  g.scale.setScalar(s); return g;
};
export const farBoat = (hull = "#f4f0e6", sail = "#ffffff", s = 1) => {
  const g = new THREE.Group();
  const h = inkd(mbox(5, 1.2, 1.8), sm(hull), 0.04, false); h.position.y = 0.4; g.add(h);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 6); sh.lineTo(3.4, 0.4); sh.closePath();
  const sl = new THREE.Mesh(new THREE.ShapeGeometry(sh), toonMat({ color: sail, side: THREE.DoubleSide })); sl.position.set(-1.6, 1.0, 0); g.add(sl);
  g.scale.setScalar(s); return g;
};
export const channelBuoy = (s = 1) => {
  const g = new THREE.Group();
  const b = inkd(new THREE.CylinderGeometry(0.5, 0.9, 1.6, 10), sm("#d8322a"), 0.03); b.position.y = 0.6; g.add(b);
  const c = inkd(new THREE.ConeGeometry(0.4, 1.4, 10), sm("#d8322a"), 0.03); c.position.y = 2.1; g.add(c);
  g.scale.setScalar(s); return g;
};

export type CrabRig = { group: THREE.Group; pose: (o: { claw?: number; sip?: number; slip?: number; bob?: number; spit?: number; eye?: number }) => void; coconut: THREE.Group; glasses: THREE.Group[] };

export const crabRig = (): CrabRig => {
  const group = new THREE.Group(), blue = sm("#9cc8e8"), blueD = sm("#7aa8d0"), dark = sm("#1e2430");
  const body = new THREE.Group(); group.add(body);
  const shell = inkd(new THREE.SphereGeometry(0.15, 22, 14), blue, 0.006); shell.scale.set(1.1, 0.55, 0.8); shell.position.y = 0.11; body.add(shell);

  const ft = paintTex(128, 64, (c) => { c.clearRect(0, 0, 128, 64); c.strokeStyle = "#1e1a2a"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.arc(64, 18, 22, 0.3, Math.PI - 0.3); c.stroke(); });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.06), new THREE.MeshBasicMaterial({ map: ft, transparent: true })); face.position.set(0, 0.1, 0.122); body.add(face);
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
    const l = inkd(new THREE.CylinderGeometry(0.012, 0.01, 0.16, 5), blueD, 0.004); l.position.set(sd * (0.15 + 0.02 * k), 0.07, -0.05 + k * 0.05); l.rotation.set(0, 0, sd * 1.0); body.add(l);
    const f = inkd(new THREE.CylinderGeometry(0.01, 0.006, 0.12, 5), blueD, 0.004); f.position.set(sd * (0.24 + 0.02 * k), 0.03, -0.05 + k * 0.05); f.rotation.set(0, 0, -sd * 0.5); body.add(f);
  }
  const glasses: THREE.Group[] = [];
  const stalks: THREE.Group[] = [];
  for (const sd of [-1, 1]) {
    const s = new THREE.Group(); s.position.set(sd * 0.05, 0.16, 0.06); body.add(s); stalks.push(s);
    const st = inkd(new THREE.CylinderGeometry(0.01, 0.012, 0.12, 5), blue, 0.004); st.position.y = 0.06; s.add(st);
    const eye = inkd(new THREE.SphereGeometry(0.028, 10, 8), sm("#fffaf1"), 0.004); eye.position.y = 0.13; s.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), dark); pup.position.set(0, 0.13, 0.022); s.add(pup);
    const gl = new THREE.Group(); s.add(gl); glasses.push(gl);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), new THREE.MeshBasicMaterial({ color: "#14161e" })); lens.position.set(0, 0, 0.031); gl.add(lens);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.005, 6, 16), sm("#2a2a30")); rim.position.z = 0.031; gl.add(rim);
    const gli = new THREE.Mesh(new THREE.CircleGeometry(0.008, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" })); gli.position.set(-0.01, 0.01, 0.033); gl.add(gli);
  }

  const small = inkd(new THREE.SphereGeometry(0.035, 10, 8), blueD, 0.004); small.position.set(-0.16, 0.1, 0.1); small.scale.set(1, 0.7, 1.4); body.add(small);
  const arm = new THREE.Group(); arm.position.set(0.13, 0.1, 0.06); body.add(arm);
  const up = inkd(new THREE.CylinderGeometry(0.02, 0.024, 0.12, 6), blue, 0.004); up.position.set(0.04, 0.04, 0.03); up.rotation.z = -0.9; arm.add(up);
  const claw = new THREE.Group(); claw.position.set(0.1, 0.09, 0.06); arm.add(claw);
  const big = inkd(new THREE.SphereGeometry(0.09, 16, 12), sm("#f2b8a0"), 0.005); big.scale.set(1, 0.7, 1.3); claw.add(big);
  const pin = inkd(new THREE.ConeGeometry(0.035, 0.12, 8), sm("#f2b8a0"), 0.004); pin.position.set(0, 0.05, 0.1); pin.rotation.x = 1.3; claw.add(pin);

  const coconut = new THREE.Group(); coconut.position.set(0.0, 0.1, 0.05); claw.add(coconut);
  const cn = inkd(new THREE.SphereGeometry(0.06, 14, 10), sm("#6a4628"), 0.004); coconut.add(cn);
  const cut = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), sm("#f4ecd8")); cut.rotation.x = -Math.PI / 2; cut.position.y = 0.052; coconut.add(cut);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 5), sm("#e83a6a")); straw.position.set(-0.02, 0.1, 0); straw.rotation.z = 0.5; coconut.add(straw);
  const spit = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.4, 8, 1, true), new THREE.MeshBasicMaterial({ color: "#fbf6ea", transparent: true, opacity: 0.9, side: THREE.DoubleSide })); spit.position.set(0, 0.16, 0.24); spit.rotation.x = Math.PI / 2 + 0.3; spit.visible = false; body.add(spit);
  const pose: CrabRig["pose"] = (o) => {
    const c = o.claw ?? 0, sp = o.sip ?? 0;
    arm.rotation.set(-0.3 * sp, 0.5 * sp, 0.9 * c + 0.6 * sp);
    body.position.y = (o.bob ?? 0) * 0.02;
    const sl = o.slip ?? 0; glasses.forEach((gl) => gl.position.y = 0.13 - 0.07 * sl);
    stalks.forEach((s, i) => s.rotation.z = (i ? -1 : 1) * (0.12 + 0.25 * (o.eye ?? 0)));
    spit.visible = (o.spit ?? 0) > 0.02; spit.scale.set(1, 0.3 + o.spit! * 1.2, 1);
  };
  pose({});
  return { group, pose, coconut, glasses };
};

export const deckChair = (s = 1) => {
  const g = new THREE.Group(), wood = sm("#c8a070");
  const tex = paintTex(128, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ["#e8433a", "#fbf4e4", "#2a8ac8", "#fbf4e4"][i % 4]; c.fillRect(i * 16, 0, 16, 256); } });
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.6, 1, 8), toonMat({ map: tex, side: THREE.DoubleSide }));
  const pa = cloth.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); pa.setZ(i, -0.06 * Math.cos((y / 0.6) * Math.PI)); }
  cloth.geometry.computeVertexNormals();
  cloth.position.set(0, 0.24, -0.05); cloth.rotation.x = -0.75; g.add(cloth);
  for (const x of [-0.18, 0.18]) {
    const a = inkd(mbox(0.025, 0.7, 0.025), wood, 0.003, false); a.position.set(x, 0.25, -0.08); a.rotation.x = -0.75; g.add(a);
    const b = inkd(mbox(0.025, 0.45, 0.025), wood, 0.003, false); b.position.set(x, 0.18, 0.06); b.rotation.x = 0.5; g.add(b);
    const arm = inkd(mbox(0.025, 0.025, 0.26), wood, 0.003, false); arm.position.set(x, 0.26, 0.04); g.add(arm);
  }
  g.scale.setScalar(s); return g;
};
export const paperUmbrella = (s = 1, col = "#f2a0c8") => {
  const g = new THREE.Group();
  const tex = paintTex(128, 128, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? col : "#fff6ea"; c.beginPath(); c.moveTo(64, 64); c.arc(64, 64, 64, (i / 8) * 6.283, ((i + 1) / 8) * 6.283); c.closePath(); c.fill(); } });
  const top = inkd(new THREE.ConeGeometry(0.32, 0.14, 16, 1, true), toonMat({ map: tex, side: THREE.DoubleSide }), 0.004); top.position.y = 0.72; g.add(top);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.74, 5), sm("#f4ecd8")); stick.position.y = 0.36; g.add(stick);
  g.scale.setScalar(s); return g;
};

export const sandTimer = (s = 1) => {
  const g = new THREE.Group(), wood = sm("#8a5a3a"), glass = new THREE.MeshBasicMaterial({ color: "#d8f0f8", transparent: true, opacity: 0.35, depthWrite: false });
  for (const y of [0, 0.22]) { const p = inkd(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), wood, 0.003); p.position.y = y; g.add(p); }
  for (const sd of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 14, 1, true), glass); c.position.y = 0.11 + sd * 0.05; c.rotation.x = sd > 0 ? Math.PI : 0; g.add(c); }
  const pile = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.05, 12), sm("#e8c48a")); pile.position.y = 0.035; g.add(pile);
  const trickle = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.09, 4), sm("#e8c48a")); trickle.position.y = 0.1; g.add(trickle);
  g.scale.setScalar(s); return g;
};

export const woodSign = (lines: string[], o: { w?: number; h?: number; post?: number; bg?: string; fg?: string; sub?: number; seed?: number } = {}) => {
  const g = new THREE.Group(), w = o.w ?? 1.2, h = o.h ?? 0.7, ph = o.post ?? 1.4;
  const post = inkd(mbox(0.12, ph + h, 0.12), sm("#8a6a4a"), 0.008, false); post.position.y = (ph + h) / 2; g.add(post);
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), [sm("#b8946a"), sm("#b8946a"), sm("#b8946a"), sm("#b8946a"),
    new THREE.MeshBasicMaterial({ map: signTex(lines, w, h, { kind: "board", bg: o.bg ?? "#f2c81e", fg: o.fg ?? "#2a1e14", border: "#3a2a1a", sub: o.sub, seed: o.seed ?? 21 }) }), sm("#a8845a")]);
  board.position.set(0, ph + h / 2, 0.07); board.castShadow = true; g.add(board);
  const bi = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.04), new THREE.MeshBasicMaterial({ color: SET_LINE, side: THREE.BackSide })); board.add(bi);
  return g;
};

export const skimboard = (text = ["LOW TIDE", "LEGEND"]) => {
  const g = new THREE.Group();
  const tex = paintTex(256, 512, (c) => {
    c.fillStyle = "#2a9ad0"; c.fillRect(0, 0, 256, 512);
    c.fillStyle = "#f6e04a"; c.beginPath(); c.moveTo(0, 360); c.quadraticCurveTo(128, 300, 256, 380); c.lineTo(256, 512); c.lineTo(0, 512); c.fill();
    c.save(); c.translate(128, 200); c.rotate(-Math.PI / 2);
    letters(c, text[0], 0, -30, 54, "#fff6ea", { stroke: "#1e2a4a", strokeW: 9, seed: 3 }); letters(c, text[1], 0, 34, 60, "#fff6ea", { stroke: "#1e2a4a", strokeW: 9, seed: 5 });
    c.restore();
  });
  const sh = new THREE.Shape(); sh.absellipse(0, 0, 0.26, 0.6, 0, Math.PI * 2, false, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false, curveSegments: 24 });
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute, pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 0.26) / 0.52, (pos.getY(i) + 0.6) / 1.2);
  const b = inkd(geo, toonMat({ map: tex }), 0.006, true); b.position.y = 0.48; b.rotation.x = -0.08; g.add(b);
  return g;
};

export type RopeRig = { mesh: THREE.Mesh; set: (pts: THREE.Vector3[]) => void; loop: THREE.Mesh };

export const ropeRig = (r = 0.022, col = "#ff7a1a"): RopeRig => {
  const mat = toonMat({ color: col });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.castShadow = true; mesh.frustumCulled = false;
  const inkM = new THREE.MeshBasicMaterial({ color: SET_LINE, side: THREE.BackSide });
  const hull = new THREE.Mesh(new THREE.BufferGeometry(), inkM); hull.frustumCulled = false; mesh.add(hull);
  const loop = inkd(new THREE.TorusGeometry(0.16, r * 1.3, 8, 24), mat, 0.006); loop.visible = false;
  const set = (pts: THREE.Vector3[]) => {
    mesh.visible = pts.length > 1; if (!mesh.visible) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    mesh.geometry.dispose(); hull.geometry.dispose();
    mesh.geometry = new THREE.TubeGeometry(curve, Math.max(8, pts.length * 3), r, 6, false);
    hull.geometry = new THREE.TubeGeometry(curve, Math.max(8, pts.length * 3), r * 1.45, 6, false);
  };
  return { mesh, set, loop };
};

export const catenary = (a: THREE.Vector3, b: THREE.Vector3, sag: number, n = 24, hum = 0) => {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= sag * 4 * k * (1 - k); if (hum && i > 0 && i < n) p.y += hum * Math.sin(k * Math.PI); out.push(p); }
  return out;
};

export type GullRig = { group: THREE.Group; flap: (k: number) => void };
export const gullRig = (): GullRig => {
  const group = new THREE.Group(), white = sm("#fbf8f0"), grey = sm("#9aa4b0");
  const b = inkd(new THREE.SphereGeometry(0.12, 14, 10), white, 0.005); b.scale.set(1, 0.85, 1.7); b.position.y = 0.2; group.add(b);
  const h = inkd(new THREE.SphereGeometry(0.075, 12, 10), white, 0.005); h.position.set(0, 0.32, 0.17); group.add(h);
  const bk = inkd(new THREE.ConeGeometry(0.025, 0.09, 6), sm("#f2c21e"), 0.003); bk.position.set(0, 0.31, 0.27); bk.rotation.x = Math.PI / 2; group.add(bk);
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), sm("#141418")); e.position.set(sd * 0.05, 0.345, 0.22); group.add(e); }
  const tail = inkd(new THREE.ConeGeometry(0.06, 0.14, 4), grey, 0.004); tail.position.set(0, 0.22, -0.22); tail.rotation.x = -Math.PI / 2 - 0.3; group.add(tail);
  for (const sd of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4), sm("#f2a040")); l.position.set(sd * 0.04, 0.06, 0); group.add(l); }
  const wings: THREE.Group[] = [];
  for (const sd of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(sd * 0.08, 0.24, 0); group.add(w); wings.push(w);
    const wm = inkd(new THREE.BoxGeometry(0.36, 0.02, 0.16), grey, 0.004, false); wm.position.x = sd * 0.18; w.add(wm);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.12), sm("#2a2a30")); tip.position.x = sd * 0.36; w.add(tip);
  }
  const flap = (k: number) => wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.2 + 0.9 * k)));
  flap(0);
  return { group, flap };
};

export const bobberMesh = (r = 0.1) => {
  const g = new THREE.Group();
  const top = inkd(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), sm("#e2302a"), r * 0.06); g.add(top);
  const bot = inkd(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), sm("#fbf8f0"), r * 0.06); g.add(bot);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, r * 0.08, 20), sm("#1e1a2a")); g.add(band);
  const stem = inkd(new THREE.CylinderGeometry(r * 0.1, r * 0.1, r * 0.7, 6), sm("#fbf8f0"), r * 0.04); stem.position.y = r * 1.25; g.add(stem);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.22, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffd8d0" })); hl.position.set(-r * 0.4, r * 0.62, r * 0.5); g.add(hl);
  return g;
};
