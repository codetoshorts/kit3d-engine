#!/usr/bin/env node
// Measure, don't ask for "better". Reads pixels with ffmpeg (free, local) and prints numbers.
//   node tools/measure.mjs light <frame.jpg> --box x0,y0,x1,y1 [--vs x0,y0,x1,y1]   mean brightness (0-255) of a box, and box A vs box B in %
//   node tools/measure.mjs ink   <frame.jpg> --row y [--from x0 --to x1] [--dark 60]  widths of the dark runs (outlines) along one row, in px
// Boxes and rows are in the frame's own pixels (a 1080x1920 frame: x 0..1079, y 0..1919).
import { spawnSync } from "node:child_process";
import { ffmpeg } from "./_common.mjs";

const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const [cmd, img] = a;
const size = () => { const m = spawnSync(ffmpeg(), ["-i", img], { encoding: "utf8" }).stderr.match(/, (\d{2,5})x(\d{2,5})/); return m ? [Number(m[1]), Number(m[2])] : null; };
const gray = (x, y, w, h) => {
  const r = spawnSync(ffmpeg(), ["-v", "error", "-i", img, "-vf", `format=gray,crop=${w}:${h}:${x}:${y}`, "-f", "rawvideo", "-"], { maxBuffer: 1 << 28 });
  if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
  return r.stdout;
};
const box = (s) => { const [x0, y0, x1, y1] = s.split(",").map(Number); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
const mean = (b) => { const px = gray(b.x, b.y, b.w, b.h); let t = 0; for (const v of px) t += v; return t / px.length; };

if (cmd === "light" && img && opt("--box")) {
  const A = mean(box(opt("--box")));
  console.log(`box A: mean ${A.toFixed(1)} / 255`);
  if (opt("--vs")) { const B = mean(box(opt("--vs"))); console.log(`box B: mean ${B.toFixed(1)} / 255\nA vs B: ${(((A - B) / Math.max(1, B)) * 100).toFixed(1)} %`); }
} else if (cmd === "ink" && img && opt("--row")) {
  const [W] = size() ?? [1080], x0 = Number(opt("--from", 0)), x1 = Number(opt("--to", W)), dark = Number(opt("--dark", 60));
  const px = gray(x0, Number(opt("--row")), x1 - x0, 2).subarray(0, x1 - x0), runs = [];
  let s = -1;
  for (let i = 0; i <= px.length; i++) { const d = i < px.length && px[i] < dark; if (d && s < 0) s = i; if (!d && s >= 0) { runs.push([x0 + s, i - s]); s = -1; } }
  console.log(runs.length ? runs.map(([x, w]) => `x ${x}: ${w} px`).join("\n") : "no dark runs on that row");
} else {
  console.log("usage:\n  node tools/measure.mjs light <frame.jpg> --box x0,y0,x1,y1 [--vs x0,y0,x1,y1]\n  node tools/measure.mjs ink <frame.jpg> --row y [--from x0 --to x1] [--dark 60]");
  process.exit(1);
}
