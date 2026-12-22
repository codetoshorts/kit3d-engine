// The world: ONE three.js scene built once (buildWorld) and posed every frame by shots.ts. The sets stand far apart (fog hides the others):
//   x 0     the last stop (station A) with the train          x 300  the closed station on the loop
//   x 600   the line as a toy map                              x 900  baggage claim
//   x 1200  the other platform (station B)
//   cast    the neutral starter cast of the kit (src/kit3d/classic/looks.ts) + two passengers made from it (cast.ts)
import * as THREE from "three";
import { KIT_LIGHTS, CLASSIC_LIGHT, ClassicCharacter, V3 } from "../../src/kit3d";
import { wagonRig, WG } from "./wagon";
import { station, ghostStation, loopMap, carousel, suitcase, pigeon } from "./sets";
import { CAST, Who } from "./cast";

export const AT = { A: 0, GHOST: 300, MAP: 600, BAG: 900, B: 1200 };

export type LightName = "station" | "car" | "ghost" | "map" | "bag" | "dark";
type LightP = { sunDir: V3; sun: string; sunI: number; amb: string; ambI: number; fog: [string, number, number]; bg: string };
export const LIGHTS: Record<LightName, LightP> = {
  station: { sunDir: [0.25, 0.85, 0.4], sun: "#fff4dc", sunI: 0.62, amb: "#eae6f2", ambI: 0.74, fog: ["#c8c4d0", 26, 70], bg: "#c8c4d0" },
  car: { sunDir: [-0.3, 0.8, 0.45], sun: "#fff0cc", sunI: 0.66, amb: "#e8e0f0", ambI: 0.72, fog: ["#c0bccc", 22, 70], bg: "#c0bccc" },
  ghost: { sunDir: [-0.25, 0.9, 0.2], sun: "#d8e8ff", sunI: 0.62, amb: "#8a96d8", ambI: 0.62, fog: ["#202a5a", 18, 60], bg: "#202a5a" },
  map: { sunDir: [0.35, 0.85, 0.35], sun: "#fff0ff", sunI: 0.62, amb: "#a89cff", ambI: 0.7, fog: ["#1a1060", 30, 80], bg: "#1a1060" },
  bag: { sunDir: [0.2, 0.9, 0.5], sun: "#fff4e0", sunI: 0.6, amb: "#b8a8ff", ambI: 0.72, fog: ["#2a1a7a", 30, 80], bg: "#2a1a7a" },
  dark: { sunDir: [-0.3, 0.8, 0.45], sun: "#c8d0ff", sunI: 0.22, amb: "#7c78b8", ambI: 0.3, fog: ["#05040c", 6, 30], bg: "#05040c" },
};

export const buildWorld = () => {
  const root = new THREE.Group();
  const { amb, sun } = KIT_LIGHTS(root, { sunDir: LIGHTS.car.sunDir, area: 9, mapSize: 4096, amb: 0.5 });
  const car = wagonRig(); root.add(car.root);
  const car2 = wagonRig(); root.add(car2.root);
  const stA = station("END OF THE LINE"); stA.position.x = AT.A; root.add(stA);
  const stB = station("UPTOWN", { tiles: "#e2e8f0", band: "#2a5aa8", tunnelX: 17 }); stB.position.x = AT.B; root.add(stB);
  const ghost = ghostStation(); ghost.group.position.x = AT.GHOST; root.add(ghost.group);
  const map = loopMap(); map.group.position.x = AT.MAP; root.add(map.group);
  const bag = carousel(); bag.group.position.x = AT.BAG; root.add(bag.group);
  const bagCase = suitcase(); root.add(bagCase);
  const bird = pigeon(); root.add(bird.root);
  const cast = {} as Record<Who, ClassicCharacter>;
  for (const n of Object.keys(CAST) as Who[]) { cast[n] = new ClassicCharacter(CAST[n]); root.add(cast[n].root); }
  return { root, amb, sun, car, car2, stA, stB, ghost, map, bag, bagCase, bird, cast, WG };
};
export type World = ReturnType<typeof buildWorld>;

/** the light of a shot: sun, ambient, fog and background; the classic characters' key light follows the sun */
export const applyLight = (W: World, scene: THREE.Scene, name: LightName, at: V3, area = 9) => {
  const L = LIGHTS[name], d = new THREE.Vector3(...L.sunDir).normalize();
  W.sun.color.set(L.sun); W.sun.intensity = L.sunI * Math.PI; W.amb.color.set(L.amb); W.amb.intensity = L.ambI * Math.PI;
  W.sun.target.position.set(...at); W.sun.position.set(at[0] + d.x * 30, at[1] + d.y * 30, at[2] + d.z * 30);
  const c = W.sun.shadow.camera; c.left = -area; c.right = area; c.top = area; c.bottom = -area; c.near = 1; c.far = 80; c.updateProjectionMatrix();
  W.sun.target.updateMatrixWorld(); W.sun.updateMatrixWorld(); CLASSIC_LIGHT.sunW.copy(d);
  const fg = (scene.fog as THREE.Fog | null) ?? new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]); fg.color.set(L.fog[0]); fg.near = L.fog[1]; fg.far = L.fog[2]; scene.fog = fg;
  scene.background = new THREE.Color(L.bg);
};
