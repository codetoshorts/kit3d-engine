import * as THREE from "three";
import { V3, clamp, lerp } from "./palette";
import { ease, Ease } from "./pose";

export type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll?: number };
const v = (a: V3 | THREE.Vector3) => (a instanceof THREE.Vector3 ? a.clone() : new THREE.Vector3(a[0], a[1], a[2]));
export const cloneShot = (s: Shot): Shot => ({ pos: s.pos.clone(), look: s.look.clone(), fov: s.fov, roll: s.roll ?? 0 });

export const aim = (target: V3 | THREE.Vector3, o: { az: number; el?: number; dist: number; fov?: number; lookUp?: number; roll?: number }): Shot => {
  const t = v(target), el = o.el ?? 0.08;
  const pos = new THREE.Vector3(t.x + Math.sin(o.az) * Math.cos(el) * o.dist, t.y + Math.sin(el) * o.dist, t.z + Math.cos(o.az) * Math.cos(el) * o.dist);
  pos.y = Math.max(0.12, pos.y);
  return { pos, look: t.clone().add(new THREE.Vector3(0, o.lookUp ?? 0, 0)), fov: o.fov ?? 32, roll: o.roll ?? 0 };
};

export const facing = (yaw: number, a: "front" | "3/4L" | "3/4R" | "profileL" | "profileR" | "back" | "backL" | "backR") =>
  yaw + ({ front: 0, "3/4L": 0.72, "3/4R": -0.72, profileL: Math.PI / 2, profileR: -Math.PI / 2, back: Math.PI, backL: 2.4, backR: -2.4 } as const)[a];

export const lowAngle = (target: V3 | THREE.Vector3, az: number, dist: number, fov = 34, el = -0.36) => aim(target, { az, el, dist, fov });

export const highAngle = (target: V3 | THREE.Vector3, az: number, dist: number, fov = 34, el = 0.62) => aim(target, { az, el, dist, fov });

export const profile = (target: V3 | THREE.Vector3, yaw: number, dist: number, side: 1 | -1 = 1, fov = 30, el = 0.05) =>
  aim(target, { az: facing(yaw, side > 0 ? "profileL" : "profileR"), el, dist, fov });

export const overShoulder = (fg: { head: V3 | THREE.Vector3 }, target: V3 | THREE.Vector3, o: { side?: 1 | -1; back?: number; out?: number; up?: number; fov?: number; lookUp?: number; shift?: number } = {}): Shot => {
  const h = v(fg.head), t = v(target);
  const dir = t.clone().sub(h).setY(0).normalize();
  const sideV = new THREE.Vector3(dir.z, 0, -dir.x).multiplyScalar(o.side ?? -1);
  const pos = h.clone().addScaledVector(dir, -(o.back ?? 0.8)).addScaledVector(sideV, o.out ?? 0.32).add(new THREE.Vector3(0, o.up ?? 0.04, 0));

  return { pos, look: t.clone().add(new THREE.Vector3(0, o.lookUp ?? -0.04, 0)).addScaledVector(sideV, o.shift ?? -0.3), fov: o.fov ?? 44, roll: 0 };
};

export const pushIn = (s: Shot, f: number, f0: number, f1: number, rate = 0.18, e: Ease = ease.out): Shot => {
  const T = (f1 - f0) / 30, k = e(clamp((f - f0) / Math.max(1e-6, f1 - f0)));
  const grow = 1 + rate * T * k;
  const out = cloneShot(s);
  const d = s.pos.clone().sub(s.look);
  out.pos.copy(s.look).addScaledVector(d, 1 / grow);
  return out;
};

export const snapZoom = (s: Shot, f: number, f0: number, k = 0.15, dur = 4): Shot => {
  const z = ease.snap(clamp((f - f0) / dur));
  const out = cloneShot(s);
  out.fov = (2 * Math.atan(Math.tan(((s.fov * Math.PI) / 180) / 2) / (1 + k * z)) * 180) / Math.PI;
  return out;
};

export type Whip = { f: number; dur?: number; ang: number; axis?: "pan" | "tilt" };
export const whipOut = (s: Shot, f: number, w: Whip) => {
  const dur = w.dur ?? 5, t = clamp((f - (w.f - dur)) / dur);
  return t <= 0 ? s : turnLook(s, ease.in(t) * w.ang, w.axis);
};
export const whipIn = (s: Shot, f: number, w: Whip) => {
  const dur = w.dur ?? 5, t = clamp((f - w.f) / dur);
  return t >= 1 ? s : turnLook(s, (1 - ease.out(t)) * -w.ang, w.axis);
};
const turnLook = (s: Shot, a: number, axis: "pan" | "tilt" = "pan"): Shot => {
  const out = cloneShot(s), d = s.look.clone().sub(s.pos);
  if (axis === "pan") d.applyAxisAngle(new THREE.Vector3(0, 1, 0), -a);
  else { const side = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize(); d.applyAxisAngle(side, -a); }
  out.look.copy(s.pos).add(d);
  return out;
};

