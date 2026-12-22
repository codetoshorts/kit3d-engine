// One heavy job at a time: a lock folder (mkdir is atomic). A lock left by a process that no longer exists is taken over.
// Default .cache/render.lock in the engine folder; K3D_LOCK changes it (share one lock with your other render tools).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const LOCK = process.env.K3D_LOCK || path.join(ROOT, ".cache", "render.lock");
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };

export async function withLock(label, fn) {
  fs.mkdirSync(path.dirname(LOCK), { recursive: true });
  let said = false;
  for (;;) {
    try { fs.mkdirSync(LOCK); break; } catch (e) {
      if (e.code !== "EEXIST") throw e;
      let pid = 0; try { pid = Number(fs.readFileSync(path.join(LOCK, "pid"), "utf8")); } catch {}
      if (pid && !alive(pid)) { fs.rmSync(LOCK, { recursive: true, force: true }); continue; }
      if (!said) { console.log(`waiting: another render holds ${LOCK}`); said = true; }
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  fs.writeFileSync(path.join(LOCK, "pid"), String(process.pid));
  const free = () => fs.rmSync(LOCK, { recursive: true, force: true });
  const onSig = () => { free(); process.exit(130); };
  process.once("SIGINT", onSig); process.once("SIGTERM", onSig);
  try { return await fn(); } finally { free(); process.off("SIGINT", onSig); process.off("SIGTERM", onSig); console.log(`[lock] ${label} done`); }
}
