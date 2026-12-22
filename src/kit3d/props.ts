import * as THREE from "three";
import { V3, hash } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, signTex } from "./canvas";
import { mbox } from "./vehicle";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);

export const glowSprite = (col = "#ff4a3a", size = 0.3) => {
  const t = paintTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.setScalar(size); s.renderOrder = 8; return s;
};

const paperTex = (seed = 1) => paintTex(1024, 1024, (g) => {
  g.fillStyle = "#f3ead4"; g.fillRect(0, 0, 1024, 1024);
  mottle(g, 1024, 1024, 500, seed, 0.05, 0.05, 40, "150,120,70", "255,252,240");
  g.strokeStyle = "rgba(60,150,160,0.22)"; g.lineWidth = 2;
  for (let i = 0; i <= 1024; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
  g.strokeStyle = "rgba(60,150,160,0.1)"; g.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
}, [1, 1]);
export type PaperRig = { group: THREE.Group; floorY: number; ring: THREE.Mesh };

export const paperStage = (w = 40, d = 16, h = 26) => {
  const group = new THREE.Group();
  const pt = paperTex(); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(w / 8, d / 8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), setMat({ map: pt })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
  const R = 4, curve: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; curve.push(new THREE.Vector2(-R + R * Math.sin(a) * 0 + (1 - Math.cos(a)) * 0, 0)); }

  const cove = new THREE.CylinderGeometry(R, R, w, 24, 1, true, Math.PI, Math.PI / 2); cove.rotateZ(Math.PI / 2);
  const pt2 = paperTex(2); pt2.wrapS = pt2.wrapT = THREE.RepeatWrapping; pt2.repeat.set(w / 8, 1);
  const cm = new THREE.Mesh(cove, setMat({ map: pt2, side: THREE.DoubleSide })); cm.position.set(0, R, -d / 2); cm.receiveShadow = true; group.add(cm);
  const pt3 = paperTex(3); pt3.wrapS = pt3.wrapT = THREE.RepeatWrapping; pt3.repeat.set(w / 8, h / 8);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), setMat({ map: pt3 })); back.position.set(0, R + h / 2, -d / 2 - R); back.receiveShadow = true; group.add(back);
  void curve;

  const line = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.06), new THREE.MeshBasicMaterial({ color: "#3a8a96" })); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.004, 0.9); group.add(line);
  const ringT = paintTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(140,90,40,0.45)"; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 96, 0.3, 5.9); g.stroke(); g.lineWidth = 5; g.strokeStyle = "rgba(120,74,30,0.35)"; g.beginPath(); g.arc(128, 128, 104, 0.1, 4.6); g.stroke(); });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(-w * 0.3, 0.005, -d * 0.25); group.add(ring);
  const pencil = new THREE.Group(); pencil.position.set(w * 0.28, 0.12, -d * 0.2); pencil.rotation.y = 0.6; group.add(pencil);
  const pb = inkd(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 6), toonMat({ color: "#f2c22a" }), 0.012); pb.rotation.z = Math.PI / 2; pencil.add(pb);
  const tip = inkd(new THREE.ConeGeometry(0.12, 0.4, 6), toonMat({ color: "#e8c89a" }), 0.01); tip.rotation.z = -Math.PI / 2; tip.position.x = 1.8; pencil.add(tip);
  const er = inkd(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 6), toonMat({ color: "#e88a9a" }), 0.01); er.rotation.z = Math.PI / 2; er.position.x = -1.75; pencil.add(er);
  return { group, floorY: 0, ring } as PaperRig;
};
export type ArrowRig = { group: THREE.Group; set: (k: number, swell?: number) => void; curve: THREE.CatmullRomCurve3 };

