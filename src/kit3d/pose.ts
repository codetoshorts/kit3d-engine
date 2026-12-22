import type { ClassicExprName, ClassicFace } from "./classic/draw2d";
import { V3, clamp, lerp, hash } from "./palette";

export type ArmPose = { hand: V3; pole?: V3; soft?: number };
export type Pose = {
  pos?: V3; yaw?: number;
  bob?: number;
  lean?: number; side?: number; twist?: number;
  squash?: number; headSquash?: number;
  torsoSquash?: number;
  hipShift?: number;
  headYaw?: number; headPitch?: number; headTilt?: number;
  armL?: ArmPose; armR?: ArmPose;
  footL?: V3; footR?: V3;
  fall?: number; fallSide?: number;
  flatten?: number;
  talk?: number; blink?: number; gaze?: [number, number];
  flush?: number; flushColor?: string;
  lookAt?: V3;
  lookAmt?: number;
  pointAt?: { side: "L" | "R"; at: V3 };
  hatOff?: { pos: V3; rot: V3 };
  shake?: number;
  faceFlip?: boolean;
  steam?: number;
  hatGone?: boolean;
  hatWorld?: { pos: V3; rot: V3 };
  footSplay?: number;
  sweatT?: number;

  expr?: ClassicExprName | ClassicFace;
  cowlick?: number; cowlickAng?: number;
  glassesUp?: number; glassesTilt?: number;
  redNose?: number; vein?: boolean;
  stars?: number;
  gogglesDown?: number;
};

export const ARM = {

  rest: { hand: [0.13, -0.98, 0.1] },
  hips: { hand: [0.36, -0.56, -0.04], pole: [1, 0.2, -0.3] },
  up: { hand: [0.18, 0.96, 0.08] },
  T: { hand: [0.98, 0.1, 0.05] },
  shout: { hand: [0.88, 0.36, 0.22] },
  point: { hand: [0.2, 0.02, 0.98] },
  back: { hand: [0.28, -0.84, -0.42], pole: [1, 0, 0.3] },
  forward: { hand: [0.05, -0.2, 0.9] },
  hold: { hand: [-0.05, -0.42, 0.62], pole: [0.4, -0.6, -0.4] },
  gadget: { hand: [-0.12, -0.36, 0.6], pole: [0.5, -0.6, -0.3] },
  holdUp: { hand: [0.02, -0.15, 0.6], pole: [0.5, -0.6, -0.3] },
  sip: { hand: [-0.22, 0.12, 0.62], pole: [0.6, -0.7, 0] },
  face: { hand: [-0.3, 0.42, 0.48], pole: [0.8, -0.6, 0] },
  shrug: { hand: [0.5, -0.05, 0.2], pole: [0.3, -1, -0.2] },
  wave: { hand: [0.48, 0.78, 0.12], pole: [1, -0.3, 0] },
  cross: { hand: [-0.5, -0.5, 0.42], pole: [0.5, -0.4, 0.2] },
  scratch: { hand: [-0.05, 0.75, 0.15], pole: [1, 0.1, 0.2] },
  chin: { hand: [-0.24, 0.24, 0.6], pole: [0.4, -1, 0.1] },
} satisfies Record<string, ArmPose>;
export type ArmName = keyof typeof ARM;
export const arm = (n: ArmName, extra: Partial<ArmPose> = {}): ArmPose => ({ ...ARM[n], ...extra });

export const ease = {
  linear: (t: number) => t,
  inOut: (t: number) => t * t * (3 - 2 * t),
  out: (t: number) => 1 - (1 - t) * (1 - t),
  in: (t: number) => t * t,
  outBack: (t: number, s = 1.70158) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
  snap: (t: number) => 1 - (1 - t) ** 4,
};
export type Ease = (t: number) => number;

export const ramp = (f: number, f0: number, f1: number, e: Ease = ease.inOut) => e(clamp((f - f0) / Math.max(1e-6, f1 - f0)));

export const onTwos = (f: number, n = 2) => Math.floor(f / n) * n;

export const step12 = (f: number) => Math.floor((f * 12) / 30 + 1e-6) * 2.5;
const lerpAny = <T extends number | V3>(a: T, b: T, k: number): T =>
  (typeof a === "number" ? lerp(a, b as number, k) : (a as V3).map((v, i) => lerp(v, (b as V3)[i], k))) as T;

