import * as THREE from "three";

export const CROWN_N = 2.45;
const crownK = (x: number, y: number, z: number) => {
  if (y <= 0) return 1;
  const r = Math.hypot(x, z), n = CROWN_N;
  return 1 / Math.pow(Math.pow(r, n) + Math.pow(y, n), 1 / n);
};
export const headGeometry = (w: number, h: number, d: number, egg = 0.3) => {
  const g = new THREE.SphereGeometry(1, 56, 40);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const dir = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x0 = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i);
    dir.set([x0, y0, z0], i * 3);
    const c = crownK(x0, y0, z0), x = x0 * c, y = y0 * c, z = z0 * c;
    const up = Math.max(0, y), dn = Math.max(0, -y);
    const k = 1 - egg * 0.16 * up ** 1.5 + egg * 0.04 * dn;
    pos.setXYZ(i, x * (w / 2) * k, y * (h / 2) * (1 + 0.02 * egg * dn), z * (d / 2) * k);
  }
  g.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
  g.computeVertexNormals();
  return g;
};

export const headPoint = (w: number, h: number, d: number, egg: number, lon: number, lat: number, out = 1) => {
  const x0 = Math.sin(lon) * Math.cos(lat), y0 = Math.sin(lat), z0 = Math.cos(lon) * Math.cos(lat);
  const c = crownK(x0, y0, z0), x = x0 * c, y = y0 * c, z = z0 * c;
  const up = Math.max(0, y), dn = Math.max(0, -y), k = 1 - egg * 0.16 * up ** 1.5 + egg * 0.04 * dn;
  return new THREE.Vector3(x * (w / 2) * k * out, y * (h / 2) * out, z * (d / 2) * k * out);
};

export type TorsoShape = { bottom?: number; top?: number; n?: number; flare?: number; cap?: number; depth?: number };

export const beanRadius = (t: number, R: number, o: TorsoShape = {}) => {
  const s = t * 2 - 1;
  let k: number;
  if (o.cap) {
    const c = Math.min(0.5, o.cap), e = t < c ? (c - t) / c : t > 1 - c ? (t - (1 - c)) / c : 0;
    k = Math.sqrt(Math.max(0, 1 - e * e));
  } else { const n = o.n ?? 2.6; k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), n)), 1 / n); }
  const taper = s > 0 ? 1 - (1 - (o.top ?? 0.88)) * s : 1 + ((o.bottom ?? 1.06) - 1) * -s;
  return R * k * taper + (o.flare ?? 0) * Math.max(0, -s) ** 2 * R;
};
export const torsoGeometry = (R: number, T: number, o: TorsoShape = {}) => {
  const pts: THREE.Vector2[] = [];
  const N = 64;
  for (let j = 0; j <= N; j++) {
    const t = j / N;
    pts.push(new THREE.Vector2(Math.max(1e-4, beanRadius(t, R, o)), t * T));
  }
  const g = new THREE.LatheGeometry(pts, 40, -Math.PI, Math.PI * 2);
  if (o.depth && o.depth !== 1) g.scale(1, 1, o.depth);
  g.computeVertexNormals();
  return g;
};

export const blob = (sx: number, sy: number, sz: number, seg = 20) => {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  g.scale(sx, sy, sz);
  return g;
};

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();

export const ik2 = (a: THREE.Vector3, b: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) => {
  const ab = tmpA.subVectors(b, a);
  let d = ab.length();
  const u = d > 1e-6 ? ab.clone().divideScalar(d) : new THREE.Vector3(0, -1, 0);
  d = THREE.MathUtils.clamp(d, Math.abs(l1 - l2) + 1e-3, (l1 + l2) * 0.9995);
  const end = a.clone().addScaledVector(u, d);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const p = tmpB.copy(pole).addScaledVector(u, -pole.dot(u));
  if (p.lengthSq() < 1e-8) p.set(0, 0, 1).addScaledVector(u, -u.z);
  p.normalize();
  const joint = a.clone().addScaledVector(u, along).addScaledVector(p, h);
  return [joint, end] as const;
};

export class Tube {
  geo = new THREE.BufferGeometry();
  private pos: Float32Array;
  private nrm: Float32Array;
  private uv: Float32Array;
  constructor(public radius: number, public M = 22, public R = 10) {
    const n = M * (R + 1);
    this.pos = new Float32Array(n * 3);
    this.nrm = new Float32Array(n * 3);
    const idx: number[] = [];
    for (let i = 0; i < M - 1; i++) for (let j = 0; j < R; j++) {
      const a = i * (R + 1) + j, b = a + R + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }

    this.geo.setIndex(idx);
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute("normal", new THREE.BufferAttribute(this.nrm, 3).setUsage(THREE.DynamicDrawUsage));
    this.uv = new Float32Array(n * 2);
    for (let i = 0; i < M; i++) for (let j = 0; j <= R; j++) this.uv.set([j / R, i / (M - 1)], (i * (R + 1) + j) * 2);
    this.geo.setAttribute("uv", new THREE.BufferAttribute(this.uv, 2).setUsage(THREE.DynamicDrawUsage));
  }