export const arrow = (pts: V3[], o: { r?: number; col?: string; basic?: boolean; seg?: number } = {}) => {
  const group = new THREE.Group(), r = o.r ?? 0.22, col = o.col ?? "#f08a24", seg = o.seg ?? 64, rad = 10;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const mat = o.basic ? new THREE.MeshBasicMaterial({ color: col }) : toonMat({ color: col });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), mat); tube.castShadow = !o.basic; group.add(tube);
  const hull = new THREE.Mesh(tube.geometry, new THREE.MeshBasicMaterial({ color: SET_LINE, side: THREE.BackSide })); hull.scale.setScalar(1); group.add(hull);
  const head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.3, r * 4.2, 14), mat); head.castShadow = !o.basic; group.add(head);
  const hh = new THREE.Mesh(head.geometry, new THREE.MeshBasicMaterial({ color: SET_LINE, side: THREE.BackSide })); hh.scale.setScalar(1.12); head.add(hh);

  hull.geometry = new THREE.TubeGeometry(curve, seg, r * 1.2, rad, false);
  const up = new THREE.Vector3(0, 1, 0);
  const set = (k: number, swell = 1) => {
    const kk = Math.max(0, Math.min(1, k));
    group.visible = kk > 0.005;
    const n = Math.max(1, Math.floor(kk * seg)) * rad * 6;
    tube.geometry.setDrawRange(0, n); hull.geometry.setDrawRange(0, n);
    const p = curve.getPointAt(kk), tg = curve.getTangentAt(kk);
    head.position.copy(p).addScaledVector(tg, r * 1.6); head.quaternion.setFromUnitVectors(up, tg); head.scale.setScalar(swell);
  };
  set(1);
  return { group, set, curve } as ArrowRig;
};

export type TentRig = { group: THREE.Group; shiver: (t: number, k: number) => void; lantern: THREE.Group; pegs: THREE.Group[] };
export const tent = (s = 1) => {
  const group = new THREE.Group();
  const fab = paintTex(512, 256, (g) => { g.fillStyle = "#f07a2a"; g.fillRect(0, 0, 512, 256); for (let x = 0; x < 512; x += 128) { g.fillStyle = "rgba(120,40,10,0.35)"; g.fillRect(x, 0, 5, 256); } strokes(g, 512, 256, 80, 3, "rgba(255,220,180,0.2)", 80, 6, 0.3, 0.3); });
  const dg = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); dg.scale(1.6, 1.25, 1.3);
  const dome = inkd(dg, toonMat({ map: fab }), 0.02); group.add(dome);
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.55, 20, 0, Math.PI), new THREE.MeshBasicMaterial({ color: "#5a2a14" })); door.position.set(0, 0.01, 1.28); door.scale.y = 1.4; group.add(door);
  const lantern = new THREE.Group(); lantern.position.set(0.1, 0.45, 0.9); group.add(lantern);
  const lb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe27a" })); lantern.add(lb); lantern.add(glowSprite("#ffd060", 1.0));
  const pegs: THREE.Group[] = [];
  for (const [x, z] of [[-2.6, 1.6], [2.6, 1.6], [-2.6, -1.6], [2.6, -1.6]] as const) {
    const pg = new THREE.Group(); pg.position.set(x, 0, z); group.add(pg);
    const p = inkd(new THREE.CylinderGeometry(0.04, 0.02, 0.4, 6), toonMat({ color: "#c8ccd0" }), 0.006); p.position.y = 0.1; pg.add(p);
    const top = new THREE.Vector3(Math.sign(x) * 1.15, 0.85, Math.sign(z) * 0.92), bot = new THREE.Vector3(x, 0.25, z);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, top.distanceTo(bot), 4), toonMat({ color: "#f2ead8" }));
    line.position.copy(top).lerp(bot, 0.5); line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bot.clone().sub(top).normalize()); group.add(line);
    pegs.push(pg);
  }
  const shiver = (t: number, k: number) => { dome.scale.set(1 + 0.02 * k * Math.sin(t * 40), 1 - 0.025 * k * Math.abs(Math.sin(t * 23)), 1 + 0.015 * k * Math.sin(t * 31)); lantern.rotation.z = k * 0.35 * Math.sin(t * 9); };
  group.scale.setScalar(s);
  return { group, shiver, lantern, pegs } as TentRig;
};

