import * as THREE from "three";
import { V3, hash, clamp } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, signTex, G2 } from "./canvas";
import { mbox } from "./vehicle";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);

export type SkyPal = { top: string; mid: string; low: string; horizon: string; ground: string; slit?: string; slitW?: number; shelf?: string; shelfLo?: string; cloud: string; belly: string; nClouds?: number; tear?: string; swirl?: boolean; sun?: [number, number] };
export const SKY_PALS: Record<string, SkyPal> = {

  hook: { top: "#2c3532", mid: "#46534d", low: "#5f6b5f", horizon: "#8a8a6a", ground: "#5a5a44", slit: "#f2c46a", slitW: 0.022, shelf: "#2a312e", shelfLo: "#3c4642", cloud: "#6a7468", belly: "#2e3632", nClouds: 30 },

  flee: { top: "#4a5432", mid: "#6e7a44", low: "#a0a462", horizon: "#d2c682", ground: "#8a8650", slit: "#f4dc8a", slitW: 0.03, shelf: "#3e4a2c", shelfLo: "#566238", cloud: "#8e9862", belly: "#3c4630", nClouds: 26 },

  swallow: { top: "#1c1814", mid: "#2e2620", low: "#44382c", horizon: "#5e4c3a", ground: "#3e3226", slit: "#a8764a", slitW: 0.012, shelf: "#1a1612", shelfLo: "#2a221c", cloud: "#4a3e32", belly: "#1c1814", nClouds: 26 },

  frozen: { top: "#4a4640", mid: "#6a645a", low: "#8a8270", horizon: "#a89c86", ground: "#7a705e", slit: "#d8c49a", slitW: 0.02, shelf: "#3e3a34", shelfLo: "#54504a", cloud: "#8a8478", belly: "#46423c", nClouds: 26 },

  after: { top: "#6e88a8", mid: "#9aaabc", low: "#d8c49a", horizon: "#f2d496", ground: "#b09a6a", slit: "#ffe4a0", slitW: 0.06, shelf: "#5a5e60", shelfLo: "#7e7a70", cloud: "#e8d8b8", belly: "#8a8478", nClouds: 22, tear: "#ffe8a8" },

  pale: { top: "#b8bcc0", mid: "#c8ccce", low: "#d6d6d0", horizon: "#e2ded2", ground: "#a8a496", cloud: "#e8e8e4", belly: "#a4a8ac", nClouds: 30, tear: "#ffd88a" },

  vortex: { top: "#2a2622", mid: "#4a4038", low: "#6a5a48", horizon: "#7a6a54", ground: "#5a4c3c", cloud: "#8a7a64", belly: "#3a322a", nClouds: 0, swirl: true },
};
const skyTexCache = new Map<string, THREE.Texture>();
export const skyTex = (name: string, P: SkyPal) => {
  const hit = skyTexCache.get(name); if (hit) return hit;
  const W = 2048, H = 1024, HZ = 512;
  const t = paintTex(W, H, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, HZ);
    gr.addColorStop(0, P.top); gr.addColorStop(0.45, P.mid); gr.addColorStop(0.82, P.low); gr.addColorStop(1, P.horizon);
    g.fillStyle = gr; g.fillRect(0, 0, W, HZ);
    g.fillStyle = P.ground; g.fillRect(0, HZ, W, H - HZ);
    const gl = g.createLinearGradient(0, HZ - 10, 0, HZ + 40); gl.addColorStop(0, P.horizon); gl.addColorStop(1, P.ground); g.fillStyle = gl; g.fillRect(0, HZ - 10, W, 50);
    if (P.slit) {
      const sw = (P.slitW ?? 0.02) * HZ * 2;
      const gs = g.createLinearGradient(0, HZ - sw * 2.2, 0, HZ + 4); gs.addColorStop(0, "rgba(0,0,0,0)"); gs.addColorStop(0.55, P.slit); gs.addColorStop(1, P.horizon);
      g.fillStyle = gs; g.fillRect(0, HZ - sw * 2.2, W, sw * 2.2 + 4);
    }
    if (P.shelf) {
      const y0 = HZ * 0.6, y1 = HZ * 0.86;
      g.fillStyle = P.shelf; g.fillRect(0, y0 - 60, W, y1 - y0 + 10);
      for (let i = 0; i < 90; i++) { const x = (i / 90) * W + hash(i * 2.3) * 20, r = 28 + hash(i * 5.1) * 40; g.fillStyle = i % 3 ? P.shelf : P.shelfLo ?? P.shelf; g.beginPath(); g.ellipse(x, y1 - 6 + hash(i * 3.7) * 18, r * 1.4, r * 0.7, 0, 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 70; i++) { const x = hash(i * 9.1) * W, y = y1 + 4 + hash(i * 4.4) * 16, r = 14 + hash(i * 6.6) * 22; g.fillStyle = "rgba(20,20,18,0.25)"; g.beginPath(); g.ellipse(x, y, r * 1.3, r * 0.45, 0, 0, Math.PI); g.fill(); }
      strokes(g, W, (y1 - y0), 220, 5, "rgba(255,255,240,0.05)", 140, 10, 0, 0.1);
    }
    for (let c = 0; c < (P.nClouds ?? 20); c++) {
      const cx = hash(c * 9.1 + 1) * W, cy = HZ * (0.15 + 0.5 * hash(c * 4.3 + 2)), sw = 120 + hash(c * 2.2) * 260;
      for (let i = 0; i < 30; i++) {
        const x = cx + (hash(c * 31 + i) - 0.5) * sw, y = cy + (hash(c * 17 + i * 3) - 0.5) * sw * 0.22, r = 22 + hash(c + i * 7) * 50;
        g.fillStyle = P.belly; g.globalAlpha = 0.22; g.beginPath(); g.arc(x, y + r * 0.35, r * 0.95, 0, 7); g.fill();
        g.fillStyle = P.cloud; g.globalAlpha = 0.16 + 0.16 * hash(i * 3 + c); g.beginPath(); g.arc(x, y - r * 0.1, r * 0.8, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    }
    if (P.tear) {
      const tx = W * 0.62, ty = HZ * 0.42;
      const gt = g.createRadialGradient(tx, ty, 10, tx, ty, 260); gt.addColorStop(0, P.tear); gt.addColorStop(0.5, P.tear + "aa"); gt.addColorStop(1, "rgba(255,230,160,0)");
      g.fillStyle = gt; g.beginPath(); g.ellipse(tx, ty, 300, 70, -0.2, 0, 7); g.fill();
      g.fillStyle = "#fff4d0"; g.beginPath(); g.ellipse(tx, ty, 150, 22, -0.2, 0, 7); g.fill();
    }
    if (P.swirl) {
      for (let i = 0; i < 200; i++) {
        const y = hash(i * 1.7) * H * 0.9, x = hash(i * 3.3) * W, l = 200 + hash(i * 5.5) * 500, th = 8 + hash(i * 7.7) * 30;
        g.strokeStyle = i % 2 ? "rgba(20,16,12,0.25)" : "rgba(190,170,140,0.16)"; g.lineWidth = th; g.lineCap = "round";
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - l * 0.12, x + l, y - l * 0.3); g.stroke();
      }
    }
    mottle(g, W, H, 900, 11, 0.05, 0.03, 30);
  });
  t.wrapS = THREE.RepeatWrapping;
  skyTexCache.set(name, t); return t;
};

