// Which Chrome renders the frames: CHROME if you set it, else an installed Google Chrome / Chromium in its standard place,
// else null = Remotion's own Chrome Headless Shell (downloaded once). On our Mac (macOS, Apple Silicon) the Headless Shell
// hung while loading the page, an installed Google Chrome works, so an installed Chrome comes first.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const CANDIDATES = {
  darwin: ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium",
    path.join(os.homedir(), "Applications/Google Chrome.app/Contents/MacOS/Google Chrome")],
  linux: ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"],
  win32: ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe"],
};
const onPath = (b) => { const r = spawnSync("which", [b], { encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; };

/** { path, how } ; path null = let Remotion use its Chrome Headless Shell */
export const findChrome = () => {
  if (process.env.CHROME) return { path: process.env.CHROME, how: "CHROME" };
  for (const c of CANDIDATES[process.platform] ?? []) {
    const p = c.includes("/") || c.includes("\\") ? (fs.existsSync(c) ? c : null) : onPath(c);
    if (p) return { path: p, how: "installed" };
  }
  return { path: null, how: "headless-shell" };
};
