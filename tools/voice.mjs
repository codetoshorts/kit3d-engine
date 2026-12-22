#!/usr/bin/env node
// ONE narration take with ElevenLabs text-to-speech WITH TIMESTAMPS (start and end of every character).
//
//   node tools/voice.mjs PROJECT            shows characters, credits left, voice and settings, then STOPS (spends nothing)
//   node tools/voice.mjs PROJECT --yes      only after the user said yes: makes the take
// Options: --take 1  --voice-id ID  --model eleven_multilingual_v2  --speed 1.1  --max-takes 2
// Settings come from PROJECT/voice.json (see examples/last-stop/voice.json); flags override it.
// The key is read ONLY from ELEVENLABS_API_KEY (or a .env file); it is never printed or saved.
// Writes PROJECT/voice/take<N>.mp3 and take<N>_align.json (text, settings, character alignment). Then: node tools/timings.mjs PROJECT
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { API, apiKey, narration } from "./_common.mjs";
import { remaining } from "./credits.mjs";

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const proj = path.resolve(a.find((x, i) => !x.startsWith("--") && !(i > 0 && a[i - 1].startsWith("--") && a[i - 1] !== "--yes")) || ".");
const yes = a.includes("--yes"), take = Number(opt("--take", 1)), maxTakes = Number(opt("--max-takes", 2));
const cfg = { voice_id: "", model_id: "eleven_multilingual_v2", output_format: "mp3_44100_128",
  settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: 1.1 } };
const vj = path.join(proj, "voice.json");
if (fs.existsSync(vj)) { const u = JSON.parse(fs.readFileSync(vj, "utf8")); Object.assign(cfg, { ...u, settings: { ...cfg.settings, ...(u.settings || {}) } }); }
if (opt("--voice-id")) cfg.voice_id = opt("--voice-id");
if (opt("--model")) cfg.model_id = opt("--model");
if (opt("--speed")) cfg.settings.speed = Math.min(1.2, Math.max(0.7, Number(opt("--speed"))));
if (!cfg.voice_id) { console.error('no voice: put "voice_id" in PROJECT/voice.json or pass --voice-id (pick one in the ElevenLabs voice library)'); process.exit(1); }
if (take > maxTakes) { console.error(`max ${maxTakes} takes (raise --max-takes if you really want more)`); process.exit(1); }
if (fs.existsSync(path.join(proj, "voice", `take${take}.mp3`))) { console.error(`voice/take${take}.mp3 already exists: nothing spent. Use it, or pass --take ${take + 1} for a new take`); process.exit(1); }
if (opt("--speed") === undefined && cfg.settings.speed) cfg.settings.speed = Math.min(1.2, Math.max(0.7, Number(cfg.settings.speed)));

const text = narration(proj).map(([, t]) => t).join(" ");
const c = await remaining(proj);
console.log(`text: ${text.length} characters (about ${text.length} credits on character-billed plans)`);
console.log(`credits: ${c.left} left of ${c.limit} (plan ${c.tier}); after this take: ${c.left - text.length}`);
console.log(`voice ${cfg.voice_id} · model ${cfg.model_id} · speed ${cfg.settings.speed}`);
if (c.left < text.length) { console.log("STOPPED: not enough credits (nothing was generated, nothing was bought)"); process.exit(1); }
if (!yes) {
  if (process.stdin.isTTY) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const ans = (await rl.question("Spend them? [y/N] ")).trim().toLowerCase(); rl.close();
    if (ans !== "y") { console.log("not generated"); process.exit(0); }
  } else { console.log("NOT GENERATED. Ask the user; if they say yes, run again with --yes"); process.exit(0); }
}
const url = `${API}/v1/text-to-speech/${cfg.voice_id}/with-timestamps?output_format=${cfg.output_format}`;
let r;
for (let i = 0; i < 8; i++) {   // 429 = too many requests at once: wait and retry (not billed)
  r = await fetch(url, { method: "POST", headers: { "xi-api-key": apiKey(proj), "Content-Type": "application/json" }, body: JSON.stringify({ text, model_id: cfg.model_id, voice_settings: cfg.settings }) });
  if (r.status !== 429) break;
  await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
}
if (!r.ok) { console.error(`ElevenLabs answered ${r.status}: ${(await r.text()).slice(0, 300)}`); process.exit(1); }
const d = await r.json();
fs.mkdirSync(path.join(proj, "voice"), { recursive: true });
fs.writeFileSync(path.join(proj, "voice", `take${take}.mp3`), Buffer.from(d.audio_base64, "base64"));
fs.writeFileSync(path.join(proj, "voice", `take${take}_align.json`), JSON.stringify({ text, model_id: cfg.model_id, voice_id: cfg.voice_id, settings: cfg.settings, alignment: d.alignment }, null, 1));
console.log(`voice/take${take}.mp3 + take${take}_align.json. Next: node tools/timings.mjs ${path.relative(process.cwd(), proj) || "."} --take ${take}`);
