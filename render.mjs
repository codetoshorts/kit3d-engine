#!/usr/bin/env node
// Renders compositions of src/Root.tsx with three.js (WebGL) in headless Chrome. Every render goes through the one-job lock (tools/lock.mjs).
//
//   node render.mjs video  <CompId> <out.mp4> [--frames 0-149] [--scale 0.5] [--props '{"noCaptions":true}'] [--audio voice.wav]
//   node render.mjs still  <CompId> <outPrefix> <frame> [<frame> ...] [--scale 0.5] [--props '{...}']   -> <outPrefix><frame>.jpg
//   node render.mjs views  <CompId> <outPrefix> '[{"n":"top","f":60,"cam":{"pos":[0,12,0.1],"look":[0,0,0],"fov":40}}]'   debug cameras
//
// Chrome: CHROME=/path/to/chrome, else an installed Google Chrome / Chromium, else Remotion's Chrome Headless Shell (downloaded once).
// GL: angle (default; macOS and most GPUs), or GL=angle-egl / egl / swangle (software, slow) / vulkan for Linux servers.
// Concurrency: K3D_CONC (default 4). Audio: --audio muxes a wav/mp3 under the picture with ffmpeg (needs ffmpeg);
// the video keeps its full length: a shorter voice is padded with silence, a longer one is cut.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, selectComposition, ensureBrowser } from "@remotion/renderer";
import { withLock } from "./tools/lock.mjs";
import { findChrome } from "./tools/chrome.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf(k); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const scale = Number(flag("--scale", "1"));
const frames = flag("--frames", null);
const props = JSON.parse(flag("--props", "{}"));
const audio = flag("--audio", null);
const [mode, id, out, ...rest] = argv;
if (!mode || !id || !out || !["video", "still", "views"].includes(mode)) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).join("\n"));
  process.exit(1);
}
const browserExecutable = findChrome().path;
const chromiumOptions = { gl: process.env.GL || "angle" };
const onBrowserLog = (l) => { if (l.type === "error" || l.text.startsWith("KIT3D_")) console.log("[browser]", l.text.slice(0, 400)); };
const T = () => Date.now();

await withLock(`${mode} ${id}`, async () => {
  if (!browserExecutable) await ensureBrowser();
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const t0 = T();
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public") });
  console.log("bundle", ((T() - t0) / 1000).toFixed(1) + "s");
  const pick = (inputProps) => selectComposition({ serveUrl, id, browserExecutable, chromiumOptions, inputProps, onBrowserLog, timeoutInMilliseconds: 120000 })
    .catch((e) => { if (!/Could not find composition/.test(e.message)) throw e; console.error(`${e.message}\nAdd your short to src/Root.tsx, or check the id.`); process.exitCode = 1; return null; });
  const common = { serveUrl, browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000, onBrowserLog, scale };
  try {
    if (mode === "still") {
      const composition = await pick(props); if (!composition) return;
      for (const f of rest.map(Number)) {
        const t = T();
        await renderStill({ ...common, composition, frame: f, output: `${out}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, inputProps: props });
        console.log("still", f, ((T() - t) / 1000).toFixed(1) + "s", `${out}${f}.jpg`);
      }
    } else if (mode === "views") {
      for (const v of JSON.parse(rest[0] || "[]")) {
        const ip = { ...props, cam: v.cam, noCaptions: v.noCaptions ?? !!v.cam, q: v.q };
        const composition = await pick(ip); if (!composition) return;
        await renderStill({ ...common, composition, frame: v.f, output: `${out}${v.n}.jpg`, imageFormat: "jpeg", jpegQuality: 88, inputProps: ip });
        console.log("view", v.n, `${out}${v.n}.jpg`);
      }
    } else {
      const composition = await pick(props); if (!composition) return;
      const frameRange = frames ? frames.split("-").map(Number) : null;
      const silent = audio ? out.replace(/\.mp4$/, "") + ".noaudio.mp4" : out;
      const t = T();
      let last = -1;
      await renderMedia({ ...common, composition, codec: "h264", outputLocation: silent, inputProps: props, concurrency: Number(process.env.K3D_CONC || 4), crf: 18,
        imageFormat: "jpeg", jpegQuality: 90, ...(frameRange ? { frameRange } : {}),
        onProgress: ({ progress }) => { const p = Math.floor(progress * 20) * 5; if (p !== last) { last = p; process.stdout.write(`\r${p}%`); } } });
      const n = frameRange ? frameRange[1] - frameRange[0] + 1 : composition.durationInFrames, s = (T() - t) / 1000;
      console.log(`\nVIDEO ${silent}: ${n} frames in ${s.toFixed(1)} s (${(s / n).toFixed(2)} s per frame)`);
      if (audio) {
        const r = spawnSync(process.env.FFMPEG || "ffmpeg", ["-y", "-v", "error", "-i", silent, "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "apad", "-t", String(n / composition.fps), out], { stdio: "inherit" });
        if (r.status !== 0) throw new Error("ffmpeg failed to add the audio");
        fs.rmSync(silent);
        console.log("with audio:", out);
      }
    }
  } finally {
    // Remotion leaves the bundle (~40 MB) in the temp folder: remove it
    try { const dir = serveUrl.startsWith("file://") ? fileURLToPath(serveUrl) : serveUrl; if (dir.includes("remotion-webpack-bundle-")) fs.rmSync(dir, { recursive: true, force: true }); } catch {}
  }
});
