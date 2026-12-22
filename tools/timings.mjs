#!/usr/bin/env node
// Local, spends nothing: a take's character alignment -> words -> PROJECT/timings.json ({ words: [{ w, s, e }] }) + voice/voice.wav.
//   node tools/timings.mjs PROJECT [--take 1]
// The voice is used as it is (no silences cut or added): the picture follows the voice. Then list the start of every key word and
// put those frames in timeline.ts (frame = round(seconds * 30)).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { ffmpeg } from "./_common.mjs";

const a = process.argv.slice(2), i = a.indexOf("--take"), take = i < 0 ? 1 : Number(a[i + 1]);
const proj = path.resolve(a.find((x, k) => !x.startsWith("--") && a[k - 1] !== "--take") || ".");
const src = path.join(proj, "voice", `take${take}_align.json`);
if (!fs.existsSync(src)) { console.error(`missing ${src}: make a take first (node tools/voice.mjs ${proj})`); process.exit(1); }
const al = JSON.parse(fs.readFileSync(src, "utf8")).alignment;
const ch = al.characters, s0 = al.character_start_times_seconds, e0 = al.character_end_times_seconds;
const words = [];
let cur = null;
for (let k = 0; k < ch.length; k++) {
  if (/\s/.test(ch[k])) { if (cur) { words.push(cur); cur = null; } continue; }
  if (!cur) cur = { w: "", s: s0[k], e: e0[k] };
  cur.w += ch[k]; cur.e = e0[k];
}
if (cur) words.push(cur);
const r3 = (x) => Math.round(x * 1000) / 1000;
fs.writeFileSync(path.join(proj, "timings.json"), JSON.stringify({ take, words: words.map((w) => ({ w: w.w, s: r3(w.s), e: r3(w.e) })) }, null, 1));
const r = spawnSync(ffmpeg(), ["-y", "-v", "error", "-i", path.join(proj, "voice", `take${take}.mp3`), "-ar", "48000", "-ac", "1", path.join(proj, "voice", "voice.wav")], { stdio: "inherit" });
if (r.status !== 0) console.error("ffmpeg could not write voice/voice.wav (timings.json is written)");
for (const w of words) console.log(`${String(Math.round(w.s * 30)).padStart(5)}  ${w.s.toFixed(2)} s  ${w.w}`);
console.log(`${words.length} words -> timings.json`);
