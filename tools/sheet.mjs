#!/usr/bin/env node
// Contact sheet: one frame every N of a render, with the frame number on each (ffmpeg). Free and local.
// If your ffmpeg has no drawtext filter, the sheet has no numbers and the frames of each row are printed instead.
//   node tools/sheet.mjs out/short.mp4 review/contact.jpg [--every 10] [--cols 8] [--width 216]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ffmpeg, hasDrawtext } from "./_common.mjs";

const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : Number(a[i + 1]); };
const [inp, out] = a;
if (!inp || !out) { console.log("usage: node tools/sheet.mjs <video.mp4> <out.jpg> [--every 10] [--cols 8] [--width 216]"); process.exit(1); }
const every = opt("--every", 10), cols = opt("--cols", 8), width = opt("--width", 216);
const probe = spawnSync(ffmpeg(), ["-i", inp, "-map", "0:v:0", "-f", "null", "-"], { encoding: "utf8" }).stderr.match(/frame=\s*(\d+)/g);
const n = probe ? Number(probe[probe.length - 1].replace(/\D/g, "")) : 300, rows = Math.max(1, Math.ceil(Math.ceil(n / every) / cols));
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const numbers = hasDrawtext() ? `,drawtext=text='%{eif\\:n*${every}\\:d}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.7` : "";
const vf = `select='not(mod(n\\,${every}))',scale=${width}:-1${numbers},tile=${cols}x${rows}`;
const r = spawnSync(ffmpeg(), ["-y", "-v", "error", "-i", inp, "-vf", vf, "-frames:v", "1", out], { stdio: "inherit" });
if (r.status !== 0) process.exit(1);
console.log(`${out}: ${n} frames, one every ${every}`);
if (!numbers) {
  console.log("no frame numbers on the sheet (this ffmpeg has no drawtext filter). Frames, left to right:");
  for (let r = 0; r < rows; r++) console.log(`  row ${r + 1}: ${Array.from({ length: cols }, (_, c) => (r * cols + c) * every).filter((f) => f < n).join(" ")}`);
}
