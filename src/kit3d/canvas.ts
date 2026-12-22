import * as THREE from "three";
import { hash } from "./palette";

export type G2 = CanvasRenderingContext2D;
export const paintTex = (w: number, h: number, draw: (g: G2) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};

export const mottle = (g: G2, w: number, h: number, n: number, seed: number, dark = 0.08, light = 0.06, rMax = 18, darkRGB = "50,36,22", lightRGB = "255,246,222") => {
  for (let i = 0; i < n; i++) {
    const k = hash(seed + i * 3.3);
    g.fillStyle = k > 0.5 ? `rgba(${darkRGB},${dark * hash(i * 1.9 + seed)})` : `rgba(${lightRGB},${light * hash(i * 2.7 + seed)})`;
    g.beginPath(); g.arc(hash(seed + i) * w, hash(seed + i * 7.1) * h, 2 + hash(seed + i * 1.7) * rMax, 0, 7); g.fill();
  }
};

export const strokes = (g: G2, w: number, h: number, n: number, seed: number, col: string, len = 60, width = 6, ang = 0, jit = 0.25) => {
  g.strokeStyle = col; g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = hash(seed + i * 1.37) * w, y = hash(seed + i * 2.91) * h, a = ang + (hash(seed + i * 4.1) - 0.5) * jit * 2, l = len * (0.5 + hash(seed + i * 5.3));
    g.lineWidth = width * (0.5 + hash(seed + i * 6.7));
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (hash(i + seed) - 0.5) * width * 2, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
};

export const grain = (g: G2, w: number, h: number, n: number, seed: number, cols: string[], rMax = 2.5) => {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(hash(seed + i * 1.11) * w, hash(seed + i * 3.07) * h, 0.6 + hash(seed + i * 9.1) * rMax, 0, 7); g.fill(); }
};

export const rivets = (g: G2, x0: number, x1: number, y: number, step: number, r = 6, dark = "#5c4c30", lit = "#efe2b8") => {
  for (let x = x0; x <= x1 + 0.1; x += step) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = dark; g.fill(); g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, 7); g.fillStyle = lit; g.fill(); }
};

export const hazard = (g: G2, x: number, y: number, w: number, h: number, period = 120, share = 0.48, col = "#c8642a", slant = 1) => {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = col;
  for (let s = x - h * 1.2; s < x + w + h; s += period) { g.beginPath(); g.moveTo(s, y + h); g.lineTo(s + period * share, y + h); g.lineTo(s + period * share + h * slant, y); g.lineTo(s + h * slant, y); g.closePath(); g.fill(); }
  g.restore();
};

export const plateSeam = (g: G2, x0: number, y0: number, x1: number, y1: number, w = 5) => {
  g.lineCap = "round";
  g.strokeStyle = "rgba(60,44,24,0.75)"; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = "rgba(255,244,214,0.35)"; g.lineWidth = w * 0.45; g.beginPath(); g.moveTo(x0 + 2, y0 + 3); g.lineTo(x1 + 2, y1 + 3); g.stroke();
};

export const letters = (g: G2, text: string, x: number, y: number, size: number, col: string, o: { font?: string; seed?: number; jit?: number; stroke?: string; strokeW?: number; track?: number; maxW?: number } = {}) => {
  const font = o.font ?? "900 SIZEpx 'Arial Black', 'Arial', sans-serif", seed = o.seed ?? 1, jit = o.jit ?? 1;
  g.save(); g.textBaseline = "middle"; g.textAlign = "center";
  g.font = font.replace("SIZE", String(Math.round(size)));
  const track = o.track ?? 0.04 * size;
  const ws = [...text].map((ch) => g.measureText(ch).width + track);
  let total = ws.reduce((a, b) => a + b, 0) - track;
  let k = 1;
  if (o.maxW && total > o.maxW) { k = o.maxW / total; total = o.maxW; }
  let cx = x - total / 2;
  [...text].forEach((ch, i) => {
    const wch = ws[i] * k, r = (hash(seed + i * 3.7) - 0.5) * 0.12 * jit, dy = (hash(seed + i * 5.1) - 0.5) * 0.08 * size * jit, sc = k * (1 + (hash(seed + i * 7.9) - 0.5) * 0.1 * jit);
    g.save(); g.translate(cx + wch / 2, y + dy); g.rotate(r); g.scale(sc, 1 + (sc - k) * 0.5);
    if (o.stroke) { g.lineJoin = "round"; g.strokeStyle = o.stroke; g.lineWidth = o.strokeW ?? size * 0.12; g.strokeText(ch, 0, 0); }
    g.fillStyle = col; g.fillText(ch, 0, 0);
    g.restore();
    cx += wch;
  });
  g.restore();
};
export type SignStyle = {
  bg?: string; fg?: string; border?: string | null; kind?: "board" | "cardboard" | "paper" | "sticky" | "plate" | "metal"; font?: string; size?: number;
  pad?: number; seed?: number; sub?: number; lineGap?: number;
};

export const signTex = (lines: string[], wm: number, hm: number, st: SignStyle = {}) => {
  const PX = 512, W = Math.round(wm * PX), H = Math.round(hm * PX), seed = st.seed ?? 3;
  return paintTex(W, H, (g) => {
    const kind = st.kind ?? "board";
    const bg = st.bg ?? ({ board: "#e8dcc0", cardboard: "#c9a676", paper: "#f6efdc", sticky: "#f7e15a", plate: "#f2efe4", metal: "#d8d2c4" } as const)[kind];
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (kind === "cardboard") { strokes(g, W, H, 60, seed, "rgba(120,86,46,0.14)", W * 0.5, 3, 0, 0.05); mottle(g, W, H, 120, seed, 0.12, 0.08, 18, "110,80,40"); g.strokeStyle = "rgba(110,80,40,0.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.62, 0); g.lineTo(W * 0.6, H); g.stroke(); }
    else if (kind === "board") { mottle(g, W, H, 160, seed, 0.14, 0.06, 14); }
    else if (kind === "sticky") { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(160,120,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    else if (kind === "metal") { mottle(g, W, H, 200, seed, 0.16, 0.08, 12); }
    else mottle(g, W, H, 60, seed, 0.05, 0.04, 20);
    if (st.border !== null) { g.strokeStyle = st.border ?? "#2b2420"; g.lineWidth = Math.max(4, Math.min(W, H) * 0.05); g.strokeRect(g.lineWidth / 2 + 2, g.lineWidth / 2 + 2, W - g.lineWidth - 4, H - g.lineWidth - 4); }
    const n = lines.length, pad = (st.pad ?? 0.12) * Math.min(W, H), gap = st.lineGap ?? 1.15;
    const size = st.size ? st.size * PX : Math.min((H - 2 * pad) / (n * gap), (W - 2 * pad) / Math.max(...lines.map((l) => l.length)) * 1.45);
    lines.forEach((l, i) => {
      const sz = i > 0 && st.sub ? size * st.sub : size;
      const y = H / 2 + (i - (n - 1) / 2) * size * gap;
      letters(g, l, W / 2, y, sz, st.fg ?? "#2b2420", { seed: seed + i * 11, maxW: W - 2 * pad, font: st.font });
    });
  });
};
