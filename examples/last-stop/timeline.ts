// The clock of the short. 30 fps, 472 frames (15.73 s, the length of the voice take). Every cut and every action is a frame number,
// read from the word times (timings.json): frame = round(seconds * 30). The picture follows the voice, never the other way round.
// Cuts land on their word or up to 2 frames before it.
export const FPS = 30;
export const TOTAL = 472;
export type ShotId = "S1" | "S2" | "S3" | "S4" | "S5" | "S6" | "S7" | "S8" | "S9" | "S10" | "S11" | "S12" | "S13" | "S14" | "S15" | "S16" | "S17";
/** [shot, first frame]  (the word it lands on) */
export const CUTS: [ShotId, number][] = [
  ["S1", 0],     // "You hit the last stop."          platform: the friend drags the suitcase out, you stay in the door
  ["S2", 25],    // "Everyone gets off."              from the platform: the passengers file out past the pigeon
  ["S3", 47],    // "You don't."                      inside: you alone, smug, hand on the pole
  ["S4", 62],    // "You gotta get off!"              the friend shouts through the window
  ["S5", 90],    // "I wanna see what happens."       close on you, grinning
  ["S6", 122],   // "On this New York line,"          the train pulls out, the friend stays with the suitcase
  ["S7", 152],   // "the train doesn't back up. It loops around,"   the ground opens: the line as a toy map
  ["S8", 205],   // "like a suitcase at baggage claim."             you on a baggage carousel
  ["S9", 247],   // "On the curve:"                   inside, the car leans into the curve
  ["S10", 262],  // "a station closed"                through the window: the closed station slides past
  ["S11", 286],  // "eighty years ago."               wide: the train through the vaulted station
  ["S12", 315],  // "Arches, lamps,"                  tilt from the arches up to the chandeliers
  ["S13", 350],  // "nobody."                         the station sign and an empty bench
  ["S14", 364],  // "It doesn't stop."                close on you, then black
  ["S15", 383],  // "You get off on the other platform."  the other platform: you step out cheering
  ["S16", 426],  // "Your suitcase"                   back at the last stop: the friend, sitting on the suitcase
  ["S17", 450],  // "doesn't."                        close on you: the penny drops
];
/** the beats: every big move lands on a word */
export const EV = {
  last: 10, stop: 16, everyone: 27, off1: 41, you: 49, dont: 54,
  gotta: 68, getOff: 78, wanna: 96, happens: 108,
  doors: 124, depart: 132, newYork: 134,
  lidOpen: 152, train: 157, doesnt: 163, backUp: 176, loops: 190, around: 195,
  suitcase: 217, baggage: 232,
  curve: 255, station: 269, closed: 278, eighty: 288, ago: 306,
  arches: 317, lamps: 335, nobody: 351, itDoesnt: 371, stopB: 378, black: 380,
  getOffB: 393, other: 406, platform: 412, yourSuitcase: 433, doesntB: 441,
  end: TOTAL,
};
export const shotAt = (f: number): { id: ShotId; a: number; b: number } => {
  let i = 0;
  for (let k = 0; k < CUTS.length; k++) if (f >= CUTS[k][1]) i = k;
  return { id: CUTS[i][0], a: CUTS[i][1], b: i + 1 < CUTS.length ? CUTS[i + 1][1] : TOTAL };
};
