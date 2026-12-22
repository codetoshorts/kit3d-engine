export const INK = "#2b1b3d";
export const SKIN = "#fffaf1";
export const CHEEK = "rgba(255,120,110,0.27)";
export const MOUTH_IN = "#5c1a2a", TONGUE = "#ef7482", TOOTH = "#ffffff";
export const SWEAT = "#a8dcf4", BOOTS = "#2a2030", SHIRT = "#f4efe6", GOLD = "#d9b45a";

export const HEAD_SHADE_C = "#e7dee2";

export const SHADE_TO = "#140a28", CLOTH_SHADE = 0.2;

export const FLUSH_C = "#f0705c";
type G = CanvasRenderingContext2D;
type P2 = [number, number];
export const CX = 300, SOLE = 975;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export type HatKind = "none" | "top" | "shortTop" | "bowler" | "cap" | "hardhat" | "police" | "boater" | "beanie" | "helmet" | "floppy";
export type ClothesKind = "tailcoat" | "waistcoat" | "apron" | "shirt" | "dress" | "sailor" | "coat" | "robe" | "tee" | "hoodie" | "blazer" | "uniform" | "cardigan"
  | "wetsuit" | "labcoat" | "vest" | "coveralls" | "flannel" | "overalls" | "hawaiian"

  | "trunks" | "tank" | "onepiece";
export type HairKind = "none" | "tufts" | "top" | "bun" | "parted" | "curls" | "tuft";

export type ClassicLook = {
  name?: string;
  h?: number;
  leg?: number;
  head?: { rx?: number; ry?: number; egg?: number; rz?: number };
  hair?: { kind: HairKind; col: string };
  whiskers?: { side?: boolean; chin?: boolean; moustache?: "none" | "small" | "huge"; col: string };
  brow?: { w?: number; col?: string };
  hat?: { kind: HatKind; col: string; band?: string };
  clothes: { kind: ClothesKind; col: string; col2?: string; col3?: string; w?: number; h?: number; print?: string };
  boots?: string;
  monocle?: boolean; ears?: number; nose?: number;
  goggles?: { kind: "swim" | "race" | "safety"; col: string };
  glasses?: string;
  specs?: string; specsHalf?: boolean;
  cowlick?: string;
  handCol?: string;
  sleeves?: string; rolledR?: boolean;
  nametag?: [string, string]; badge?: string;
  tie?: string; vest?: string; freckles?: boolean;
   stubble?: string;
   skin?: string;
   headset?: string;
   pants?: string;
};

export type Eye = "dot" | "wide" | "happy" | "line" | "squint" | "half" | "wink";
export type MouthKind = "smile" | "grin" | "open" | "o" | "flat" | "frown" | "wavy" | "grit" | "smirk" | "jaw";
export type ClassicFace = {
  eye: Eye; browY?: number; browTilt?: number; browTiltR?: number; browYR?: number;
  mouth: MouthKind; mw?: number; mh?: number; curve?: number;
  blush?: number; sweat?: number; pupil?: number;
  cross?: boolean;
  eyeR?: Eye;
};
export const CLASSIC_EXPR = {
  neutral: { eye: "dot", mouth: "smile", mw: 46, curve: 0.25 },
  smile: { eye: "dot", browY: -3, mouth: "smile", mw: 70, curve: 0.8 },
  grin: { eye: "dot", browY: -5, mouth: "grin", mw: 104, mh: 30, curve: 0.9 },
  laugh: { eye: "happy", browY: -8, mouth: "open", mw: 104, mh: 58, curve: 0.9, blush: 1 },
  smug: { eye: "half", browY: 2, browTilt: -0.12, browYR: -10, mouth: "smirk", mw: 60, curve: 0.9 },
  shock: { eye: "wide", browY: -20, mouth: "jaw", mw: 62, mh: 82, pupil: 0.6 },
  wow: { eye: "wide", browY: -16, mouth: "o", mw: 30, mh: 36 },
  fear: { eye: "wide", browY: -14, browTilt: -0.35, mouth: "wavy", mw: 84, sweat: 2, pupil: 0.55 },
  angry: { eye: "dot", browY: 9, browTilt: 0.42, mouth: "grit", mw: 84, mh: 26 },
  set: { eye: "dot", browY: 6, browTilt: 0.3, mouth: "flat", mw: 54 },
  sad: { eye: "dot", browY: -4, browTilt: -0.4, mouth: "frown", mw: 56, curve: -0.8 },
  skeptic: { eye: "half", browY: 4, browTilt: 0.1, browYR: -16, browTiltR: -0.2, mouth: "flat", mw: 44 },
  effort: { eye: "squint", browY: 8, browTilt: 0.35, mouth: "grit", mw: 92, mh: 30, sweat: 1 },
  whistle: { eye: "happy", browY: -6, mouth: "o", mw: 18, mh: 20 },
  sleepy: { eye: "line", browY: 2, browTilt: -0.15, mouth: "flat", mw: 30 },
  wince: { eye: "squint", browY: 4, browTilt: 0.3, mouth: "wavy", mw: 70 },
  wink: { eye: "wink", browY: -6, mouth: "grin", mw: 90, mh: 26, curve: 0.9 },
  deadpan: { eye: "half", browY: 3, mouth: "flat", mw: 40 },
  talk: { eye: "dot", browY: -6, mouth: "open", mw: 70, mh: 40, curve: 0.5 },
  scream: { eye: "wide", browY: -24, browTilt: -0.3, mouth: "jaw", mw: 80, mh: 96, pupil: 0.45, sweat: 1 },
  longing: { eye: "dot", browY: -18, browTilt: -0.45, mouth: "frown", mw: 50, curve: -0.5, blush: 1 },
  polite: { eye: "happy", browY: -14, mouth: "smile", mw: 64, curve: 0.7 },
  cross: { eye: "wide", browY: -12, mouth: "o", mw: 26, mh: 30, pupil: 0.55, cross: true },
  cheer: { eye: "happy", browY: -10, mouth: "open", mw: 96, mh: 70, curve: 1, blush: 1 },

  focus: { eye: "wide", browY: 4, browTilt: 0.25, mouth: "smirk", mw: 40, curve: 0.2, pupil: 0.62, cross: true },
  dread: { eye: "wide", browY: -12, browTilt: -0.38, mouth: "wavy", mw: 40, sweat: 2, pupil: 0.6, cross: true },
  preSneeze: { eye: "half", browY: -22, browTilt: -0.35, mouth: "o", mw: 34, mh: 30, blush: 1 },
  sneeze: { eye: "squint", browY: 10, browTilt: 0.4, mouth: "jaw", mw: 110, mh: 104, blush: 1 },
  watery: { eye: "dot", browY: -8, browTilt: -0.4, mouth: "wavy", mw: 60, blush: 0.6 },
  proud: { eye: "happy", browY: -10, mouth: "grin", mw: 112, mh: 34, curve: 1, blush: 0.6 },

  shut: { eye: "squint", browY: 10, browTilt: 0.4, mouth: "grit", mw: 96, mh: 30 },
  puff: { eye: "line", browY: -4, mouth: "o", mw: 22, mh: 18, blush: 2 },
  gulp: { eye: "wide", browY: -10, browTilt: -0.3, mouth: "wavy", mw: 50, pupil: 0.5, sweat: 1 },

  eager: { eye: "dot", browY: -16, mouth: "grit", mw: 98, mh: 28 },
  jolt: { eye: "wide", browY: -22, mouth: "grit", mw: 104, mh: 34, pupil: 0.5 },
  frozen: { eye: "wide", browY: -24, browTilt: -0.2, mouth: "grit", mw: 100, mh: 32, pupil: 0.45, sweat: 1 },
  curious: { eye: "dot", browY: -4, browYR: -18, browTiltR: -0.2, mouth: "smirk", mw: 70, curve: 0.6 },
  startled: { eye: "wide", browY: -20, mouth: "o", mw: 34, mh: 40, pupil: 0.7 },

  rage: { eye: "dot", browY: 10, browTilt: 0.5, mouth: "jaw", mw: 92, mh: 70 },
  dazed: { eye: "squint", browY: -6, browTilt: -0.25, mouth: "wavy", mw: 64, sweat: 1 },
} satisfies Record<string, ClassicFace>;
export type ClassicExprName = keyof typeof CLASSIC_EXPR;