const floralTex = () => paintTex(256, 256, (g) => {
  g.fillStyle = "#3e8a86"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {
    const x = hash(i * 3.1) * 256, y = hash(i * 7.3) * 256, r = 9 + hash(i) * 8, c = ["#f27a9a", "#ffd25a", "#fff2e8", "#e85a5a"][i % 4];
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.7, 0, 7); g.fill(); }
    g.fillStyle = "#f6b23a"; g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill();
    g.fillStyle = "#2e6a3a"; g.beginPath(); g.ellipse(x + r * 1.6, y + r, r * 0.9, r * 0.4, 0.6, 0, 7); g.fill();
  }
}, [2, 2]);
export const armchair = () => {
  const g = new THREE.Group(), m = toonMat({ map: floralTex() });
  const seat = inkd(mbox(1.0, 0.3, 0.9), m, 0.012); seat.position.y = 0.45; g.add(seat);
  const back = inkd(mbox(1.0, 0.9, 0.25), m, 0.012); back.position.set(0, 0.95, -0.36); back.rotation.x = -0.12; g.add(back);
  for (const sd of [-1, 1]) { const arm = inkd(mbox(0.22, 0.5, 0.9), m, 0.012); arm.position.set(sd * 0.56, 0.6, 0); g.add(arm); }
  for (const [x, z] of [[-0.45, -0.38], [0.45, -0.38], [-0.45, 0.38], [0.45, 0.38]] as const) { const l = inkd(new THREE.CylinderGeometry(0.04, 0.03, 0.3, 6), toonMat({ color: "#5a3a24" }), 0.005); l.position.set(x, 0.15, z); g.add(l); }
  return g;
};
export const newspaper = (title = "FARM NEWS: BREEZY") => {
  const g = new THREE.Group();
  const tex = paintTex(512, 360, (c) => {
    c.fillStyle = "#efe8d6"; c.fillRect(0, 0, 512, 360);
    const t = signTex([title], 1, 0.16, { kind: "paper", bg: "#efe8d6", fg: "#1e1c1a", border: null, seed: 31 }).image as HTMLCanvasElement;
    c.drawImage(t, 10, 10, 492, 74);
    c.fillStyle = "#1e1c1a"; c.fillRect(10, 88, 492, 4);
    for (let col = 0; col < 3; col++) for (let l = 0; l < 14; l++) { c.fillStyle = "rgba(40,36,32,0.55)"; c.fillRect(14 + col * 166, 104 + l * 17, 150 - hash(col * 9 + l) * 40, 6); }
    c.fillStyle = "rgba(60,56,50,0.5)"; c.fillRect(186, 104, 140, 90);
  });
  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.5), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); p1.position.x = 0.36; p1.rotation.y = -0.25; g.add(p1);

  const tex2 = paintTex(512, 360, (c) => {
    c.fillStyle = "#ece4d0"; c.fillRect(0, 0, 512, 360);
    c.fillStyle = "rgba(40,36,32,0.7)"; c.fillRect(16, 18, 300, 16); c.fillRect(16, 42, 220, 10);
    c.fillStyle = "rgba(60,56,50,0.5)"; c.fillRect(330, 16, 166, 120);
    c.strokeStyle = "rgba(40,36,32,0.6)"; c.lineWidth = 3; c.strokeRect(330, 16, 166, 120);
    for (let col = 0; col < 3; col++) for (let l = 0; l < 13; l++) { if (col === 2 && l < 7) continue; c.fillStyle = "rgba(40,36,32,0.5)"; c.fillRect(16 + col * 166, 70 + (col === 2 ? 80 : 0) + l * 19, 148 - hash(col * 7 + l * 3) * 44, 6); }
  });
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.5), new THREE.MeshBasicMaterial({ map: tex2, side: THREE.DoubleSide })); p2.position.x = -0.36; p2.rotation.y = 0.25; g.add(p2);
  return g;
};
export const cup = () => {
  const g = new THREE.Group();
  const c = inkd(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 14), toonMat({ color: "#f2ece0" }), 0.006); g.add(c);
  const h = inkd(new THREE.TorusGeometry(0.035, 0.012, 6, 12), toonMat({ color: "#f2ece0" }), 0.004); h.position.x = 0.08; g.add(h);
  const sl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), toonMat({ color: "#6a3e22" })); sl.position.set(0.02, 0.1, 0); sl.scale.set(1.3, 0.6, 0.9); g.add(sl);
  for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), toonMat({ color: "#6a3e22" })); d.position.set(0.06 + i * 0.035, 0.15 + i * 0.03 - i * i * 0.012, 0); g.add(d); }
  return g;
};

