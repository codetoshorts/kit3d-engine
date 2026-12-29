# Free skill to make 3D cartoon Shorts with Claude Code

## Start in 2 steps

**1. Install.** Open [Claude Code](https://claude.com/claude-code) in an empty folder and paste this:

```text
Install the free 3D shorts engine from https://github.com/codetoshorts/kit3d-engine: clone it into ./kit3d-engine, run ./kit3d-engine/install.sh, run node kit3d-engine/doctor.mjs, fix anything it reports, then tell me when /kit3d-engine is ready.
```

**2. Make your Short.** Open **[the prompts from the video](prompts/)** and copy them one by one.

In a hurry? Type `/kit3d-engine` and your idea in one line, for example:

```text
/kit3d-engine you miss your subway stop and the train keeps going into a station closed for 80 years
```

The skill is free. Claude Code needs a paid Claude plan or API credits, and the voice needs your own ElevenLabs account. It uses Remotion, which is free for one person and for companies with up to 3 employees; bigger companies need a paid license. Tested on Mac (Apple chip), not on Windows yet.

<details>
<summary><b>How it works</b></summary>

A Claude Code skill + a small engine that turns a one-line idea into a vertical 3D cartoon short **written entirely in code**: flat cartoon characters with ink outlines and painted faces, built in 3D, inside painted sets — three.js inside [Remotion](https://www.remotion.dev), rendered frame by frame in headless Chrome. No 3D modelling program.

**It is not one-click.** Claude stops twice and waits for you: at the storyboard, before it builds anything, and before the voice take, when it shows the characters and your ElevenLabs credits. The voice is yours to bring (your own ElevenLabs account, key and voice id): no audio is included, and the example renders silent.

1. **Story** — Claude writes the shots, one narration line each, and stops at the storyboard.
2. **Voice first** — one ElevenLabs take *with timestamps*: start and end of every word.
3. **Claude directs** — every shot is a pure function of the frame number; each move lands on a word.
4. **Test, then render** — stills and debug cameras in seconds, then the final 1080×1920 MP4.
5. **Review** — contact sheets (one frame every N).
6. **Measure, don't ask for "better"** — brightness and outline widths in numbers.

</details>

<details>
<summary><b>What you need</b></summary>

- [Node.js](https://nodejs.org) 18+ and npm. `node_modules` stays inside the folder (nothing global): ~285 MB after install, ~530 MB once the bundler cache fills after the first render.
- Google Chrome (or Chromium). If none is installed, Remotion downloads its own Chrome Headless Shell (140 MB download, ~460 MB unpacked).
- ffmpeg (for the voice step, audio and contact sheets). Homebrew: `brew install ffmpeg` is enough; `ffmpeg-full` also prints the frame numbers on the contact sheets.
- [Claude Code](https://claude.com/claude-code).
- An ElevenLabs account for the voice (check your plan's credits in your ElevenLabs account). The key is read from
  `ELEVENLABS_API_KEY` only, never printed, never saved. The voice tool shows the characters and your credits and
  waits for your yes before it spends anything.
- **Remotion license:** Remotion is not MIT. It is free (also for commercial videos) for individuals, non-profits and
  for-profit companies with up to 3 employees; companies with 4 or more employees need a paid company license.
  Read [THIRD_PARTY.md](THIRD_PARTY.md) before using it at work.

Tested on macOS (Apple Silicon, M5 Pro). Linux and Windows: not tested yet (`doctor.mjs` tells you if WebGL works).

</details>

<details>
<summary><b>Install it by hand</b></summary>

```bash
git clone https://github.com/codetoshorts/kit3d-engine
./kit3d-engine/install.sh            # npm ci (pinned versions), finds Chrome, skill copied to ~/.claude/skills
node kit3d-engine/doctor.mjs         # checks Node, packages, ffmpeg, Chrome, WebGL; renders one test frame and times it
cd kit3d-engine && node render.mjs video LastStop out/last-stop.mp4   # the example
```

</details>

<details>
<summary><b>What is inside</b></summary>

| File | What it is |
|---|---|
| [GUIDE.md](GUIDE.md) | free step-by-step guide |
| [**prompts/**](prompts/) | **the 5 prompts from the video, to copy** |
| [SKILL.md](SKILL.md) | the Claude Code skill |
| [examples/last-stop](examples/last-stop) | a 17-shot example (15.7 s) that renders out of the box: one of our shorts, rebuilt with the starter cast |
| [src/kit3d](src/kit3d) | the engine: characters, poses, acting, cameras, painted sets |
| [src/kit3d/classic/looks.ts](src/kit3d/classic/looks.ts) | a neutral starter cast to build your own characters |

```
src/kit3d/          the engine (TypeScript): classic characters, poses, acting, cameras, toon light + ink, painted sets
src/Root.tsx        the list of compositions (add your short here)
examples/last-stop/ the example short: world.ts, sets.ts, wagon.ts, cast.ts, shots.ts, timeline.ts, timings.json, Captions.tsx
render.mjs          video / stills / debug cameras, always through the one-job lock
doctor.mjs          machine check + timed test frame
tools/              voice.mjs, credits.mjs, timings.mjs, sheet.mjs, measure.mjs, lock.mjs, chrome.mjs
prompts/            the 5 prompts
```

</details>

Want more detail? [Step-by-step guide](GUIDE.md).

License: MIT for our code (see [LICENSE](LICENSE)); the caption font (SIL OFL 1.1) and third-party software keep their own licenses ([THIRD_PARTY.md](THIRD_PARTY.md)).