export type FaceState = {
  expr?: ClassicExprName | ClassicFace; gaze?: [number, number]; blink?: number; talk?: number; turn?: number;
  redNose?: number; vein?: boolean; noseDir?: 1 | -1;
};

export const anchors = (L: ClassicLook) => {
  const s = L.h ?? 1, leg = L.leg ?? 270, bh = L.clothes.h ?? 200, bw = L.clothes.w ?? 142, rx = L.head?.rx ?? 126, ry = L.head?.ry ?? 132;
  const hipY = SOLE - leg, botY = hipY + 28, shY = botY - bh, hcY = shY - ry + 34;
  return { s, leg, bh, bw, rx, ry, hipY, botY, shY, hcY, egg: L.head?.egg ?? 0.3, H: leg + bh + 2 * ry - 62 };
};
export type Anchors = ReturnType<typeof anchors>;

export const stroke = (g: G, w: number, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };

export const OL = 12, OL_HEAD = 13, LIMB = 12.5;
export const fillInk = (g: G, fill: string, w = OL) => { g.fillStyle = fill; g.fill(); stroke(g, w); };
export const headPath = (g: G, cx: number, cy: number, rx: number, ry: number, egg: number) => {
  g.beginPath();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2, sn = Math.sin(a), up = Math.max(0, -sn), dn = Math.max(0, sn);
    const w = 1 - egg * 0.2 * up ** 1.4 + 0.035 * egg * dn;
    const x = cx + rx * Math.cos(a) * w, y = cy + ry * sn * (1 + 0.03 * egg * dn);
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.closePath();
};
export const beanPath = (g: G, cx: number, top: number, w: number, h: number, taper = 0.14, n = 2.7) => {
  g.beginPath();
  const cy = top + h / 2;
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
    const k = 1 - taper * Math.max(0, -sn) + 0.02 * Math.max(0, sn);
    const x = cx + (w / 2) * Math.sign(c) * Math.abs(c) ** (2 / n) * k, y = cy + (h / 2) * Math.sign(sn) * Math.abs(sn) ** (2 / n);
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.closePath();
};

export const beanProfile = (top: number, w: number, h: number, taper = 0.14, n = 2.7, N = 48) => {
  const out: [number, number][] = [];
  const cy = top + h / 2;
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI / 2 + (i / N) * Math.PI, c = Math.cos(a), sn = Math.sin(a);
    const k = 1 - taper * Math.max(0, -sn) + 0.02 * Math.max(0, sn);
    out.push([(w / 2) * Math.abs(c) ** (2 / n) * k, cy + (h / 2) * Math.sign(sn) * Math.abs(sn) ** (2 / n)]);
  }
  return out;
};
export const bodyTaper = (L: ClassicLook) => (L.clothes.kind === "dress" ? 0.3 : L.clothes.kind === "waistcoat" ? 0.05 : 0.16);

export const drawMouth = (g: G, x: number, y: number, s: number, F: ClassicFace, talk: number, sq: number) => {
  let kind = F.mouth, w = (F.mw ?? 60) * s * sq, h = (F.mh ?? 30) * s;
  const cv = F.curve ?? 0;
  if (talk > 0.02) {
    if (kind === "smile" || kind === "flat" || kind === "smirk" || kind === "frown" || kind === "grin") { kind = "open"; h = (10 + 46 * talk) * s; w = Math.max(w * 0.8, 56 * s * sq) * (1 - 0.15 * talk); }
    else if (kind === "open" || kind === "jaw") h *= 0.45 + 0.75 * talk;
  }
  const yc = -cv * 10 * s, dip = cv * 7 * s;
  g.save(); g.translate(x, y);
  const top = () => { g.moveTo(-w / 2, yc); g.quadraticCurveTo(0, yc + 2 * dip - yc * 0.4, w / 2, yc); };
  switch (kind) {
    case "smile": case "frown": g.beginPath(); g.moveTo(-w / 2, -cv * 12 * s); g.quadraticCurveTo(0, cv * 22 * s, w / 2, -cv * 12 * s); stroke(g, 8 * s); break;
    case "flat": g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); stroke(g, 8 * s); break;
    case "smirk": g.beginPath(); g.moveTo(-w / 2, 6 * s); g.quadraticCurveTo(w * 0.1, 12 * s, w / 2, -12 * s * cv); stroke(g, 8 * s); break;
    case "wavy": g.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, px = (u - 0.5) * w, py = Math.sin(u * Math.PI * 5) * 6 * s; if (i) g.lineTo(px, py); else g.moveTo(px, py); } stroke(g, 7 * s); break;
    case "o": g.beginPath(); g.ellipse(0, 4 * s, w / 2, h / 2, 0, 0, 7); fillInk(g, MOUTH_IN, 7 * s); break;
    case "grit": {
      g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * 0.42); fillInk(g, TOOTH, 7 * s);
      g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * 0.42); g.clip();
      g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); for (let i = 1; i < 6; i++) { const px = -w / 2 + (w * i) / 6; g.moveTo(px, -h / 2); g.lineTo(px, h / 2); } stroke(g, 3.2 * s, "rgba(43,27,61,0.7)"); g.restore();
      break;
    }
    case "grin": {
      const path = () => { g.beginPath(); top(); g.bezierCurveTo(w * 0.42, yc + h * 1.25, -w * 0.42, yc + h * 1.25, -w / 2, yc); g.closePath(); };
      path(); fillInk(g, TOOTH, 7 * s);
      g.save(); path(); g.clip(); g.beginPath(); for (let i = 1; i < 7; i++) { const px = -w / 2 + (w * i) / 7; g.moveTo(px, -h); g.lineTo(px, h * 2); } stroke(g, 3 * s, "rgba(43,27,61,0.55)"); g.restore();
      break;
    }
    default: {
      const jaw = kind === "jaw";
      const path = () => { g.beginPath(); top(); g.bezierCurveTo(w * (jaw ? 0.56 : 0.5), yc + h * 1.33, -w * (jaw ? 0.56 : 0.5), yc + h * 1.33, -w / 2, yc); g.closePath(); };
      path(); g.fillStyle = MOUTH_IN; g.fill();
      g.save(); path(); g.clip();
      g.beginPath(); g.ellipse(0, yc + h * 1.02, w * 0.3, h * 0.42, 0, 0, 7); g.fillStyle = TONGUE; g.fill();
      const th = Math.min(h * 0.34, 17 * s);
      g.beginPath(); g.moveTo(-w / 2, yc - 4); g.quadraticCurveTo(0, yc + 2 * dip - yc * 0.4 - 4, w / 2, yc - 4); g.lineTo(w / 2, yc + th); g.quadraticCurveTo(0, yc + 2 * dip - yc * 0.4 + th, -w / 2, yc + th); g.closePath(); g.fillStyle = TOOTH; g.fill();
      g.beginPath(); for (let i = 1; i < 6; i++) { const px = -w / 2 + (w * i) / 6; g.moveTo(px, yc - 6); g.lineTo(px, yc + th + dip + 2); } stroke(g, 2.6 * s, "rgba(43,27,61,0.4)");
      g.restore();
      path(); stroke(g, 7 * s);
    }
  }
  g.restore();
};

export const resolveClassicFace = (e: ClassicExprName | ClassicFace | undefined): ClassicFace => (typeof e === "object" ? e : CLASSIC_EXPR[e ?? "neutral"]);

