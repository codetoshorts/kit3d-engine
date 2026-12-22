import * as THREE from "three";
import { Tube } from "../geo";
import { smoothHull, KIT_VIEW } from "../toon";
import { Pose, ArmPose } from "../pose";
import { V3, clamp, hash } from "../palette";
import {
  ClassicLook, anchors, Anchors, INK, SKIN, BOOTS, CX, SOLE, beanProfile, bodyTaper, drawFace, drawHairFront, drawHairBack, drawHairSides, drawBodyTex,
  drawGoggles, drawNametag, NAMETAG, drawRough, tuftPath, cowlickPaths, resolveClassicFace, FaceState, drawVestStripes,
} from "./draw2d";
import { UNIT, classicMat, ClassicMaterial, projTex, inkC, inkLimbMat, surfaceGeo } from "./toon";

const U = UNIT;

export const CLASSIC_TEX = { face: 3.6, body: 3.2, max: 2048 };

export const CLASSIC_SLIDE = { k: 0.36, max: 0.42 };

export const CLASSIC_SIDEHAIR = { front: 0.17, back: 0.7 };

export const CLASSIC_EAR_BACK = 0.3;

export const CLASSIC_GLASSES = { float: 7, inside: 9, minSquash: 0.4 };

export const CLASSIC_VEST = { out: 0.5, gap: 4, t: 4, plan: 2.6, round: 22, ink: 8, pipe: 3.2 };

export const CLASSIC_SLEEVE = { r: 5.5, ink: 4.5, cuff: 8, cuffInk: 4 };

export const CLASSIC_GOGGLES = { float: 9, planar: 0.9 };

export const CLASSIC_HARDHAT = { dome: 0.94 };

export const CLASSIC_PANTS = { r: 11, ink: 4.5 };

const insetPath = (pts: [number, number][], d: number): [number, number][] => {
  const n = pts.length;
  let a2 = 0;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; a2 += p[0] * q[1] - q[0] * p[1]; }
  const sg = a2 >= 0 ? 1 : -1;
  return pts.map((p, i) => {
    const pr = pts[(i - 1 + n) % n], nx = pts[(i + 1) % n];
    const e1 = [p[0] - pr[0], p[1] - pr[1]], e2 = [nx[0] - p[0], nx[1] - p[1]];
    const l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
    let mx = sg * (-e1[1] / l1 - e2[1] / l2), my = sg * (e1[0] / l1 + e2[0] / l2);
    const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
    return [p[0] + mx * d, p[1] + my * d] as [number, number];
  });
};
const v3 =(a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; };

export const ARM_C = {
  rest: { hand: [0.14, -0.86, 0.12], pole: [1, -0.1, -0.2] },
  out: { hand: [0.5, -0.6, 0.18], pole: [1, -0.2, -0.3] },
  up: { hand: [0.42, 0.72, 0.18], pole: [1, -0.3, 0] },
  shrug: { hand: [0.55, -0.1, 0.3], pole: [0.4, -1, -0.2] },
  hips: { hand: [0.3, -0.5, -0.05], pole: [1, 0.25, -0.4] },
  fists: { hand: [0.12, -0.42, 0.42], pole: [1, -0.6, -0.2] },
  face: { hand: [-0.18, 0.36, 0.5], pole: [1, -0.5, 0] },
  point: { hand: [0.2, 0.05, 0.96], pole: [1, -0.4, 0] },
  hold: { hand: [-0.02, -0.4, 0.62], pole: [1, -0.6, -0.4] },
} satisfies Record<string, ArmPose>;

const noodle = (a: THREE.Vector3, b0: THREE.Vector3, len: number, side: THREE.Vector3, n = 26, t0 = 0, t1 = 1) => {
  const ab = tmp.subVectors(b0, a); let d = ab.length();
  const u = d > 1e-6 ? ab.clone().divideScalar(d) : new THREE.Vector3(0, -1, 0);
  if (d > len) d = len;
  const b = a.clone().addScaledVector(u, d);
  const out = Math.sqrt(Math.max(0, (len / 2) ** 2 - (Math.min(d, len * 0.999) / 2) ** 2));
  const p = side.clone().addScaledVector(u, -side.dot(u));
  if (p.lengthSq() < 1e-8) p.set(1, 0, 0);
  p.normalize();
  const c = a.clone().add(b).multiplyScalar(0.5).addScaledVector(p, out * 1.6);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n, s = 1 - t; pts.push(new THREE.Vector3().addScaledVector(a, s * s).addScaledVector(c, 2 * s * t).addScaledVector(b, t * t)); }
  return pts;
};

const slab = (pts: [number, number][], depth: number, bevel = 3) => {
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * U, -y * U)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(1e-4, (depth - 2 * bevel) * U), bevelEnabled: true, bevelThickness: bevel * U, bevelSize: bevel * 0.6 * U, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -((depth - 2 * bevel) * U) / 2);
  g.computeVertexNormals();
  return g;
};
const solid = (col: string, side?: number) => classicMat({ mode: "solid", color: col, side });
const skinMat = (col = SKIN) => classicMat({ mode: "head", color: col });

const steamTex = (() => {
  const made: THREE.CanvasTexture[] = [];
  return (k: number) => {
    if (made[k]) return made[k];
    const cv = canvas(256, 192), g = cv.getContext("2d")!;
    for (const [i, a] of ([[-1, -0.5], [0, 0], [1, 0.5]] as const)) {
      g.save(); g.translate(128 + i * 58, 178 - (i === 0 ? 12 : 0)); g.rotate(a);
      for (let j = 2; j >= 0; j--) {
        const u = (j + k / 3) / 3, y = -16 - u * 112, r = 18 - u * 8;
        g.beginPath(); g.arc(Math.sin(u * 4 + i) * 4, y, r, 0, 7); g.fillStyle = "#fbf8f2"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      }
      g.restore();
    }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    made[k] = t; return t;
  };
})();

const starTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const cv = canvas(128, 128), g = cv.getContext("2d")!;
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 52; g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r); }
    g.closePath(); g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke();
    t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
})();

const contactTex = (() => {
  const made: Record<string, THREE.CanvasTexture> = {};
  return (hard = false) => {
    const k = hard ? "h" : "s";
    if (made[k]) return made[k];
    const cv = canvas(128, 128), g = cv.getContext("2d")!, gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    if (hard) { gr.addColorStop(0, "rgba(30,16,40,0.62)"); gr.addColorStop(0.62, "rgba(30,16,40,0.55)"); gr.addColorStop(0.8, "rgba(30,16,40,0.18)"); gr.addColorStop(1, "rgba(30,16,40,0)"); }
    else { gr.addColorStop(0, "rgba(30,16,40,0.4)"); gr.addColorStop(0.45, "rgba(30,16,40,0.3)"); gr.addColorStop(0.7, "rgba(30,16,40,0.08)"); gr.addColorStop(1, "rgba(30,16,40,0)"); }
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; made[k] = t; return t;
  };
})();