export const stormSky = (r = 900) => {
  const geo = new THREE.SphereGeometry(r, 64, 32);
  const mat = new THREE.MeshBasicMaterial({ map: skyTex("hook", SKY_PALS.hook), side: THREE.BackSide, depthWrite: false, fog: false });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = -10; m.frustumCulled = false;
  const set = (name: string, rotY = 0, map?: THREE.Texture) => { mat.map = map ?? skyTex(name, SKY_PALS[name] ?? SKY_PALS.hook); mat.needsUpdate = true; m.rotation.y = rotY; };
  return { mesh: m, set };
};

const puffCache = new Map<string, THREE.Texture>();

export const puffTex = (fill = "#7a6a56", rim = "#4a3525", hi = "rgba(255,240,210,0.28)", seed = 1) => {
  const key = fill + rim + hi + seed; const hit = puffCache.get(key); if (hit) return hit;
  const t = paintTex(192, 192, (c) => {
    const lobes: [number, number, number][] = [];
    for (let i = 0; i < 7; i++) lobes.push([96 + (hash(seed + i * 3.1) - 0.5) * 80, 104 + (hash(seed + i * 5.3) - 0.5) * 54, 26 + hash(seed + i * 7.7) * 22]);
    c.fillStyle = rim; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r + 5, 0, 7); c.fill(); }
    c.fillStyle = fill; for (const [x, y, r] of lobes) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = hi; for (const [x, y, r] of lobes.slice(0, 4)) { c.beginPath(); c.arc(x - r * 0.25, y - r * 0.35, r * 0.5, 0, 7); c.fill(); }
  });
  puffCache.set(key, t); return t;
};

