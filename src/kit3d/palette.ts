export const INK = "#1e1a17";
export const PLUM = "#2b1b3d";
export const SKIN = "#fcf9f4";
export const CHEEK = "rgba(255,120,110,0.30)";
export const MOUTH_IN = "#4f2329";
export const TONGUE = "#d48a8e";
export const TONGUE_CREASE = "#9a5258";
export const TOOTH = "#ffffff";
export const SWEAT = "#86d8f5";
export const FLUSH_ANGRY = "#7a3ca6";
export const FLUSH_RED = "#e2483e";
export const FLUSH_GREEN = "#9ccf6a";
export const FLUSH_BLUE = "#7fb2e8";
export const ARM_NAVY = "#23395d";
export const ARM_SHADE = "#142238";
export const HEAD_SHADE = "#d6d1ca";
export const HEAD_BAND = "#b8b5ad";
export const FLUSH_SHADE = "#5c2c80";
export const FLUSH_BAND = "#4a1e66";
export const FOOT = "#2a2826";
export const MOUSTACHE = "#2e231e";
export const GOLD = "#d6a940";

export type V3 = [number, number, number];
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const hash = (n: number) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