export const drawFace = (g: G, L: ClassicLook, P: FaceState, cx: number, cy: number, rx: number, ry: number, opts: { no3d?: boolean } = {}) => {
  const F = resolveClassicFace(P.expr);
  const s = rx / 118, turn = clamp(P.turn ?? 0, -1, 1), sq = 1 - 0.14 * Math.abs(turn), fx = cx + turn * rx * 0.3;
  const ey = cy - ry * 0.1, ex = rx * 0.34 * sq, gz0 = P.gaze ?? [0, 0], blink = P.blink ?? 0, bc = L.brow?.col ?? INK, bw = (L.brow?.w ?? 10) * s;

  g.fillStyle = CHEEK;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(fx + sd * rx * 0.6 * sq, cy + ry * 0.3, rx * 0.15 * (1 + 0.4 * (F.blush ?? 0)), ry * 0.1 * (1 + 0.4 * (F.blush ?? 0)), 0, 0, 7); g.fill(); }

  if (L.freckles) { g.fillStyle = "rgba(190,110,70,0.55)"; for (const sd of [-1, 1]) for (const [dx, dy] of [[0.5, 0.18], [0.62, 0.24], [0.44, 0.28], [0.58, 0.33]]) { g.beginPath(); g.arc(fx + sd * rx * dx, cy + ry * dy, 3.4 * s, 0, 7); g.fill(); } }

  for (const sd of [-1, 1]) {
    const x = fx + sd * ex, far = sd * turn < 0 ? 1 - 0.12 * Math.abs(turn) : 1, gz: P2 = F.cross ? [-sd * 0.9, 0.5] : gz0;
    let kind: Eye = sd > 0 ? F.eyeR ?? F.eye : F.eye;
    if (kind === "wink") kind = sd < 0 ? "happy" : "dot";
    if (blink > 0.6 && kind !== "happy" && kind !== "squint") kind = "line";
    if (kind === "dot" || kind === "half") {
      const rxe = 10.5 * s * far, rye = 16 * s * far * (1 - 0.5 * clamp(blink / 0.6));

      if (kind === "half") { g.save(); g.beginPath(); g.rect(x - 40 * s, ey - 2 * s, 80 * s, 60 * s); g.clip(); }
      g.beginPath(); g.ellipse(x + gz[0] * 5 * s, ey + gz[1] * 4 * s, rxe, rye, 0, 0, 7); g.fillStyle = INK; g.fill();
      if (kind !== "half") { g.beginPath(); g.arc(x + gz[0] * 5 * s - 3.5 * s, ey + gz[1] * 4 * s - 6.5 * s, 3.4 * s, 0, 7); g.fillStyle = "#ffffff"; g.fill(); }
      if (kind === "half") { g.restore(); g.beginPath(); g.moveTo(x - 17 * s, ey - 2 * s); g.lineTo(x + 17 * s, ey - 2 * s); stroke(g, 6 * s); }
    } else if (kind === "wide") {
      g.beginPath(); g.ellipse(x, ey, 23 * s * far, 27 * s * far, 0, 0, 7); fillInk(g, "#ffffff", 6 * s);
      g.beginPath(); g.arc(x + gz[0] * 9 * s, ey + gz[1] * 9 * s, 10 * s * (F.pupil ?? 0.8), 0, 7); g.fillStyle = INK; g.fill();
    } else if (kind === "happy") { g.beginPath(); g.moveTo(x - 16 * s, ey + 5 * s); g.quadraticCurveTo(x, ey - 17 * s, x + 16 * s, ey + 5 * s); stroke(g, 8 * s); }
    else if (kind === "line") { g.beginPath(); g.moveTo(x - 15 * s, ey + 2 * s); g.lineTo(x + 15 * s, ey + 2 * s); stroke(g, 8 * s); }
    else if (kind === "squint") { g.beginPath(); g.moveTo(x - sd * 15 * s, ey - 11 * s); g.lineTo(x + sd * 10 * s, ey); g.lineTo(x - sd * 15 * s, ey + 11 * s); stroke(g, 8 * s); }

    const by = ey - 34 * s + ((sd > 0 ? F.browYR ?? F.browY : F.browY) ?? 0) * s, tilt = (sd > 0 ? F.browTiltR ?? F.browTilt : F.browTilt) ?? 0;
    g.save(); g.translate(x, by); g.rotate(-sd * tilt);
    g.beginPath(); g.moveTo(-24 * s, 3 * s); g.quadraticCurveTo(0, -8 * s, 24 * s, 3 * s); stroke(g, bw, bc); g.restore();
  }
  if (L.glasses && !opts.no3d) {
    for (const sd of [-1, 1]) { const x = fx + sd * ex; g.beginPath(); g.arc(x, ey, 29 * s, 0, 7); g.fillStyle = "rgba(200,230,250,0.18)"; g.fill(); stroke(g, 5.5 * s, L.glasses); }
    g.beginPath(); g.moveTo(fx - ex + 29 * s, ey - 4 * s); g.quadraticCurveTo(fx, ey - 14 * s, fx + ex - 29 * s, ey - 4 * s); stroke(g, 5 * s, L.glasses);
  }
  if (L.specs) {
    const half = !!L.specsHalf, y = cy - ry * (half ? 0.02 : 0.1);
    for (const sd of [-1, 1]) { g.beginPath(); if (half) { g.moveTo(fx + sd * ex - 30 * s, y); g.lineTo(fx + sd * ex + 30 * s, y); g.quadraticCurveTo(fx + sd * ex + 30 * s, y + 34 * s, fx + sd * ex, y + 34 * s); g.quadraticCurveTo(fx + sd * ex - 30 * s, y + 34 * s, fx + sd * ex - 30 * s, y); } else g.roundRect(fx + sd * ex - 32 * s, y - 26 * s, 64 * s, 50 * s, 18 * s);
      g.fillStyle = "rgba(200,235,250,0.22)"; g.fill(); stroke(g, 8 * s, L.specs); }
    g.beginPath(); g.moveTo(fx - ex + 30 * s, y); g.quadraticCurveTo(fx, y - 8 * s, fx + ex - 30 * s, y); stroke(g, 6 * s, L.specs);
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(fx + sd * (ex + 30 * s), y - 4 * s); g.lineTo(cx + sd * rx * 0.98, y - 12 * s); stroke(g, 6 * s, L.specs); }
  }
  if (L.monocle && !opts.no3d) {
    const x = fx + ex;
    g.beginPath(); g.arc(x, ey, 30 * s, 0, 7); g.fillStyle = "rgba(190,225,245,0.35)"; g.fill(); stroke(g, 7 * s, "#c9a24e");
    g.beginPath(); g.arc(x, ey, 30 * s, 0, 7); stroke(g, 2.5 * s, INK);
  }

  const nd = P.noseDir ?? (turn < -0.05 ? -1 : 1);
  const nk = L.nose ?? 1;
  g.beginPath(); g.moveTo(fx - nd * 3 * s, cy + ry * 0.1 - (nk - 1) * 14 * s); g.quadraticCurveTo(fx + nd * 13 * s * nk * nk, cy + ry * 0.2 + (nk - 1) * 6 * s, fx - nd * 2 * s, cy + ry * 0.25); stroke(g, 6 * s);

  if (P.redNose) { g.beginPath(); g.ellipse(fx + nd * 5 * s, cy + ry * 0.19, 21 * s, 17 * s, 0, 0, 7); g.fillStyle = `rgba(236,70,70,${0.62 * clamp(P.redNose)})`; g.fill(); }

  if (L.stubble) { g.fillStyle = L.stubble; for (let i = 0; i < 26; i++) { const a = Math.PI * (0.05 + 0.9 * (i / 25)), r = 1 + 0.18 * ((i * 7) % 3); g.beginPath(); g.arc(fx + Math.cos(a) * rx * 0.55 * r, cy + ry * 0.42 + Math.sin(a) * ry * 0.3 * r, 2.6 * s, 0, 7); g.fill(); } }

  const W = L.whiskers, my = cy + ry * 0.46;
  drawMouth(g, fx, my, s, F, P.talk ?? 0, sq);
  if (W?.moustache && W.moustache !== "none") {
    const mw = (W.moustache === "huge" ? 74 : 40) * s, mh = (W.moustache === "huge" ? 30 : 15) * s, y0 = cy + ry * 0.29;
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(fx, y0); g.quadraticCurveTo(fx + sd * mw * 0.5, y0 - mh * 0.5, fx + sd * mw, y0 + mh * 0.2); g.quadraticCurveTo(fx + sd * mw * 0.5, y0 + mh, fx, y0 + mh * 0.45); g.closePath(); fillInk(g, W.col, 5 * s); }
  }
  if (P.vein) {
    const vx = cx - rx * 0.62, vy = cy - ry * 0.55;
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; g.beginPath(); g.moveTo(vx + Math.cos(a) * 8 * s, vy + Math.sin(a) * 8 * s); g.quadraticCurveTo(vx + Math.cos(a + 0.5) * 24 * s, vy + Math.sin(a + 0.5) * 24 * s, vx + Math.cos(a + 0.9) * 26 * s, vy + Math.sin(a + 0.9) * 26 * s); stroke(g, 7 * s, "#c2304a"); }
  }
  for (let i = 0; i < (F.sweat ?? 0); i++) {
    const x = cx + (i ? -1 : 1) * rx * 0.72, y = cy - ry * (0.42 - 0.3 * i);
    g.beginPath(); g.moveTo(x, y - 20 * s); g.bezierCurveTo(x + 15 * s, y, x + 10 * s, y + 15 * s, x, y + 15 * s); g.bezierCurveTo(x - 10 * s, y + 15 * s, x - 15 * s, y, x, y - 20 * s); fillInk(g, SWEAT, 5 * s);
  }
};

