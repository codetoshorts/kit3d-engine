// A small neutral starter cast for the classic look. Copy one, change a few fields, and you have your own character.
// Units are design units (a card 600 x 1000, soles at y 975). See GUIDE.md, step 5 "World and characters".
import type { ClassicLook } from "./draw2d";

export const CLASSIC_LOOKS = {
  /** the hero ("you"): short dark hair, green hoodie, orange beanie */
  rider: {
    name: "rider", h: 0.95, leg: 248, head: { rx: 122, ry: 130, egg: 0.3 }, hair: { kind: "top", col: "#2c2a3a" }, brow: { w: 13, col: "#2c2a3a" },
    hat: { kind: "beanie", col: "#f08a24", band: "#fff1dc" },
    clothes: { kind: "hoodie", col: "#3fa36a", col2: "#eaf6ee", col3: "#2a3350", w: 150, h: 198 }, sleeves: "#3fa36a", boots: "#4a3a30", pants: "#2a3350",
  },
  /** the friend: tall, curly red-brown hair, teal coat, round glasses */
  friend: {
    name: "friend", h: 1.0, leg: 282, head: { rx: 110, ry: 134, egg: 0.34 }, hair: { kind: "curls", col: "#9a4a2a" }, brow: { w: 12, col: "#6a3018" }, glasses: "#2a2030",
    clothes: { kind: "coat", col: "#2a8a96", col2: "#f6efe0", col3: "#1a5a64", w: 132, h: 208 }, sleeves: "#2a8a96", boots: "#3a2a34", pants: "#3a3444",
  },
  /** the conductor: short and wide, grey moustache, navy cap and uniform */
  conductor: {
    name: "conductor", h: 0.9, leg: 220, head: { rx: 138, ry: 128, egg: 0.55 }, hair: { kind: "none", col: "#4a4048" }, whiskers: { moustache: "small", col: "#8a848e" }, brow: { w: 14, col: "#8a848e" },
    hat: { kind: "police", col: "#24305a", band: "#12162a" }, clothes: { kind: "uniform", col: "#24305a", col2: "#f4efe6", col3: "#e8c060" }, boots: "#1e1a22",
  },
} satisfies Record<string, ClassicLook>;
export type ClassicLookName = keyof typeof CLASSIC_LOOKS;
