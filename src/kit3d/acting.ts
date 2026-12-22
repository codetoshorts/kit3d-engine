import { Pose, ArmPose, mixPose, ease, Ease } from "./pose";
import { V3, clamp, lerp, hash } from "./palette";

const curveAt = (t: number, ks: number[]) => { if (t <= 0) return ks[0]; if (t >= ks.length - 1) return ks[ks.length - 1]; const i = Math.floor(t), u = t - i; return lerp(ks[i], ks[i + 1], u); };
const add = (p: Pose, k: "bob" | "lean" | "side" | "twist" | "torsoSquash" | "headSquash" | "headPitch" | "headTilt" | "headYaw" | "squash" | "fall" | "fallSide" | "flatten" | "hipShift", d: number): Pose => ({ ...p, [k]: ((p[k] as number | undefined) ?? 0) + d });

export type BeatOpts = {
  antic?: number;
  back?: number;
  move?: number;
  over?: number;
  settle?: number;
  body?: number;
  e?: Ease;
};
const BEAT: Required<BeatOpts> = { antic: 3, back: 0.15, move: 3, over: 0.14, settle: 5, body: 1, e: ease.snap };

export const beatK = (f: number, f0: number, o: BeatOpts = {}) => {
  const B = { ...BEAT, ...o }, t = f - f0;
  if (t < -B.antic) return 0;
  if (t < 0) return -B.back * ease.inOut((t + B.antic) / Math.max(1, B.antic));
  if (t < B.move) return lerp(-B.back, 1 + B.over, B.e(t / B.move));
  if (t < B.move + B.settle) return lerp(1 + B.over, 1, ease.inOut((t - B.move) / B.settle));
  return 1;
};

export const beatBody = (f: number, f0: number, o: BeatOpts = {}) => {
  const B = { ...BEAT, ...o }, t = f - f0, k = B.body;
  if (!k || t < -B.antic || t > B.move + B.settle + 4) return { bob: 0, torsoSquash: 0, headSquash: 0 };

  const T = [-B.antic, 0, B.move, B.move + 2, B.move + B.settle, B.move + B.settle + 4];
  const BOB = [0, -0.045, 0.012, -0.03, -0.006, 0], TS = [0, -0.05, 0.07, -0.06, 0.01, 0], HS = [0, -0.03, 0.06, -0.05, 0.01, 0];
  let i = 0; while (i < T.length - 2 && t >= T[i + 1]) i++;
  const u = clamp((t - T[i]) / Math.max(1e-6, T[i + 1] - T[i])), e = ease.inOut(u);
  return { bob: k * lerp(BOB[i], BOB[i + 1], e), torsoSquash: k * lerp(TS[i], TS[i + 1], e), headSquash: k * lerp(HS[i], HS[i + 1], e) };
};

export const beat = (a: Pose, b: Pose, f: number, f0: number, o: BeatOpts = {}): Pose => {
  const B = { ...BEAT, ...o };
  if (f < f0 - B.antic) return a;
  const q = mixPose(a, b, beatK(f, f0, B));
  const bb = beatBody(f, f0, B);
  return { ...q, bob: (q.bob ?? 0) + bb.bob, torsoSquash: (q.torsoSquash ?? 0) + bb.torsoSquash, headSquash: (q.headSquash ?? 0) + bb.headSquash };
};

export const acting = (f: number, base: Pose, keys: [number, Partial<Pose> | ((p: Pose) => Pose), BeatOpts?][]): Pose => {
  let p = base;
  for (const [f0, ch, o] of keys) {
    if (f < f0 - (o?.antic ?? BEAT.antic)) break;
    const target = typeof ch === "function" ? ch(p) : { ...p, ...ch };
    p = beat(p, target, f, f0, o);
  }
  return p;
};

export const withLean = (p: Pose, fwd: number, side = 0, twist = 0, body = 0.45): Pose => {
  let q = add(p, "lean", fwd * (1 - body));
  q = add(q, "fall", -fwd * body);
  q = add(q, "side", side * (1 - body));
  q = add(q, "fallSide", -side * body);
  return add(q, "twist", twist);
};