export type DebrisKind = "plank" | "sheet" | "tire" | "mailbox" | "bale" | "barnDoor" | "shingle" | "laundry" | "post" | "bucket";
const woodT = (base = "#a07a4a", seed = 1) => paintTex(256, 64, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 8; i++) { g.strokeStyle = `rgba(${i % 2 ? "70,44,22" : "200,160,110"},0.4)`; g.lineWidth = 2; g.beginPath(); const y = 6 + i * 7 + hash(i + seed) * 3; g.moveTo(0, y); g.bezierCurveTo(90, y + 4, 170, y - 4, 256, y); g.stroke(); }
  g.fillStyle = "#3a2a1a"; for (const x of [12, 244]) { g.beginPath(); g.arc(x, 32, 4, 0, 7); g.fill(); }
});
export const debrisPiece = (kind: DebrisKind, seed = 1): THREE.Group => {
  const g = new THREE.Group();
  switch (kind) {
    case "plank": { g.add(inkd(mbox(2.6, 0.24, 0.06), toonMat({ map: woodT("#a8804e", seed) }), 0.01)); break; }
    case "sheet": {
      const geo = new THREE.PlaneGeometry(2.4, 1.0, 24, 1), pos = geo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 13) * 0.04 + Math.sin(pos.getX(i) * 1.3 + seed) * 0.12);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, toonMat({ map: paintTex(256, 128, (c) => { c.fillStyle = "#a9afb0"; c.fillRect(0, 0, 256, 128); for (let x = 0; x < 256; x += 10) { c.fillStyle = x % 20 ? "rgba(255,255,255,0.25)" : "rgba(40,40,40,0.2)"; c.fillRect(x, 0, 5, 128); } mottle(c, 256, 128, 60, seed, 0.3, 0, 14, "150,80,30"); }), side: THREE.DoubleSide }));
      m.castShadow = true; g.add(m); break;
    }
    case "tire": { g.add(inkd(new THREE.TorusGeometry(0.62, 0.26, 10, 22), toonMat({ color: "#2c2826" }), 0.012)); const hub = inkd(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16), toonMat({ color: "#d8a02a" }), 0.008); hub.rotation.x = Math.PI / 2; g.add(hub); break; }
    case "mailbox": {
      const m = toonMat({ color: "#5c6a74" });
      const b = inkd(mbox(0.5, 0.36, 0.9), m, 0.008); g.add(b);
      const top = inkd(new THREE.CylinderGeometry(0.25, 0.25, 0.9, 16, 1, false, 0, Math.PI), m, 0.008); top.rotation.set(Math.PI / 2, 0, Math.PI / 2); top.position.y = 0.18; g.add(top);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.24), new THREE.MeshBasicMaterial({ map: signTex(["NO JUNK MAIL"], 0.8, 0.24, { kind: "board", bg: "#eee6d2", fg: "#b8261e", border: null, seed: 3 }), side: THREE.DoubleSide }));
      lab.position.set(0.256, 0, 0); lab.rotation.y = Math.PI / 2; g.add(lab);
      const lab2 = lab.clone(); lab2.position.x = -0.256; lab2.rotation.y = -Math.PI / 2; g.add(lab2);
      const flag = inkd(mbox(0.03, 0.3, 0.12), toonMat({ color: "#d8302a" }), 0.004); flag.position.set(0.28, 0.25, -0.2); g.add(flag);
      break;
    }
    case "bale": {
      const tex = paintTex(256, 128, (c) => { c.fillStyle = "#d8b45a"; c.fillRect(0, 0, 256, 128); strokes(c, 256, 128, 260, seed, "rgba(140,100,40,0.5)", 30, 2, 0.2, 0.6); strokes(c, 256, 128, 200, seed + 3, "rgba(255,240,170,0.5)", 26, 2, -0.2, 0.6); });
      const b = inkd(new THREE.CylinderGeometry(0.7, 0.7, 1.2, 20), toonMat({ map: tex }), 0.012); b.rotation.z = Math.PI / 2; g.add(b); break;
    }
    case "barnDoor": {
      const tex = paintTex(256, 256, (c) => { c.fillStyle = "#b83a2a"; c.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { c.fillStyle = "rgba(60,20,14,0.35)"; c.fillRect(x, 0, 3, 256); } c.strokeStyle = "#f2ead6"; c.lineWidth = 22; c.strokeRect(11, 11, 234, 234); c.beginPath(); c.moveTo(20, 20); c.lineTo(236, 236); c.moveTo(236, 20); c.lineTo(20, 236); c.stroke(); mottle(c, 256, 256, 80, seed, 0.2, 0.05, 12); });
      g.add(inkd(mbox(1.6, 2.2, 0.08), toonMat({ map: tex }), 0.012)); break;
    }
    case "shingle": { g.add(inkd(mbox(0.42, 0.03, 0.26), toonMat({ color: hash(seed) > 0.5 ? "#4a3e36" : "#5e4a3a" }), 0.004)); break; }
    case "laundry": {
      const line = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 4.2, 4), toonMat({ color: "#e8e2d2" })); line.rotation.z = Math.PI / 2; g.add(line);
      const cols = ["#e8e0c8", "#6a9ad0", "#d86a5a", "#f2d65a", "#8ac08a"];
      for (let i = 0; i < 5; i++) {
        const shirt = new THREE.Shape(); shirt.moveTo(-0.25, 0); shirt.lineTo(0.25, 0); shirt.lineTo(0.42, -0.14); shirt.lineTo(0.3, -0.24); shirt.lineTo(0.22, -0.16); shirt.lineTo(0.22, -0.62); shirt.lineTo(-0.22, -0.62); shirt.lineTo(-0.22, -0.16); shirt.lineTo(-0.3, -0.24); shirt.lineTo(-0.42, -0.14); shirt.closePath();
        const m = inkd(new THREE.ExtrudeGeometry(shirt, { depth: 0.02, bevelEnabled: false }), toonMat({ color: cols[i % 5] }), 0.006); m.position.set(-1.6 + i * 0.8, 0, 0); m.rotation.z = (hash(i + seed) - 0.5) * 0.3; g.add(m);
        const pin = new THREE.Mesh(mbox(0.03, 0.08, 0.03), toonMat({ color: "#b08850" })); pin.position.set(-1.6 + i * 0.8, 0.02, 0.02); g.add(pin);
      }
      break;
    }
    case "post": { g.add(inkd(mbox(0.14, 1.4, 0.14), toonMat({ color: "#7a5a3a" }), 0.008)); break; }
    case "bucket": { g.add(inkd(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 14, 1, true), toonMat({ color: "#9aa4aa", side: THREE.DoubleSide }), 0.006)); break; }
  }
  return g;
};

