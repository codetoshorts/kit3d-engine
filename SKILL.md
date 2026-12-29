---
name: kit3d-engine
description: Turn a one-line idea into a vertical 3D cartoon short written in code (three.js inside Remotion) — writes the story (shots, one narration line each), records the voice first with ElevenLabs word timestamps, times every cut and move to the words, writes a camera brief for the hardest shot, programs every shot as a pure function of the frame, tests with stills, reviews contact sheets, measures, and renders the final 1080x1920 MP4. Use when the user types /kit3d-engine or asks for a 3D cartoon short made with code / three.js / Remotion.
---

# kit3d-engine

Engine folder: `{{ENGINE_DIR}}` (written by install.sh; if it still shows the braces, use the folder that contains
`render.mjs` and `doctor.mjs`). Shorts live INSIDE the engine folder in `shorts/<name>/` (Remotion bundles them from
`src/Root.tsx`). Full guide: `GUIDE.md`. The 5 prompts: `prompts/`. Engine API: `src/kit3d/index.ts` and the headers of its files.

One skill does both jobs: plan the short AND write the code. Do not split it into two tools.

## How it starts

The user types `/kit3d-engine` followed by the idea in one line, e.g.
`/kit3d-engine you miss your subway stop and the train keeps going into a station closed for 80 years`.
That line is the whole starting prompt: go straight to step 1 with that idea (find the verified fact behind it, then the
storyboard). If the user typed `/kit3d-engine` with no idea, ask for one in one line and nothing else.
The two stops after that are part of the rules, not extra prompts: the storyboard (rule 8) and the credits yes (rule 3).

## Fixed rules

1. **Voice first.** No shot is animated before `timings.json` exists. Shots are timed to words, never the other way round.
   Use the take as it is: no silences cut or stretched inside the voice.
2. **One render at a time.** Every render goes through `render.mjs` (it takes the lock in `tools/lock.mjs`). Never start two.
3. **Nothing that spends credits without a yes.** `tools/voice.mjs` without `--yes` only shows characters and credits.
   Show that to the user, wait for an explicit yes in chat, then run it with `--yes`. One take at a time, max 2.
4. **Never print, log or save the API key.** It comes only from `ELEVENLABS_API_KEY` (or `.env`). Never put it in a file you write.
   No key? The user can connect ElevenLabs to Claude instead (official MCP server, https://api.elevenlabs.io/v1/mcp). Then make the take there, after a yes to the credits, and write `voice/voice.wav` and `timings.json` in the format of `examples/last-stop/timings.json`; `tools/voice.mjs` is not needed.
5. **Stills are cheap, videos are not.** Test with `render.mjs still` / `views` and `--scale 0.5`; the final at scale 1.
6. **Pure frames.** Every shot function poses the world from the frame number alone (no state carried between frames):
   Remotion renders frames in parallel and out of order.
7. **If the same mistake comes back, measure it** (`tools/measure.mjs`) and report numbers, not adjectives.
8. **Stop at the storyboard** in step 1 and wait for the user before building anything.

## Flow and files (E = engine folder, P = E/shorts/<name>)

| Step | What you do | Produces |
|---|---|---|
| 1 Story | prompt `prompts/1_story.md`: one verified fact, told to "you", shots with one narration line each (a line may cover several shots). Stop. | `P/STORY.md` + `P/script.txt` (`N \| line`) |
| 2 Voice | copy only `voice.json` from `E/examples/last-stop` to `P` and ask the user which ElevenLabs voice id to put in it; `node E/tools/voice.mjs P` (show), user says yes, `... --yes`; then `node E/tools/timings.mjs P` (prints every word with its frame) | `P/voice/take1.mp3`, `take1_align.json`, `voice.wav`, `P/timings.json` |
| 3 Plan | copy only the example's code, never its script, voice or timings: `cp E/examples/last-stop/*.ts E/examples/last-stop/*.tsx P/`; rename `LastStop.tsx` and its exports to your short; in `timeline.ts` set `TOTAL`, `CUTS` and `EV` from the word frames (cut 0-2 frames before its word) | `P/timeline.ts` |
| 4 Hardest shot | prompt `prompts/3_hardest_shot.md`: brief START / FOLLOW / ON EACH WORD in `P/PROMPT.md`; build the world and only that shot | `P/world.ts`, `P/shots.ts` |
| 5 Test | register the composition in `src/Root.tsx`; `npm --prefix E run typecheck`; `node E/render.mjs still <Id> P/review/s_ <frames> --scale 0.5`; a debug camera with `views` | stills |
| 6 Review | `node E/render.mjs video <Id> P/review/draft.mp4 --scale 0.5`; `node E/tools/sheet.mjs P/review/draft.mp4 P/review/contact.jpg --every 10`; prompt `prompts/4_review_1fps.md` | `P/review/contact.jpg` |
| 7 Measure | prompt `prompts/5_measure.md`; `node E/tools/measure.mjs light ...` or `ink ...` before and after | numbers in `P/PROMPT.md` |
| 8 All shots | the rest of the shots, stills, review again | |
| 9 Final | `node E/render.mjs video <Id> P/out/short.mp4 --audio P/voice/voice.wav` | `P/out/short.mp4` |

## Writing a short

Start from the example's code (step 3). In it:
- `world.ts` builds ONE scene once: lights (`KIT_LIGHTS`), sets, props, the cast (`new ClassicCharacter(look)`). Paint textures in code
  (`kcanvas.paintTex`, `signTex`, `strokes`, `grain`); never download images.
- `shots.ts` has one function per shot: pose the world for frame f, return `{ shot, shake, light, at }`. Use `put` / `sit` / `walker`,
  `beat`, `acting`, `withStartle`, `withRageAt`, `withFaint`, `snapTo`, `walk`, and cameras `pushIn`, `handheld`, `shake`, `whipLink`,
  `overShoulder`, `aim`, `lowAngle`. Every move starts or lands on an `EV` frame.
- `stageFrame` runs two passes (the classic faces slide towards the camera) — keep it.
- Characters: copy a Look from `src/kit3d/classic/looks.ts` and change fields (hair, clothes, colours, hat, glasses, whiskers).
  Expressions: `CLASSIC_EXPR` (`smug`, `shock`, `fear`, `grin`, `deadpan`...). First check after any change: feet on the floor, not sinking.
- Framing overrides for tests: `--props '{"q":{"S2fov":44}}'`; a fixed camera: `--props '{"cam":{"pos":[0,12,0.1],"look":[0,0,0]}}'` (indoors, keep it under the ceiling).