export const withStartle = (p: Pose, f: number, f0: number, amt = 1): Pose => {
  const t = f - f0;
  if (t < -2 || t > 14 || !amt) return p;
  const tt = t + 2;
  const bob = curveAt(tt, [0, -0.05, -0.06, 0.02, 0.03, 0.02, 0, -0.04, -0.03, -0.015, -0.006, 0]);
  const ts = curveAt(tt, [0, -0.05, -0.07, 0.1, 0.12, 0.08, 0.03, -0.07, -0.05, -0.02, 0.005, 0]);
  const hs = curveAt(tt, [0, -0.03, -0.05, 0.08, 0.1, 0.06, 0.02, -0.06, -0.04, -0.015, 0, 0]);
  const hop = curveAt(tt, [0, 0, 0, 0.02, 0.038, 0.04, 0.025, 0, 0, 0, 0, 0]);
  const pos = p.pos ?? [0, 0, 0];
  const q = add(add(add(p, "bob", amt * bob), "torsoSquash", amt * ts), "headSquash", amt * hs);
  return { ...q, pos: [pos[0], pos[1] + amt * hop, pos[2]] };
};

export const pointArm = (from: V3, yaw: number, at: V3, side: "L" | "R", shoulderY = 1.0, reach = 0.97): ArmPose => {
  const dx = at[0] - from[0], dy = at[1] - (from[1] + shoulderY), dz = at[2] - from[2];
  const c = Math.cos(yaw), s = Math.sin(yaw);
  let lx = dx * c - dz * s, lz = dx * s + dz * c, ly = dy;
  const n = Math.hypot(lx, ly, lz) || 1; lx /= n; ly /= n; lz /= n;
  return { hand: [(side === "L" ? 1 : -1) * lx * reach, ly * reach, lz * reach], pole: [1, -0.4, 0] };
};

export const yawTo = (from: V3, at: V3) => Math.atan2(at[0] - from[0], at[2] - from[2]);

export type RageOpts = {
  at: V3;
  side?: "L" | "R";
  antic?: number;
  lean?: number;
  turn?: number;
  jab?: number;
  until?: number;
  shoulderY?: number;
  flush?: number;
};

export const withRageAt = (p: Pose, f: number, f0: number, o: RageOpts): Pose => {
  const A = o.antic ?? 4, t = f - f0;
  if (t < -A) return p;
  const pos = p.pos ?? [0, 0, 0], side = o.side ?? "R", other = side === "R" ? "armL" : "armR";
  const yaw0 = p.yaw ?? 0, yawV = yawTo(pos, o.at), dy = Math.atan2(Math.sin(yawV - yaw0), Math.cos(yawV - yaw0));
  const yaw1 = yaw0 + dy * (o.turn ?? 0.7);

  const inhale: Pose = { ...p, torsoSquash: (p.torsoSquash ?? 0) + 0.07, headPitch: (p.headPitch ?? 0) - 0.12, [other]: { hand: [0.32, -0.55, -0.12], pole: [1, -0.2, -0.3] } };
  const inhaled = withLean(inhale, -0.1);

  let hit: Pose = { ...p, yaw: yaw1, headPitch: (p.headPitch ?? 0) - 0.06, [side === "R" ? "armR" : "armL"]: pointArm(pos, yaw1, o.at, side, o.shoulderY ?? 1.0), [other]: { hand: [0.34, -0.12, 0.3], pole: [1, -0.6, -0.2] } };
  hit = withLean(hit, o.lean ?? 0.2, 0, 0.1);
  let q: Pose;
  if (t < 0) q = mixPose(p, inhaled, ease.inOut((t + A) / A));
  else q = mixPose(inhaled, hit, beatK(f, f0, { antic: 0, move: 3, over: 0.18, settle: 6 }));
  if (t >= 0) {
    const bb = beatBody(f, f0, { antic: 0, move: 3, settle: 6, body: 1.3 });
    q = { ...q, bob: (q.bob ?? 0) + bb.bob, torsoSquash: (q.torsoSquash ?? 0) + bb.torsoSquash - 0.07 * clamp(1 - t / 3), headSquash: (q.headSquash ?? 0) + bb.headSquash };
    const fl = o.flush ?? 7;
    q.flush = clamp(t / fl);
    q.vein = t >= 4;
    q.steam = t >= 5 ? 1 : 0;
    q.talk = t >= 3 ? Math.round((0.5 + 0.5 * Math.sin(f * 0.75)) * 3) / 3 : 0;
    const end = o.until ?? f0 + 60;

    if (o.jab && t > 9 && f < end) {
      const u = (t - 9) % o.jab, j = u < 2 ? ease.out(u / 2) : u < 5 ? 1 - ease.inOut((u - 2) / 3) : 0;
      const key = side === "R" ? "armR" : "armL", A2 = q[key];
      if (A2) q[key] = { ...A2, hand: [A2.hand[0] * (1 + 0.08 * j), A2.hand[1] - 0.04 * j, A2.hand[2] * (1 + 0.1 * j)] };
      q = withLean(q, 0.05 * j, 0, 0, 0.3);
    }

    if (f < end) {
      const fade = clamp((end - f) / 10), a = (4 * Math.PI) / 180 * fade, fi = Math.floor(f);
      q = add(add(q, "side", a * (hash(fi * 3.17) * 2 - 1)), "twist", a * 0.6 * (hash(fi * 5.31) * 2 - 1));
    }
  }
  return q;
};