export type TornadoOpts = { R?: number; H?: number; seed?: number; nPuffs?: number; nDebris?: number;

  puffK?: number; puffSpread?: number; puffCols?: [string, string][]; debrisSpread?: number; debrisK?: number };
export type TornadoUpdate = { skirt?: number; surge?: [number, number, number]; debris?: number; spin?: number; dustCol?: string;  puffK?: number };
export type TornadoRig = { group: THREE.Group; core: THREE.Mesh; veil: THREE.Mesh; cloud: THREE.Mesh; puffs: THREE.Sprite[]; debris: THREE.Group[]; R: number; H: number; update: (t: number, o?: TornadoUpdate) => void; inside: (on: boolean) => void };
const coreTex = (seed: number) => paintTex(1024, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#26242a"); gr.addColorStop(0.5, "#3a3532"); gr.addColorStop(0.85, "#56483a"); gr.addColorStop(1, "#6e5a44");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 340; i++) {
    const x = hash(seed + i * 1.3) * 1100 - 40, y = hash(seed + i * 2.9) * 512, l = 120 + hash(seed + i * 4.1) * 340, th = 4 + hash(seed + i * 6.3) * 16;
    g.strokeStyle = i % 3 === 0 ? "rgba(150,132,110,0.28)" : i % 3 === 1 ? "rgba(14,12,12,0.35)" : "rgba(96,82,66,0.3)";
    g.lineWidth = th; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - l * 0.08, x + l, y - l * 0.2); g.stroke();
  }
  mottle(g, 1024, 512, 600, seed, 0.12, 0.05, 26);
}, [2, 1]);
const veilTex = (seed: number) => paintTex(1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  for (let i = 0; i < 160; i++) {
    const x = hash(seed + i * 1.9) * 1100 - 40, y = hash(seed + i * 3.7) * 256, l = 140 + hash(seed + i * 5.1) * 300;
    g.strokeStyle = i % 2 ? "rgba(160,140,116,0.32)" : "rgba(60,50,42,0.3)"; g.lineWidth = 10 + hash(i * 7.3 + seed) * 26; g.lineCap = "round";
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - l * 0.1, x + l, y - l * 0.2); g.stroke();
  }
}, [2, 1]);

