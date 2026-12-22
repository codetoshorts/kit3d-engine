// Shared bits for the voice tools: the API key (env or .env only, never printed), the narration lines, ffmpeg.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const API = "https://api.elevenlabs.io";

export function apiKey(project) {
  if (!process.env.ELEVENLABS_API_KEY) {
    for (const p of [project && path.join(project, ".env"), path.join(process.cwd(), ".env"), path.join(ROOT, ".env")].filter(Boolean)) {
      if (!fs.existsSync(p)) continue;
      const m = fs.readFileSync(p, "utf8").match(/^\s*ELEVENLABS_API_KEY\s*=\s*['"]?([^'"\s#]+)/m);
      if (m) { process.env.ELEVENLABS_API_KEY = m[1]; break; }
    }
  }
  const k = (process.env.ELEVENLABS_API_KEY || "").trim();
  if (!k) { console.error("ELEVENLABS_API_KEY is not set. Export it (export ELEVENLABS_API_KEY=...) or put it in a .env file (see .env.example). It is never printed or saved."); process.exit(1); }
  return k;
}

/** [[n, text]] from script.txt ("N | line") */
export function narration(project) {
  const p = path.join(project, "script.txt");
  const L = fs.existsSync(p) ? fs.readFileSync(p, "utf8").split("\n").map((l) => l.match(/^\s*(\d+)\s*\|\s*(.+?)\s*$/)).filter(Boolean).map((m) => [Number(m[1]), m[2]]) : [];
  if (!L.length) { console.error(`no narration: write lines like "1 | You stayed on after the last stop." in ${p}`); process.exit(1); }
  return L;
}

export const ffmpeg = () => process.env.FFMPEG || "ffmpeg";
/** can this ffmpeg write text on a picture? (Homebrew's "ffmpeg" cannot, "ffmpeg-full" can) */
export const hasDrawtext = (bin = ffmpeg()) => /\bdrawtext\b/.test(spawnSync(bin, ["-hide_banner", "-filters"], { encoding: "utf8" }).stdout || "");
