# Free guide: vertical 3D cartoon shorts written in code (Claude + three.js + Remotion)

**Just want to copy and paste? [Here are the 5 prompts](prompts/README.md).** This page is the long version.

Commands assume the engine was cloned into `./kit3d-engine` and you run them from inside it. Your short lives in
`shorts/<name>/`. Everything here is free except your Claude plan and the voice credits of your ElevenLabs plan
(and a Remotion company license if your company has 4 or more people, see [THIRD_PARTY.md](THIRD_PARTY.md)).

## 1. Install

Paste the one-line prompt from the [README](README.md) into Claude Code inside an empty folder. It clones the repo, runs
`install.sh` (pinned npm packages, Chrome, the skill) and `doctor.mjs`. The doctor checks Node, the packages, ffmpeg,
Chrome, **WebGL** (it prints which GPU renders it: "SwiftShader" or "llvmpipe" means software, slow) and your ElevenLabs
key (present or not, never shown), then renders one test frame and times it.
When it says *Ready*, type `/kit3d-engine` and your idea in one line (e.g. `/kit3d-engine you miss your subway stop...`). It stops twice and waits for you: at the storyboard, and before spending voice credits.

## 2. Story with Claude

Start from **one verified fact** (with a source you checked). Prompt: [`prompts/1_story.md`](prompts/1_story.md).
"Stop at the storyboard": read the story before a single frame gets built.

The seven-part structure:

1. **Weird first line** — the strange, concrete picture, told to "you", no context.
2. **"You see…"** — the context, in the second or third sentence.
3. **Someone laughs** — a friend, boss or rival mocks the hero with one funny line.
4. **But / Then / So** — escalation, with one concrete number.
5. **Visual climax** — the big picture, right before the explanation.
6. **"You see…" (the real reason)** — the real fact, in one to three simple sentences.
7. **Dry ending, loop** — no like/subscribe; end so the video can start again.

Output: `STORY.md` and `script.txt` with one line per shot, written `N | text` (a line may also cover several shots: the example has 4 lines for 17).

## 3. Voice first