export const tornado = (o: TornadoOpts = {}): TornadoRig => {
  const R = o.R ?? 42, H = o.H ?? 78, seed = o.seed ?? 3, group = new THREE.Group();
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, y = u * H; const r = R * (0.86 + 0.2 * u ** 1.6 + 0.16 * (1 - u) ** 10) * (1 + 0.025 * Math.sin(u * 17 + seed)); prof.push(new THREE.Vector2(r, y)); }
  prof.push(new THREE.Vector2(R * 1.5, H + 5), new THREE.Vector2(R * 2.2, H + 9));
  const ct = coreTex(seed);
  const core = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), toonMat({ map: ct, side: THREE.DoubleSide }));
  core.castShadow = false; core.receiveShadow = false; group.add(core);
  const hull = new THREE.Mesh(core.geometry, new THREE.MeshBasicMaterial({ color: SET_LINE, side: THREE.BackSide })); hull.scale.set(1.012, 1, 1.012); hull.name = "wedgeInk"; group.add(hull);
  const vprof = prof.slice(0, 25).map((p) => new THREE.Vector2(p.x * 1.07, p.y));
  const vt = veilTex(seed + 5);
  const veil = new THREE.Mesh(new THREE.LatheGeometry(vprof, 72), new THREE.MeshBasicMaterial({ map: vt, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true }));
  veil.renderOrder = 2; group.add(veil);

  const cg = new THREE.SphereGeometry(1, 48, 16); cg.scale(R * 5.5, 22, R * 5.5);
  const cloud = new THREE.Mesh(cg, toonMat({ map: paintTex(512, 256, (g: G2) => { g.fillStyle = "#2c2a2c"; g.fillRect(0, 0, 512, 256); mottle(g, 512, 256, 400, seed, 0.3, 0.08, 40, "10,10,12", "120,120,110"); }), side: THREE.DoubleSide }));
  cloud.position.y = H + 18; cloud.castShadow = false; group.add(cloud);

  const puffs: THREE.Sprite[] = [];
  const pc = o.puffCols ?? [["#7a6a56", "#4a3525"], ["#8a7a64", "#4a3525"], ["#625446", "#3a2a1e"]];
  const pts = pc.map(([fill, rim], i) => puffTex(fill, rim, i === 2 ? "rgba(230,210,180,0.2)" : "rgba(255,238,205,0.27)", i + 1));
  const NP = o.nPuffs ?? 44;
  for (let i = 0; i < NP; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pts[i % pts.length], transparent: true, depthWrite: false, fog: true })); s.renderOrder = 3; puffs.push(s); group.add(s); }

  const kinds: DebrisKind[] = ["plank", "sheet", "tire", "bale", "barnDoor", "plank", "sheet", "post", "shingle", "bucket", "mailbox", "plank"];
  const debris: THREE.Group[] = [];
  const ND = o.nDebris ?? 30;
  const PK = o.puffK ?? 1, PS = o.puffSpread ?? 0.42, DS = o.debrisSpread ?? 0.55, DK = o.debrisK ?? 1;
  for (let i = 0; i < ND; i++) { const d = debrisPiece(kinds[i % kinds.length], i + seed); d.scale.setScalar((2.2 + hash(i * 3.3) * 1.2) * DK); debris.push(d); group.add(d); }
  const update = (t: number, u: TornadoUpdate = {}) => {
    const spin = u.spin ?? 1;
    ct.offset.x = (t * 0.11 * spin) % 1; vt.offset.x = (t * 0.2 * spin) % 1;
    const sk = u.skirt ?? 1, sg = u.surge;
    puffs.forEach((s, i) => {
      const a0 = hash(i * 1.37 + seed) * Math.PI * 2, w = 0.32 + 0.18 * hash(i * 2.11), a = a0 + t * w * spin;
      const rr = R * (0.98 + PS * hash(i * 3.7)) * (0.92 + 0.08 * sk), hgt = (2 + hash(i * 5.9) * 16 * sk) * Math.max(0.5, PK);
      let x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = hgt;
      const sc = (12 + hash(i * 7.3) * 18) * (0.6 + 0.4 * sk) * PK * (u.puffK ?? 1);
      if (sg) {
        const dx = sg[0] - x, dz = sg[2] - z, along = clamp((Math.cos(a - Math.atan2(sg[2], sg[0])) + 0.2) / 1.2);
        x += dx * sg[1] * along * (0.6 + 0.4 * hash(i * 9.1)); z += dz * sg[1] * along * (0.6 + 0.4 * hash(i * 9.1)); y *= 1 - 0.5 * sg[1] * along;
      }
      s.position.set(x, y + sc * 0.3, z); s.scale.set(sc * 1.3, sc, 1);
      s.material.rotation = a * 0.3 + i;
    });
    const dk = u.debris ?? 1;
    debris.forEach((d, i) => {
      const a0 = hash(i * 4.7 + seed) * Math.PI * 2, w = 0.22 + 0.2 * hash(i * 1.9), a = a0 + t * w * spin;
      const rr = R * (1.05 + DS * hash(i * 6.1)), hgt = 6 + hash(i * 8.3) * H * 0.75;
      d.position.set(Math.cos(a) * rr, hgt + Math.sin(t * 0.7 + i) * 2, Math.sin(a) * rr);
      d.rotation.set(t * (0.8 + hash(i) * 1.6) + i, t * (0.5 + hash(i * 2) * 1.1) + i * 2, t * (0.6 + hash(i * 3)) + i * 3);
      d.visible = hash(i * 11.3) < dk;
    });
  };
  const inside = (on: boolean) => { hull.visible = !on; cloud.visible = !on; };
  update(0);
  return { group, core, veil, cloud, puffs, debris, R, H, update, inside };
};

