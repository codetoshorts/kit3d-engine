# Prompt 3 — Hardest shot (camera brief + one test shot)

```
Here are timings.json and the story with the cast. Put every cut and beat in timeline.ts from the word frames. Pick the hardest shot and write a camera brief with three things: where we start, what we follow, and where we must be on each word. Then build only that shot and render 3 stills of it at half size: its first frame, its key word and its last frame.
```

The brief goes into `PROMPT.md` under `HARDEST SHOT`:
- START: what the first frame shows.
- FOLLOW: what the camera follows during the shot.
- ON EACH WORD: where the camera/character must be on each key word (an `EV` frame in `timeline.ts`).

Test: `node render.mjs still <Id> shorts/<name>/review/s_ <a> <word> <b> --scale 0.5`; the same frame from above with `render.mjs views`.