export const keys = <T extends number | V3>(f: number, ks: [number, T][], e: Ease = ease.inOut): T => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (f < ks[i][0]) return lerpAny(ks[i - 1][1], ks[i][1], e((f - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
};

export const step = <T>(f: number, ks: [number, T][]): T => { let v = ks[0][1]; for (const [k, x] of ks) if (f >= k) v = x; return v; };

export const antic = (f: number, fA: number, fB: number, fC: number, fD = fC + 6, back = 0.18, over = 0.12) => {
  if (f <= fA) return 0;
  if (f < fB) return -back * ease.out((f - fA) / (fB - fA));
  if (f < fC) return lerp(-back, 1 + over, ease.snap((f - fB) / (fC - fB)));
  if (f < fD) return lerp(1 + over, 1, ease.inOut((f - fC) / (fD - fC)));
  return 1;
};

export const squashHit = (f: number, fHit: number, amt = 0.15, len = 10) => {
  const t = f - fHit;
  if (t < 0 || t > len) return 0;
  return -amt * Math.cos((t / len) * Math.PI * 2.5) * (1 - t / len);
};

export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const out: Record<string, unknown> = { ...a };
  for (const key of Object.keys(b) as (keyof Pose)[]) {
    const va = a[key] as unknown, vb = b[key] as unknown;
    if (typeof vb === "number" && (typeof va === "number" || va === undefined)) out[key] = lerp((va as number) ?? 0, vb, k);
    else if (Array.isArray(vb) && (Array.isArray(va) || va === undefined)) out[key] = lerpAny((va as V3) ?? [0, 0, 0], vb as V3, k);
    else if (vb && typeof vb === "object" && "hand" in (vb as object)) {
      const A = (va as ArmPose) ?? ARM.rest, B = vb as ArmPose;
      out[key] = { hand: lerpAny(A.hand, B.hand, k), pole: B.pole && A.pole ? lerpAny(A.pole, B.pole, k) : k < 0.5 ? A.pole : B.pole, soft: lerp(A.soft ?? 0.35, B.soft ?? 0.35, k) };
    } else out[key] = k < 0.5 && va !== undefined ? va : vb;
  }
  return out as Pose;
};

export type CycleOpts = { cadence?: number; stride?: number; lift?: number; bob?: number; armSwing?: number };
const frac = (x: number) => x - Math.floor(x);
const footPhase = (p: number, s: number, lift: number): V3 => {
  if (p < 0.5) return [0, 0, s / 2 - (p / 0.5) * s];
  const t = (p - 0.5) / 0.5;
  return [0, lift * Math.sin(Math.PI * t), -s / 2 + ease.inOut(t) * s];
};

export const walk = (f: number, legLen: number, o: CycleOpts = {}) => {
  const cad = o.cadence ?? 2.2, s = o.stride ?? 0.55, lift = o.lift ?? 0.14, ph = (f / 30) * (cad / 2);
  const pl = footPhase(frac(ph), s, lift), pr = footPhase(frac(ph + 0.5), s, lift);
  const sw = o.armSwing ?? 0;
  const pose: Pose = {
    footL: pl, footR: pr,
    bob: -(o.bob ?? 0) * (0.5 + 0.5 * Math.cos(ph * Math.PI * 4)),
    armL: { hand: [0.06, -0.99, 0.1 - pl[2] * sw * 1.6] },
    armR: { hand: [0.06, -0.99, 0.1 - pr[2] * sw * 1.6] },
  };
  return { pose, dist: ph * 2 * s * legLen };
};

export const run = (f: number, legLen: number, o: CycleOpts = {}) => {
  const cad = o.cadence ?? 4.2, s = o.stride ?? 0.9, lift = o.lift ?? 0.34, ph = (f / 30) * (cad / 2);
  const pl = footPhase(frac(ph), s, lift), pr = footPhase(frac(ph + 0.5), s, lift);
  const pump = (z: number): ArmPose => ({ hand: [0.2, -0.42, 0.12 - z * 0.9], pole: [0.3, -0.3, -1], soft: 0.2 });
  const pose: Pose = {
    footL: pl, footR: pr,
    lean: 0.3,
    armL: pump(o.armSwing ? pl[2] : 0), armR: pump(o.armSwing ? pr[2] : 0),
  };
  return { pose, dist: ph * 2 * s * legLen };
};

export const withIdle = (p: Pose, f: number, seed = 0, amt = 0, talk = false, beat = 10): Pose => {
  if (!amt) return p;
  const per = 40 + (seed % 4) * 6, ph = ((f + seed * 13) / per) * Math.PI * 2, sg = hash(seed * 3.3) > 0.5 ? 1 : -1;
  let bob = -0.02 - 0.014 * (0.5 + 0.5 * Math.sin(ph)), side = sg * (0.07 + 0.03 * hash(seed * 7.1)) + 0.025 * Math.sin(ph * 0.5);
  let lean = 0.03 + 0.02 * Math.sin(ph + 1), headTilt = -sg * 0.05;
  if (talk) {
    const g = f + seed * 7, k = Math.floor(g / beat), t = (g - k * beat) / beat;
    const dip = Math.sin(Math.PI * Math.min(1, t * 2.2));
    bob -= 0.038 * dip;
    side += (k % 2 ? 1 : -1) * 0.06;
    lean += 0.05 * dip;
    headTilt += (k % 2 ? -1 : 1) * 0.06;
  }
  return { ...p, bob: (p.bob ?? 0) + amt * bob, side: (p.side ?? 0) + amt * side, lean: (p.lean ?? 0) + amt * lean, headTilt: (p.headTilt ?? 0) + amt * headTilt };
};

export const withReact = (p: Pose, f: number, f0: number, amt = 1): Pose => {
  const t = f - f0 + 3;
  if (t < 0 || t > 9 || !amt) return p;
  const sq = curve(t, [0, -0.045, -0.072, -0.08, 0.05, 0.045, 0.01, -0.015, -0.005, 0]);
  const ts = curve(t, [0, -0.015, -0.025, -0.03, 0.02, 0.015, 0, -0.005, 0, 0]);
  const hp = curve(t, [0, 0.04, 0.07, 0.085, -0.05, -0.035, -0.005, 0.01, 0.003, 0]);
  const dip = curve(t, [0, -0.008, -0.016, -0.02, 0.006, 0.004, 0, -0.002, 0, 0]);
  return { ...p, squash: (p.squash ?? 0) + amt * sq, torsoSquash: (p.torsoSquash ?? 0) + amt * ts, headPitch: (p.headPitch ?? 0) + amt * hp, bob: (p.bob ?? 0) + amt * dip };
};

export const withLife = (p: Pose, f: number, seed = 0, talking = false, amt = 1, pose = 1): Pose => {
  const g = step12(f), sg = hash(seed * 3.3) > 0.5 ? 1 : -1, per = 64 + (seed % 3) * 9;
  const ph = ((g + seed * 13) / per) * Math.PI * 2;
  let bob = -0.013 * pose - 0.004 * amt * (0.5 + 0.5 * Math.sin(ph));
  let side = sg * (0.06 + 0.035 * hash(seed * 7.1)) * pose + 0.008 * amt * Math.sin(ph * 0.5);
  let lean = 0.025 * pose, headTilt = -sg * 0.06 * pose, hipShift = sg * 0.022 * pose;
  if (talking) {
    const beat = 11 + (seed % 3), k = Math.floor((g + seed * 7) / beat), t = (g + seed * 7 - k * beat) / beat;
    const dip = Math.sin(Math.PI * Math.min(1, t * 2));
    bob -= 0.009 * amt * dip;
    side += (k % 2 ? 1 : -1) * 0.025 * amt;
    lean += 0.03 * amt * dip;
    headTilt += (k % 2 ? -1 : 1) * 0.035 * amt;
  }
  return { ...p, bob: (p.bob ?? 0) + bob, side: (p.side ?? 0) + side, lean: (p.lean ?? 0) + lean, headTilt: (p.headTilt ?? 0) + headTilt, hipShift: (p.hipShift ?? 0) + hipShift };
};

export const blinkSwap = (f: number, swaps: number[]) => (swaps.some((s) => f >= s && f < s + 2) ? 1 : 0);

const curve = (t: number, ks: number[]) => { if (t < 0 || t >= ks.length - 1) return t < 0 ? 0 : ks[ks.length - 1]; const i = Math.floor(t), u = t - i; return lerp(ks[i], ks[i + 1], u); };

export const withAccent = (p: Pose, f: number, f0: number, amt = 1, shift = 0): Pose => {
  const t = f - f0;
  if (t < 0 || t > 10 || !amt) return p;
  const sq = curve(t, [0.03, 0.05, 0.03, -0.05, -0.035, -0.015, -0.005, 0]);
  const dip = curve(t, [0, -0.008, -0.02, -0.034, -0.03, -0.018, -0.008, -0.003, 0]);
  const sh = curve(t, [0, 0.3, 0.8, 1, 0.85, 0.55, 0.3, 0.12, 0.04, 0]);
  return { ...p, torsoSquash: (p.torsoSquash ?? 0) + amt * sq, bob: (p.bob ?? 0) + amt * dip, hipShift: (p.hipShift ?? 0) + shift * sh };
};

export const withJitter = (p: Pose, f: number, f0: number, f1: number, deg = 4, seed = 0): Pose => {
  if (f < f0 || f >= f1) return p;
  const fade = 1 - ((f - f0) / (f1 - f0)) ** 2, a = (deg * Math.PI) / 180 * fade;
  const fi = Math.floor(f);
  return { ...p, side: (p.side ?? 0) + a * (hash(fi * 3.17 + seed) * 2 - 1), twist: (p.twist ?? 0) + a * 0.6 * (hash(fi * 5.31 + seed) * 2 - 1),
    headTilt: (p.headTilt ?? 0) + a * 0.5 * (hash(fi * 7.7 + seed) * 2 - 1) };
};

export const withOverlap = (p: Pose, prev: Pose[], legLen = 0.75, hh = 0.425): Pose => {
  const n = (q: Pose | undefined, k: "lean" | "side" | "twist" | "bob" | "torsoSquash" | "hipShift") => (q?.[k] as number | undefined) ?? 0;
  const p2 = prev[1] ?? prev[0] ?? p, p3 = prev[2] ?? p2;
  const dLean = n(p, "lean") - n(p2, "lean"), dSide = n(p, "side") - n(p2, "side"), dTwist = n(p, "twist") - n(p2, "twist");
  const hLean = n(p, "lean") - n(p3, "lean"), hSide = n(p, "side") - n(p3, "side");
  const hUp = -((n(p, "bob") - n(p3, "bob")) * legLen + (n(p, "torsoSquash") - n(p3, "torsoSquash")) * hh * 2.6);
  const out: Pose = { ...p, headPitch: (p.headPitch ?? 0) - 0.65 * dLean, headTilt: (p.headTilt ?? 0) - 0.65 * dSide, headYaw: (p.headYaw ?? 0) - 0.5 * dTwist };
  if (!p.hatWorld) {
    const ho = p.hatOff ?? { pos: [0, 0, 0] as V3, rot: [0, 0, 0] as V3 };
    out.hatOff = { pos: [ho.pos[0] + hSide * hh * 0.25, ho.pos[1] + Math.max(0, hUp) * 0.55, ho.pos[2] - hLean * hh * 0.2], rot: [ho.rot[0] - 0.55 * hLean, ho.rot[1], ho.rot[2] - 0.55 * hSide] };
  }
  return out;
};

export const withFlinch = (p: Pose, f: number, f0: number, hold = 10, amt = 1): Pose => {
  const t = f - f0;
  if (t < 0) return p;
  const e = amt * (t < 3 ? ease.snap(t / 3) : t < 3 + hold ? 1 : 1 - ease.inOut(clamp((t - 3 - hold) / 9)));
  if (e <= 0) return p;
  const q = mixPose(p, { armL: ARM.face, armR: ARM.face }, e * 0.85);
  return { ...q, headPitch: (p.headPitch ?? 0) + 0.1 * e, lean: (p.lean ?? 0) - 0.08 * e };
};

export const withTake = (p: Pose, f: number, f0: number, amt = 1, hh = 0.42): Pose => {
  const t = f - f0;
  if (t < 0 || t >= 24 || !amt) return p;
  const y = t < 6 ? ease.out(t / 6) : t < 18 ? 1 : 1 - ease.in((t - 18) / 6);
  return { ...p, hatOff: { pos: [0, 0.3 * hh * amt * y, 0], rot: [-0.12 * y * amt, 0, 0] } };
};

export const withFall = (p: Pose, f: number, f0: number, dir: 1 | -1 = 1, dur = 7, rest = 0.13): Pose => {
  const t = f - f0;
  if (t < 0) return p;
  const end = Math.PI / 2 - rest;
  const a = t < dur ? ease.in(t / dur) * end : end;
  const k = ease.out(clamp(t / 3));
  const stiff: Pose = { armL: { hand: [0.28, -0.95, 0] }, armR: { hand: [0.28, -0.95, 0] }, footL: [-0.02, 0, 0], footR: [-0.02, 0, 0], bob: 0, lean: 0, twist: 0, side: 0, squash: 0 };
  return { ...mixPose(p, stiff, k), fall: dir * a };
};

export const crumpleImpact = (f0: number, dur = 7) => f0 + 3 + dur;
export const withCrumple = (p: Pose, f: number, f0: number, side: 1 | -1 = 1, dur = 7, end = 1.41): Pose => {
  const t = f - f0;
  if (t < 0) return p;
  const buckle = ease.out(clamp(t / 3)), tf = t - 3;
  let a = 0, lift = 0;
  if (tf > 0 && tf < dur) a = ease.in(tf / dur) * end;
  else if (tf >= dur) { const u = tf - dur, b = u < 4 ? Math.sin((u / 4) * Math.PI) : 0; a = end - 0.09 * b; lift = 0.035 * b; }
  const up: ArmPose = { hand: [0.3, 0.92, 0.15] }, out: ArmPose = { hand: [0.05, -0.55, 0.78], pole: [0.3, -0.4, 1] };
  const pre: Pose = { bob: -0.1, lean: 0.14, headPitch: 0.15, armL: { hand: [0.55, 0.35, 0.25] }, armR: { hand: [0.5, 0.3, 0.3] } };
  const splay: Pose = { bob: -0.09, lean: 0.06, headPitch: -0.04, headTilt: side * 0.18,
    armL: side > 0 ? up : out, armR: side > 0 ? out : up,
    footL: side > 0 ? [0.02, 0.0, -0.06] : [0.3, 0.1, 0.12], footR: side > 0 ? [0.3, 0.1, 0.12] : [0.02, 0.0, -0.06] };
  let q = mixPose(p, pre, buckle);
  if (tf > dur - 2) q = mixPose(q, splay, ease.out(clamp((tf - dur + 2) / 3)));
  const pos = p.pos ?? [0, 0, 0];
  return { ...q, pos: [pos[0], pos[1] + lift, pos[2]], fall: 0, fallSide: -side * a };
};

export const ragdollImpact = (f0: number, dur = 8) => f0 + 2 + dur;
export const withRagdoll = (p: Pose, f: number, f0: number, side: 1 | -1 = 1, dur = 8, end = 1.41): Pose => {
  const t = f - f0;
  if (t < 0) return p;
  const tf = t - 2;
  const A = (x: number) => (x <= 0 ? 0 : x >= dur ? end : end * (x / dur) ** 2);
  const a = A(tf);
  const u = tf >= dur ? 1 : 0, post = tf - dur;

  let torsoLag = 0.55 * (a - A(tf - 1.5)), neckLag = 0.6 * (A(tf - 1.5) - A(tf - 3.5));
  let bounce = 0, limb = 0, lift = 0;
  if (u) {
    const r = (k: number[]) => curve(post, k);
    torsoLag = r([-0.12, 0.06, -0.02, 0]);
    neckLag = r([-0.2, 0.12, -0.05, 0.01, 0]);
    bounce = r([0, 0.07, 0.03, 0]);
    limb = r([0, 1, 0.45, 0.1, 0]);
    lift = r([0, 0.02, 0.008, 0]);
  }
  const hit = curve(t, [0, 1, 0.8, 0.5, 0.3, 0.15, 0]);
  const fallK = clamp(tf / dur);
  const dir = side;

  const fly: ArmPose = { hand: [0.45, 0.42, 0.38], pole: [1, -0.3, 0] }, flyLow: ArmPose = { hand: [0.62, 0.12, 0.38], pole: [1, -0.4, 0.2] };
  const deadUp: ArmPose = { hand: [0.42, 0.88 + 0.12 * limb, 0.1] }, deadOut: ArmPose = { hand: [0.12, -0.5 + 0.18 * limb, 0.82], pole: [0.3, -0.4, 1] };
  const pre: Pose = { bob: -0.07 * hit, torsoSquash: -0.07 * hit, headSquash: -0.16 * hit, headPitch: 0.18 * hit };
  let q: Pose = { ...p, ...{ bob: (p.bob ?? 0) + (pre.bob ?? 0), torsoSquash: (p.torsoSquash ?? 0) + (pre.torsoSquash ?? 0), headSquash: (p.headSquash ?? 0) + (pre.headSquash ?? 0), headPitch: (p.headPitch ?? 0) + (pre.headPitch ?? 0) } };
  if (tf > 0) {
    const armsK = u ? 1 : ease.out(clamp(tf / 3));
    const upArm = u ? deadUp : fly, lowArm = u ? deadOut : flyLow;
    q = mixPose(q, { armL: dir > 0 ? lowArm : upArm, armR: dir > 0 ? upArm : lowArm }, armsK);

    const kick = u ? 0.08 + 0.05 * limb : 0.12 * fallK;
    q.footL = dir > 0 ? [0.02, 0.0, -0.04] : [0.22 * fallK + 0.06, kick, 0.1];
    q.footR = dir > 0 ? [0.22 * fallK + 0.06, kick, 0.1] : [0.02, 0.0, -0.04];
    q.bob = (q.bob ?? 0) - (u ? 0.07 : 0.05 + 0.03 * fallK);
  }
  q.side = (q.side ?? 0) + dir * torsoLag;
  q.headTilt = (q.headTilt ?? 0) + dir * neckLag + (u ? dir * 0.16 : 0);
  q.lean = (q.lean ?? 0) + (u ? 0.05 : 0.1 * fallK);
  const pos = p.pos ?? [0, 0, 0];
  return { ...q, pos: [pos[0], pos[1] + lift, pos[2]], fall: 0, fallSide: -dir * (a - bounce) };
};

export const withRage = (p: Pose, f: number, amt = 1): Pose => amt <= 0 ? p : ({ ...p, flush: 1, steam: 1 });
export const fallImpact = (f0: number, dur = 7) => f0 + dur;

export const snapKeys = <T extends number | V3>(f: number, ks: [number, T][], dur = 6, e: Ease = ease.out): T => {
  let i = 0;
  while (i < ks.length - 1 && f >= ks[i + 1][0]) i++;
  if (i === 0 && f < ks[0][0]) return ks[0][1];
  const t = f - ks[i][0];
  if (i === 0 || t >= dur) return ks[i][1];
  return lerpAny(ks[i - 1][1], ks[i][1], e(clamp(t / dur)));
};

export const snapTo = (a: Pose, b: Pose, f: number, f0: number, dur = 6, e: Ease = ease.out, arc = 0) => {
  if (f < f0) return a;
  const k = e(clamp((f - f0) / dur)), q = mixPose(a, b, k);
  if (arc && k > 0 && k < 1) {
    const bow = arc * Math.sin(Math.PI * k);
    for (const key of ["armL", "armR"] as const) {
      const A = q[key];
      if (A && b[key] && a[key] !== b[key]) q[key] = { ...A, hand: [A.hand[0] + bow * 0.6, A.hand[1] + bow, A.hand[2] + bow * 0.3] };
    }
  }
  return q;
};

export const withPosture = (p: Pose, seed = 0, amt = 0): Pose => !amt ? p : ({
  ...p,
  lean: (p.lean ?? 0) + amt * (0.05 + 0.04 * hash(seed)),
  side: (p.side ?? 0) + amt * (hash(seed * 3) - 0.5) * 0.12,
  bob: (p.bob ?? 0) - amt * 0.02,
  headTilt: (p.headTilt ?? 0) + amt * (hash(seed * 5) - 0.5) * 0.2,
});
