// kit3d: 3D cartoon characters and painted sets for vertical shorts, rendered with three.js inside Remotion.
// Everything a shot needs is a pure function of the frame number: build the world once, pose it every frame.
export * from "./palette";
export * from "./toon";
export * from "./geo";
export * from "./pose";
export * from "./set";
export * from "./painted";
export * from "./classic";
export * from "./camera";
export * from "./acting";
export * from "./blur";
// set pieces: painting helpers, vehicles, weather, farm plains, props, a suburb, a tidal flat, a pickup, aircraft, an airfield, cabins
export * as kcanvas from "./canvas";
export * from "./vehicle";
export * from "./weather";
export * from "./plains";
export * from "./props";
export * from "./suburb";
export * from "./beach";
export * from "./pickup";
export * from "./aircraft";
export * from "./airport";
export * from "./interiors";

import { ClassicCharacter } from "./classic/character";
import type { ClassicLook } from "./classic/draw2d";
/** build a character from a Look (see classic/looks.ts) */
export const makeCharacter = (look: ClassicLook) => new ClassicCharacter(look);
