import * as THREE from "three";
import { hash } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, signTex } from "./canvas";
import { mbox } from "./vehicle";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = false, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);
export const PICKUP = { len: 5.3, halfW: 1.0, wheelR: 0.48, height: 2.05, frontAxle: -0.95, rearAxle: -4.2, bedZ0: -2.6, bedZ1: -5.2, drumY: 0.62, drumZ: 0.18 };
export type PickupState = { pitch?: number; spin?: number; drum?: number; cargo?: number; wobble?: number; dig?: number };
export type PickupRig = { root: THREE.Group; body: THREE.Group; wheels: THREE.Group[]; drum: THREE.Group; cooler: THREE.Group; tools: THREE.Group; winchHook: () => THREE.Vector3; lights: THREE.MeshBasicMaterial };
const coralTex = (col: string) => paintTex(512, 512, (g) => { g.fillStyle = col; g.fillRect(0, 0, 512, 512); mottle(g, 512, 512, 260, 9, 0.12, 0.08, 26, "90,20,14", "255,220,200"); }, [1, 1]);
export const pickupTruck = (o: { col?: string; door?: string[] } = {}): PickupRig => {
  const P = PICKUP, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const col = o.col ?? "#f0644e";
  const t = coralTex(col); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 2, 1 / 2);
  const paint = setMat({ color: "#ffffff", map: t }), dark = toonMat({ color: "#2a2628" }), chrome = toonMat({ color: "#d8dcde" }), trim = toonMat({ color: "#3a3436" });
  const W = P.halfW;

  const lower = inkd(mbox(2 * W, 0.62, P.len - 0.2), paint, 0.014); lower.position.set(0, 0.92, -P.len / 2); body.add(lower);
  const hood = inkd(mbox(2 * W - 0.06, 0.28, 1.6), paint, 0.012); hood.position.set(0, 1.36, -0.95); hood.rotation.x = 0.06; body.add(hood);
  const cab = inkd(mbox(2 * W - 0.04, 0.82, 1.55), paint, 0.014); cab.position.set(0, 1.64, -2.45); body.add(cab);
  const roof = inkd(mbox(2 * W - 0.1, 0.08, 1.45), paint, 0.01); roof.position.set(0, 2.07, -2.5); body.add(roof);

  const glassT = paintTex(256, 128, (g) => { g.fillStyle = "#7ab4d8"; g.fillRect(0, 0, 256, 128); g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(40, 0); g.lineTo(90, 0); g.lineTo(40, 128); g.lineTo(-10, 128); g.fill(); g.fillStyle = "rgba(30,40,60,0.25)"; g.fillRect(0, 96, 256, 32); });
  const gm = toonMat({ map: glassT });
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2 * W - 0.24, 0.6), gm); ws.position.set(0, 1.72, -1.66); ws.rotation.x = -0.32; body.add(ws);
  for (const sd of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), gm); sw.position.set(sd * (W - 0.01), 1.76, -2.45); sw.rotation.y = sd * Math.PI / 2; body.add(sw); }
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(2 * W - 0.3, 0.4), gm); rw.position.set(0, 1.78, -3.23); rw.rotation.y = Math.PI; body.add(rw);

  const bedFloor = inkd(mbox(2 * W - 0.1, 0.06, 2.5), trim, 0.008); bedFloor.position.set(0, 1.12, -4.0); body.add(bedFloor);
  for (const sd of [-1, 1]) { const w = inkd(mbox(0.08, 0.42, 2.5), paint, 0.01); w.position.set(sd * (W - 0.04), 1.42, -4.0); body.add(w); }
  const gate = inkd(mbox(2 * W, 0.46, 0.08), paint, 0.01); gate.position.set(0, 1.38, -P.len + 0.08); body.add(gate);

  for (const z of [-3.1, -4.9]) { for (const sd of [-1, 1]) { const p = new THREE.Mesh(mbox(0.06, 0.6, 0.06), dark); p.position.set(sd * (W - 0.05), 1.9, z); body.add(p); } const c = inkd(mbox(2 * W, 0.06, 0.06), dark, 0.004); c.position.set(0, 2.2, z); body.add(c); }
  for (const sd of [-1, 1]) { const r = inkd(mbox(0.06, 0.06, 2.0), dark, 0.004); r.position.set(sd * (W - 0.05), 2.2, -4.0); body.add(r); }

  const cooler = new THREE.Group(); cooler.position.set(0.35, 1.36, -4.5); body.add(cooler);
  const cb = inkd(mbox(0.7, 0.42, 0.45), toonMat({ color: "#f4f2ec" }), 0.008); cooler.add(cb);
  const cl = inkd(mbox(0.72, 0.08, 0.47), toonMat({ color: "#2a8ac8" }), 0.006); cl.position.y = 0.24; cooler.add(cl);
  const tools = new THREE.Group(); tools.position.set(-0.45, 1.3, -3.7); body.add(tools);
  const sh = inkd(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), toonMat({ color: "#b8905a" }), 0.004); sh.rotation.x = Math.PI / 2; tools.add(sh);
  const blade = inkd(mbox(0.24, 0.02, 0.3), chrome, 0.004); blade.position.z = -0.7; tools.add(blade);
  const bk = inkd(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 12), toonMat({ color: "#f2c21e" }), 0.004); bk.position.set(0.15, 0.08, 0.35); tools.add(bk);

  const fb = inkd(mbox(2 * W + 0.12, 0.26, 0.22), dark, 0.01); fb.position.set(0, 0.62, 0.0); body.add(fb);
  const rb = inkd(mbox(2 * W + 0.08, 0.2, 0.16), dark, 0.01); rb.position.set(0, 0.62, -P.len + 0.02); body.add(rb);
  const grille = inkd(mbox(1.3, 0.36, 0.04), trim, 0.006); grille.position.set(0, 1.0, -0.08); body.add(grille);
  for (let i = 0; i < 4; i++) { const bar = new THREE.Mesh(mbox(1.22, 0.03, 0.02), chrome); bar.position.set(0, 0.88 + i * 0.08, -0.05); body.add(bar); }
  const lights = new THREE.MeshBasicMaterial({ color: "#fff6d0" });
  for (const sd of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), lights); h.position.set(sd * 0.78, 1.02, -0.08 + 0.002); body.add(h);
    const hr = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 20), chrome); hr.position.set(sd * 0.78, 1.02, -0.07); body.add(hr);
    const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.3), new THREE.MeshBasicMaterial({ color: "#c81e1e" })); tl.position.set(sd * 0.86, 1.1, -P.len - 0.002); tl.rotation.y = Math.PI; body.add(tl);
  }

  const drum = new THREE.Group(); drum.position.set(0, P.drumY, P.drumZ); body.add(drum);
  const dr = inkd(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 16), toonMat({ color: "#ff7a1a" }), 0.006); dr.rotation.z = Math.PI / 2; drum.add(dr);
  for (let i = 0; i < 6; i++) { const ln = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.008, 4, 16), toonMat({ color: "#c8540e" })); ln.position.x = -0.22 + i * 0.088; ln.rotation.y = Math.PI / 2; drum.add(ln); }
  const mot = inkd(mbox(0.3, 0.26, 0.26), dark, 0.006); mot.position.set(0.42, P.drumY, P.drumZ); body.add(mot);

  const lines = o.door ?? ["UNOFFICIAL", "BEACH RESCUE"];
  const dt = signTex(lines, 1.3, 0.5, { kind: "board", bg: col, fg: "#fff6e8", border: null, seed: 31 });
  for (const sd of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.5), new THREE.MeshBasicMaterial({ map: dt, transparent: true })); d.position.set(sd * (W + 0.012), 1.0, -2.45); d.rotation.y = sd * Math.PI / 2; body.add(d); }

  const wheels: THREE.Group[] = [];
  for (const z of [P.frontAxle, P.rearAxle]) for (const sd of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sd * (W - 0.05), P.wheelR, z); body.add(g);
    const ty = inkd(new THREE.CylinderGeometry(P.wheelR, P.wheelR, 0.38, 22), dark, 0.012, true); ty.rotation.z = Math.PI / 2; g.add(ty);
    const hb = inkd(new THREE.CylinderGeometry(0.22, 0.22, 0.4, 14), toonMat({ color: "#e8e4dc" }), 0.006, true); hb.rotation.z = Math.PI / 2; g.add(hb);
    for (let k = 0; k < 5; k++) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.04), dark); n.rotation.x = (k / 5) * Math.PI; g.add(n); }
    wheels.push(g);
  }
  const fenderM = paint;
  for (const z of [P.frontAxle, P.rearAxle]) for (const sd of [-1, 1]) { const f = inkd(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 16, 1, true, 0, Math.PI), fenderM, 0.008); f.rotation.set(0, 0, Math.PI / 2); f.position.set(sd * (W - 0.02), P.wheelR + 0.05, z); body.add(f); }
  void hash;
  const winchHook = () => { root.updateMatrixWorld(true); return drum.localToWorld(new THREE.Vector3(0, -0.1, 0.12)); };
  const rig = { root, body, wheels, drum, cooler, tools, winchHook, lights };
  posePickup(rig, {});
  return rig;
};
export const posePickup = (R: PickupRig, s: PickupState) => {
  const P = PICKUP, a = s.pitch ?? 0;

  const over = Math.max(0, Math.min(1, (a - Math.PI / 2) / (Math.PI / 2)));
  R.body.rotation.set(a, 0, s.wobble ?? 0);
  R.body.position.set(0, P.height * Math.sin(over * Math.PI / 2) * 1.0 - (s.dig ?? 0), -0.0);
  R.wheels.forEach((w) => (w.rotation.x = s.spin ?? 0));
  R.drum.rotation.x = s.drum ?? 0;
  const c = s.cargo ?? 0;
  R.cooler.position.set(0.35, 1.36 + 0.3 * Math.sin(c * 2), -4.5 - 1.6 * c); R.cooler.rotation.set(c * 2.2, c * 0.6, c * 0.9);
  R.tools.position.set(-0.45, 1.3 + 0.2 * Math.sin(c * 2), -3.7 - 2.2 * c); R.tools.rotation.set(c * 1.4, -c * 0.8, c * 1.6);
};