export const drawHairFront = (g: G, L: ClassicLook, hx: number, hy: number, rx: number, ry: number, sides = true) => {
  const hair = L.hair, egg = L.head?.egg ?? 0.3;
  if (!hair || hair.kind === "none") return;
  const hc = hair.col;
  g.save(); headPath(g, hx, hy, rx, ry, egg); g.clip();
  if (hair.kind === "tufts" || hair.kind === "tuft") {
    if (sides) for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(hx + sd * rx, hy - ry * 0.12, rx * 0.2, ry * 0.34, 0, 0, 7); g.fillStyle = hc; g.fill(); stroke(g, 6); }
  } else {
    g.beginPath();
    if (hair.kind === "parted") { g.moveTo(hx - rx, hy - ry * 0.3); g.quadraticCurveTo(hx - rx * 0.2, hy - ry * 0.52, hx + rx * 0.1, hy - ry * 1.0); g.lineTo(hx + rx * 0.3, hy - ry * 1.0); g.quadraticCurveTo(hx + rx * 0.6, hy - ry * 0.62, hx + rx, hy - ry * 0.34); g.lineTo(hx + rx, hy - ry * 1.2); g.lineTo(hx - rx, hy - ry * 1.2); }
    else { g.moveTo(hx - rx, hy - ry * 0.36); g.quadraticCurveTo(hx, hy - ry * 0.82, hx + rx, hy - ry * 0.36); g.lineTo(hx + rx, hy - ry * 1.2); g.lineTo(hx - rx, hy - ry * 1.2); }
    g.closePath(); g.fillStyle = hc; g.fill(); stroke(g, 6);
  }
  g.restore();
};

export const drawHairBack = (g: G, L: ClassicLook, hx: number, hy: number, rx: number, ry: number, sides = true) => {
  const hair = L.hair, egg = L.head?.egg ?? 0.3;
  if (!hair || hair.kind === "none") return;
  const hc = hair.col;
  g.save(); headPath(g, hx, hy, rx, ry, egg); g.clip();
  if (hair.kind === "tufts" || hair.kind === "tuft") {
    if (sides) for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(hx + sd * rx, hy - ry * 0.12, rx * 0.24, ry * 0.34, 0, 0, 7); g.fillStyle = hc; g.fill(); stroke(g, 6); }

    else { g.beginPath(); g.rect(hx - rx * 0.9, hy - ry * 1.2, rx * 1.8, ry * 2.4); g.clip(); }
    g.beginPath(); g.moveTo(hx - rx, hy + ry * 0.1); g.quadraticCurveTo(hx, hy + ry * 0.62, hx + rx, hy + ry * 0.1); g.lineTo(hx + rx, hy - ry * 0.1); g.quadraticCurveTo(hx, hy + ry * 0.3, hx - rx, hy - ry * 0.1); g.closePath(); g.fillStyle = hc; g.fill(); stroke(g, 6);
  } else {
    const e = hair.kind === "parted" ? 0.33 : 0.38;
    g.beginPath(); g.moveTo(hx - rx, hy - ry * e); g.quadraticCurveTo(hx, hy + ry * 0.78, hx + rx, hy - ry * e); g.lineTo(hx + rx, hy - ry * 1.2); g.lineTo(hx - rx, hy - ry * 1.2);
    g.closePath(); g.fillStyle = hc; g.fill(); stroke(g, 6);
    g.beginPath(); g.moveTo(hx, hy - ry * 0.6); g.quadraticCurveTo(hx + rx * 0.06, hy - ry * 0.1, hx, hy + ry * 0.2); stroke(g, 4, "rgba(0,0,0,0.16)");
  }
  g.restore();
};

export const drawHairSides = (g: G, L: ClassicLook, hx: number, hy: number, rx: number, ry: number) => {
  const hair = L.hair, egg = L.head?.egg ?? 0.3;
  if (!hair || (hair.kind !== "tufts" && hair.kind !== "tuft")) return false;
  g.save(); headPath(g, hx, hy, rx, ry, egg); g.clip();
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(hx + sd * rx, hy - ry * 0.12, rx * 0.2, ry * 0.34, 0, 0, 7); g.fillStyle = hair.col; g.fill(); stroke(g, 6); }
  g.restore();
  return true;
};

export const tuftPath = (rx: number, ry: number): P2[] => {
  const ty = -ry + 6, pts: P2[] = [];
  const q = (a: P2, c: P2, b: P2, n = 10) => { for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } };
  const p0: P2 = [-rx * 0.34, ty + 10]; pts.push(p0);
  q(p0, [-rx * 0.36, ty - 62], [-rx * 0.02, ty - 92]);
  q([-rx * 0.02, ty - 92], [rx * 0.06, ty - 52], [rx * 0.2, ty - 70]);
  q([rx * 0.2, ty - 70], [rx * 0.36, ty - 34], [rx * 0.34, ty + 10]);
  return pts;
};

export const cowlickPaths = (rx: number, ry: number, c0: number, ang?: number, inset = 0): P2[][] => {
  const c = clamp(c0, 0, 1.6), cu = Math.min(1, c), bx = rx * 0.12, by = -ry * 0.93;

  const strand = (dx: number, a: number, len0: number, w0: number): P2[] => {
    const len = len0 - inset, w = Math.max(2, w0 - inset);
    const tx = bx + dx + Math.sin(a) * len, ty = by - Math.cos(a) * len, mx = bx + dx + Math.sin(a * 0.4) * len * 0.55, my = by - Math.cos(a * 0.4) * len * 0.55;
    const pts: P2[] = [[bx + dx - w, by + 6]];
    const q = (a0: P2, cc: P2, b: P2) => { for (let i = 1; i <= 10; i++) { const t = i / 10, u = 1 - t; pts.push([u * u * a0[0] + 2 * u * t * cc[0] + t * t * b[0], u * u * a0[1] + 2 * u * t * cc[1] + t * t * b[1]]); } };
    q([bx + dx - w, by + 6], [mx - w * 0.6, my], [tx, ty]);
    q([tx, ty], [mx + w * 0.6, my], [bx + dx + w, by + 6]);
    return pts;
  };
  const out = [strand(0, ang ?? 1.9 * (1 - cu) + 0.05, 46 + 66 * cu, 15)];
  if (c > 1.02) { const k = Math.min(1, (c - 1) / 0.5); out.push(strand(-26, -0.42 * k, 50 + 40 * k, 11), strand(26, 0.46 * k, 48 + 40 * k, 11)); }
  return out;
};