export type FaintOpts = {
  dir?: "back" | "side";
  side?: 1 | -1;
  end?: number;
  antic?: number;
  buckle?: number;
  dur?: number;
};
const FAINT = { dir: "back" as const, side: 1 as const, end: 1.33, antic: 4, buckle: 3, dur: 6 };

export const faintImpact = (f0: number, o: FaintOpts = {}) => f0 + (o.antic ?? FAINT.antic) + (o.buckle ?? FAINT.buckle) + (o.dur ?? FAINT.dur);

export const withFaint = (p: Pose, f: number, f0: number, o: FaintOpts = {}): Pose => {
  const O = { ...FAINT, ...o }, t = f - f0;
  if (t < 0) return p;
  const tB = t - O.antic, tF = tB - O.buckle, u = tF - O.dur;
  let q: Pose = { ...p };

  const rise = t < O.antic ? ease.inOut(t / O.antic) : 1 - ease.in(clamp(tB / O.buckle));
  q = add(q, "torsoSquash", 0.05 * rise);
  q = add(q, "headPitch", -0.14 * rise);
  q = mixPose(q, { armL: { hand: [0.3, -0.7, 0.12] }, armR: { hand: [0.3, -0.7, 0.12] } }, 0.6 * clamp(t / O.antic));

  const bk = tB <= 0 ? 0 : ease.in(clamp(tB / O.buckle));
  const relax = tF <= 0 ? 0 : clamp(tF / O.dur);
  const fold = bk * (1 - 0.85 * relax);
  const knees = bk * (1 - 0.35 * relax);
  q = add(q, "bob", -0.24 * knees);
  q = add(q, "lean", 0.34 * fold);
  q = add(q, "headPitch", 0.34 * fold - (O.dir === "back" ? 0.22 * relax : 0));
  if (tB > 0) q = mixPose(q, { armL: { hand: [0.22, -0.78, 0.32], pole: [1, -0.2, 0] }, armR: { hand: [0.22, -0.78, 0.32], pole: [1, -0.2, 0] } }, bk);

  const ang = tF <= 0 ? 0 : tF >= O.dur ? O.end : O.end * (tF / O.dur) ** 2;
  if (tF > 0 && u < 0) q = mixPose(q, { armL: { hand: [0.45, 0.35, 0.3], pole: [1, -0.3, 0] }, armR: { hand: [0.45, 0.35, 0.3], pole: [1, -0.3, 0] } }, ease.out(clamp(tF / 3)));

  let bounce = 0, lift = 0;
  if (u >= 0) {
    q.flatten = (q.flatten ?? 0) + curveAt(u, [0.34, 0.24, -0.1, -0.08, 0.05, 0.03, -0.02, 0]);
    bounce = curveAt(u, [0, 0.14, 0.2, 0.15, 0.03, 0, 0.045, 0.03, 0.006, 0]);
    lift = curveAt(u, [0, 0.05, 0.075, 0.055, 0.012, 0, 0.016, 0.008, 0]);
    const limb = curveAt(u, [0, 1, 0.75, 0.35, 0.6, 0.2, 0.25, 0.08, 0]);
    const splayUp: ArmPose = { hand: [0.62, 0.42 + 0.12 * limb, -0.05], pole: [1, 0, -0.3] }, splayLow: ArmPose = { hand: [0.55, -0.35 + 0.15 * limb, 0.05], pole: [1, 0, -0.3] };
    q = mixPose(q, O.dir === "back" ? { armL: splayUp, armR: splayLow } : { armL: O.side > 0 ? splayLow : splayUp, armR: O.side > 0 ? splayUp : splayLow }, 1);
    q.bob = (p.bob ?? 0) - 0.07 - 0.05 * limb;
    q.lean = (p.lean ?? 0) + 0.04 - 0.06 * limb;
    q.headPitch = (p.headPitch ?? 0) + curveAt(u, [-0.25, 0.12, -0.05, 0.02, 0]) - 0.02;
    q.torsoSquash = (p.torsoSquash ?? 0);
    q.footL = O.dir === "back" ? [0.1, 0.04 * limb, 0.02] : O.side > 0 ? [0.02, 0, -0.04] : [0.22, 0.06 * limb, 0.1];
    q.footR = O.dir === "back" ? [0.06, 0.02 * limb, -0.03] : O.side > 0 ? [0.22, 0.06 * limb, 0.1] : [0.02, 0, -0.04];
  }
  const pos = p.pos ?? [0, 0, 0];
  const a = ang - bounce;
  return O.dir === "back" ? { ...q, pos: [pos[0], pos[1] + lift, pos[2]], fall: (p.fall ?? 0) + a, fallSide: p.fallSide ?? 0 }
    : { ...q, pos: [pos[0], pos[1] + lift, pos[2]], fall: 0, fallSide: -O.side * a };
};
export type PlankOpts = { dir?: 1 | -1; sideways?: boolean; end?: number; antic?: number; dur?: number };
export const plankImpact = (f0: number, o: PlankOpts = {}) => f0 + (o.antic ?? 3) + (o.dur ?? 6);

