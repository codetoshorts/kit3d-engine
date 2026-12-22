// The subway car, modelled in code. Local axes: +x = direction of travel, +z = the platform side (the doors that open), y = 0 = the car floor =
// the platform. Light steel with a yellow band, orange bench seats, poles, hand straps, red door lights and a "LAST STOP" LED sign.
import * as THREE from "three";
import { V3, hash, kcanvas, toonMat, inked, SET_LINE, mbox, glowSprite } from "../../src/kit3d";

export const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inked(geo, mat, w, smooth, shadow, SET_LINE);
export const tm = (c: string) => toonMat({ color: c });
export const basic = (c: string, o: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
export const paint = kcanvas.paintTex;

export const tmE = (c: string, k = 0.45) => { const m = toonMat({ color: c }); m.emissive = new THREE.Color(c); m.emissiveIntensity = k; return m; };
export const box = (g: THREE.Object3D, w: number, h: number, d: number, p: V3, m: THREE.Material, ink = 0.01, shadow = true) => {
  const b = ink > 0 ? inkd(mbox(w, h, d), m, ink, false, shadow) : new THREE.Mesh(mbox(w, h, d), m); if (!ink) { b.castShadow = shadow; b.receiveShadow = true; } b.position.set(...p); g.add(b); return b;
};
export const rod = (g: THREE.Object3D, a: V3, b: V3, r: number, m: THREE.Material, ink = 0.006, shadow = true) => {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), t = inkd(new THREE.CylinderGeometry(r, r, d.length(), 14), m, ink, true, shadow);
  t.position.copy(A).addScaledVector(d, 0.5); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(t); return t;
};

export const WG = { L: 11, hw: 1.35, top: 2.36, doors: [-3.6, 0, 3.6] as const, dw: 1.44, dh: 2.06, win: [0.86, 1.82] as const, seatY: 0.44, DX: -3.6, pole: [-3.22, 0.5] as const };
const SPANS: [number, number][] = [[-5.5, -4.32], [-2.88, -0.72], [0.72, 2.88], [4.32, 5.5]];