export type WhipLinkT = Whip & { fovOut?: number; fovIn?: number };
export const whipLink = (s: Shot, f: number, w: Whip) => (f < w.f ? whipOut(s, f, w) : whipIn(s, f, w));

export const whipLinks = (...ws: WhipLinkT[]) => ws.flatMap((w) => [{ side: "out" as const, w, fov: w.fovOut ?? 34 }, { side: "in" as const, w, fov: w.fovIn ?? 34 }]);

export const whipBlurPx = (f: number, whips: { side: "out" | "in"; w: Whip; fov: number }[], viewH = 1920, k = 0.5) => {
  let px = 0, vert = false;
  for (const { side, w, fov } of whips) {
    const dur = w.dur ?? 5;
    const t = side === "out" ? (f - (w.f - dur)) / dur : (f - w.f) / dur;
    if (t < 0 || t > 1) continue;
    const dA = Math.abs(w.ang) * (side === "out" ? 2 * t : 2 * (1 - t)) / dur;
    const focal = viewH / 2 / Math.tan(((fov * Math.PI) / 180) / 2);
    const b = dA * focal * k;
    if (b > px) { px = b; vert = w.axis === "tilt"; }
  }
  return { px: Math.min(px, 160), vertical: vert };
};

export const handheld = (s: Shot, f: number, amt = 1, seed = 0): Shot => {
  if (!amt) return s;
  const t = f / 30 + seed * 7.13, ph = seed * 2.37;

  const n = (a: number, b: number, c: number, p: number) => Math.sin(t * a + p + ph) * 0.52 + Math.sin(t * b + p * 2.3 + 1.1 + ph) * 0.3 + Math.sin(t * c + p * 0.7 + 2.3 - ph) * 0.18;
  const drift = (p: number) => n(0.71, 1.13, 1.37, p), sway = (p: number) => n(3.3, 4.9, 5.7, p), tremor = (p: number) => n(11.3, 15.7, 18.9, p);
  const yaw = (drift(0.4) * 0.012 + sway(1.3) * 0.005 + tremor(0.2) * 0.0016) * amt;
  const pitch = (drift(2.1) * 0.008 + sway(0.7) * 0.0042 + tremor(3.3) * 0.0015) * amt;
  const roll = (drift(4.1) * 0.007 + sway(2.9) * 0.0028 + tremor(5.1) * 0.0008) * amt;
  const out = cloneShot(s);
  const fwd = s.look.clone().sub(s.pos), dist = fwd.length();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();

  const near = clamp(dist / 2.5, 0.35, 1);
  out.pos.addScaledVector(right, (drift(1.7) * 0.025 + sway(4.4) * 0.006) * amt * near)
    .add(new THREE.Vector3(0, (drift(5.2) * 0.018 + sway(0.9) * 0.005) * amt * near, 0))
    .addScaledVector(fwd.clone().normalize(), drift(3.6) * 0.02 * amt * near);
  const d = fwd.clone();
  d.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  const side = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0)).normalize();
  d.applyAxisAngle(side, pitch);
  out.look.copy(out.pos).add(d);
  out.roll = (s.roll ?? 0) + roll;
  return out;
};

export const shake = (f: number, f0: number, o: { amp?: number; dur?: number; seed?: number; roll?: number } = {}) => {
  const dur = o.dur ?? 10, t = f - f0;
  if (t < 0 || t >= dur) return { x: 0, y: 0, roll: 0 };
  const k = (1 - t / dur) ** 1.6, amp = (o.amp ?? 0.02) * k, s = o.seed ?? 0, fi = Math.floor(f);
  const r = (i: number) => { const x = Math.sin((fi + s * 13.1) * 12.9898 + i * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };

  const alt = fi % 2 === 0 ? 1 : -1;
  return { x: amp * alt * (0.6 + 0.4 * Math.abs(r(1))), y: amp * 0.7 * r(2), roll: (o.roll ?? 0.012) * k * r(3) };
};

export const addShake = (...ss: { x: number; y: number; roll: number }[]) => ss.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, roll: a.roll + b.roll }), { x: 0, y: 0, roll: 0 });

export const mixShot = (a: Shot, b: Shot, k: number): Shot => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });

export const applyShot = (cam: THREE.PerspectiveCamera, s: Shot, sh?: { x: number; y: number; roll: number }, W = 1080, H = 1920) => {
  cam.position.copy(s.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(s.look);
  cam.rotateZ((s.roll ?? 0) + (sh?.roll ?? 0));
  cam.fov = s.fov;
  if (sh && (sh.x || sh.y)) cam.setViewOffset(W, H, sh.x * W, sh.y * W, W, H);
  else cam.clearViewOffset();
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
};
