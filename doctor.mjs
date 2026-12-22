#!/usr/bin/env node
// Checks this machine for kit3d-engine and says what is missing. Installs nothing (except that Remotion downloads its own
// Chrome Headless Shell the first time, if you did not set CHROME).
//
//   node doctor.mjs              everything, including ONE test frame rendered with WebGL in headless Chrome, timed
//   node doctor.mjs --no-render  skip the test frame
// Checks: Node 18+, the npm packages at the pinned versions, ffmpeg, Chrome headless, WebGL (which GPU renders it), memory, free disk,
// ElevenLabs key present (yes/no only, never shown) and the Claude Code skill.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { hasDrawtext } from "./tools/_common.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OK = "\x1b[32m✔\x1b[0m", WARN = "\x1b[33m!\x1b[0m", BAD = "\x1b[31m✘\x1b[0m";
const problems = [];
const say = (mark, what, detail = "") => { console.log(` ${mark} ${what.padEnd(24)} ${detail}`); if (mark === BAD) problems.push(what); };
const which = (b) => { const r = spawnSync(process.platform === "win32" ? "where" : "which", [b], { encoding: "utf8" }); return r.status === 0 ? r.stdout.trim().split("\n")[0] : null; };
const noRender = process.argv.includes("--no-render");

console.log(`kit3d-engine doctor · ${os.platform()} ${os.arch()}`);
const major = Number(process.versions.node.split(".")[0]);
say(major >= 18 ? OK : BAD, "Node.js", `${process.versions.node}` + (major >= 18 ? "" : "  - Node 18 or newer needed (https://nodejs.org)"));

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const want = { ...pkg.dependencies, ...pkg.devDependencies }, wrong = [];
for (const [n, v] of Object.entries(want)) {
  try { const got = JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules", n, "package.json"), "utf8")).version; if (got !== v) wrong.push(`${n} ${got} (want ${v})`); }
  catch { wrong.push(`${n} missing`); }
}
say(wrong.length ? BAD : OK, "npm packages", wrong.length ? wrong.slice(0, 3).join(", ") + "  - run ./install.sh (or npm ci)" : `remotion ${want.remotion}, three ${want.three}`);

const ff = process.env.FFMPEG || which("ffmpeg");
if (ff) { const v = spawnSync(ff, ["-version"], { encoding: "utf8" }).stdout?.split("\n")[0] ?? ""; say(OK, "ffmpeg", `${v.split(" ").slice(0, 3).join(" ")} (${ff})` + (hasDrawtext(ff) ? "" : "  - no drawtext filter: contact sheets come without frame numbers (Homebrew: ffmpeg-full has it)")); }
else say(WARN, "ffmpeg", "not found (needed for the voice step, --audio and contact sheets): brew install ffmpeg / sudo apt install ffmpeg, or set FFMPEG");

const memGb = os.totalmem() / 2 ** 30;
say(memGb >= 8 ? OK : WARN, "Memory", `${memGb.toFixed(0)} GB` + (memGb >= 8 ? "" : "  - 8 GB or more recommended"));
let freeGb = null;
try { const s = fs.statfsSync(ROOT); freeGb = (s.bavail * s.bsize) / 2 ** 30; } catch {}
say(freeGb === null || freeGb >= 5 ? OK : WARN, "Free disk", freeGb === null ? "unknown" : `${freeGb.toFixed(0)} GB` + (freeGb >= 5 ? "" : "  - keep 5 GB free for bundles and renders"));

let key = !!process.env.ELEVENLABS_API_KEY;
for (const p of [path.join(process.cwd(), ".env"), path.join(ROOT, ".env")]) {
  if (!key && fs.existsSync(p)) key = fs.readFileSync(p, "utf8").split("\n").some((l) => /^\s*ELEVENLABS_API_KEY\s*=\s*\S{20,}/.test(l));
}
say(key ? OK : WARN, "ElevenLabs key", key ? "set" : "not set (needed only for the voice step): export ELEVENLABS_API_KEY=...");
const sk = [path.join(os.homedir(), ".claude", "skills", "kit3d-engine", "SKILL.md"), path.join(process.cwd(), ".claude", "skills", "kit3d-engine", "SKILL.md")].find((p) => fs.existsSync(p));
say(sk ? OK : WARN, "Claude Code skill", sk || "not installed: run ./install.sh");

if (!wrong.length) {
  const { ensureBrowser } = await import("@remotion/renderer");
  const { findChrome } = await import("./tools/chrome.mjs");
  const found = findChrome();
  let chrome = found.path;
  try {
    if (chrome) { if (!fs.existsSync(chrome)) throw new Error(`${chrome} does not exist`); say(OK, "Chrome headless", `${chrome}${found.how === "CHROME" ? " (CHROME)" : ""}`); }
    else { await ensureBrowser(); say(OK, "Chrome headless", "Remotion Chrome Headless Shell (no installed Chrome found)"); }
  } catch (e) { say(BAD, "Chrome headless", String(e.message || e).slice(0, 160) + "  - set CHROME=/path/to/chrome or check your connection"); chrome = undefined; }

  if (chrome !== undefined && !noRender) {
    const { bundle } = await import("@remotion/bundler");
    const { renderStill, selectComposition } = await import("@remotion/renderer");
    const { withLock } = await import("./tools/lock.mjs");
    const outDir = path.join(ROOT, ".cache", "doctor"); fs.mkdirSync(outDir, { recursive: true });
    const out = path.join(outDir, "test_frame.jpg");
    await withLock("doctor test frame", async () => {
      let gl = "";
      const browserExecutable = chrome || null, chromiumOptions = { gl: process.env.GL || "angle" };
      const onBrowserLog = (l) => { if (l.text.startsWith("KIT3D_GL ")) gl = l.text.slice(9); else if (l.type === "error") console.log("   [browser]", l.text.slice(0, 200)); };
      let serveUrl;
      try {
        const tb = Date.now();
        serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public") });
        say(OK, "Bundle (webpack)", `${((Date.now() - tb) / 1000).toFixed(1)} s`);
        const composition = await selectComposition({ serveUrl, id: "Doctor", browserExecutable, chromiumOptions, onBrowserLog });
        const t = Date.now();
        await renderStill({ composition, serveUrl, frame: 0, output: out, imageFormat: "jpeg", jpegQuality: 85, browserExecutable, chromiumOptions, onBrowserLog, timeoutInMilliseconds: 120000 });
        const secs = (Date.now() - t) / 1000;
        const soft = /swiftshader|llvmpipe|software/i.test(gl);
        say(!gl ? BAD : soft ? WARN : OK, "WebGL", gl ? gl + (soft ? "  - software rendering: works, but slow. Try GL=angle-egl or GL=vulkan on Linux" : "") : "no WebGL context: try GL=angle-egl, GL=egl or GL=swangle");
        say(fs.existsSync(out) ? OK : BAD, "Test frame", `540x960, one character + shadows: ${secs.toFixed(1)} s -> ${path.relative(process.cwd(), out)}`);
      } catch (e) {
        say(BAD, "Test frame", String(e.message || e).split("\n")[0].slice(0, 200) + "  - try GL=angle-egl / GL=swangle, or CHROME=/path/to/chrome");
      } finally {
        try { const dir = serveUrl?.startsWith("file://") ? fileURLToPath(serveUrl) : serveUrl; if (dir?.includes("remotion-webpack-bundle-")) fs.rmSync(dir, { recursive: true, force: true }); } catch {}
      }
    });
  }
}
console.log();
if (problems.length) { console.log("Fix these first:", problems.join(", ")); process.exit(1); }
console.log("Ready. In Claude Code type /kit3d-engine");