export const drawGoggles = (g: G, L: ClassicLook, rx: number) => {
  const Go = L.goggles; if (!Go) return;
  if (Go.kind === "safety") {
    g.beginPath(); g.moveTo(-rx * 0.72, -16); g.quadraticCurveTo(0, -30, rx * 0.72, -16); g.lineTo(rx * 0.66, 18); g.quadraticCurveTo(rx * 0.3, 30, 6, 12); g.quadraticCurveTo(0, 8, -6, 12); g.quadraticCurveTo(-rx * 0.3, 30, -rx * 0.66, 18); g.closePath();
    g.fillStyle = "rgba(205,236,250,0.62)"; g.fill(); stroke(g, 7, Go.col); stroke(g, 2.5);
    g.beginPath(); g.ellipse(-rx * 0.36, -6, 14, 5, -0.3, 0, 7); g.fillStyle = "rgba(255,255,255,0.85)"; g.fill();
    return;
  }
  g.beginPath(); g.moveTo(-rx * 1.02, 8); g.quadraticCurveTo(0, -10, rx * 1.02, 8); stroke(g, 22); g.beginPath(); g.moveTo(-rx * 1.02, 8); g.quadraticCurveTo(0, -10, rx * 1.02, 8); stroke(g, 12, Go.col);
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * rx * 0.36, -2, rx * (Go.kind === "race" ? 0.3 : 0.24), rx * 0.2, 0, 0, 7); fillInk(g, Go.kind === "race" ? "#ffb347" : "#7fd4f0", 9); g.beginPath(); g.ellipse(sd * rx * 0.36 - 8, -8, 8, 5, -0.4, 0, 7); g.fillStyle = "rgba(255,255,255,0.7)"; g.fill(); }
};

export const NAMETAG = { w: 128, h: 58 };

export const drawNametag = (g: G, lines: [string, string]) => {
  const w = NAMETAG.w, h = NAMETAG.h;
  g.beginPath(); g.roundRect(0, 0, w, h, 7); fillInk(g, "#fbf8f0", 5);
  g.fillStyle = "#c8372e"; g.fillRect(4, 4, w - 8, 9);
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 19px 'Arial Black', Impact, sans-serif"; g.fillText(lines[0], w / 2, 27, w - 10);
  g.font = "900 15px 'Arial Black', Impact, sans-serif"; g.fillText(lines[1], w / 2, 46, w - 10);
};

const hawaiianPrint = (g: G, cx: number, top: number, bw: number, bh: number, c2: string, c3: string, back: boolean) => {
  let k = 0;
  for (let y = top - 6; y < top + bh * 0.8; y += 44) for (let x = cx - bw - 10 + ((y / 44) % 2) * 26; x < cx + bw + 10; x += 52) {
    k++; const r = 13 + ((k * 37) % 7), a0 = (k * 1.7) % 6.28;
    g.fillStyle = "#fff6ea";
    for (let i = 0; i < 5; i++) { const a = a0 + (i / 5) * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, r * 0.36, a, 0, 7); g.fill(); }
    g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fillStyle = "#ffd21e"; g.fill();
    g.strokeStyle = "rgba(43,27,61,0.35)"; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r * 0.95, 0, 7); g.stroke();
    if (k % 3 === 0) { g.fillStyle = "#3a9a4a"; g.beginPath(); g.ellipse(x + r * 1.1, y + r * 0.7, r * 0.6, r * 0.25, 0.7, 0, 7); g.fill(); }
  }
  if (!back) {
    g.beginPath(); g.moveTo(cx - 34, top - 4); g.lineTo(cx - 14, top + bh * 0.8); g.lineTo(cx + 14, top + bh * 0.8); g.lineTo(cx + 34, top - 4); g.closePath(); fillInk(g, c2, 5);
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * 34, top - 4); g.lineTo(cx + sd * 60, top + 20); g.lineTo(cx + sd * 30, top + 46); g.closePath(); fillInk(g, "rgba(255,255,255,0.0)", 4); }
  }
  g.fillStyle = c3; g.fillRect(cx - bw, top + bh * 0.8, bw * 2, bh); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.8); g.lineTo(cx + bw, top + bh * 0.8); stroke(g, 5);
  g.beginPath(); g.moveTo(cx - bw, top + bh * 0.88); g.lineTo(cx + bw, top + bh * 0.88); stroke(g, 6, "rgba(255,255,255,0.55)");
};

