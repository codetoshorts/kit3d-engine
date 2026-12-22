# Third-party software and assets

Our code in this repository (everything in `src/`, `examples/`, `tools/`, the scripts and the docs; not the font in `public/fonts`, see below) is MIT, see [LICENSE](LICENSE).
The packages below are NOT included in the repository: `npm ci` downloads them into `node_modules/` at the versions pinned in
`package.json` and `package-lock.json`. They keep their own licenses.

| What | Version | License | How it gets here |
|---|---|---|---|
| [Remotion](https://www.remotion.dev) (`remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/three`) and the other `@remotion/*` packages they bring | 4.0.540 (pinned) | **Remotion License** (not MIT, see below); some helper packages declare MIT | `npm ci` |
| [three.js](https://threejs.org) | 0.170.0 | MIT | `npm ci` |
| React, React DOM | 18.3.1 | MIT | `npm ci` |
| @react-three/fiber | 8.17.10 | MIT | `npm ci` |
| TypeScript, @types/* | 5.9.3 | Apache-2.0 / MIT | `npm ci` (dev only) |
| Google Chrome / Chromium, or Remotion's Chrome Headless Shell | your install / the one Remotion 4.0.540 asks for | Google / Chromium terms | Not included. Your installed Chrome, or downloaded by Remotion on first use |
| Remotion's own ffmpeg build (inside `@remotion/compositor-*`) | 7.1 | GPL build (x264, x265, fdk-aac) | `npm ci`; used by Remotion to write the video. Not in this repository |
| Indirect npm packages | see `package-lock.json` | MIT, ISC, BSD, 0BSD, Apache-2.0, BlueOak-1.0.0, Unlicense, Python-2.0; MPL-2.0 (`mediabunny`, `@mediabunny/*`); CC-BY-4.0 (`caniuse-lite`) | `npm ci` |
| ffmpeg (yours: voice step, audio, contact sheets) | any recent | LGPL/GPL (depends on the build) | Not included. You install it |
| ElevenLabs | — | ElevenLabs terms of service | Web API, your own account and key. Check your plan's terms for commercial use |

## Remotion's license, in plain words

Remotion is source-available under its own license, not an open-source one. The exact text for the version pinned here
(4.0.540) is installed with it: `node_modules/remotion/LICENSE.md` (also at [remotion.dev/license](https://www.remotion.dev/license)).
As we read it:

- **Free License**, if you are: an individual, a for-profit organisation with **up to 3 employees**, or a non-profit.
  Under it you may make videos and images **for free, also commercially** (for example, monetised YouTube Shorts),
  and change Remotion to fit your own use.
- **Evaluating** is free too, but only while you are not yet using it commercially.
- **For-profit organisations with 4 or more employees** need a paid **Company License** from Remotion
  ([remotion.pro/license](https://www.remotion.pro/license)) for the same uses.
- **Not allowed under any license:** copying or modifying Remotion's code to sell, rent, license or sublicense your own
  version of Remotion.
- The terms belong to Remotion and can change: the 4.0.540 license already says it will change slightly in Remotion 5.0.
  That is one reason the version is **pinned**: `npm ci` installs exactly 4.0.540. Before you upgrade, read the
  `LICENSE.md` of the new version.

This repository does not copy any Remotion code; it only lists Remotion as an npm dependency. Whether your use is covered is
between you and Remotion: read their license, we are not lawyers.

## Fonts

| What | License | Where |
|---|---|---|
| Poppins ExtraBold (captions) | SIL Open Font License 1.1 | `public/fonts/Poppins-ExtraBold.woff2`, license next to it in `public/fonts/Poppins-OFL-LICENSE.txt` |

## Textures and characters

- Every texture is painted in code at run time (canvas drawing in `src/kit3d/canvas.ts`, `set.ts` and the set pieces). No image files.
  `src/kit3d/painted.ts` can load your own JPGs if you add them: only use images whose license allows it.
- The characters are drawn in code (`src/kit3d/classic/`); the starter cast in `classic/looks.ts` is ours, MIT like the rest.
- Example word timings (`examples/last-stop/timings.json`) come from the voice take of one of our own shorts; there is no voice recording in the repository.

If you add your own assets (textures, sounds, music, voices), keep their licenses next to them and do not commit files whose
license does not allow redistribution.