export class ClassicCharacter {
  root = new THREE.Group();
  scaleG = new THREE.Group();
  squashG = new THREE.Group();
  hips = new THREE.Group();
  torso = new THREE.Group();
  headPivot = new THREE.Group();
  headG = new THREE.Group();
  hat = new THREE.Group();
  A: Anchors;
  dims: { s: number; H: number; legLen: number; armLen: number; hh: number; hw: number; headR: number; headC: number };
  private headMat: ClassicMaterial;
  private faceCache = new Map<string, { tex: THREE.CanvasTexture; used: number }>();
  private tick = 0;
  private arms: { ink?: Tube; up?: Tube; lo?: Tube; cuff?: Tube }[] = [{}, {}];
  private hands: THREE.Mesh[] = [];
  private legs: Tube[] = [];
  private boots: THREE.Mesh[] = [];
  private lastHand = [new THREE.Vector3(), new THREE.Vector3()];

  floorY = 0;
  private cowlick: THREE.Mesh | null = null;
  private cowlickK = -1;
  private cowGeo = new Map<number, [THREE.BufferGeometry, THREE.BufferGeometry]>();
  private glasses: THREE.Group | null = null;
  private steam: THREE.Sprite;
  private stars: THREE.Sprite[] = [];
  private contact: THREE.Mesh;
  private lieContact: THREE.Mesh;
  private rz: number;