  set(path: THREE.Vector3[], split?: number) {
    const M = this.M, R = this.R;
    const cum = [0];
    for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + path[i].distanceTo(path[i - 1]));
    const L = cum[cum.length - 1] || 1e-6;
    const pts: THREE.Vector3[] = [];
    let k = 0;
    for (let i = 0; i < M; i++) {
      const s = (i / (M - 1)) * L;
      while (k < path.length - 2 && cum[k + 1] < s) k++;
      const seg = cum[k + 1] - cum[k] || 1e-6, t = THREE.MathUtils.clamp((s - cum[k]) / seg, 0, 1);
      pts.push(path[k].clone().lerp(path[k + 1], t));
    }
    let nrm = new THREE.Vector3();
    const t0 = tmpA.subVectors(pts[1], pts[0]).normalize();
    nrm.set(0, 0, 1).cross(t0);
    if (nrm.lengthSq() < 1e-4) nrm.set(1, 0, 0).cross(t0);
    nrm.normalize();
    const tang = new THREE.Vector3(), bin = new THREE.Vector3();
    for (let i = 0; i < M; i++) {
      tang.subVectors(pts[Math.min(M - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      nrm.addScaledVector(tang, -nrm.dot(tang)).normalize();
      bin.crossVectors(tang, nrm);

      const e = Math.min(i, M - 1 - i), capR = e === 0 ? 0 : e === 1 ? 0.72 : e === 2 ? 0.96 : 1;
      const r = this.radius * capR, push = e === 0 ? this.radius * 0.9 : e === 1 ? this.radius * 0.45 : e === 2 ? this.radius * 0.1 : 0;
      const dirEnd = i === 0 ? -1 : 1;
      for (let j = 0; j <= R; j++) {
        const a = (j / R) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        tmpC.copy(nrm).multiplyScalar(c).addScaledVector(bin, s);
        const o = (i * (R + 1) + j) * 3;
        const p = tmpB.copy(pts[i]).addScaledVector(tmpC, r).addScaledVector(tang, e <= 2 ? dirEnd * push : 0);
        this.pos[o] = p.x; this.pos[o + 1] = p.y; this.pos[o + 2] = p.z;
        const nn = e <= 2 ? tmpC.clone().multiplyScalar(capR).addScaledVector(tang, dirEnd * Math.sqrt(Math.max(0, 1 - capR * capR))).normalize() : tmpC;
        this.nrm[o] = nn.x; this.nrm[o + 1] = nn.y; this.nrm[o + 2] = nn.z;
      }
    }
    if (split !== undefined) {
      for (let i = 0; i < M; i++) {
        const v = 0.5 + 0.5 * (split - (i / (M - 1)) * L) / L;
        for (let j = 0; j <= R; j++) this.uv[(i * (R + 1) + j) * 2 + 1] = v;
      }
      this.geo.attributes.uv.needsUpdate = true;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.normal.needsUpdate = true;
    this.geo.computeBoundingSphere();
  }
}

export const roundedPath = (pts: THREE.Vector3[], radius: number | number[]) => {
  const out = [pts[0].clone()];
  let from = pts[0].clone();
  for (let c = 1; c < pts.length - 1; c++) {
    const a = pts[c - 1], j = pts[c], b = pts[c + 1];
    const rr = Array.isArray(radius) ? radius[c - 1] ?? radius[radius.length - 1] : radius;
    const l1 = a.distanceTo(j), l2 = j.distanceTo(b), r = Math.min(rr, 0.3 * Math.min(l1, l2));
    const u1 = new THREE.Vector3().subVectors(j, a).normalize(), u2 = new THREE.Vector3().subVectors(b, j).normalize();
    const p0 = j.clone().addScaledVector(u1, -r), p2 = j.clone().addScaledVector(u2, r);
    for (let i = 1; i <= 6; i++) out.push(from.clone().lerp(p0, i / 6));
    for (let i = 1; i < 8; i++) {
      const t = i / 8, s = 1 - t;
      out.push(new THREE.Vector3().addScaledVector(p0, s * s).addScaledVector(j, 2 * s * t).addScaledVector(p2, t * t));
    }
    out.push(p2.clone());
    from = p2;
  }
  const last = pts[pts.length - 1];
  for (let i = 1; i <= 6; i++) out.push(from.clone().lerp(last, i / 6));
  return out;
};

export const limbPath = (a: THREE.Vector3, j: THREE.Vector3, b: THREE.Vector3, soft = 0.35) =>
  roundedPath([a, j, b], soft * Math.min(a.distanceTo(j), j.distanceTo(b)) * 0.9);

export const bendyPath = (a: THREE.Vector3, j: THREE.Vector3, b: THREE.Vector3, bend = 0.8, r0 = 0, n = 28) => {
  const ctrl = j.clone().multiplyScalar(2).addScaledVector(a, -0.5).addScaledVector(b, -0.5);
  const hard = roundedPath([a, j, b], r0);
  const out: THREE.Vector3[] = [];
  const L = pathLength(hard);

  const cum = [0];
  for (let i = 1; i < hard.length; i++) cum.push(cum[i - 1] + hard[i].distanceTo(hard[i - 1]));
  let k = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    const q = new THREE.Vector3().addScaledVector(a, s * s).addScaledVector(ctrl, 2 * s * t).addScaledVector(b, t * t);
    const sl = t * L;
    while (k < hard.length - 2 && cum[k + 1] < sl) k++;
    const seg = cum[k + 1] - cum[k] || 1e-6;
    const h = hard[k].clone().lerp(hard[k + 1], THREE.MathUtils.clamp((sl - cum[k]) / seg, 0, 1));
    out.push(h.lerp(q, bend));
  }
  return out;
};

export const pathLength = (p: THREE.Vector3[]) => { let L = 0; for (let i = 1; i < p.length; i++) L += p[i].distanceTo(p[i - 1]); return L; };
