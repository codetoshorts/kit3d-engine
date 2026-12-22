// The staging: one function per shot, PURE in the frame number f. It poses the world (world.ts) and returns the camera.
// The beats come from timeline.ts (EV), which comes from the word times. Q holds the framings: inputProps.q overrides any of them for test stills.
import * as THREE from "three";
import { ARM_C, Pose, V3, clamp, lerp, ease, keys, Shot, pushIn, handheld, shake, applyShot, classicView, KIT_VIEW, CLASSIC_SHADE, walk, beat, withStartle, withLife, withReact } from "../../src/kit3d";
import { World, LightName, applyLight, AT } from "./world";
import { Who } from "./cast";
import { EV, shotAt, ShotId } from "./timeline";
import { WG } from "./wagon";

type Sh = { x: number; y: number; roll: number };
type Ret = { shot: Shot; shake?: Sh; light: LightName; at: V3; hand?: number; area?: number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const k01 = (f: number, a: number, b: number) => clamp((f - a) / (b - a));
const S = (pos: V3, look: V3, fov: number, roll = 0): Shot => ({ pos: V(...pos), look: V(...look), fov, roll });
const off = (p: V3, x: number): V3 => [p[0] + x, p[1], p[2]];
const blinkAt = (f: number, seed: number) => { const u = Math.floor(f + seed * 13) % (70 + seed * 9); return u < 3 ? (u === 1 ? 1 : 0.6) : 0; };
/** the mouth snaps between three fixed shapes, one every 3 frames, while the character speaks (word ranges in frames) */
const talkK = (f: number, words: [number, number][]) => (words.some(([a, b]) => f >= a && f < b) ? [0.25, 0.95, 0.55][Math.floor(f / 3) % 3] : 0);

/** framing (inputProps.q overrides any of these for test stills) */
export const Q: Record<string, any> = {
  S1pos: [1.0, 1.15, 4.4], S1look: [-0.25, 1.05, 1.0], S1fov: 52,
  S2pos: [0.55, 1.05, 4.35], S2look: [0.0, 1.05, 0.4], S2fov: 52,
  S3pos: [2.35, 1.3, 0.1], S3look: [0.25, 1.05, -0.25], S3fov: 50,
  S4pos: [1.85, 1.38, -0.65], S4look: [1.85, 1.3, 2.4], S4fov: 44,
  S5pos: [-1.05, 1.2, 1.22], S5look: [-1.05, 1.12, -0.85], S5fov: 40,
  S6pos: [10.5, 1.55, 3.0], S6look: [-4.0, 1.0, 1.0], S6fov: 50,
  S8pos: [0.0, 2.0, 5.6], S8look: [0.0, 0.75, 1.4], S8fov: 36,
  S9pos: [2.2, 1.3, 1.0], S9look: [0.25, 1.1, -0.25], S9fov: 46,
  S10pos: [1.8, 1.32, -0.95], S10look: [1.8, 1.3, 3.0], S10fov: 50,
  S11pos: [13.5, 1.6, 3.2], S11look: [2.0, 1.2, -0.2], S11fov: 50,
  S13pos: [10.6, 1.35, -0.6], S13look: [9.4, 1.35, 3.5], S13fov: 50,
  S14pos: [-1.05, 1.2, 1.22], S14look: [-1.05, 1.15, -0.85], S14fov: 34,
  S15pos: [0.15, 1.2, 4.45], S15look: [0.0, 1.12, 0.6], S15fov: 48,
  S16pos: [4.35, 1.0, 1.95], S16look: [3.0, 0.95, 4.2], S16fov: 44,
  S17pos: [0.0, 1.2, 4.5], S17look: [0.0, 1.12, 2.0], S17fov: 34,
};
export const setQ = (q?: Record<string, unknown>) => { if (q) Object.assign(Q, q); };

/** place and pose one character inside `parent` (the car's mount by default). Every frame starts from rest: no state is carried. */
const put = (W: World, who: Who, f: number, p: Pose, parent?: THREE.Object3D) => {
  const c = W.cast[who], par = parent ?? W.car.mount;
  if (c.root.parent !== par) par.add(c.root);
  c.root.visible = true;
  c.apply({ armL: ARM_C.rest, armR: ARM_C.rest, blink: blinkAt(f, who.length), ...p }, f);
  c.root.updateMatrixWorld(true);
  return c;
};
/** seated with the hips h metres above the feet, knees in front */
const sit = (W: World, who: Who, h: number, fwd = 0.55): Pose => { const d = W.cast[who].dims; return { bob: h / (d.legLen * d.s) - 1, footL: [0.06, 0, fwd], footR: [0.06, 0, fwd] }; };
/** walk in a straight line from a to b starting at f0 (feet planted: the stride sets the speed) */
const walker = (W: World, who: Who, f: number, a: V3, b: V3, f0: number, extra: Pose = {}, parent?: THREE.Object3D, cad = 4.4) => {
  const d = W.cast[who].dims, A = V(...a), B = V(...b), L = A.distanceTo(B);
  const w = walk(Math.max(0, f - f0), d.legLen * d.s, { cadence: cad, stride: 0.8, lift: 0.16, bob: 0.05 });
  const dist = Math.min(L, w.dist), at = A.clone().lerp(B, dist / L), yaw = Math.atan2(B.x - A.x, B.z - A.z);
  const moving = f >= f0 && w.dist < L;
  const c = put(W, who, f, { pos: [at.x, a[1], at.z], yaw, ...(moving ? w.pose : {}), lean: moving ? 0.08 : 0, ...extra }, parent);
  return { c, at: [at.x, a[1], at.z] as V3, moving };
};
/** put the suitcase in `parent` space at p */
const putCase = (W: World, p: V3, yaw = 0, parent?: THREE.Object3D, tilt = 0) => {
  const s = W.bagCase, par = parent ?? W.root; if (s.parent !== par) par.add(s);
  s.visible = true; s.position.set(...p); s.rotation.set(0, yaw, tilt); s.updateMatrixWorld(true);
};
const putBird = (W: World, p: V3, yaw: number, f: number, hop = 0, parent?: THREE.Object3D) => {
  const b = W.bird, par = parent ?? W.root; if (b.root.parent !== par) par.add(b.root);
  b.root.visible = true; b.root.position.set(...p); b.root.rotation.y = yaw; b.pose(f, hop);
};
/** the car(s): x of the lead car, its doors, the LED (false = LAST STOP, true = LINE 6), lean on curves */
const train = (W: World, x: number, o: { open?: number[]; back?: boolean; roll?: number; second?: boolean } = {}) => {
  W.car.root.visible = true; W.car.root.position.set(x, 0, 0);
  W.car.pose({ open: o.open ?? [0, 0, 0], roll: o.roll ?? 0, swing: (o.roll ?? 0) * 4 }); W.car.service(!!o.back);
  W.car2.root.visible = !!o.second; W.car2.root.position.set(x + WG.L + 0.4, 0, 0); W.car2.pose({ open: 0, roll: o.roll ?? 0 }); W.car2.service(!!o.back);
};

const reset = (W: World) => {
  for (const c of Object.values(W.cast)) c.root.visible = false;
  W.bagCase.visible = false; W.bird.root.visible = false; W.car2.root.visible = false;
  W.car.dim(1); W.car.ledIn.visible = true; W.car.poles.forEach((p) => (p.visible = true));
  W.map.setLid(0); W.map.setGlow(0); W.map.arrow.set(0); W.bag.tag.visible = false;
};

/* ---------- the shots ---------- */
const COMPS: Record<ShotId, (W: World, f: number, a: number) => Ret> = {
  /** 1 "You hit the last stop." on the platform, low: you lean out of the open door, laughing; the friend drags the suitcase out */
  S1: (W, f) => {
    train(W, AT.A, { open: [0, 1, 0] });
    let p: Pose = { pos: [0.4, 0, 0.95], yaw: 0.15, expr: "laugh", armL: ARM_C.rest, armR: { hand: [0.3, 0.6, 0.5], pole: [1, -0.3, 0] } };
    p = withLife(p, f, 2, true, 1);
    put(W, "rider", f, { ...p, talk: 0 });
    const fr = walker(W, "friend", f, [-0.3, 0, 0.45], [-1.5, 0, 2.6], 0, { expr: "effort", armR: { hand: [0.32, -0.55, -0.55], pole: [1, 0, 0.3] } });
    // the suitcase follows the friend's hand, one stride behind, and thumps down on "stop"
    const yaw = Math.atan2(-1.5 + 0.3, 2.6 - 0.45), back = V(Math.sin(yaw), 0, Math.cos(yaw)).multiplyScalar(-0.55);
    const thump = f >= EV.stop ? 0 : 0.35 * (1 - k01(f, EV.stop - 5, EV.stop));
    putCase(W, [AT.A + fr.at[0] + back.x - 0.12, 0, fr.at[2] + back.z], yaw, undefined, thump);
    const sh = shake(f, EV.stop, { amp: 0.01, dur: 6 });
    return { shot: pushIn(S(off(Q.S1pos, AT.A), off(Q.S1look, AT.A), Q.S1fov), f, 0, 25, 0.08), shake: sh, light: "station", at: [AT.A, 0, 1.5] };
  },
  /** 2 "Everyone gets off." from the platform into the open door: three passengers file out past a pigeon; you stay in the car */
  S2: (W, f) => {
    train(W, AT.A, { open: [0, 1, 0] });
    put(W, "rider", f, withLife({ pos: [0.1, 0, -0.35], yaw: 0, expr: "smug", armL: ARM_C.hips, armR: ARM_C.hips }, f, 3));
    walker(W, "commuter", f, [-0.15, 0, 0.6], [-2.2, 0, 4.4], 22, { expr: "deadpan" });
    walker(W, "shopper", f, [0.35, 0, 0.2], [2.3, 0, 4.4], 29, { expr: "polite" });
    walker(W, "conductor", f, [0.0, 0, -0.1], [-2.6, 0, 3.6], 37, { expr: "neutral" });
    putBird(W, [AT.A - 0.75, 0, 2.55], 0.9 + 0.3 * Math.sin(f * 0.15), f);
    return { shot: S(off(Q.S2pos, AT.A), off(Q.S2look, AT.A), Q.S2fov), light: "station", at: [AT.A, 0, 1.5] };
  },
  /** 3 "You don't." inside, alone: hand on the pole, smug; the doors shut behind you on "don't" */
  S3: (W, f) => {
    const shut = ease.in(k01(f, EV.dont - 2, EV.dont + 4));
    train(W, AT.A, { open: [0, 1 - shut, 0] });
    W.car.poles[1].visible = true;
    let p: Pose = { pos: [0.22, 0, -0.18], yaw: 1.25, expr: "smug", armR: { hand: [0.1, 0.25, 0.75], pole: [1, -0.5, 0] }, armL: ARM_C.hips, headTilt: 0.08 };
    p = beat(p, { ...p, expr: "wink", headTilt: -0.12, lean: -0.05 }, f, EV.dont, { antic: 3 });
    put(W, "rider", f, withLife(p, f, 3));
    return { shot: pushIn(S(off(Q.S3pos, AT.A), off(Q.S3look, AT.A), Q.S3fov), f, 47, 62, 0.1), shake: shake(f, EV.dont + 4, { amp: 0.012, dur: 7 }), light: "car", at: [AT.A, 0, 0] };
  },
  /** 4 "You gotta get off!" through the window: the friend shouts and waves; the back of your beanie on the right */
  S4: (W, f) => {
    train(W, AT.A, { open: [0, 0, 0] });
    put(W, "rider", f, { pos: [2.75, 0, 0.3], yaw: 0.05, expr: "smug" });
    let p: Pose = { pos: [1.75, 0, 2.15], yaw: Math.PI + 0.05, expr: "angry", armL: ARM_C.rest, armR: { hand: [0.45, 0.75, 0.3], pole: [1, -0.3, 0] } };
    const wave = Math.sin(f * 0.9) * 0.25;
    p = { ...p, armR: { hand: [0.45 + wave, 0.72, 0.3], pole: [1, -0.3, 0] } };
    if (f >= EV.getOff - 2) p = beat(p, { ...p, expr: "scream", lean: 0.12, armL: { hand: [0.5, 0.55, 0.45], pole: [1, -0.3, 0] } }, f, EV.getOff);
    p = withLife(p, f, 5, true, 1.4);
    put(W, "friend", f, { ...p, talk: talkK(f, [[64, 90]]) }, W.root);
    W.cast.friend.root.position.x += AT.A;
    putCase(W, [AT.A + 1.15, 0, 2.3], 0.3);
    return { shot: S(off(Q.S4pos, AT.A), off(Q.S4look, AT.A), Q.S4fov), shake: shake(f, EV.getOff, { amp: 0.008, dur: 8 }), light: "car", at: [AT.A + 1.8, 0, 1.2] };
  },
  /** 5 "I wanna see what happens." close on you: the grin grows, a little lean in on "happens" */
  S5: (W, f) => {
    train(W, AT.A);
    let p: Pose = { pos: [-1.05, 0, -0.85], yaw: 0, expr: "grin", armL: ARM_C.rest, armR: ARM_C.rest };
    p = beat(p, { ...p, expr: "cheer", lean: 0.1, armL: ARM_C.fists, armR: ARM_C.fists }, f, EV.happens, { antic: 4 });
    p = withLife(p, f, 7, true, 1.2);
    put(W, "rider", f, { ...p, talk: talkK(f, [[92, 122]]) * (f >= EV.happens ? 0.5 : 1), gaze: [0.15, -0.05] });
    return { shot: pushIn(S(off(Q.S5pos, AT.A), off(Q.S5look, AT.A), Q.S5fov), f, 90, 122, 0.16), light: "car", at: [AT.A - 1, 0, 0], hand: 0.6 };
  },
  /** 6 "On this New York line," the train pulls out into the tunnel; the friend stays on the platform, with the suitcase */
  S6: (W, f) => {
    const x = AT.A - 15 * ease.in(k01(f, EV.depart, 152 + 12));
    train(W, x);
    put(W, "rider", f, withLife({ pos: [4.95, 0, 0.15], yaw: Math.PI / 2, expr: "laugh", armR: { hand: [0.45 + 0.2 * Math.sin(f * 0.8), 0.75, 0.3], pole: [1, -0.3, 0] } }, f, 2));
    put(W, "friend", f, withLife({ pos: [AT.A + 8.3, 0, 3.4], yaw: -Math.PI / 2 - 0.3, expr: "sad", armL: ARM_C.rest, armR: { hand: [0.2, -0.6, -0.4] } }, f, 4), W.root);
    putCase(W, [AT.A + 7.8, 0, 3.85], 0.2);
    return { shot: S(off(Q.S6pos, AT.A), off(Q.S6look, AT.A), Q.S6fov), light: "station", at: [AT.A + 2, 0, 1.5], area: 14 };
  },
  /** 7 "the train doesn't back up. It loops around," the ground lifts off like a lid: the line as a toy map.
   *  An arrow tries to send the train back (crossed out), then the loop lights up and the train runs round it. */
  S7: (W, f) => {
    const M = W.map, X = AT.MAP;
    M.setLid(ease.inOut(k01(f, 153, 172)));
    const u = keys(f, [[152, 0.11], [176, 0.24], [186, 0.27], [205, 0.66]], ease.inOut);
    M.setTrain(u);
    const ar = k01(f, EV.doesnt + 2, EV.backUp + 2), arOut = k01(f, 183, 188);
    M.arrow.set(ease.out(ar) * (1 - arOut), 1 + 0.25 * Math.sin(Math.max(0, f - EV.backUp) * 0.8) * (1 - arOut));
    M.setGlow(ease.inOut(k01(f, 186, 204)));
    // the camera: high and tilted while the lid opens, then it rises to see the whole loop ("It loops")
    const A = S([X + 2.6, 7.2, 8.2], [X + 0.2, 0, 0.6], 40), B = S([X + 0.8, 11.5, 4.6], [X, 0, -1.2], 42);
    const k = ease.inOut(k01(f, 183, 200));
    const shot: Shot = { pos: A.pos.clone().lerp(B.pos, k), look: A.look.clone().lerp(B.look, k), fov: lerp(A.fov, B.fov, k), roll: 0 };
    return { shot: pushIn(shot, f, 152, 183, 0.1), light: "map", at: [X, 0, 0], hand: 0.5, area: 9 };
  },
  /** 8 "like a suitcase at baggage claim." you ride the carousel with a YOU tag, unimpressed */
  S8: (W, f, a) => {
    const t = (f - a) / 30, X = AT.BAG;
    const seat = W.bag.set(t, 0.25 - 0.035 * 0.7);
    const pos: V3 = [X + seat.pos[0], seat.pos[1], seat.pos[2]];
    let p: Pose = { pos, yaw: seat.yaw, ...sit(W, "rider", 0.16, 0.5), expr: "deadpan", armL: { hand: [0.3, -0.55, 0.45] }, armR: { hand: [0.3, -0.55, 0.45] } };
    p = beat(p, { ...p, expr: "skeptic", headTilt: 0.12 }, f, EV.baggage);
    const c = put(W, "rider", f, p, W.root);
    const ch = c.anchor("chest"); W.bag.tag.visible = true; W.bag.tag.position.copy(ch).add(V(0.0, -0.12, 0.16)); W.bag.tag.rotation.set(0, 0, 0.1 * Math.sin(f * 0.2));
    if (W.bag.tag.parent !== W.root) W.root.add(W.bag.tag);
    const shot = S([X + Q.S8pos[0], Q.S8pos[1], Q.S8pos[2]], [X + Q.S8look[0], Q.S8look[1], Q.S8look[2]], Q.S8fov);
    return { shot: pushIn(shot, f, a, 247, 0.12), light: "bag", at: [X, 0, 1], area: 8 };
  },
  /** 9 "On the curve:" inside, the car leans into the curve; you grab the pole, worried */
  S9: (W, f) => {
    const roll = 0.07 * ease.inOut(k01(f, 247, 256)) + 0.01 * Math.sin(f * 0.7);
    train(W, 1500, { roll });
    let p: Pose = { pos: [0.22, 0, -0.18], yaw: 1.15, expr: "dread", armR: { hand: [0.1, 0.3, 0.75], pole: [1, -0.5, 0] }, armL: ARM_C.fists, side: -roll * 2 };
    p = beat(p, { ...p, expr: "wow", headTilt: -0.1 }, f, EV.curve);
    put(W, "rider", f, p);
    const s = S(off(Q.S9pos, 1500), off(Q.S9look, 1500), Q.S9fov, -roll * 0.6);
    return { shot: s, light: "car", at: [1500, 0, 0], hand: 1.6 };
  },
  /** 10 "a station closed" through the window: the closed station slides past; you lean in on "closed" */
  S10: (W, f) => {
    const x = AT.GHOST + 5.4 + (f - 262) * 0.12;
    train(W, x, { second: true });
    const lean = ease.out(k01(f, EV.closed - 4, EV.closed + 4));
    put(W, "rider", f, { pos: [2.55 - 0.25 * lean, 0, -0.75 + 0.9 * lean], yaw: -0.2, expr: "wow" });
    return { shot: S(off(Q.S10pos, x), off(Q.S10look, x), Q.S10fov), light: "ghost", at: [x, 0, 1.5], hand: 0.7 };
  },
  /** 11 "eighty years ago." wide, from the old platform: the train runs through under the skylight without stopping */
  S11: (W, f) => {
    const x = AT.GHOST - 26 + (f - 286) * 0.55;
    train(W, x, { second: true });
    return { shot: pushIn(S(off(Q.S11pos, AT.GHOST), off(Q.S11look, AT.GHOST), Q.S11fov), f, 286, 315, 0.08), light: "ghost", at: [AT.GHOST + 4, 0, 1], area: 16, hand: 0.6 };
  },
  /** 12 "Arches, lamps," a tilt from the green arches up to a chandelier */
  S12: (W, f) => {
    const X = AT.GHOST;
    const k = ease.inOut(k01(f, 320, 340));
    const pos = V(X - 0.6, 1.5, 2.6).lerp(V(X - 0.9, 1.7, 2.2), k);
    const look = V(X - 2.0, 2.6, -3.6).lerp(V(X - 3.2, 2.9, 0.9), k);
    return { shot: { pos, look, fov: lerp(52, 44, k), roll: lerp(0.06, 0, k) }, light: "ghost", at: [X - 2, 0, 0], hand: 0.8 };
  },
  /** 13 "nobody." the station sign and an empty bench */
  S13: (W, f) => {
    const X = AT.GHOST;
    return { shot: pushIn(S(off(Q.S13pos, X), off(Q.S13look, X), Q.S13fov), f, 350, 364, 0.1), light: "ghost", at: [X + 9.4, 0, 3], hand: 0.5 };
  },
  /** 14 "It doesn't stop." close on you: the grin is gone (the picture goes to black in LastStop.tsx) */
  S14: (W, f) => {
    train(W, 1500, { roll: 0.01 * Math.sin(f * 0.6) });
    let p: Pose = { pos: [-1.05, 0, -0.85], yaw: 0, expr: "wow", gaze: [0.4, 0] };
    p = beat(p, { ...p, expr: "shock", gaze: [0, 0] }, f, EV.stopB, { antic: 2 });
    put(W, "rider", f, withReact(p, f, EV.stopB));
    W.car.dim(lerp(1, 0.4, k01(f, 372, 382)));
    return { shot: pushIn(S(off(Q.S14pos, 1500), off(Q.S14look, 1500), Q.S14fov), f, 364, 383, 0.2), light: "car", at: [1500 - 1, 0, 0], hand: 0.6 };
  },
  /** 15 "You get off on the other platform." the other platform, LINE 6: you step out and cheer; the pigeon steps out after you */
  S15: (W, f) => {
    const X = AT.B;
    train(W, X, { open: [0, 1, 0], back: true });
    const w = walker(W, "rider", f, [0, 0, 0.5], [0, 0, 2.0], 384, { expr: "laugh" }, undefined, 5.0);
    if (!w.moving && f > 395) {
      let p: Pose = { pos: [0, 0, 2.0], yaw: 0, expr: "laugh" };
      p = beat(p, { ...p, expr: "cheer", armL: ARM_C.up, armR: ARM_C.up }, f, EV.other);
      p = withLife(p, f, 9, true, 1.5);
      put(W, "rider", f, p);
    }
    const bk = k01(f, 398, 414), bp = V(0.55, 0, 0.6).lerp(V(0.85, 0, 2.6), ease.inOut(bk));
    putBird(W, [X + bp.x, 0, bp.z], 0.1, f, bk > 0 && bk < 1 ? 1 : 0);
    return { shot: S(off(Q.S15pos, X), off(Q.S15look, X), Q.S15fov), light: "station", at: [X, 0, 1.5] };
  },
  /** 16 "Your suitcase" back at the last stop: the friend, sitting on the suitcase, waiting */
  S16: (W, f) => {
    const X = AT.A;
    putCase(W, [X + 3.0, 0, 4.12], 2.6);
    let p: Pose = { pos: [X + 3.0, 0, 4.15], yaw: 2.6, ...sit(W, "friend", 0.66, 0.45), expr: "sleepy", armL: { hand: [-0.2, 0.3, 0.6], pole: [0.4, -1, 0.1] }, armR: { hand: [0.3, -0.55, 0.45] }, headTilt: 0.18 };
    p = beat(p, { ...p, expr: "sad" }, f, EV.yourSuitcase + 6);
    put(W, "friend", f, p, W.root);
    return { shot: pushIn(S(off(Q.S16pos, X), off(Q.S16look, X), Q.S16fov), f, 426, 450, 0.1), light: "station", at: [X + 3, 0, 3.5] };
  },
  /** 17 "doesn't." close on you, on the other platform: the penny drops */
  S17: (W, f) => {
    const X = AT.B;
    train(W, X, { open: [0, 1, 0], back: true });
    let p: Pose = { pos: [0, 0, 2.0], yaw: 0, expr: "cheer", armL: ARM_C.rest, armR: ARM_C.rest };
    p = beat(p, { ...p, expr: "effort", armL: ARM_C.fists, armR: ARM_C.fists }, f, 452, { antic: 2 });
    put(W, "rider", f, withStartle(p, f, 452, 0.8));
    return { shot: pushIn(S(off(Q.S17pos, X), off(Q.S17look, X), Q.S17fov), f, 450, 472, 0.12), shake: shake(f, 452, { amp: 0.01, dur: 8 }), light: "station", at: [X, 0, 2] };
  },
};

/** pose the whole world for frame f and place the camera. Two passes: the classic faces slide towards the camera, so the second pass
 *  poses them for THIS frame's camera. `fixed` = a fixed test camera (inputProps.cam). */
export const stageFrame = (W: World, f: number, scene: THREE.Scene, cam: THREE.PerspectiveCamera, fixed?: Shot) => {
  const c = shotAt(f);
  let r: Ret | null = null;
  for (let pass = 0; pass < 2; pass++) {
    reset(W);
    r = COMPS[c.id](W, f, c.a);
    const shot = fixed ?? handheld(r.shot, f, r.hand ?? 0.8, c.a);
    cam.near = 0.05; cam.far = 400; applyShot(cam, shot, fixed ? undefined : r.shake); classicView(cam); KIT_VIEW.cam = cam;
  }
  applyLight(W, scene, r!.light, r!.at, r!.area ?? 9); CLASSIC_SHADE.recv.value = 0;
};