  constructor(public look: ClassicLook) {
    const L = look, A = anchors(L), s = A.s;
    this.A = A;
    const rx = A.rx, ry = A.ry, rz = L.head?.rz ?? rx, egg = A.egg;
    this.rz = rz;
    this.root.name = L.name ?? "classic";
    this.root.rotation.order = "YXZ";
    this.root.add(this.scaleG);
    this.scaleG.scale.setScalar(s);
    this.scaleG.add(this.squashG);
    this.squashG.add(this.hips);
    this.hips.rotation.order = "YXZ";
    this.hips.position.y = A.leg * U;

    this.hips.add(this.torso);
    this.torso.position.y = (A.hipY - A.botY) * U;
    const bw = A.bw, bh = A.bh, taper = bodyTaper(L), n = L.clothes.kind === "dress" ? 2.3 : 2.7, DEPTH = 0.7;
    const prof = beanProfile(A.shY + 6, bw - 12, bh - 12, taper, n, 64);
    const yTop = A.shY + 6, yBot = A.botY - 6;
    const bodyAt = (d: THREE.Vector3) => {
      const t = Math.acos(clamp(d.y, -1, 1)) / Math.PI;
      const fi = t * (prof.length - 1), i0 = Math.floor(fi), i1 = Math.min(prof.length - 1, i0 + 1), k = fi - i0;
      const r = prof[i0][0] * (1 - k) + prof[i1][0] * k, y = prof[i0][1] * (1 - k) + prof[i1][1] * k;
      const ph = Math.atan2(d.z, d.x), hr = Math.hypot(d.x, d.z) > 1e-6 ? 1 : 0;
      return new THREE.Vector3(r * Math.cos(ph) * hr * U, (A.botY - clamp(y, yTop, yBot)) * U, r * DEPTH * Math.sin(ph) * hr * U);
    };
    const bodyGeo = surfaceGeo(bodyAt, 64, 48);

    const kB = CLASSIC_TEX.body, X0 = CX - 0.75 * bw, Y0 = A.shY - 0.35 * bh, Wd = 1.5 * bw, Hd = 1.5 * bh;
    const bodyCv = (back: boolean) => {
      const cv = canvas(Wd * kB, Hd * kB);
      drawRough(cv, kB, (g) => { g.setTransform(kB, 0, 0, kB, -X0 * kB, -Y0 * kB); drawBodyTex(g, L, A, back, !L.vest); });
      return projTex(cv);
    };
    const bodyMat = classicMat({ mode: "cloth", front: bodyCv(false), back: bodyCv(true), box: [(X0 - CX) * U, (A.botY - Y0 - Hd) * U, 1 / (Wd * U), 1 / (Hd * U)] });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.name = "body";
    inkC(body, 12 * U * s);
    this.torso.add(body);
    if (L.vest) this.torso.add(this.vestShell(L.vest, s));
    if (L.nametag) this.torso.add(this.nametagShell(L.nametag, prof, DEPTH, s));

    this.torso.add(this.headPivot);
    const pivotY = A.hcY + 0.7 * ry;
    this.headPivot.position.y = (A.botY - pivotY) * U;
    this.headPivot.rotation.order = "YXZ";
    this.headPivot.add(this.headG);
    this.headG.position.y = 0.7 * ry * U;
    const sh = 6.5;
    const headAt = (d: THREE.Vector3) => {
      const up = Math.max(0, d.y), dn = Math.max(0, -d.y);
      const w = 1 - egg * 0.2 * up ** 1.4 + 0.035 * egg * dn;
      return new THREE.Vector3((rx - sh) * d.x * w * U, (ry - sh) * d.y * (1 + 0.03 * egg * dn) * U, (rz - sh) * d.z * w * U);
    };
    const headGeo = surfaceGeo(headAt, 80, 56);
    const kF = Math.min(CLASSIC_TEX.face, CLASSIC_TEX.max / (2.3 * Math.max(rx, ry)));
    const backCv = canvas(2.3 * rx * kF, 2.3 * ry * kF), hairCv = canvas(2.3 * rx * kF, 2.3 * ry * kF);
    drawRough(backCv, kF, (g) => { g.setTransform(kF, 0, 0, kF, backCv.width / 2, backCv.height / 2); drawHairBack(g, L, 0, 0, rx, ry, false); });
    drawRough(hairCv, kF, (g) => { g.setTransform(kF, 0, 0, kF, hairCv.width / 2, hairCv.height / 2); drawHairFront(g, L, 0, 0, rx, ry, false); });
    const hasSide = L.hair?.kind === "tufts" || L.hair?.kind === "tuft";
    const sideCv = hasSide ? canvas(2.3 * rx * kF, 2.3 * ry * kF) : null;
    if (sideCv) drawRough(sideCv, kF, (g) => { g.setTransform(kF, 0, 0, kF, sideCv.width / 2, sideCv.height / 2); drawHairSides(g, L, 0, 0, rx, ry); });
    const skin = L.skin ?? SKIN;
    this.headMat = classicMat({ mode: "head", color: skin, front: projTex(hairCv), back: projTex(backCv), box: [-1.15 * rx * U, -1.15 * ry * U, 1 / (2.3 * rx * U), 1 / (2.3 * ry * U)], ry: ry * U });
    this.headMat.uniforms.uHasFace.value = 1;
    if (sideCv) { this.headMat.uniforms.uHairS.value = projTex(sideCv); this.headMat.uniforms.uHasHairS.value = 1; }
    this.faceK = kF;
    const head = new THREE.Mesh(headGeo, this.headMat);
    head.name = "head";
    inkC(head, 13 * U * s);
    this.headG.add(head);

    const ek = L.ears ?? 1;
    for (const sd of [-1, 1]) {
      const g = new THREE.SphereGeometry(1, 20, 14); g.scale((16 * ek - 5) * U, (23 * ek - 5) * U, 7 * U);
      const em = skinMat(skin); em.uniforms.uRy.value = 100; this.earMats.push(em);
      const e = new THREE.Mesh(g, em); inkC(e, 10 * U * s);
      e.position.set(sd * (rx - 2 + (ek - 1) * 10) * U, -6 * U, -CLASSIC_EAR_BACK * rz * U);
      e.rotation.y = sd * 0.35;
      this.headG.add(e);
    }

    const hc = L.hair?.col ?? "#5b3a2a";
    if (L.hair?.kind === "bun") { const b = new THREE.Mesh(new THREE.SphereGeometry(32 * U, 24, 16), solid(hc)); b.position.set(0, (ry + 8) * U, -10 * U); inkC(b, 8 * U * s); this.headG.add(b); }
    if (L.hair?.kind === "curls") for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(21 * U, 18, 12), solid(hc)); b.position.set(sd * (rx + 4) * U, (10 - i * 36) * U, -8 * U); inkC(b, 7 * U * s); this.headG.add(b); }
    if (L.hair?.kind === "tuft") {

      const g = slab(insetPath(tuftPath(rx, ry), 4.5 + 6 * 0.6), 0.34 * rx, 6);
      const m = new THREE.Mesh(g, solid(hc)); inkC(m, 9 * U * s); m.position.z = -4 * U; this.headG.add(m);
    }
    if (L.cowlick) {
      this.cowlick = new THREE.Mesh(new THREE.BufferGeometry(), solid(L.cowlick));
      const hull = inkC(this.cowlick, 7 * U * s, false, new THREE.BufferGeometry()); hull.name = "cowInk";
      this.headG.add(this.cowlick);
      this.setCowlick(0);
    }

    if (L.goggles) for (const cyK of [-0.62, -0.36, -0.1]) { const gs = this.gogglesShell(L, rx, ry, rz, egg, cyK); gs.visible = cyK === -0.62; this.goggleShells.push(gs); this.headG.add(gs); }
    if (L.glasses) { this.glasses = this.makeGlasses(L.glasses, rx, ry, rz, s); this.headG.add(this.glasses); }

    this.headG.add(this.hat);
    if (L.hat && L.hat.kind !== "none") this.makeHat(L.hat.kind, L.hat.col, L.hat.band, rx, ry, rz, s);

    this.steam = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex(0), transparent: true, depthWrite: false }));
    this.steam.scale.set(1.25 * rx * U, 0.94 * rx * U, 1);
    this.steam.position.set(0, (ry + (L.hat && L.hat.kind !== "none" ? 120 : 60)) * U, 0);
    this.steam.visible = false;
    this.headG.add(this.steam);
    for (let i = 0; i < 3; i++) {
      const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), transparent: true, depthWrite: false }));
      st.scale.setScalar(0.42 * rx * U); st.visible = false; this.stars.push(st); this.headG.add(st);
    }

    const handCol = L.handCol ?? skin;
    for (let i = 0; i < 2; i++) {

      const rolled = !!L.rolledR && i === 0, SL = CLASSIC_SLEEVE;
      const slot = this.arms[i];
      if (L.sleeves && !rolled) {
        slot.up = new Tube(SL.r * U, 30, 10);
        const mu = new THREE.Mesh(slot.up.geo, solid(L.sleeves)); inkC(mu, SL.ink * U * s, false);
        mu.frustumCulled = false; (mu.children[0] as THREE.Mesh).frustumCulled = false; this.hips.add(mu);
      } else if (L.sleeves) {
        const lowCol = SKIN;
        slot.up = new Tube(SL.r * U, 22, 10); slot.lo = new Tube(SL.r * U, 22, 10);
        const mu = new THREE.Mesh(slot.up.geo, solid(L.sleeves)), ml = new THREE.Mesh(slot.lo.geo, lowCol === SKIN ? skinMat() : solid(lowCol));
        inkC(mu, SL.ink * U * s, false); inkC(ml, SL.ink * U * s, false);
        for (const m of [mu, ml]) { m.frustumCulled = false; (m.children[0] as THREE.Mesh).frustumCulled = false; this.hips.add(m); }
        slot.cuff = new Tube(SL.cuff * U, 8, 10);
        const mc = new THREE.Mesh(slot.cuff.geo, solid(L.sleeves)); inkC(mc, SL.cuffInk * U * s, false);
        mc.frustumCulled = false; (mc.children[0] as THREE.Mesh).frustumCulled = false; this.hips.add(mc);
      } else {
        slot.ink = new Tube(6.25 * U, 26, 8);
        const m = new THREE.Mesh(slot.ink.geo, inkLimbMat(6.25 * U)); m.frustumCulled = false; this.hips.add(m);
      }
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(11.5 * U, 20, 14), handCol === skin ? skinMat(skin) : solid(handCol, 2.4));
      inkC(hnd, 9 * U * s);
      this.hands.push(hnd); this.hips.add(hnd);
      if (L.pants) {
        const lg = new Tube(CLASSIC_PANTS.r * U, 26, 10), lm = new THREE.Mesh(lg.geo, solid(L.pants)); inkC(lm, CLASSIC_PANTS.ink * U * s, false);
        lm.frustumCulled = false; (lm.children[0] as THREE.Mesh).frustumCulled = false; this.legs.push(lg); this.squashG.add(lm);
      } else {
        const lg = new Tube(6.75 * U, 26, 8), lm = new THREE.Mesh(lg.geo, inkLimbMat(6.75 * U));
        lm.frustumCulled = false; this.legs.push(lg); this.squashG.add(lm);
      }

      const bootPts: [number, number][] = [[-11, -15.5], [-12, -4.5], [33, -4.5]];
      for (let k = 1; k <= 8; k++) { const t = k / 8, u2 = 1 - t; bootPts.push([u2 * u2 * 33 + 2 * u2 * t * 36 + t * t * 15, u2 * u2 * -4.5 + 2 * u2 * t * -15 + t * t * -15.5]); }
      const bg = slab(bootPts, 24, 3);
      const bm = new THREE.Mesh(bg, solid(L.boots ?? BOOTS)); inkC(bm, 9 * U * s);
      this.boots.push(bm); this.squashG.add(bm);
    }

    this.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !o.userData.isInk) { m.castShadow = true; m.receiveShadow = !!(m.material as THREE.ShaderMaterial).lights; } });
    this.contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: contactTex(), transparent: true, depthWrite: false }));
    this.contact.castShadow = false; this.contact.renderOrder = 1;
    this.root.add(this.contact);
    this.lieContact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: contactTex(true), transparent: true, depthWrite: false }));
    this.lieContact.castShadow = false; this.lieContact.renderOrder = 1; this.lieContact.visible = false;
    this.root.add(this.lieContact);
    this.steam.castShadow = false;
    const headC = (SOLE - A.hcY) * U * s;
    this.dims = { s, H: A.H * U * s, legLen: A.leg * U, armLen: 196 * U, hh: 2 * ry * U, hw: 2 * rx * U, headR: rx * U * s, headC };
    this.apply({});
  }
  private faceK = 3.6;
  private earMats: ClassicMaterial[] = [];
  private glassRig: { rings: THREE.Group[]; temples: THREE.Mesh[]; ex: number; ey: number; z0: number; gr: number; tube: number } | null = null;

  private fitGlasses(th: number) {
    const G = this.glassRig;
    if (!G) return;
    const lim = this.A.rx - 6.5 - CLASSIC_GLASSES.inside;
    const c = Math.cos(th), s = Math.sin(th);
    for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? -1 : 1, ring = G.rings[i];
      ring.position.set(sd * G.ex * U, G.ey * U, G.z0 * U); ring.scale.set(1, 1, 1);
      G.temples[i].visible = true;
      if (sd * th >= 0 || Math.abs(th) > 2.0) continue;
      const uC = Math.abs(sd * G.ex * c - G.z0 * s);
      const hw = G.gr * Math.abs(Math.cos(th - sd * 0.28)) + G.tube;
      if (uC + hw <= lim) continue;
      const k = clamp((lim - uC + hw) / (2 * hw), CLASSIC_GLASSES.minSquash, 1), shift = hw * (1 - k);
      ring.scale.x = k;
      ring.position.x -= sd * shift * c * U; ring.position.z += sd * shift * s * U;
      G.temples[i].visible = false;
    }
  }

  private nametagShell(lines: [string, string], prof: [number, number][], depth: number, s: number) {
    const A = this.A, k = 4, w = NAMETAG.w, h = NAMETAG.h;
    const cv = canvas((w + 8) * k, (h + 8) * k);
    drawRough(cv, k, (g) => { g.setTransform(k, 0, 0, k, 4 * k, 4 * k); drawNametag(g, lines); });
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const x0 = CX - A.bw * 0.46 - 4, y0 = A.shY + A.bh * 0.2 - 4;
    const geo = new THREE.PlaneGeometry(1, 1, 16, 4), pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const halfW = (y: number) => prof.reduce((b, q) => (Math.abs(q[1] - y) < Math.abs(b[1] - y) ? q : b))[0];
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + 0.5, vv = 0.5 - pos.getY(i);
      const x = x0 + u * (w + 8), y = y0 + vv * (h + 8);
      const r = Math.max(halfW(y), 1), xr = clamp((x - CX) / (r * 1.18), -0.98, 0.98);
      const z = r * depth * Math.sqrt(1 - xr * xr) * 1.0 + 4;
      pos.setXYZ(i, (x - CX) * U, (A.botY - y) * U, z * U);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05 }));
    m.name = "nametag";
    void s;
    return m;
  }

  private vestShell(col: string, s: number) {
    const A = this.A, bw = A.bw, bh = A.bh, V = CLASSIC_VEST, p = V.plan;
    const rmax = (bw - 12) / 2;
    const a = bw / 2 + V.out, b = 0.7 * rmax + V.gap + V.t, t = V.t, R = V.round;
    const hT = A.botY - (A.shY + 8), hH = A.botY - (A.shY + 0.95 * bh);
    const xo = 0.12 * bw + 3;
    const th0 = Math.asin(Math.min(0.99, Math.pow(xo / a, p / 2)));
    const prof = (aa: number, RR: number, top: number) => {
      const o: [number, number][] = [];
      for (let j = 0; j <= 6; j++) o.push([1, hH + ((top - RR - hH) * j) / 6]);
      for (let j = 1; j <= 6; j++) { const f = ((j / 6) * Math.PI) / 2; o.push([(aa - RR + RR * Math.cos(f)) / aa, top - RR + RR * Math.sin(f)]); }
      for (let j = 1; j <= 4; j++) o.push([((aa - RR) / aa) * (1 - j / 4), top]);
      return o;
    };
    const PO = prof(a, R, hT), PIn = prof(a - t, R - t, hT - t), NT = 72;
    const at = (th: number, aa: number, bb: number, q: [number, number]) => {
      const sn = Math.sin(th), cs = Math.cos(th);
      return new THREE.Vector3(q[0] * aa * Math.sign(sn) * Math.abs(sn) ** (2 / p) * U, q[1] * U, q[0] * bb * Math.sign(cs) * Math.abs(cs) ** (2 / p) * U);
    };
    const ths = Array.from({ length: NT + 1 }, (_, i) => th0 + ((2 * Math.PI - 2 * th0) * i) / NT);
    const outer = ths.map((th) => PO.map((q) => at(th, a, b, q))), inner = ths.map((th) => PIn.map((q) => at(th, a - t, b - t, q)));
    const pos: number[] = [], idx: number[] = [];

    const part = (G: THREE.Vector3[][], ci: number, cj: number, out: THREE.Vector3) => {
      const base = pos.length / 3, nj = G[0].length;
      for (const col of G) for (const v of col) pos.push(v.x, v.y, v.z);
      const e1 = G[ci + 1][cj].clone().sub(G[ci][cj]), e2 = G[ci + 1][cj + 1].clone().sub(G[ci][cj]);
      const flip = e1.cross(e2).dot(out) < 0;
      for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < nj - 1; j++) {
        const q0 = base + i * nj + j, q1 = base + (i + 1) * nj + j, q2 = base + (i + 1) * nj + j + 1, q3 = base + i * nj + j + 1;
        if (flip) idx.push(q0, q2, q1, q0, q3, q2); else idx.push(q0, q1, q2, q0, q2, q3);
      }
    };
    const mid = NT / 2, back = outer[mid][3];
    part(outer, mid, 3, new THREE.Vector3(back.x, 0, back.z));
    part(inner, mid, 3, new THREE.Vector3(-back.x, 0, -back.z));
    part(ths.map((_, i) => [outer[i][0], inner[i][0]]), mid, 0, new THREE.Vector3(0, -1, 0));
    part([outer[0], inner[0]], 0, 3, new THREE.Vector3(-1, 0, 0));
    part([outer[NT], inner[NT]], 0, 3, new THREE.Vector3(1, 0, 0));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();

    const kV = 3, cv = canvas(2 * bw * kV, (bh + 30) * kV);
    drawRough(cv, kV, (g) => { g.setTransform(kV, 0, 0, kV, -(CX - bw) * kV, -(A.shY - 20) * kV); drawVestStripes(g, A); });

    const mat = classicMat({ mode: "cloth", color: col, front: projTex(cv), box: [-bw * U, -10 * U, 1 / (2 * bw * U), 1 / ((bh + 30) * U)] });
    const m = new THREE.Mesh(geo, mat); m.name = "vest";
    inkC(m, V.ink * U * s);

    for (const [o, n] of [[outer[0], inner[0]], [outer[NT], inner[NT]]] as const) {
      const pts = o.slice(0, 13).map((v, j) => v.clone().lerp(n[j], 0.5));
      const pm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, V.pipe * U, 8, false), inkLimbMat(V.pipe * U));
      pm.userData.isInk = true; pm.castShadow = false; m.add(pm);
    }
    return m;
  }

  private goggleShells: THREE.Mesh[] = [];
  private gogglesShell(L: ClassicLook, rx: number, ry: number, rz: number, egg: number, cyK = -0.62) {
    const k = 3.2, W = 2.2 * rx, H = 110, cy = cyK * ry;
    const cv = canvas(W * k, H * k);
    drawRough(cv, k, (g) => { g.setTransform(k, 0, 0, k, (W / 2) * k, (H / 2) * k); drawGoggles(g, L, rx); });
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

    const geo = new THREE.PlaneGeometry(1, 1, 56, 8), pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const GG = CLASSIC_GOGGLES, s0 = GG.planar, a0 = Math.asin(s0), d0 = 1 / Math.sqrt(1 - s0 * s0);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) * W, y = cy - pos.getY(i) * H;
      const Y = clamp(-y / ry, -0.96, 0.96), up = Math.max(0, Y), w = 1 - egg * 0.2 * up ** 1.4, c = Math.sqrt(1 - Y * Y);
      const Rx = (rx - 6.5) * w * c, Rz = (rz - 6.5) * w * c;
      const u = Math.abs(x) / Rx, ph = Math.sign(x) * Math.min(1.95, u <= s0 ? Math.asin(u) : a0 + (u - s0) * d0);
      const sx = Math.sin(ph), cz = Math.cos(ph);
      let nx = sx / Rx, nz = cz / Rz; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      const m = clamp((u - s0) / 0.25);
      const ox = nx * m, oz = nz * m + (1 - m), ol = Math.hypot(ox, oz) || 1, fl = GG.float * (1 - 0.5 * m);
      pos.setXYZ(i, (Rx * sx + (fl * ox) / ol) * U, -y * U, (Rz * cz + (fl * oz) / ol) * U);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide }));
    m.name = "goggles"; m.renderOrder = 2;
    return m;
  }

  private makeGlasses(col: string, rx: number, ry: number, rz: number, s: number) {
    const G = new THREE.Group(); G.name = "glasses";
    const sc = rx / 118, gr = 30 * sc, ex = 0.34 * rx, ey = 0.1 * ry, frame = new THREE.MeshBasicMaterial({ color: col });
    const zs = (x: number, y: number) => rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / ry) ** 2));
    const ringZ = zs(ex, ey) + CLASSIC_GLASSES.float;
    const lens = new THREE.MeshBasicMaterial({ color: "#d2ebfa", transparent: true, opacity: 0.14, depthWrite: false });
    const glint = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 });
    const rig = { rings: [] as THREE.Group[], temples: [] as THREE.Mesh[], ex, ey, z0: ringZ, gr, tube: 2.9 * sc };
    for (const sd of [-1, 1]) {
      const ring = new THREE.Group();
      ring.position.set(sd * ex * U, ey * U, ringZ * U);
      ring.rotation.y = sd * 0.28;
      const t = new THREE.Mesh(new THREE.TorusGeometry(gr * U, 2.9 * sc * U, 8, 48), frame); ring.add(t);
      const l = new THREE.Mesh(new THREE.CircleGeometry(gr * U, 32), lens); ring.add(l);
      const gl = new THREE.Mesh(new THREE.TorusGeometry(6 * sc * U, 1.6 * sc * U, 6, 12, Math.PI * 0.5), glint);
      gl.position.set(-12 * sc * U, 14 * sc * U, 0.5 * U); gl.rotation.z = Math.PI * 0.45; ring.add(gl);
      G.add(ring); rig.rings.push(ring);

      const p0 = new THREE.Vector3(sd * (ex + gr * Math.cos(0.28)) * U, (ey + 2) * U, (ringZ - gr * Math.sin(0.28) * 0.9) * U);
      const p1 = new THREE.Vector3(sd * (rx - 3) * U, (ey + 4) * U, 0.3 * rz * U);
      const p2 = new THREE.Vector3(sd * (rx - 4) * U, (ey - 2) * U, -0.8 * CLASSIC_EAR_BACK * rz * U);
      const temple = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p1, p2]), 16, 2.4 * sc * U, 6), frame);
      G.add(temple); rig.temples.push(temple);
    }
    this.glassRig = rig;
    const b0 = new THREE.Vector3((-ex + gr * 0.97) * U, (ey + 4 * sc) * U, (ringZ + 1) * U), b2 = b0.clone().setX(-b0.x);
    const b1 = new THREE.Vector3(0, (ey + 14 * sc) * U, (zs(0, ey + 14 * sc) + 14) * U);
    G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(b0, b1, b2), 12, 2.6 * sc * U, 6), frame));
    void s;
    return G;
  }
  private makeHat(kind: string, col: string, band: string | undefined, rx: number, ry: number, rz: number, s: number) {
    const H = this.hat, mat = solid(col), dz = rz / rx;
    const brimY = (ry - 30) * U;
    const lathe = (pts: [number, number][], m: THREE.Material, y0: number, w = 12) => {
      const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r * U), y * U)), 48);
      g.scale(1, 1, dz);
      const mesh = new THREE.Mesh(g, m); mesh.position.y = y0; if (w > 0) inkC(mesh, w * U * s); H.add(mesh); return mesh;
    };
    const dome = (R: number, h: number, p = 2.4, n = 18): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i <= n; i++) { const y = (i / n) * h; o.push([R * Math.pow(Math.max(0, 1 - Math.pow(y / h, p)), 1 / p), y]); } return o; };
    const disc = (R: number, th: number, m: THREE.Material, y0: number, w = 10) => {
      const g = new THREE.CylinderGeometry(R * U, R * U, th * U, 48); g.scale(1, 1, dz);
      const mesh = new THREE.Mesh(g, m); mesh.position.y = y0; inkC(mesh, w * U * s); H.add(mesh); return mesh;
    };
    switch (kind) {
      case "hardhat": {

        const bC = brimY - 8 * U, kH = CLASSIC_HARDHAT.dome, prof: [number, number][] = [];
        for (let i = 0; i <= 28; i++) {
          const t = (i / 28) * 0.5, u = 1 - t;
          const x = -(u * u * u * -0.98 + 3 * u * u * t * -1.02 + 3 * u * t * t * 1.02 + t * t * t * 0.98);
          const y = 4 - (u * u * u * 2 + 3 * u * u * t * -118 + 3 * u * t * t * -118 + t * t * t * 2);
          prof.push([Math.max(0, x * rx - 6), y * kH]);
        }
        const h0 = -1;

        prof.unshift([prof[0][0], h0]);
        const top = prof[prof.length - 1][1], Wh = rx;
        const shell = (back: boolean) => {
          const k = 3, Hh = top + 4 - h0, cv = canvas(2 * Wh * k, Hh * k);
          drawRough(cv, k, (g) => {
            g.setTransform(k, 0, 0, k, Wh * k, (top + 4) * k);
            g.beginPath(); g.moveTo(0, -top - 4); g.quadraticCurveTo(4, -48 * kH, 0, -2); g.lineWidth = 16; g.strokeStyle = "rgba(0,0,0,0.24)"; g.lineCap = "round"; g.stroke();
            g.beginPath(); g.moveTo(-10, -top - 2); g.quadraticCurveTo(-6, -48 * kH, -10, -4); g.lineWidth = 7; g.strokeStyle = "rgba(255,255,255,0.62)"; g.stroke();
            if (!back) { g.beginPath(); g.ellipse(-rx * 0.45, -62 * kH, 16, 26, -0.5, 0, 7); g.fillStyle = "rgba(255,255,255,0.42)"; g.fill(); }
          });
          return projTex(cv);
        };
        const domeMat = classicMat({ mode: "cloth", color: col, front: shell(false), back: shell(true), box: [-Wh * U, h0 * U, 1 / (2 * Wh * U), 1 / ((top + 4 - h0) * U)] });
        lathe(prof, domeMat, bC);

        const r0 = 0.35 * rx, rf = 0.9 * rx, r1 = 1.18 * rx, dr = (r1 - rf) * 0.14;

        const bg = new THREE.LatheGeometry(([[r0, -2.5], [rf, -2.5], [r1, -2.5 - dr], [r1 + 1.5, -dr], [r1, 2.5 - dr], [rf, 2.5], [r0, 2.5]] as [number, number][]).map(([r, y]) => new THREE.Vector2(r * U, y * U)), 64);
        bg.scale(1, 1, dz * 1.08);
        const brim = new THREE.Mesh(bg, mat); brim.position.set(0, bC, 0.07 * rx * U); inkC(brim, 8 * U * s); H.add(brim);
        break;
      }
      case "bowler": {
        lathe(dome(0.8 * rx - 6, 76, 2.2), mat, brimY);
        lathe([[0.82 * rx - 4, 0], [0.82 * rx - 4, 16]], solid(band ?? "#2a2228"), brimY + 4 * U, 0);
        const b = disc(1.0 * rx, 8, mat, brimY + 2 * U, 10); b.scale.y = 1;
        break;
      }
      case "top": case "shortTop": {
        const hh = kind === "top" ? 150 : 95;
        lathe([[0.64 * rx - 6, 0], [0.74 * rx - 6, hh - 8], [0.6 * rx, hh - 2], [0, hh]], mat, brimY);
        lathe([[0.665 * rx - 4, 0], [0.685 * rx - 4, 26]], solid(band ?? "#000000"), brimY + 10 * U, 0);
        disc(0.98 * rx, 8, mat, brimY, 10);
        break;
      }
      case "cap": case "police": {
        const police = kind === "police";
        lathe(police ? [[0.86 * rx - 6, 0], [1.08 * rx - 6, 44], [0.9 * rx, 54], [0, 56]] : dome(0.92 * rx - 6, 64, 2.2), mat, brimY - 6 * U);
        if (police) lathe([[0.87 * rx - 4, 0], [0.92 * rx - 4, 22]], solid(band ?? "#1a1a22"), brimY - 4 * U, 0);
        const visor = new THREE.Mesh(new THREE.CircleGeometry(0.9 * rx * U, 32, -Math.PI * 0.05, Math.PI * 1.1), solid(police ? "#1a1a22" : col));
        visor.rotation.x = -Math.PI / 2 + 0.25; visor.position.set(0, brimY - 4 * U, 0.35 * rz * U); visor.scale.set(1, 0.75, 1);
        inkC(visor, 8 * U * s); H.add(visor);
        break;
      }
      case "boater": {
        lathe([[0.7 * rx - 6, 0], [0.7 * rx - 6, 52], [0, 56]], mat, brimY);
        lathe([[0.71 * rx - 4, 0], [0.71 * rx - 4, 18]], solid(band ?? "#c8372e"), brimY + 8 * U, 0);
        disc(1.2 * rx, 8, mat, brimY, 10);
        break;
      }
      case "helmet": {

        const RX = rx + 10, RY = ry + 10, RZ = rz + 10, NU = 64, NV = 18, egg = this.A.egg;
        const edge = (az: number) => { const c = Math.cos(az); return c > 0 ? 0.08 + 0.34 * c ** 2 : 0.08 - 0.3 * c ** 2; };
        const pt = (az: number, v: number) => {
          const y = 1 - (1 - edge(az)) * v, r = Math.sqrt(Math.max(0, 1 - y * y));
          const up = Math.max(0, y), w = 1 - egg * 0.2 * up ** 1.4;
          return new THREE.Vector3(RX * Math.sin(az) * r * w * U, (RY * y - 4) * U, RZ * Math.cos(az) * r * w * U);
        };
        const pos: number[] = [], uv: number[] = [], idx: number[] = [];
        for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const q = pt((i / NU) * Math.PI * 2, j / NV); pos.push(q.x, q.y, q.z); uv.push(i / NU, j / NV); }
        for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a0 = i * (NV + 1) + j, b0 = (i + 1) * (NV + 1) + j; idx.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        const shell = new THREE.Mesh(g, classicMat({ mode: "cloth", color: col, side: THREE.DoubleSide })); inkC(shell, 10 * U * s, false); H.add(shell);
        const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: NU }, (_, i) => pt((i / NU) * Math.PI * 2, 1)), true), 96, 6 * U, 8, true), solid(band ?? "#3a3a44"));
        inkC(rim, 4 * U * s, false); H.add(rim);
        for (const sd of [-1, 1]) {
          const a0 = pt(sd * 1.62, 1), pts = [a0, new THREE.Vector3(sd * (rx - 4) * U, -0.55 * ry * U, -0.05 * rz * U), new THREE.Vector3(sd * 0.55 * rx * U, -0.97 * ry * U, 0.12 * rz * U), new THREE.Vector3(0, -1.02 * ry * U, 0.2 * rz * U)];
          const st = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 4 * U, 6, false), solid(band ?? "#3a3a44")); H.add(st);
        }
        H.userData.rim = (RY * 0.42) * U;
        return;
      }
      case "floppy": {
        lathe(dome(0.84 * rx - 6, 70, 2.0), mat, brimY - 8 * U);
        lathe([[0.86 * rx - 4, 0], [0.86 * rx - 4, 16]], solid(band ?? "#8a5a2a"), brimY - 4 * U, 0);
        const bg = new THREE.LatheGeometry(([[0.5 * rx, -2], [1.0 * rx, -4], [1.38 * rx, -26], [1.42 * rx, -22], [1.0 * rx, 2], [0.5 * rx, 3]] as [number, number][]).map(([r, y]) => new THREE.Vector2(r * U, y * U)), 48);
        bg.scale(1, 1, dz);
        const brim = new THREE.Mesh(bg, mat); brim.position.y = brimY - 6 * U; brim.rotation.x = 0.12; inkC(brim, 8 * U * s); H.add(brim);
        break;
      }
      case "beanie": {
        lathe(dome(1.0 * rx - 4, 0.8 * ry, 2.2), mat, brimY - 30 * U);
        lathe([[1.02 * rx - 4, 0], [1.02 * rx - 4, 30]], solid(band ?? col), brimY - 34 * U, 10);
        break;
      }
    }
    H.userData.rim = brimY;
  }
  private setCowlick(c: number) {
    if (!this.cowlick) return;
    const k = Math.round(clamp(c, 0, 1.6) * 10) / 10;
    if (k === this.cowlickK) return;
    this.cowlickK = k;
    let geos = this.cowGeo.get(k);
    if (!geos) {
      const parts = cowlickPaths(this.A.rx, this.A.ry, k, undefined, 3.5 + 1.8).map((p) => slab(p, 18, 3));
      const merged = parts.length === 1 ? parts[0] : mergeGeos(parts);
      geos = [merged, smoothHull(merged)];
      this.cowGeo.set(k, geos);
    }
    this.cowlick.geometry = geos[0];
    this.cowlick.position.z = (1 - Math.min(1, k)) * 0.42 * this.rz * U;
    (this.cowlick.children[0] as THREE.Mesh).geometry = geos[1];
  }

  private faceTex(P: Pose) {
    const L = this.look, A = this.A, kF = this.faceK;
    const F = resolveClassicFace(P.expr);
    const st: FaceState = { expr: F, blink: (P.blink ?? 0) > 0.6 ? 1 : (P.blink ?? 0) > 0.2 ? 0.5 : 0, talk: Math.round((P.talk ?? 0) * 3) / 3,
      gaze: P.gaze ? [Math.round(P.gaze[0] * 4) / 4, Math.round(P.gaze[1] * 4) / 4] : undefined, redNose: P.redNose ? Math.round(P.redNose * 4) / 4 : 0,
      vein: !!P.vein, noseDir: this.noseDir() };
    const key = JSON.stringify(st);
    const hit = this.faceCache.get(key);
    this.tick++;
    if (hit) { hit.used = this.tick; return hit.tex; }
    const cv = canvas(2.3 * A.rx * kF, 2.3 * A.ry * kF);
    drawRough(cv, kF, (g) => { g.setTransform(kF, 0, 0, kF, cv.width / 2, cv.height / 2); drawFace(g, L, st, 0, 0, A.rx, A.ry, { no3d: true }); });
    const tex = projTex(cv);
    if (this.faceCache.size > 40) {
      let old = "", t = Infinity;
      for (const [k2, v] of this.faceCache) if (v.used < t) { t = v.used; old = k2; }
      this.faceCache.get(old)?.tex.dispose(); this.faceCache.delete(old);
    }
    this.faceCache.set(key, { tex, used: this.tick });
    return tex;
  }

  private camAz() {
    const cam = KIT_VIEW.cam;
    if (!cam) return 0;
    this.headG.updateWorldMatrix(true, false);
    const c = this.headG.worldToLocal(tmp.copy(cam.position));
    return Math.atan2(c.x, c.z);
  }

  noseDir(): 1 | -1 { return this.camAz() > 0.1 ? -1 : 1; }

  faceSlide() { const a = this.camAz(); return Math.abs(a) > 2.0 ? 0 : clamp(a * CLASSIC_SLIDE.k, -CLASSIC_SLIDE.max, CLASSIC_SLIDE.max); }

  apply(p: Pose, f = 0) {
    const D = this.dims, A = this.A;

    const pos = p.pos ?? [0, 0, 0], fall = p.fall ?? 0, sh = p.shake ?? 0;
    const jx = sh ? (hash(f * 1.31 + D.H) - 0.5) * 2 * sh : 0, jz = sh ? (hash(f * 2.17 + D.H) - 0.5) * 2 * sh : 0;
    const lie = Math.max(Math.abs(Math.sin(fall)), Math.abs(Math.sin(p.fallSide ?? 0)));
    this.root.position.set(pos[0] + jx, pos[1] + 6.75 * U * D.s * lie, pos[2] + jz);
    this.root.rotation.set(-fall, p.yaw ?? 0, p.fallSide ?? 0);
    const sq = clamp(p.squash ?? 0, -0.6, 0.8);
    this.squashG.scale.set(1 / Math.sqrt(1 + sq), 1 + sq, 1 / Math.sqrt(1 + sq));

    const fl = clamp(p.flatten ?? 0, -0.5, 0.6);
    if (Math.abs(fl) > 1e-4) {
      this.root.updateMatrix();
      const u = new THREE.Vector3(0, 1, 0).applyQuaternion(this.root.quaternion.clone().invert()).normalize();
      const k = 1 - fl, o = 1 / Math.sqrt(k), M = new THREE.Matrix4();
      const e = (a: number, b: number) => (a === b ? o : 0) + (k - o) * u.getComponent(a) * u.getComponent(b);
      M.set(e(0, 0), e(0, 1), e(0, 2), 0, e(1, 0), e(1, 1), e(1, 2), 0, e(2, 0), e(2, 1), e(2, 2), 0, 0, 0, 0, 1);
      M.multiply(new THREE.Matrix4().makeScale(D.s, D.s, D.s));
      this.scaleG.matrixAutoUpdate = false; this.scaleG.matrix.copy(M);
    } else if (!this.scaleG.matrixAutoUpdate) { this.scaleG.matrixAutoUpdate = true; this.scaleG.scale.setScalar(D.s); }

    this.hips.position.set((p.hipShift ?? 0) * D.legLen, D.legLen * (1 + (p.bob ?? 0)), 0);
    this.hips.rotation.set(p.lean ?? 0, p.twist ?? 0, p.side ?? 0);
    const ts = clamp(p.torsoSquash ?? 0, -0.4, 0.4), tsy = 1 + ts, tsx = 1 / Math.sqrt(tsy);
    this.torso.scale.set(tsx, tsy, tsx);
    this.root.updateMatrixWorld(true);

    let yaw = p.headYaw ?? 0, pitch = p.headPitch ?? 0;
    if (p.lookAt) {
      const hc = this.headPivot.getWorldPosition(tmp);
      const t = this.hips.worldToLocal(tmp2.copy(v3(p.lookAt))).sub(this.hips.worldToLocal(hc.clone()));
      const k = p.lookAmt ?? 1;
      yaw += k * clamp(Math.atan2(t.x, t.z), -0.6, 0.6);
      pitch += k * clamp(-Math.atan2(t.y, Math.hypot(t.x, t.z)), -0.2, 0.2);
    }
    this.headPivot.rotation.set(pitch, yaw, p.headTilt ?? 0);
    const hs = clamp(p.headSquash ?? 0, -0.5, 0.6);
    this.headPivot.scale.set(1 / Math.sqrt(1 + hs), 1 + hs, 1 / Math.sqrt(1 + hs));
    this.headPivot.position.x = sh ? (hash(f * 3.7 + 1) - 0.5) * sh * 1.2 : 0;
    this.hat.visible = !p.hatGone;
    if (p.hatOff) { this.hat.position.set(...p.hatOff.pos); this.hat.rotation.set(...p.hatOff.rot); }
    else { this.hat.position.set(0, 0, 0); this.hat.rotation.set(0, 0, 0); }
    this.root.updateMatrixWorld(true);

    this.headMat.uniforms.uFace.value = this.faceTex(p);
    const slide = this.faceSlide();
    (this.headMat.uniforms.uSlide.value as THREE.Vector2).set(Math.cos(slide), Math.sin(slide));
    if (this.headMat.uniforms.uHasHairS.value) {
      const az = this.camAz(), F = CLASSIC_SIDEHAIR.front, B = CLASSIC_SIDEHAIR.back;
      const aP = az < -Math.PI / 2 ? B : clamp(az, -F, B), aM = az > Math.PI / 2 ? -B : clamp(az, -B, F);
      (this.headMat.uniforms.uHairA.value as THREE.Vector2).set(aP, aM);
    }
    this.headMat.uniforms.uFlush.value = clamp(p.flush ?? 0);
    if (p.flushColor) (this.headMat.uniforms.uFlushCol.value as THREE.Color).set(p.flushColor);
    for (const em of this.earMats) { em.uniforms.uFlush.value = (p.flush ?? 0) >= 0.45 ? 1 : 0; if (p.flushColor) (em.uniforms.uFlushCol.value as THREE.Color).set(p.flushColor); }
    if (this.goggleShells.length) { const gi = Math.round(clamp(p.gogglesDown ?? 0) * 2); this.goggleShells.forEach((m, i) => (m.visible = i === gi)); }
    if (this.glasses) { this.glasses.position.y = (p.glassesUp ?? 0) * U; this.glasses.rotation.set(0, slide, p.glassesTilt ?? 0); this.fitGlasses(this.camAz() - slide); }
    this.setCowlick(p.cowlick ?? 0);
    const st = p.steam ?? 0;
    this.steam.visible = st > 0;
    if (st > 0) { (this.steam.material as THREE.SpriteMaterial).map = steamTex(Math.floor(f / 4) % 3); this.steam.material.opacity = Math.min(1, st); }
    const sk = p.stars ?? 0;
    if (sk > 0) {
      this.headG.updateWorldMatrix(true, false);
      const hc = this.headG.localToWorld(new THREE.Vector3()), r = A.rx * U * D.s;
      this.stars.forEach((s2, i) => {
        const a = f * 0.22 + (i * Math.PI * 2) / 3;
        s2.visible = true;
        s2.position.copy(this.headG.worldToLocal(hc.clone().add(new THREE.Vector3(Math.cos(a) * r * 0.95, r * 1.05 + Math.sin(a * 2) * r * 0.08, Math.sin(a) * r * 0.8))));
      });
    } else this.stars.forEach((s2) => (s2.visible = false));

    const armLen = D.armLen;
    for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? 1 : -1;
      const S = new THREE.Vector3(sd * 0.4 * A.bw * U * tsx, this.torso.position.y + (A.botY - (A.shY + 40)) * U * tsy, 10 * U * tsx);
      let Ap: ArmPose = (i === 0 ? p.armL : p.armR) ?? ARM_C.rest;
      let hand: THREE.Vector3;
      if (p.pointAt && (p.pointAt.side === "L") === (i === 0)) {
        const t = this.hips.worldToLocal(tmp2.copy(v3(p.pointAt.at))).sub(S).normalize();
        hand = S.clone().addScaledVector(t, armLen * 0.97);
        Ap = { hand: [0, 0, 0], pole: [1, -0.4, 0] };
      } else hand = S.clone().add(new THREE.Vector3(sd * Ap.hand[0], Ap.hand[1], Ap.hand[2]).multiplyScalar(armLen));
      {
        const w = this.hips.localToWorld(hand.clone()), r = 20 * U * D.s;
        if (w.y < this.floorY + r) { w.y = this.floorY + r; hand.copy(this.hips.worldToLocal(w)); }
      }
      const pl = Ap.pole ?? ARM_C.rest.pole;
      const side = new THREE.Vector3(sd * pl[0], pl[1], pl[2]);
      const slot = this.arms[i];
      const full = noodle(S, hand, armLen, side, 26);
      const end = full[full.length - 1];
      if (slot.ink) slot.ink.set(full);
      else if (!slot.lo) slot.up!.set(full);
      else {
        const up = noodle(S, hand, armLen, side, 14, 0, 0.52), lo = noodle(S, hand, armLen, side, 14, 0.5, 1);
        slot.up!.set(up); slot.lo!.set(lo);
        if (slot.cuff) slot.cuff.set(noodle(S, hand, armLen, side, 6, 0.47, 0.55));
      }
      this.hands[i].position.copy(end);
      this.lastHand[i].copy(end);
    }

    for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? 1 : -1;
      const hipP = new THREE.Vector3(sd * 24 * U, 6 * U, 0).applyMatrix4(this.hips.matrix);
      const off = (i === 0 ? p.footL : p.footR) ?? [0, 0, 0];
      const ankle = new THREE.Vector3(sd * 34 * U + sd * off[0] * D.legLen, 16 * U + off[1] * D.legLen, off[2] * D.legLen);
      const legPts = noodle(hipP, ankle, (A.leg - 10) * U, new THREE.Vector3(sd * 0.75, 0, 1), 26);
      this.legs[i].set(legPts);
      const e = legPts[legPts.length - 1], b = this.boots[i];
      const splay = 1.22 + (p.footSplay ?? 0), lift = clamp(off[1] * 3, 0, 0.6);
      b.position.set(e.x, e.y - 16 * U, e.z);
      b.rotation.set(0, Math.atan2(-Math.cos(splay), sd * Math.sin(splay)), sd * lift * 0.5);
    }

    const c = this.contact;
    c.visible = lie < 0.3;
    c.scale.set(A.bw * 1.5 * U * D.s, 1, A.bw * 0.8 * U * D.s);
    c.position.set(0, 0.006, 0);
    this.root.updateMatrixWorld(true);

    const lc = this.lieContact;
    lc.visible = lie > 0.5;
    if (lc.visible) {
      const feet = this.root.getWorldPosition(new THREE.Vector3()), head = this.headG.localToWorld(new THREE.Vector3());
      feet.y = head.y = 0;
      const len = feet.distanceTo(head) + A.rx * U * D.s * 1.6, mid = feet.clone().lerp(head, 0.56);
      const W = new THREE.Matrix4().compose(new THREE.Vector3(mid.x, 0.008, mid.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(head.x - feet.x, head.z - feet.z)),
        new THREE.Vector3(A.rx * 2.3 * U * D.s, 1, len));
      const L = this.root.matrixWorld.clone().invert().multiply(W);
      L.decompose(lc.position, lc.quaternion, lc.scale);
      lc.updateMatrixWorld(true);
    }
    if (p.hatWorld) {
      const M = new THREE.Matrix4().compose(v3(p.hatWorld.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(p.hatWorld.rot[0], p.hatWorld.rot[1], p.hatWorld.rot[2], "YZX")), new THREE.Vector3(1, 1, 1));
      this.headG.updateWorldMatrix(true, false);
      const local = this.headG.matrixWorld.clone().invert().multiply(M);
      local.decompose(this.hat.position, this.hat.quaternion, this.hat.scale);
      this.hat.updateMatrixWorld(true);
    } else this.hat.scale.set(1, 1, 1);
  }

  reach(p: Pose, side: "L" | "R", at: V3, pole: V3 = [1, -0.5, -0.2]): ArmPose {
    this.apply(p);
    const i = side === "L" ? 0 : 1, sd = i === 0 ? 1 : -1, A = this.A;
    const ts = clamp(p.torsoSquash ?? 0, -0.4, 0.4), tsy = 1 + ts, tsx = 1 / Math.sqrt(tsy);
    const S = new THREE.Vector3(sd * 0.4 * A.bw * U * tsx, this.torso.position.y + (A.botY - (A.shY + 40)) * U * tsy, 10 * U * tsx);
    const t = this.hips.worldToLocal(v3(at)).sub(S).divideScalar(this.dims.armLen);
    return { hand: [sd * t.x, t.y, t.z], pole };
  }

  lieAngle() { return Math.acos(clamp(this.dims.headR / this.dims.headC, 0, 0.999)); }

  anchor(name: "head" | "crown" | "chest" | "feet" | "handL" | "handR" | "hat") {
    const A = this.A;
    switch (name) {
      case "head": return this.headG.localToWorld(new THREE.Vector3());
      case "crown": return this.headG.localToWorld(new THREE.Vector3(0, A.ry * U, 0));
      case "hat": return this.hat.localToWorld(new THREE.Vector3(0, (A.ry - 30) * U, 0));
      case "chest": return this.torso.localToWorld(new THREE.Vector3(0, A.bh * 0.6 * U, 0.3 * A.bw * U));
      case "handL": return this.hips.localToWorld(this.lastHand[0].clone());
      case "handR": return this.hips.localToWorld(this.lastHand[1].clone());
      default: return this.root.localToWorld(new THREE.Vector3());
    }
  }
}

const mergeGeos = (gs: THREE.BufferGeometry[]) => {
  const out = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const arrs = gs.map((g) => (g.index ? g.toNonIndexed() : g).getAttribute(name) as THREE.BufferAttribute | undefined).filter(Boolean) as THREE.BufferAttribute[];
    if (arrs.length !== gs.length) continue;
    const n = arrs.reduce((a, b) => a + b.array.length, 0), arr = new Float32Array(n);
    let o = 0; for (const a of arrs) { arr.set(a.array as Float32Array, o); o += a.array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, arrs[0].itemSize));
  }
  return out;
};
void INK;
