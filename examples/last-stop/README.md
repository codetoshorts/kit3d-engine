# Example: "Last stop" (17 shots, 15.7 s)

A recreation, made only with this repo and its neutral starter cast, of one of our own 3D shorts.
It was rebuilt from the outside, the way you would rebuild any short:
from the finished video, its voice, the time of every word and a contact sheet at 4 frames a second. None of the original project's
code was used.

> You hit the last stop. Everyone gets off. You don't. "You gotta get off!" "I wanna see what happens." On this New York line, the
> train doesn't back up. It loops around, like a suitcase at baggage claim. On the curve: a station closed eighty years ago. Arches,
> lamps, nobody. It doesn't stop. You get off on the other platform. Your suitcase doesn't.

```
node render.mjs still LastStop review/s_ 36 105 300 410 --scale 0.5   # four stills, about half a second each
node render.mjs video LastStop out/last-stop.mp4                       # 472 frames at 1080x1920 (43.0 s on an M5 Pro)
```

How it was rebuilt:
1. A contact sheet of the finished short at 4 frames a second, and its cuts (`ffmpeg ... select='gt(scene,0.25)'`).
2. The word times of the voice take (`timings.json`) turned into frames: every cut lands on its word or up to 2 frames before
   (`timeline.ts`).
3. One function per shot (`shots.ts`), the sets modelled and painted in code (`wagon.ts`, `sets.ts`), stills at quarter size for
   every shot, then one final render.

| File | What it is |
|---|---|
| `script.txt` | the 4 narration lines |
| `timings.json` | word times of the real voice take (start and end of every word, in seconds) |
| `timeline.ts` | 17 cuts and the beats, in frames, from the words |
| `cast.ts` | the starter cast + two passengers made by changing a few fields of it |
| `wagon.ts` | the subway car, modelled in code |
| `sets.ts` | the station, the closed station (vault, arches, chandeliers), the line as a toy map, baggage claim, a suitcase, a pigeon |
| `world.ts` | the scene: lights, two cars, the sets far apart, the cast |
| `shots.ts` | one function per shot, pure in the frame |
| `Captions.tsx`, `LastStop.tsx` | captions and the Remotion composition (the fade to black of shot 14 is here) |

There is no audio in the repo: the voice is yours to make (step 3 of the guide), then `--audio voice/voice.wav` on the final render.