Record the voice before animating anything. If you animate first, every change in word order means redoing the shots.
**The easy way:** [copy this one block](prompts/README.md#2--voice-first) and Claude does the rest with ElevenLabs. It tells you the price and waits for your yes.

<details>
<summary>By hand, step by step</summary>

1. Pick a voice in the ElevenLabs voice library and put its id in `voice.json` (copy `examples/last-stop/voice.json`).
   `speed` goes from 0.7 to 1.2.
2. `node tools/voice.mjs shorts/<name>` shows characters, credits left and settings, and stops.
   Say yes, then `node tools/voice.mjs shorts/<name> --yes`. One take; a second only if the first is wrong.
3. `node tools/timings.mjs shorts/<name>` turns the character timestamps into words: `timings.json` and `voice/voice.wav`,
   and prints every word with its **frame** (30 fps). The voice is used as it is: no silences cut or added.

</details>

## 4. Claude directs

The same agent plans the shots, writes the code and reviews the frames. It starts from the example's code (only the code, so your script, voice and timings stay): `cp examples/last-stop/*.ts examples/last-stop/*.tsx shorts/<name>/`, then renames `LastStop.tsx` and its exports (here `MyShort`) and adds the new composition to `src/Root.tsx`.

- `timeline.ts`: `CUTS` (each shot's first frame) and `EV` (the beats). A cut lands on its word or 2 frames before it;
  a whole move lands on one word.
- Prompt [`prompts/3_hardest_shot.md`](prompts/3_hardest_shot.md): the hardest shot gets a camera brief with three
  things — **where we start, what we follow, where we must be on each word** — then only that shot is built.
- **Every shot is a pure function of the frame**: it poses the world from `f` alone. Remotion renders frames in parallel
  and out of order, so nothing may depend on the previous frame. That is also what makes any frame testable on its own.
- Test stills: `node render.mjs still MyShort shorts/<name>/review/s_ 10 40 70 --scale 0.5` (about half a second each on an M5 Pro).
- Debug camera, the same frame seen from above (indoors, keep the camera under the ceiling, e.g. `"pos":[3.5,2.9,4.6]`):
  `node render.mjs views MyShort shorts/<name>/review/v_ '[{"n":"top","f":60,"cam":{"pos":[0,12,0.1],"look":[0,0,0],"fov":40}}]'`

## 5. World and characters

- Sets are built from code: boxes, cylinders, extrusions, each with a toon material and an ink hull (`inked`, `SET_LINE`).
  Ready-made pieces in `src/kit3d`: street and buildings (`set.ts`), vehicles, weather (rain, snow, debris), farm plains,
  a suburb, a tidal flat, an airfield, aircraft and cabins.
- Textures are painted in code on a canvas (`kcanvas.paintTex`, `strokes`, `grain`, `mottle`, `signTex`): nothing to download or license.
- Light: `KIT_LIGHTS` (sun + ambient, sharp toon shadows). The characters' key light follows the sun (`CLASSIC_LIGHT.sunW`).
- Characters: `new ClassicCharacter(look)`. A Look is a list of fields: head size and egg shape, hair, brows, hat, glasses,
  whiskers, clothes (23 kinds) and colours. Start from `src/kit3d/classic/looks.ts`. Poses: `Pose` in `src/kit3d/pose.ts`
  (arms and feet in limb lengths, so one pose fits every size), 40 faces in `CLASSIC_EXPR`, acting in `src/kit3d/acting.ts`
  (anticipation, overshoot, settle; startle, rage, faint).

First check after any character change: **are the feet still on the floor?** A seated or walking figure whose boots sink
or float is the first thing a viewer notices.

## 6. Slow-shot check

A shot can move and still feel stuck. Render a half-size draft and make a contact sheet, one frame every ten with the
frame number on each:

```
node render.mjs video MyShort shorts/<name>/review/draft.mp4 --scale 0.5
node tools/sheet.mjs shorts/<name>/review/draft.mp4 shorts/<name>/review/contact.jpg --every 10
```

Prompt [`prompts/4_review_1fps.md`](prompts/4_review_1fps.md): ask where the image stops following the narration.
Usual fix: keep the timing, move the camera (or the subject) further per frame.

## 7. Measure, don't ask for "better"

"It doesn't look right" can't be fixed. A number can. Prompt [`prompts/5_measure.md`](prompts/5_measure.md).

- `node tools/measure.mjs light frame.jpg --box x0,y0,x1,y1 --vs x0,y0,x1,y1` → mean brightness of two boxes and A vs B in %
  (a face against the wall behind it, a rim light against the cheek).
- `node tools/measure.mjs ink frame.jpg --row 900` → the width in pixels of every outline crossing that row (an outline
  that gets fat in a close-up, a hull that vanishes in a wide).

## 8. Final render

`node render.mjs video MyShort shorts/<name>/out/short.mp4 --audio shorts/<name>/voice/voice.wav`
→ H.264, 1080×1920, 30 fps, with the voice. Add music or effects you have the rights to in your editor, or mix them into
the wav first.

## 9. What it really costs

Our own numbers on a MacBook Pro (M5 Pro), measured with this repo:

- The example (`examples/last-stop`, 472 frames at 1080×1920): **43.0 s** for the whole video, about 0.09 s per frame.
- A test still at half size: about 0.5-0.6 s.
- Extra money: 0 (Node, Remotion for individuals and small teams, three.js, Chrome and ffmpeg are free). Voice: from the
  credits of your ElevenLabs plan.

Your times depend on your GPU: run `doctor.mjs` and compare its test-frame time.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Waiting for root component to load" timeout | Chrome could not run the page. On our Mac, Remotion's Chrome Headless Shell hung like this and an installed Google Chrome worked: install Chrome, or set `CHROME=/path/to/chrome` |
| WebGL says SwiftShader / llvmpipe | software rendering: it works, slowly. On Linux try `GL=angle-egl`, `GL=egl` or `GL=vulkan` |
| "waiting: another render holds .cache/render.lock" | another render is running; it goes on when that one ends. A lock left by a crashed render is taken over automatically |
| A character pops or jitters between frames | something depends on the previous frame: make the shot a pure function of `f` |
| ElevenLabs 429 | too many requests at once; `voice.mjs` waits and retries (not billed) |
| "the take does not match the script" | listen; if a word is skipped or changed, make a second take |
| `/kit3d-engine` does not appear | run `/reload-skills` in Claude Code, or restart it |
| The contact sheet has no frame numbers | your ffmpeg has no `drawtext` filter (Homebrew's `ffmpeg`): the frames are printed in order instead; `brew install ffmpeg-full` and set `FFMPEG` to it if you want them on the sheet |