export const withPlank = (p: Pose, f: number, f0: number, o: PlankOpts = {}): Pose => {
  const A = o.antic ?? 3, D = o.dur ?? 6, end = o.end ?? 1.38, dir = o.dir ?? 1, t = f - f0;
  if (t < 0) return p;
  const tF = t - A, u = tF - D;
  const stiff: Pose = { armL: { hand: [0.06, -0.99, 0.02], pole: [1, 0, 0] }, armR: { hand: [0.06, -0.99, 0.02], pole: [1, 0, 0] }, footL: [-0.02, 0, 0], footR: [-0.02, 0, 0], bob: 0, lean: 0, twist: 0, side: 0, squash: 0, headPitch: 0, headTilt: 0 };
  let q = mixPose(p, stiff, ease.snap(clamp(t / 2)));
  const pos = p.pos ?? [0, 0, 0];
  let lift = t < A ? 0.03 * Math.sin((t / A) * Math.PI) : 0;
  q = add(q, "torsoSquash", t < A ? 0.05 * Math.sin((t / A) * Math.PI) : 0);
  let ang = tF <= 0 ? 0 : tF >= D ? end : end * (tF / D) ** 2;
  if (u >= 0) {
    q.flatten = curveAt(u, [0.26, 0.12, -0.06, -0.02, 0]);
    ang -= curveAt(u, [0, 0.11, 0.07, 0.02, 0]);
    lift += curveAt(u, [0, 0.04, 0.02, 0.005, 0]);
  }
  return o.sideways ? { ...q, pos: [pos[0], pos[1] + lift, pos[2]], fall: 0, fallSide: -dir * ang } : { ...q, pos: [pos[0], pos[1] + lift, pos[2]], fall: dir * ang };
};