export type StreamOpts = { n: number; from: V3; size: V3; dir: V3; speed: number; len: number; width?: number; color: string; seed?: number; life?: number; basic?: boolean };

export const stream = (o: StreamOpts) => {
  const geo = new THREE.BoxGeometry(o.width ?? 0.02, o.width ?? 0.02, 1);
  const mat = o.basic ? new THREE.MeshBasicMaterial({ color: o.color }) : toonMat({ color: o.color });
  const mesh = new THREE.InstancedMesh(geo, mat, o.n); mesh.frustumCulled = false; mesh.castShadow = false;
  const dir = new THREE.Vector3(...o.dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), seed = o.seed ?? 1, life = o.life ?? 1.2;
  const update = (t: number, on = 1) => {
    mesh.visible = on > 0;
    for (let i = 0; i < o.n; i++) {
      const ph = hash(i * 1.71 + seed) * life, age = (t + ph) % life;
      P.set(o.from[0] + (hash(i * 3.3 + seed) - 0.5) * o.size[0], o.from[1] + (hash(i * 5.7 + seed) - 0.5) * o.size[1], o.from[2] + (hash(i * 7.1 + seed) - 0.5) * o.size[2]).addScaledVector(dir, age * o.speed);
      const k = hash(i * 9.9 + seed) < on ? 1 : 0;
      S.set(k * (0.6 + hash(i) * 0.8), k * (0.6 + hash(i * 2) * 0.8), k * o.len * (0.5 + hash(i * 4)));
      M.compose(P, q, S); mesh.setMatrixAt(i, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { mesh, update };
};
