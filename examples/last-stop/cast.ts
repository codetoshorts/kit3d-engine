// The cast: the kit's neutral starter looks, plus two passengers made from them by changing a few fields (that is how you make your own).
import { CLASSIC_LOOKS, ClassicLook } from "../../src/kit3d";

const commuter: ClassicLook = { ...CLASSIC_LOOKS.friend, name: "commuter", h: 0.97, hair: { kind: "parted", col: "#2a2226" }, glasses: undefined,
  whiskers: { moustache: "small", col: "#2a2226" }, clothes: { kind: "blazer", col: "#2f6a4a", col2: "#f4efe6", col3: "#1e4a34" }, sleeves: "#2f6a4a", pants: "#2a2a34" };
const shopper: ClassicLook = { ...CLASSIC_LOOKS.rider, name: "shopper", h: 0.92, hat: { kind: "floppy", col: "#c8463a", band: "#8a2a24" }, hair: { kind: "bun", col: "#d8d0c8" },
  clothes: { kind: "cardigan", col: "#c8463a", col2: "#f6efe0", col3: "#8a2a24" }, sleeves: "#c8463a", pants: "#4a4050" };

export const CAST = { rider: CLASSIC_LOOKS.rider, friend: CLASSIC_LOOKS.friend, conductor: CLASSIC_LOOKS.conductor, commuter, shopper };
export type Who = keyof typeof CAST;