export const ledTex = (text: string, w = 1024, h = 160, col = "#ffb21e") => paint(w, h, (g) => {
  g.fillStyle = "#17121e"; g.fillRect(0, 0, w, h); g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.round(h * 0.68)}px Arial`; g.fillText(text, w / 2, h * 0.54, w * 0.94);
  g.fillStyle = "rgba(23,18,30,0.34)"; for (let x = 0; x < w; x += 10) g.fillRect(x, 0, 2.5, h); for (let y = 0; y < h; y += 10) g.fillRect(0, y, w, 2.5);
});

export const wagonRig = () => {
  const root = new THREE.Group(), tilt = new THREE.Group(), mount = new THREE.Group(); root.add(tilt); tilt.add(mount);
  const steelT = paint(512, 512, (g) => { g.fillStyle = "#ccd4de"; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 64) { g.fillStyle = "rgba(90,104,130,0.35)"; g.fillRect(0, y, 512, 7); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(0, y + 8, 512, 6); } kcanvas.strokes(g, 512, 512, 120, 4, "rgba(255,255,255,0.25)", 120, 3, 0, 0.02); }, [1.6, 1.6]);
  const steel = toonMat({ map: steelT }), steel2 = tm("#b4bcca"), cream = tm("#f3e8d2"), yellow = tm("#f6b81e"), orange = tm("#f0762a"), orange2 = tm("#d85a1c"), chrome = tm("#e8ecf2"), dark = tm("#2c2836"), rubber = tm("#3a3444");
  const glassM = basic("#bfe6ff", { transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
  const glint = basic("#ffffff", { transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const sideP = new THREE.Group(), sideN = new THREE.Group(), roof = new THREE.Group(), ceil = new THREE.Group(), tail = new THREE.Group(), nose = new THREE.Group(), under = new THREE.Group(), bars = new THREE.Group(), seatsP = new THREE.Group(), seatsN = new THREE.Group();
  tilt.add(sideP, sideN, roof, ceil, tail, nose, under, bars, seatsP, seatsN);
  const [w0, w1] = WG.win, HW = WG.hw;

  const floorT = paint(512, 512, (g) => { g.fillStyle = "#5a6478"; g.fillRect(0, 0, 512, 512); kcanvas.grain(g, 512, 512, 2200, 3, ["rgba(255,255,255,0.35)", "rgba(30,30,50,0.4)", "rgba(240,190,90,0.4)"], 2.6); }, [0.8, 0.8]);
  box(tilt, WG.L, 0.12, HW * 2, [0, -0.06, 0], toonMat({ map: floorT }), 0.01);
  box(under, WG.L - 0.2, 0.5, 2.2, [0, -0.4, 0], dark, 0.01);
  for (const x of [-3.9, 3.9]) for (const dx of [-0.75, 0.75]) for (const z of [-0.78, 0.78]) { const w = inkd(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 24), steel2, 0.01); w.rotation.x = Math.PI / 2; w.position.set(x + dx, -0.72, z); under.add(w); }

  const lit: THREE.Mesh[] = [];
  const winPane = (g: THREE.Object3D, x: number, w: number, z: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w1 - w0), glassM); p.position.set(x, (w0 + w1) / 2, z); p.renderOrder = 5; g.add(p);
    for (const [dx, sw] of [[-0.18, 0.09], [-0.02, 0.04]] as const) { const s = new THREE.Shape(); s.moveTo(dx * w - sw, -0.4); s.lineTo(dx * w + sw, -0.4); s.lineTo(dx * w + sw + 0.28, 0.4); s.lineTo(dx * w - sw + 0.28, 0.4); const q = new THREE.Mesh(new THREE.ShapeGeometry(s), glint); q.position.set(x, (w0 + w1) / 2, z + 0.004); q.renderOrder = 6; g.add(q); lit.push(q); } return p; };
  const wall = (g: THREE.Object3D, sd: 1 | -1) => {
    for (const [a, b] of SPANS) { const w = b - a, x = (a + b) / 2, zo = sd * HW, zi = sd * (HW - 0.07);
      box(g, w, w0 + 0.12, 0.05, [x, (w0 - 0.12) / 2, zo], steel, 0.012); box(g, w, w0, 0.03, [x, w0 / 2, zi], cream, 0.008, false);
      box(g, w, 0.17, 0.06, [x, 0.66, zo + sd * 0.012], yellow, 0.006, false);
      box(g, w, WG.top - w1, 0.05, [x, (WG.top + w1) / 2, zo], steel, 0.012); box(g, w, WG.top - w1, 0.03, [x, (WG.top + w1) / 2, zi], cream, 0.008, false);
      for (const px of [a + 0.07, b - 0.07]) box(g, 0.14, w1 - w0, 0.1, [px, (w0 + w1) / 2, sd * (HW - 0.035)], steel2, 0.008);
      winPane(g, x, w - 0.28, zo); }
    for (const x of WG.doors) { box(g, WG.dw, WG.top - WG.dh, 0.1, [x, (WG.top + WG.dh) / 2, sd * (HW - 0.03)], steel2, 0.01); box(g, WG.dw, 0.05, 0.16, [x, -0.02, sd * (HW + 0.02)], yellow, 0.008); } };
  wall(sideP, 1); wall(sideN, -1);

  const leaf = (sg: 1 | -1) => { const g = new THREE.Group(), w = WG.dw / 2, H = WG.dh, a = 0.78, b = 1.9;
    box(g, w, a, 0.05, [0, a / 2, 0], steel, 0.01); box(g, w, 0.17, 0.055, [0, 0.66, 0], yellow, 0.006, false); box(g, w, H - b, 0.05, [0, (H + b) / 2, 0], steel, 0.01);
    for (const s of [-1, 1]) box(g, 0.06, b - a, 0.05, [s * (w / 2 - 0.03), (a + b) / 2, 0], steel2, 0.008);
    box(g, 0.03, H, 0.06, [-sg * (w / 2 - 0.012), H / 2, 0], rubber, 0.004);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, b - a), glassM); p.position.y = (a + b) / 2; p.renderOrder = 5; g.add(p);
    const s = new THREE.Shape(); s.moveTo(-0.2, -0.5); s.lineTo(-0.08, -0.5); s.lineTo(0.14, 0.5); s.lineTo(0.02, 0.5); const q = new THREE.Mesh(new THREE.ShapeGeometry(s), glint); q.position.set(0, (a + b) / 2, 0.004); q.renderOrder = 6; g.add(q); lit.push(q); return g; };
  const doors = WG.doors.map((x) => { const L = leaf(-1), R = leaf(1); sideP.add(L, R); return { x, L, R }; });
  for (const x of WG.doors) for (const sg of [-1, 1] as const) { const l = leaf(sg); l.position.set(x + (sg * WG.dw) / 4, 0, -HW + 0.035); sideN.add(l); }
  const pilotM = basic("#ff3020"), pilots = WG.doors.flatMap((x) => [1, -1].map((io) => { const p = inkd(new THREE.SphereGeometry(0.055, 16, 10), pilotM, 0.008, true, false); p.position.set(x + (io > 0 ? 0.55 : 0.5), io > 0 ? WG.dh + 0.17 : WG.dh + 0.12, HW + (io > 0 ? 0.04 : -0.1)); sideP.add(p); const gl = glowSprite("#ff4030", 0.55); p.add(gl); return gl; }));

  const ledA = ledTex("LAST STOP"), ledB = ledTex("LINE 6", 1024, 160, "#5af08a"), led = new THREE.MeshBasicMaterial({ map: ledA, toneMapped: false });
  for (const x of WG.doors) { box(sideP, 1.08, 0.2, 0.06, [x - 0.1, WG.dh + 0.16, HW + 0.03], dark, 0.008, false); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.165), led); s.position.set(x - 0.1, WG.dh + 0.16, HW + 0.065); sideP.add(s); }
  const signIn = new THREE.Group(); signIn.position.set(-1.75, 2.12, 0); ceil.add(signIn); box(signIn, 0.1, 0.3, 1.5, [0, 0, 0], dark, 0.01, false);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.23), led); p.rotation.y = (s * Math.PI) / 2; p.position.x = s * 0.056; signIn.add(p); }
  const ledIn = new THREE.Group(); sideP.add(ledIn);
  for (const x of WG.doors) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.2), led); s.rotation.y = Math.PI; s.position.set(x, WG.dh + 0.06, HW - 0.1); ledIn.add(s); }

  const ceilM = basic("#efe6d4"); box(ceil, WG.L, 0.05, HW * 2 - 0.1, [0, WG.top - 0.01, 0], ceilM, 0.008, false);
  const stripM = basic("#fffdf0"), strips = [-0.5, 0.5].map((z) => [-4.2, -1.4, 1.4, 4.2].map((x) => { const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.2), stripM.clone()); b.position.set(x, WG.top - 0.05, z); ceil.add(b); return b; }));
  { const r = inkd(new THREE.CylinderGeometry(1.36, 1.36, WG.L + 0.06, 28, 1, false, 0, Math.PI), steel2, 0.014, true, false); r.scale.set(0.26, 1, 1); r.rotation.z = Math.PI / 2; const h = new THREE.Group(); h.position.y = WG.top; h.add(r); roof.add(h); }

  const end = (g: THREE.Object3D, sx: 1 | -1) => { const X = (sx * WG.L) / 2;
    for (const s of [-1, 1]) { box(g, 0.08, WG.top + 0.14, 0.75, [X, (WG.top - 0.14) / 2, s * 0.98], steel, 0.014); box(g, 0.1, 0.17, 0.75, [X, 0.66, s * 0.98], yellow, 0.006, false); }
    box(g, 0.08, 0.98, 1.22, [X, 0.36, 0], steel, 0.012); box(g, 0.1, 0.17, 1.22, [X, 0.66, 0], yellow, 0.006, false); for (const z of [-0.45, 0.45]) box(g, 0.1, 0.03, 0.2, [X, 0.34, z], dark, 0.004, false); box(g, 0.08, 0.44, 1.22, [X, 2.14, 0], steel2, 0.012);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.08), glassM); p.rotation.y = Math.PI / 2; p.position.set(X, 1.38, 0); p.renderOrder = 5; g.add(p);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.2), led); s.rotation.y = (sx * Math.PI) / 2; s.position.set(X + sx * 0.05, 2.14, 0); g.add(s);
    for (const z of [-1.02, 1.02]) for (const y of [0.32, 2.12]) { const l = inkd(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 20), basic("#ff3020"), 0.01, true, false); l.rotation.z = Math.PI / 2; l.position.set(X + sx * 0.06, y, z); g.add(l); const gl = glowSprite("#ff4030", 0.6); gl.position.copy(l.position); gl.position.x += sx * 0.05; g.add(gl); }
    box(g, 0.3, 0.2, 0.5, [X + sx * 0.12, -0.35, 0], dark, 0.01); };
  end(tail, -1); end(nose, 1);

  const bench = (g: THREE.Object3D, a: number, b: number, sd: 1 | -1) => { const w = b - a - 0.12, x = (a + b) / 2, z = sd * (HW - 0.33);
    box(g, w, 0.09, 0.46, [x, WG.seatY - 0.045, z], orange, 0.012); box(g, w, 0.4, 0.07, [x, WG.seatY + 0.2, sd * (HW - 0.12)], orange, 0.01); box(g, w - 0.1, 0.34, 0.06, [x, 0.18, z + sd * 0.1], orange2, 0.008);
    const n = Math.max(1, Math.round(w / 0.5)); for (let i = 1; i < n; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.44), basic(SET_LINE)); l.position.set(x - w / 2 + (i * w) / n, WG.seatY + 0.003, z); g.add(l); const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.36, 0.012), basic(SET_LINE)); l2.position.set(x - w / 2 + (i * w) / n, WG.seatY + 0.2, sd * (HW - 0.16)); g.add(l2); }
    for (const e of [-1, 1]) rod(g, [x + e * (w / 2 + 0.02), 0, sd * (HW - 0.58)], [x + e * (w / 2 + 0.02), 1.95, sd * (HW - 0.58)], 0.02, chrome); };
  for (const [a, b] of SPANS) { bench(seatsP, a, b, 1); bench(seatsN, a, b, -1); }

  const poles = WG.doors.map((x) => { const p = rod(bars, [x === WG.DX ? WG.pole[0] : x, 0, x === WG.DX ? WG.pole[1] : 0], [x === WG.DX ? WG.pole[0] : x, WG.top, x === WG.DX ? WG.pole[1] : 0], 0.026, chrome, 0.008); return p; });
  const straps: THREE.Group[] = [];
  for (const z of [-0.62, 0.62]) { rod(bars, [-5.3, 2.12, z], [5.3, 2.12, z], 0.02, chrome, 0.006, false); for (let i = 0; i < 18; i++) { const x = -5 + i * 0.58; const s = new THREE.Group(); s.position.set(x, 2.11, z); bars.add(s); straps.push(s);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.2, 0.012), tm("#2a3a6a")); st.position.y = -0.1; s.add(st); const r = inkd(new THREE.TorusGeometry(0.07, 0.014, 8, 20), tm("#fff4e0"), 0.005, true, false); r.position.y = -0.27; r.rotation.y = Math.PI / 2; s.add(r); } }

  const pose = (o: { open?: number | number[]; roll?: number; pitch?: number; swing?: number; swingX?: number; dimX?: number; bounce?: number } = {}) => {
    doors.forEach((d, i) => { const k = Array.isArray(o.open) ? o.open[i] ?? 0 : o.open ?? 0, s = WG.dw / 4; d.L.position.set(d.x - s - k * (WG.dw / 2 - 0.05), 0, HW - 0.035); d.R.position.set(d.x + s + k * (WG.dw / 2 - 0.05), 0, HW - 0.035); });
    tilt.rotation.set(o.roll ?? 0, 0, o.pitch ?? 0); tilt.position.y = o.bounce ?? 0;
    straps.forEach((s, i) => s.rotation.set((o.swing ?? 0) * (0.85 + 0.3 * hash(i)), 0, (o.swingX ?? 0) * (0.85 + 0.3 * hash(i * 3))));
    strips.flat().forEach((b) => (b.material as THREE.MeshBasicMaterial).color.set(o.dimX !== undefined && b.position.x > o.dimX ? "#4a4658" : "#fffdf0"));
  };

  const dim = (k: number) => { ceilM.color.set("#efe6d4").multiplyScalar(k); strips.flat().forEach((b) => (b.material as THREE.MeshBasicMaterial).color.set("#fffdf0").multiplyScalar(Math.min(1, k * 1.5))); };

  const service = (back: boolean) => { led.map = back ? ledB : ledA; pilotM.color.set(back ? "#3ae070" : "#ff3020"); pilots.forEach((p) => p.material.color.set(back ? "#3ae070" : "#ff4030")); };
  pose();
  return { dim, service, ledIn, root, tilt, mount, sideP, sideN, roof, ceil, tail, nose, under, bars, seatsP, seatsN, doors, pilots, poles, straps, strips, signIn, led, glassM, glint, lit, pose };
};