const swimwear = (g: G, L: ClassicLook, A: Anchors, back: boolean) => {
  const C = L.clothes, { bw, bh, shY } = A, top = shY, cx = CX, c2 = C.col2 ?? "#ffffff", c3 = C.col3 ?? "#2a2a34", skin = L.skin ?? SKIN;
  g.fillStyle = skin; g.fillRect(cx - bw * 1.2, top - bh * 0.3, bw * 2.4, bh * 1.6);
  const shorts = (y0: number, col: string, print: string | null, band: string) => {
    g.fillStyle = col; g.fillRect(cx - bw * 1.2, y0, bw * 2.4, bh);
    if (print) { g.fillStyle = print; for (let i = 0; i < 9; i++) { const x = cx - bw + i * (bw / 4); g.beginPath(); g.moveTo(x - 9, y0 + 30); g.lineTo(x + 9, y0 + 30); g.lineTo(x, y0 + 50); g.closePath(); g.fill(); }
      for (let i = 0; i < 8; i++) { const x = cx - bw * 0.88 + i * (bw / 4); g.beginPath(); g.moveTo(x - 7, y0 + 74); g.lineTo(x + 7, y0 + 74); g.lineTo(x, y0 + 58); g.closePath(); g.fill(); } }
    g.fillStyle = band; g.fillRect(cx - bw * 1.2, y0, bw * 2.4, 12);
    g.beginPath(); g.moveTo(cx - bw * 1.2, y0); g.lineTo(cx + bw * 1.2, y0); stroke(g, 5);
    if (!back) { g.beginPath(); g.moveTo(cx - 6, y0 + 10); g.quadraticCurveTo(cx - 14, y0 + 34, cx - 20, y0 + 44); g.moveTo(cx + 6, y0 + 10); g.quadraticCurveTo(cx + 12, y0 + 34, cx + 16, y0 + 46); stroke(g, 4, "#f4f0e4"); }
  };
  if (C.kind === "trunks") {
    if (!back) {
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * bw * 0.08, top + bh * 0.36); g.quadraticCurveTo(cx + sd * bw * 0.32, top + bh * 0.42, cx + sd * bw * 0.52, top + bh * 0.3); stroke(g, 4, "rgba(43,27,61,0.28)"); }
      g.beginPath(); g.ellipse(cx, top + bh * 0.6, 4, 6, 0, 0, 7); g.fillStyle = "rgba(43,27,61,0.45)"; g.fill();
    }
    shorts(top + bh * 0.66, C.col, c2, c3);
  } else if (C.kind === "tank") {
    g.beginPath(); g.moveTo(cx - bw * 1.2, top + bh * 0.2);
    if (back) g.lineTo(cx - bw * 0.42, top + bh * 0.02), g.quadraticCurveTo(cx, top + bh * 0.1, cx + bw * 0.42, top + bh * 0.02);
    else g.lineTo(cx - bw * 0.46, top - 6), g.lineTo(cx - bw * 0.3, top - 6), g.quadraticCurveTo(cx, top + bh * 0.26, cx + bw * 0.3, top - 6), g.lineTo(cx + bw * 0.46, top - 6);
    g.lineTo(cx + bw * 1.2, top + bh * 0.2); g.lineTo(cx + bw * 1.2, top + bh * 1.2); g.lineTo(cx - bw * 1.2, top + bh * 1.2); g.closePath(); fillInk(g, C.col, 5);
    const txt = C.print;
    if (txt) { const fs = Math.min(52, (bw * 1.5) / (txt.length * 0.62)); g.font = `900 ${fs}px 'Arial Black', Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText(txt, cx, top + bh * (back ? 0.36 : 0.44)); g.fillStyle = c2; g.fillText(txt, cx, top + bh * (back ? 0.36 : 0.44)); }
    shorts(top + bh * 0.74, c3, null, c3);
  } else {
    g.beginPath(); g.moveTo(cx - bw * 1.2, top + bh * 0.24);
    if (back) g.lineTo(cx - bw * 0.36, top + bh * 0.3), g.quadraticCurveTo(cx, top + bh * 0.5, cx + bw * 0.36, top + bh * 0.3);
    else g.lineTo(cx - bw * 0.42, top - 4), g.lineTo(cx - bw * 0.28, top - 4), g.quadraticCurveTo(cx, top + bh * 0.3, cx + bw * 0.28, top - 4), g.lineTo(cx + bw * 0.42, top - 4);
    g.lineTo(cx + bw * 1.2, top + bh * 0.24); g.lineTo(cx + bw * 1.2, top + bh * 1.2); g.lineTo(cx - bw * 1.2, top + bh * 1.2); g.closePath(); fillInk(g, C.col, 5);
    g.save(); g.clip(); g.beginPath(); g.moveTo(cx - bw * 1.2, top + bh * 0.9); g.lineTo(cx + bw * 1.2, top + bh * 0.35); g.lineTo(cx + bw * 1.2, top + bh * 0.5); g.lineTo(cx - bw * 1.2, top + bh * 1.05); g.closePath(); g.fillStyle = c2; g.fill(); g.restore();
  }
};

export const drawBodyTex = (g: G, L: ClassicLook, A: Anchors, back: boolean, vest = true) => {
  const C = L.clothes, { bw, bh, shY } = A, top = shY, cx = CX, c2 = C.col2 ?? SHIRT, c3 = C.col3 ?? "#c9a24e";
  const dress = C.kind === "dress", taper = bodyTaper(L);
  const path = () => beanPath(g, cx, top - 8, bw + 22, bh + 16, taper, dress ? 2.3 : 2.7);
  g.fillStyle = C.col; g.fillRect(cx - bw, top - bh * 0.3, bw * 2, bh * 1.6);
  g.save(); path(); g.clip();
  const sx = cx;
  if (C.kind === "trunks" || C.kind === "tank" || C.kind === "onepiece") { swimwear(g, L, A, back); if (!back) birdBody(g, L, A, false, vest); g.restore(); return; }
  if (back) {
    if (C.kind === "tailcoat" || C.kind === "coat" || C.kind === "labcoat") { g.beginPath(); g.moveTo(cx, top + bh * 0.45); g.lineTo(cx, top + bh); stroke(g, 5, "rgba(0,0,0,0.35)"); }
    if (C.kind === "tee" || C.kind === "hoodie" || C.kind === "wetsuit") { g.fillStyle = c3; g.fillRect(cx - bw, top + bh * 0.78, bw * 2, bh); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.78); g.lineTo(cx + bw, top + bh * 0.78); stroke(g, 5); }
    if (C.kind === "shirt") { g.fillStyle = "#5a4a52"; g.fillRect(cx - bw, top + bh * 0.74, bw * 2, bh); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.74); g.lineTo(cx + bw, top + bh * 0.74); stroke(g, 5); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * bw * 0.26, top); g.lineTo(cx + sd * bw * 0.08, top + bh * 0.74); stroke(g, 10, c2); } }
    if (C.kind === "hawaiian") hawaiianPrint(g, cx, top, bw, bh, c2, c3, true);
    birdBody(g, L, A, true, vest);
    g.restore();
    return;
  }
  switch (C.kind) {
    case "hawaiian": hawaiianPrint(g, cx, top, bw, bh, c2, c3, false); break;
    case "tailcoat": case "coat": {
      g.beginPath(); g.moveTo(sx - 30, top); g.lineTo(sx, top + bh * 0.62); g.lineTo(sx + 30, top); g.closePath(); g.fillStyle = c2; g.fill(); stroke(g, 5);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx + sd * 30, top + 4); g.lineTo(sx + sd * 44, top + bh * 0.3); g.lineTo(sx + sd * 6, top + bh * 0.56); stroke(g, 5, "rgba(255,255,255,0.22)"); }
      if (C.kind === "tailcoat") {
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx, top + 44); g.lineTo(sx + sd * 27, top + 30); g.lineTo(sx + sd * 27, top + 58); g.closePath(); fillInk(g, c3, 5); }
        g.beginPath(); g.arc(sx, top + 44, 7, 0, 7); fillInk(g, c3, 4);
      } else { g.beginPath(); g.moveTo(sx - 9, top + 34); g.lineTo(sx + 9, top + 34); g.lineTo(sx + 6, top + bh * 0.5); g.lineTo(sx, top + bh * 0.56); g.lineTo(sx - 6, top + bh * 0.5); g.closePath(); fillInk(g, c3, 4); }
      for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(sx + 3, top + bh * (0.7 + 0.13 * i), 5.5, 0, 7); g.fillStyle = GOLD; g.fill(); stroke(g, 2.5); }
      g.beginPath(); g.moveTo(sx + 30, top + bh * 0.5); g.lineTo(sx + 52, top + bh * 0.47); stroke(g, 4, "rgba(0,0,0,0.3)");
      g.beginPath(); g.moveTo(sx + 33, top + bh * 0.49); g.lineTo(sx + 38, top + bh * 0.4); g.lineTo(sx + 44, top + bh * 0.47); g.lineTo(sx + 49, top + bh * 0.41); g.lineTo(sx + 50, top + bh * 0.475); g.closePath(); g.fillStyle = c2; g.fill(); stroke(g, 2.5);
      g.save(); g.setLineDash([9, 8]); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.9); g.quadraticCurveTo(cx, top + bh * 0.97, cx + bw, top + bh * 0.9); stroke(g, 2.6, "rgba(255,255,255,0.4)"); g.restore();
      break;
    }
    case "waistcoat": {
      g.fillStyle = c2; g.fillRect(cx - bw, top - bh * 0.3, bw * 2, bh * 0.66);
      g.save(); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.2); g.lineTo(sx, top + bh * 0.44); g.lineTo(cx + bw, top + bh * 0.2); g.lineTo(cx + bw, top + bh * 1.4); g.lineTo(cx - bw, top + bh * 1.4); g.closePath(); g.clip();
      g.fillStyle = C.col; g.fillRect(cx - bw, top, bw * 2, bh * 1.4);
      g.beginPath(); for (let k = -8; k < 9; k++) { g.moveTo(cx + k * 26, top); g.lineTo(cx + k * 26, top + bh * 1.4); g.moveTo(cx - bw, top + bh * 0.2 + (k + 8) * 26); g.lineTo(cx + bw, top + bh * 0.2 + (k + 8) * 26); } stroke(g, 3.5, "rgba(255,255,255,0.36)");
      g.restore();
      g.beginPath(); g.moveTo(cx - bw, top + bh * 0.2); g.lineTo(sx, top + bh * 0.44); g.lineTo(cx + bw, top + bh * 0.2); stroke(g, 5);
      g.beginPath(); g.moveTo(sx, top + bh * 0.44); g.lineTo(sx, top + bh); stroke(g, 4);
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(sx + 9, top + bh * (0.56 + 0.13 * i), 5, 0, 7); g.fillStyle = c3; g.fill(); stroke(g, 2.5); }
      g.beginPath(); g.moveTo(sx + 12, top + bh * 0.62); g.quadraticCurveTo(sx + bw * 0.3, top + bh * 0.84, sx + bw * 0.42, top + bh * 0.6); stroke(g, 4.5, c3);
      g.beginPath(); g.moveTo(sx - 16, top + 26); g.lineTo(sx, top + 44); g.lineTo(sx + 16, top + 26); stroke(g, 5, "#8a3a34");
      break;
    }
    case "apron": {
      g.beginPath(); g.roundRect(cx - bw * 0.3, top + bh * 0.3, bw * 0.6, bh, 10); fillInk(g, c2, 5);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * bw * 0.24, top + bh * 0.3); g.lineTo(cx + sd * bw * 0.36, top); stroke(g, 9, c3); }
      g.beginPath(); g.roundRect(cx - 20, top + bh * 0.52, 40, 26, 5); stroke(g, 4, c3);
      break;
    }
    case "shirt": {
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * bw * 0.26, top - 20); g.lineTo(cx + sd * bw * 0.22, top + bh); stroke(g, 10, c2); }
      g.beginPath(); g.moveTo(sx, top + 30); g.lineTo(sx, top + bh * 0.62); stroke(g, 4, "rgba(43,27,61,0.4)");
      g.fillStyle = "#5a4a52"; g.fillRect(cx - bw, top + bh * 0.74, bw * 2, bh);
      g.beginPath(); g.moveTo(cx - bw, top + bh * 0.74); g.lineTo(cx + bw, top + bh * 0.74); stroke(g, 5);
      break;
    }
    case "sailor": {
      g.beginPath(); for (let y = top + bh * 0.42; y < top + bh * 1.2; y += 24) { g.moveTo(cx - bw, y); g.lineTo(cx + bw, y); } stroke(g, 9, c2);
      g.beginPath(); g.moveTo(sx - 46, top); g.lineTo(sx, top + bh * 0.4); g.lineTo(sx + 46, top); g.closePath(); fillInk(g, c2, 5);
      g.beginPath(); g.moveTo(sx - 30, top); g.lineTo(sx, top + bh * 0.26); g.lineTo(sx + 30, top); g.closePath(); g.fillStyle = SKIN; g.fill(); stroke(g, 4);
      break;
    }
    case "dress": {
      g.beginPath(); g.moveTo(sx - 34, top); g.quadraticCurveTo(sx, top + 66, sx + 34, top); g.closePath(); g.fillStyle = c2; g.fill(); stroke(g, 5);
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(sx, top + 70 + i * 26, 5, 0, 7); g.fillStyle = c2; g.fill(); stroke(g, 2.5); }
      break;
    }
    case "wetsuit": case "coveralls": {
      g.beginPath(); g.moveTo(sx, top + 6); g.lineTo(sx, top + bh * 0.7); stroke(g, 7, c2);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * bw * 0.86, top + 10); g.lineTo(cx + sd * bw * 0.92, top + bh * 0.8); stroke(g, 10, c2); }
      g.beginPath(); g.arc(sx, top - 4, 40, 0.1, Math.PI - 0.1); stroke(g, 14, c2);
      g.fillStyle = c3; g.fillRect(cx - bw, top + bh * 0.82, bw * 2, bh); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.82); g.lineTo(cx + bw, top + bh * 0.82); stroke(g, 5);
      break;
    }
    case "tee": {
      g.fillStyle = c2; for (let y = top + 30; y < top + bh * 0.68; y += 36) g.fillRect(cx - bw, y, bw * 2, 16);
      g.fillStyle = c3; g.fillRect(cx - bw, top + bh * 0.72, bw * 2, bh); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.72); g.lineTo(cx + bw, top + bh * 0.72); stroke(g, 5);
      break;
    }
    case "hoodie": {
      g.beginPath(); g.arc(sx, top - 4, 44, 0.15, Math.PI - 0.15); stroke(g, 13, c2);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx + sd * 13, top + 34); g.lineTo(sx + sd * 15, top + 84); stroke(g, 5, c2); }
      g.beginPath(); g.roundRect(cx - bw * 0.3, top + bh * 0.48, bw * 0.6, bh * 0.2, 12); stroke(g, 5, "rgba(43,27,61,0.45)");
      g.fillStyle = c3; g.fillRect(cx - bw, top + bh * 0.8, bw * 2, bh); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.8); g.lineTo(cx + bw, top + bh * 0.8); stroke(g, 5);
      break;
    }
    case "blazer": {
      g.beginPath(); g.moveTo(sx - 42, top); g.lineTo(sx, top + bh * 0.56); g.lineTo(sx + 42, top); g.closePath(); g.fillStyle = c2; g.fill(); stroke(g, 5);
      g.beginPath(); g.moveTo(sx, top + bh * 0.56); g.lineTo(sx, top + bh); stroke(g, 5, "rgba(43,27,61,0.5)");
      g.beginPath(); g.arc(sx + 13, top + bh * 0.68, 6, 0, 7); g.fillStyle = c3; g.fill(); stroke(g, 2.5);
      break;
    }
    case "uniform": {
      g.beginPath(); g.moveTo(sx - 30, top); g.lineTo(sx, top + bh * 0.42); g.lineTo(sx + 30, top); g.closePath(); g.fillStyle = c2; g.fill(); stroke(g, 5);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx + sd * 30, top); g.lineTo(sx + sd * 54, top + bh * 0.2); g.lineTo(sx + sd * 2, top + bh * 0.46); g.closePath(); g.fillStyle = "rgba(20,8,30,0.28)"; g.fill(); stroke(g, 4); }
      for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(sx + 2, top + bh * (0.58 + 0.16 * i), 6, 0, 7); g.fillStyle = c3; g.fill(); stroke(g, 2.5); }
      break;
    }
    case "cardigan": {
      g.beginPath(); g.moveTo(sx - 24, top); g.lineTo(sx, top + bh * 0.5); g.lineTo(sx + 24, top); g.closePath(); g.fillStyle = c2; g.fill(); stroke(g, 5);
      g.beginPath(); for (let k = -6; k <= 6; k++) { g.moveTo(cx + k * 22, top + bh * 0.86); g.lineTo(cx + k * 22, top + bh); } stroke(g, 3, "rgba(43,27,61,0.25)");
      g.beginPath(); g.moveTo(sx, top + bh * 0.5); g.lineTo(sx, top + bh); stroke(g, 4, "rgba(43,27,61,0.45)");
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(sx + 9, top + bh * (0.36 + 0.15 * i), 5, 0, 7); g.fillStyle = "#fbf3e4"; g.fill(); stroke(g, 2); }
      break;
    }
    case "robe": {
      g.beginPath(); g.moveTo(sx - 36, top); g.lineTo(sx + 8, top + bh * 0.7); g.lineTo(sx + 40, top); stroke(g, 12, c2);
      g.fillStyle = c3; g.fillRect(cx - bw, top + bh * 0.66, bw * 2, 16);
      break;
    }
    case "labcoat": {
      g.beginPath(); g.moveTo(sx - 40, top - 20); g.lineTo(sx - 30, top + bh * 1.2); g.lineTo(sx + 30, top + bh * 1.2); g.lineTo(sx + 40, top - 20); g.closePath(); g.fillStyle = c2; g.fill(); stroke(g, 6);
      g.beginPath(); g.moveTo(sx - 26, top + 2); g.quadraticCurveTo(sx, top + 24, sx + 26, top + 2); stroke(g, 5);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx + sd * 40, top); g.lineTo(sx + sd * 58, top + bh * 0.34); g.lineTo(sx + sd * 36, top + bh * 0.42); g.closePath(); fillInk(g, C.col, 5); }
      g.beginPath(); g.roundRect(sx - bw * 0.62, top + bh * 0.62, 40, 34, 4); stroke(g, 4, "rgba(43,27,61,0.45)");
      g.beginPath(); g.moveTo(sx + 52, top + bh * 0.46); g.lineTo(sx + 84, top + bh * 0.44); stroke(g, 4, "rgba(43,27,61,0.45)");
      g.beginPath(); g.moveTo(sx + 60, top + bh * 0.45); g.lineTo(sx + 60, top + bh * 0.34); stroke(g, 6, c3); g.beginPath(); g.moveTo(sx + 70, top + bh * 0.45); g.lineTo(sx + 71, top + bh * 0.36); stroke(g, 6, "#30303c");
      break;
    }
    case "vest": {
      g.fillStyle = c2; g.fillRect(cx - 44, top - 20, 88, bh * 1.3);
      g.save(); g.beginPath(); g.rect(cx - 44, top - 20, 88, bh * 1.3); g.clip(); g.globalAlpha = 0.55; g.fillStyle = c3; for (let x = cx - 44; x < cx + 44; x += 26) g.fillRect(x, top - 20, 9, bh * 1.3); for (let y = top; y < top + bh * 1.2; y += 26) g.fillRect(cx - 44, y, 88, 9); g.restore();
      g.beginPath(); g.moveTo(cx - 44, top - 20); g.lineTo(cx - 44, top + bh * 1.2); g.moveTo(cx + 44, top - 20); g.lineTo(cx + 44, top + bh * 1.2); stroke(g, 6);
      for (const sd of [-1, 1]) for (const yy of [0.35, 0.62]) { g.beginPath(); g.roundRect(cx + sd * (bw * 0.42) - 22, top + bh * yy, 44, 30, 5); fillInk(g, C.col, 4); }
      break;
    }
    case "flannel": {
      g.save(); g.globalAlpha = 0.5; g.fillStyle = c2;
      for (let x = cx - bw - 10; x < cx + bw; x += 38) g.fillRect(x, top - bh * 0.3, 13, bh * 1.6);
      for (let y = top - 10; y < top + bh * 1.3; y += 38) g.fillRect(cx - bw, y, bw * 2, 13);
      g.globalAlpha = 0.45; g.fillStyle = c3;
      for (let x = cx - bw + 10; x < cx + bw; x += 38) g.fillRect(x, top - bh * 0.3, 4, bh * 1.6);
      for (let y = top + 10; y < top + bh * 1.3; y += 38) g.fillRect(cx - bw, y, bw * 2, 4);
      g.restore();
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sx, top + 30); g.lineTo(sx + sd * 44, top - 2); g.lineTo(sx + sd * 20, top + 4); g.closePath(); fillInk(g, C.col, 5); }
      g.beginPath(); g.moveTo(sx, top + 30); g.lineTo(sx, top + bh); stroke(g, 4, "rgba(43,27,61,0.55)");
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(sx + 6, top + bh * (0.3 + 0.17 * i), 4.5, 0, 7); g.fillStyle = "#f2e8d8"; g.fill(); stroke(g, 2); }
      g.beginPath(); g.roundRect(sx + bw * 0.16, top + bh * 0.3, 40, 36, 4); stroke(g, 4, "rgba(43,27,61,0.5)");
      g.beginPath(); g.moveTo(sx + bw * 0.16, top + bh * 0.3 + 10); g.lineTo(sx + bw * 0.16 + 40, top + bh * 0.3 + 10); stroke(g, 3.5, "rgba(43,27,61,0.5)");
      g.fillStyle = c3 === C.col ? "#3a3a48" : "#3c4258"; g.fillRect(cx - bw, top + bh * 0.8, bw * 2, bh); g.beginPath(); g.moveTo(cx - bw, top + bh * 0.8); g.lineTo(cx + bw, top + bh * 0.8); stroke(g, 5);
      break;
    }
    case "overalls": {
      g.fillStyle = c2; g.fillRect(cx - bw, top - bh * 0.3, bw * 2, bh * 1.6);
      g.beginPath(); g.moveTo(cx - bw * 0.36, top + bh * 0.3); g.lineTo(cx + bw * 0.36, top + bh * 0.3); g.lineTo(cx + bw * 0.4, top + bh * 0.62); g.lineTo(cx + bw, top + bh * 0.62); g.lineTo(cx + bw, top + bh * 1.4); g.lineTo(cx - bw, top + bh * 1.4); g.lineTo(cx - bw, top + bh * 0.62); g.lineTo(cx - bw * 0.4, top + bh * 0.62); g.closePath(); fillInk(g, C.col, 5);
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * bw * 0.3, top + bh * 0.32); g.lineTo(cx + sd * bw * 0.4, top - 20); stroke(g, 16, C.col); g.beginPath(); g.moveTo(cx + sd * bw * 0.3, top + bh * 0.32); g.lineTo(cx + sd * bw * 0.4, top - 20); stroke(g, 3, "rgba(43,27,61,0.5)"); g.beginPath(); g.arc(cx + sd * bw * 0.3, top + bh * 0.36, 6, 0, 7); g.fillStyle = "#d9b45a"; g.fill(); stroke(g, 2.5); }
      g.beginPath(); g.roundRect(cx - 24, top + bh * 0.4, 48, 34, 5); stroke(g, 4, "rgba(43,27,61,0.5)");
      g.beginPath(); g.rect(cx - bw * 0.62, top + bh * 0.78, 40, 34); fillInk(g, c3, 4);
      g.save(); g.setLineDash([6, 6]); g.beginPath(); g.rect(cx - bw * 0.62 + 4, top + bh * 0.78 + 4, 32, 26); stroke(g, 2, "rgba(43,27,61,0.6)"); g.restore();
      g.beginPath(); g.rect(cx + bw * 0.3, top + bh * 0.66, 30, 26); fillInk(g, "#b8763a", 4);
      break;
    }
  }
  if (L.headset && !back) {
    g.beginPath(); g.moveTo(cx - bw * 0.36, top + 22); g.quadraticCurveTo(cx, top + 46, cx + bw * 0.36, top + 22); stroke(g, 8, "#2c2c34");
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * bw * 0.36, top + 26, 17, 21, sd * 0.3, 0, 7); fillInk(g, L.headset, 5); }
  }
  birdBody(g, L, A, false, vest);
  if (L.badge) { g.beginPath(); g.roundRect(CX + A.bw * 0.14, A.shY + A.bh * 0.34, 46, 12, 4); fillInk(g, L.badge, 4); }
  g.restore();
};

const birdBody = (g: G, L: ClassicLook, A: Anchors, back: boolean, vest = true) => {
  const top = A.shY, bw = A.bw, bh = A.bh;
  if (L.tie && !back) { g.beginPath(); g.moveTo(CX - 11, top + 26); g.lineTo(CX + 11, top + 26); g.lineTo(CX + 14, top + bh * 0.62); g.lineTo(CX, top + bh * 0.72); g.lineTo(CX - 14, top + bh * 0.62); g.closePath(); fillInk(g, L.tie, 5); g.beginPath(); g.moveTo(CX - 12, top + 20); g.lineTo(CX + 12, top + 20); g.lineTo(CX + 8, top + 40); g.lineTo(CX - 8, top + 40); g.closePath(); fillInk(g, L.tie, 5); }
  if (L.vest && vest) for (const sd of back ? [0] : [-1, 1]) {

    const x0 = back ? CX - bw * 0.62 : sd < 0 ? CX - bw * 0.7 : CX + bw * 0.12, x1 = back ? CX + bw * 0.62 : sd < 0 ? CX - bw * 0.12 : CX + bw * 0.7;
    g.beginPath(); g.moveTo(x0, top + 8); g.lineTo(x1, top + (back ? 8 : 30)); g.lineTo(x1, top + bh * 0.95); g.lineTo(x0, top + bh * 0.95); g.closePath(); fillInk(g, L.vest, 6);
    for (const y of [top + bh * 0.48, top + bh * 0.74]) { g.fillStyle = "#e8eef2"; g.fillRect(x0 + 3, y, x1 - x0 - 6, 14); g.fillStyle = "rgba(43,27,61,0.25)"; g.fillRect(x0 + 3, y + 14, x1 - x0 - 6, 3); }
  }
};

export const drawVestStripes = (g: G, A: Anchors) => {
  const top = A.shY, bw = A.bw, bh = A.bh;
  for (const y of [top + bh * 0.48, top + bh * 0.74]) { g.fillStyle = "#e8eef2"; g.fillRect(CX - bw, y, 2 * bw, 14); g.fillStyle = "rgba(43,27,61,0.25)"; g.fillRect(CX - bw, y + 14, 2 * bw, 3); }
};

const NS = "http://www.w3.org/2000/svg";
const roughId = (k: number) => {
  const id = "kitRough" + Math.round(k * 100);
  if (typeof document !== "undefined" && !document.getElementById(id)) {
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
      + `<feTurbulence type="fractalNoise" baseFrequency="${(0.013 / k).toFixed(5)}" numOctaves="2" seed="7" result="lo"/><feDisplacementMap in="SourceGraphic" in2="lo" scale="${(11 * k).toFixed(2)}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    document.body.appendChild(svg);
  }
  return id;
};
const scratch = new Map<string, HTMLCanvasElement>();

export const drawRough = (target: HTMLCanvasElement, k: number, fn: (g: G) => void, rough = true) => {
  const w = target.width, h = target.height, key = w + "x" + h;
  let cv = scratch.get(key);
  if (!cv) { cv = document.createElement("canvas"); cv.width = w; cv.height = h; scratch.set(key, cv); }
  const og = cv.getContext("2d")!;
  og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, w, h);
  fn(og);
  const g = target.getContext("2d")!;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
  if (rough && k >= 0.3) g.filter = `url(#${roughId(k)})`;
  g.drawImage(cv, 0, 0); g.restore();
};