export type FilmCamRig = { group: THREE.Group; rec: (on: number) => void };
export const filmCamera = () => {
  const group = new THREE.Group(), body = toonMat({ color: "#3e4246" }), dark = toonMat({ color: "#232528" });
  const b = inkd(mbox(0.2, 0.24, 0.36), body, 0.008); group.add(b);
  const lens = inkd(new THREE.CylinderGeometry(0.075, 0.085, 0.2, 16), dark, 0.006); lens.rotation.x = Math.PI / 2; lens.position.set(0, 0.0, 0.27); group.add(lens);
  const glassL = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: "#5a7a9a" })); glassL.position.set(0, 0, 0.372); group.add(glassL);
  for (const z of [-0.06, 0.1]) { const mag = inkd(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 16), body, 0.006); mag.rotation.z = Math.PI / 2; mag.position.set(0, 0.2, z); group.add(mag); }
  const hd = inkd(mbox(0.04, 0.05, 0.22), dark, 0.004); hd.position.set(0, 0.15, 0.06); group.add(hd);
  const lampM = new THREE.MeshBasicMaterial({ color: "#5a1612" });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), lampM); lamp.position.set(-0.07, 0.1, 0.19); group.add(lamp);
  const glow = glowSprite("#ff3a2a", 0.22); glow.position.copy(lamp.position); group.add(glow);
  const rec = (on: number) => { lampM.color.set(on > 0.5 ? "#ff3a2a" : "#5a1612"); glow.visible = on > 0.5; };
  rec(0);
  return { group, rec } as FilmCamRig;
};

export const flamingo = () => {
  const g = new THREE.Group(), pink = toonMat({ color: "#f27aa8" });
  const body = inkd(new THREE.SphereGeometry(0.22, 16, 12), pink, 0.008); body.scale.set(0.8, 0.7, 1.3); body.position.y = 0.72; g.add(body);
  const neck = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.78, 0.22), new THREE.Vector3(0, 1.0, 0.3), new THREE.Vector3(0, 1.05, 0.12), new THREE.Vector3(0, 1.18, 0.18)]);
  g.add(inkd(new THREE.TubeGeometry(neck, 16, 0.035, 8), pink, 0.006, false));
  const head = inkd(new THREE.SphereGeometry(0.06, 12, 8), pink, 0.006); head.position.set(0, 1.22, 0.2); g.add(head);
  const beak = inkd(new THREE.ConeGeometry(0.025, 0.12, 8), toonMat({ color: "#2a2424" }), 0.004); beak.rotation.x = Math.PI / 2 + 0.6; beak.position.set(0, 1.19, 0.28); g.add(beak);
  for (const x of [-0.05, 0.05]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 4), toonMat({ color: "#8a8a8e" })); l.position.set(x, 0.31, 0); g.add(l); }
  return g;
};
export const placeProp = (o: THREE.Object3D, p: V3, r: V3 = [0, 0, 0], s = 1) => { o.position.set(...p); o.rotation.set(...r); o.scale.setScalar(s); return o; };
