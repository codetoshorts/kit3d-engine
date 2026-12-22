import * as THREE from "three";
import { V3, hash, clamp } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, signTex, letters } from "./canvas";
import { mbox, plateGeo } from "./vehicle";
import { glowSprite } from "./props";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);

export const COCKPIT = {
  cap: [0.95, 0.62, -0.05] as V3, fo: [-0.95, 0.62, -0.05] as V3,

  switchAt: [-2.18, 0.42, 0.42] as V3,

  backupAt: [-0.32, 2.42, 1.16] as V3,
  gearLights: [-0.18, 1.5, 1.52] as V3, fuelGauge: [0.62, 1.32, 1.53] as V3, hyd: [0.0, 1.66, 1.52] as V3,
  wheelCap: [0.95, 1.12, 0.78] as V3, wheelFo: [-0.95, 1.12, 0.78] as V3, lever: [0.12, 1.2, 1.5] as V3,
};
const C = COCKPIT;
const panelTex = () => paintTex(2048, 512, (g) => {
  g.fillStyle = "#3a4c50"; g.fillRect(0, 0, 2048, 512);
  mottle(g, 2048, 512, 400, 3, 0.1, 0.05, 20);

  for (const bank of [0, 1]) for (let i = 0; i < 6; i++) {
    const cx = 170 + bank * 1100 + (i % 3) * 210, cy = 150 + Math.floor(i / 3) * 210;
    g.fillStyle = "#1a2226"; g.beginPath(); g.arc(cx, cy, 86, 0, 7); g.fill();
    g.strokeStyle = "#9aa8a8"; g.lineWidth = 8; g.stroke();
    g.strokeStyle = "#e8e0c8"; g.lineWidth = 4; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 64, cy + Math.sin(a) * 64); g.lineTo(cx + Math.cos(a) * 76, cy + Math.sin(a) * 76); g.stroke(); }
    g.strokeStyle = ["#f2b04a", "#7ad0a0", "#f4efe2"][i % 3]; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy); const a = hash(i + bank * 9) * 6; g.lineTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60); g.stroke();
  }

  for (let i = 0; i < 2; i++) { g.fillStyle = "#14242a"; g.fillRect(800 + i * 230, 70, 200, 170); g.strokeStyle = "#7a8a8a"; g.lineWidth = 6; g.strokeRect(800 + i * 230, 70, 200, 170); g.strokeStyle = "#5ad0a8"; g.lineWidth = 4; g.beginPath(); g.moveTo(820 + i * 230, 200); for (let k = 0; k < 8; k++) g.lineTo(820 + i * 230 + k * 22, 120 + hash(k + i * 5) * 90); g.stroke(); }

  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(230,230,220,0.08)"; g.beginPath(); g.arc(hash(i * 3) * 2048, 380 + hash(i) * 120, 12 + hash(i * 7) * 18, 0, 7); g.fill(); g.fillStyle = "#1a2226"; g.fillRect(hash(i * 3) * 2048 - 6, 380 + hash(i) * 120 - 10, 12, 20); }
});
const wallTex = (col = "#5e7c7a") => paintTex(512, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512); mottle(g, 512, 512, 220, 7, 0.12, 0.06, 22);
  g.strokeStyle = "rgba(30,40,40,0.4)"; g.lineWidth = 4; g.strokeRect(20, 20, 472, 472); g.strokeRect(40, 260, 432, 210);
  for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(30,40,40,0.5)"; g.beginPath(); g.arc(30 + (i % 8) * 64, i < 8 ? 30 : 482, 5, 0, 7); g.fill(); }
}, [1, 1]);
export type CockpitRig = {
  group: THREE.Group; outside: THREE.Group; ground: THREE.Mesh; groundMat: THREE.MeshBasicMaterial; city: THREE.Group; apron: THREE.Group;
  gearLights: THREE.MeshBasicMaterial[]; hyd: THREE.MeshBasicMaterial; hydGlow: THREE.Sprite; needle: THREE.Group; guard: THREE.Group; toggle: THREE.Group;
  proudBtn: THREE.Group; proud: (k: number) => void; peanut: THREE.Mesh; penCap: THREE.Mesh; wheels: THREE.Group[]; lever: THREE.Group; binder: THREE.Group; thermos: THREE.Mesh; cap: THREE.Group;
  walls: THREE.MeshToonMaterial[]; sticky: THREE.Mesh; panel: THREE.Mesh; switchGlint: THREE.Sprite; overhead: THREE.Mesh;
};
export const cockpitSet = (): CockpitRig => {
  const group = new THREE.Group();
  const wallT = wallTex(); wallT.repeat.set(2, 1);
  const walls = [setMat({ map: wallT }) as THREE.MeshToonMaterial];
  const W = walls[0], dark = toonMat({ color: "#22292c" }), grey = setMat({ color: "#6a7676" });
  const fl = inkd(mbox(4.8, 0.12, 4.6), setMat({ color: "#34403e" }), 0.006); fl.position.set(0, -0.06, 0.1); group.add(fl);
  for (const sd of [-1, 1]) {
    const w = inkd(mbox(0.14, 2.9, 4.4), W, 0.006); w.position.set(sd * 2.32, 1.45, 0.0); group.add(w);
  }
  const back = inkd(mbox(4.8, 2.9, 0.14), W, 0.006); back.position.set(0, 1.45, -2.0); group.add(back);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.0), toonMat({ color: "#4a6260" })); door.position.set(0, 1.0, -1.92); group.add(door);
  const ceil = inkd(mbox(4.8, 0.14, 3.0), W, 0.006); ceil.position.set(0, 2.95, -0.6); group.add(ceil);

  const ohT = paintTex(1024, 512, (g) => { g.fillStyle = "#3a4c50"; g.fillRect(0, 0, 1024, 512); for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) { const x = 50 + c * 68, y = 70 + r * 110; g.fillStyle = "#1a2226"; g.fillRect(x - 18, y - 18, 36, 36); g.fillStyle = "#c8c8bc"; g.fillRect(x - 5, y - 20, 10, 26); } g.strokeStyle = "rgba(230,230,220,0.35)"; g.lineWidth = 4; for (let r = 0; r < 4; r++) g.strokeRect(20, 20 + r * 110, 984, 100); });
  const overhead = inkd(mbox(3.2, 0.12, 1.3), toonMat({ map: ohT }), 0.006); overhead.position.set(0, 2.62, 0.95); overhead.rotation.x = -0.32; group.add(overhead);

  const panel = inkd(mbox(4.5, 0.95, 0.3), toonMat({ map: panelTex() }), 0.006); panel.position.set(0, 1.25, 1.7); group.add(panel);
  const glare = inkd(mbox(4.6, 0.16, 0.7), dark, 0.006); glare.position.set(0, 1.78, 1.55); group.add(glare);
  const header = inkd(mbox(4.6, 0.3, 0.3), W, 0.006); header.position.set(0, 2.78, 1.35); group.add(header);
  for (const x of [-2.2, 0, 2.2]) { const p = inkd(mbox(x === 0 ? 0.18 : 0.26, 1.05, 0.2), W, 0.006); p.position.set(x, 2.32, 1.55); p.rotation.x = -0.28; group.add(p); }
  const lowPanel = inkd(mbox(4.5, 0.9, 0.2), dark, 0.006); lowPanel.position.set(0, 0.42, 1.78); group.add(lowPanel);

  const gm = new THREE.MeshBasicMaterial({ color: "#a8d0e0", transparent: true, opacity: 0.08, depthWrite: false });
  for (const sd of [-1, 1]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.95), gm); gl.position.set(sd * 1.1, 2.32, 1.56); gl.rotation.x = -0.28; gl.renderOrder = 6; group.add(gl); }

  const gearLights: THREE.MeshBasicMaterial[] = [];
  for (let i = 0; i < 3; i++) { const m = new THREE.MeshBasicMaterial({ color: "#2a2422" }); gearLights.push(m); const s = inkd(new THREE.SphereGeometry(0.055, 14, 10), m, 0.006); s.position.set(C.gearLights[0] + (i - 1) * 0.15, C.gearLights[1], C.gearLights[2] - 0.04); group.add(s); }
  const glb = inkd(mbox(0.55, 0.16, 0.04), dark, 0.004); glb.position.set(C.gearLights[0], C.gearLights[1], C.gearLights[2] - 0.0); group.add(glb);
  const hyd = new THREE.MeshBasicMaterial({ color: "#3a2a1a", map: signTex(["HYD"], 0.3, 0.16, { kind: "board", bg: "#ffffff", fg: "#2b1a14", border: null, seed: 5 }) });
  const hm = inkd(mbox(0.3, 0.16, 0.04), hyd, 0.004); hm.position.set(C.hyd[0], C.hyd[1], C.hyd[2] - 0.04); group.add(hm);
  const hydGlow = glowSprite("#ffae3a", 0.9); hydGlow.position.set(C.hyd[0], C.hyd[1], C.hyd[2] - 0.12); hydGlow.visible = false; group.add(hydGlow);
  const fg = new THREE.Group(); fg.position.set(C.fuelGauge[0], C.fuelGauge[1], C.fuelGauge[2] - 0.04); fg.rotation.y = Math.PI; group.add(fg);
  { const face = paintTex(256, 256, (g) => { g.fillStyle = "#14191c"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.strokeStyle = "#cfd8d4"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 96, Math.PI * 0.8, Math.PI * 2.2); g.stroke(); for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.8 + 1.4 * (k / 8)); g.beginPath(); g.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); g.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98); g.stroke(); } letters(g, "E", 60, 180, 40, "#f2b04a", { seed: 2 }); letters(g, "F", 196, 180, 40, "#cfd8d4", { seed: 3 }); letters(g, "FUEL", 128, 200, 30, "#cfd8d4", { seed: 4 }); });
    const d = inkd(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 28), toonMat({ color: "#2a3236" }), 0.005); d.rotation.x = Math.PI / 2; fg.add(d);
    const fm = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshBasicMaterial({ map: face })); fm.position.z = 0.03; fg.add(fm);
    const gl2 = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.12 })); gl2.position.z = 0.045; fg.add(gl2); }
  const needle = new THREE.Group(); needle.position.z = 0.036; fg.add(needle);
  { const n = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.11, 0.004), new THREE.MeshBasicMaterial({ color: "#ff8a3a" })); n.position.y = 0.05; needle.add(n); }
  const sticky = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ map: signTex(["E = GOOD.", "TODAY ONLY."], 0.34, 0.26, { kind: "sticky", fg: "#2a2018", border: null, seed: 8 }), side: THREE.DoubleSide }));
  sticky.position.set(C.fuelGauge[0], C.fuelGauge[1] - 0.27, C.fuelGauge[2] - 0.045); sticky.rotation.set(0, Math.PI, 0.05); group.add(sticky);
  const lever = new THREE.Group(); lever.position.set(...C.lever); group.add(lever);
  { const arm = inkd(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), toonMat({ color: "#c8c8c0" }), 0.004); arm.rotation.x = Math.PI / 2; arm.position.z = -0.15; lever.add(arm);
    const knob = inkd(new THREE.TorusGeometry(0.06, 0.028, 8, 16), toonMat({ color: "#f4f0e6" }), 0.004); knob.position.z = -0.3; knob.rotation.y = Math.PI / 2; lever.add(knob); }

  const bk = new THREE.Group(); bk.position.set(...C.backupAt); bk.rotation.x = -0.32; group.add(bk);
  const plate = inkd(mbox(0.34, 0.03, 0.26), dark, 0.004); bk.add(plate);
  const toggle = new THREE.Group(); toggle.position.y = -0.02; bk.add(toggle);
  { const t = inkd(new THREE.CylinderGeometry(0.014, 0.02, 0.12, 8), toonMat({ color: "#e8e8e0" }), 0.004); t.position.y = -0.06; toggle.add(t); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), toonMat({ color: "#e8e8e0" })); tip.position.y = -0.12; toggle.add(tip); }
  const guard = new THREE.Group(); guard.position.set(0, -0.02, -0.11); bk.add(guard);
  { const gg = inkd(mbox(0.16, 0.12, 0.2), toonMat({ color: "#d42a22" }), 0.005); gg.position.set(0, -0.06, 0.1); guard.add(gg); }
  const placard = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.22), new THREE.MeshBasicMaterial({ map: signTex(["BACKUP WHEELS.", "FLIP ONCE."], 0.62, 0.22, { kind: "plate", fg: "#2a2018", border: "#2a2018", seed: 12 }), side: THREE.DoubleSide }));
  placard.position.set(0, -0.025, 0.28); placard.rotation.x = Math.PI / 2; bk.add(placard);

  const seatM = setMat({ color: "#3e4a5a" }), railM = toonMat({ color: "#9aa0a0" });
  for (const at of [C.cap, C.fo]) {
    const s = new THREE.Group(); s.position.set(at[0], 0, at[2]); group.add(s);
    const cu = inkd(mbox(0.72, 0.16, 0.62), seatM, 0.006); cu.position.set(0, 0.55, 0.0); s.add(cu);
    const bkr = inkd(mbox(0.72, 1.0, 0.16), seatM, 0.006); bkr.position.set(0, 1.08, -0.36); bkr.rotation.x = -0.12; s.add(bkr);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.48, 10), grey); ped.position.y = 0.24; s.add(ped);
    for (const sd of [-1, 1]) { const ar = inkd(mbox(0.08, 0.06, 0.48), seatM, 0.004); ar.position.set(sd * 0.4, 0.84, -0.04); s.add(ar); const rl = inkd(mbox(0.06, 0.04, 2.2), railM, 0.003); rl.position.set(sd * 0.22, 0.02, 0.2); s.add(rl); }
  }

  const wheels: THREE.Group[] = [];
  for (const at of [C.wheelCap, C.wheelFo]) {
    const col = inkd(new THREE.CylinderGeometry(0.05, 0.06, at[1], 8), grey, 0.004); col.position.set(at[0], at[1] / 2, at[2] + 0.1); group.add(col);
    const w = new THREE.Group(); w.position.set(...at); group.add(w); wheels.push(w);
    const bar = inkd(mbox(0.42, 0.05, 0.05), dark, 0.004); w.add(bar);
    for (const sd of [-1, 1]) { const h = inkd(mbox(0.06, 0.2, 0.06), dark, 0.004); h.position.set(sd * 0.22, 0.07, 0); w.add(h); }
  }

  const cons = inkd(mbox(0.6, 0.95, 1.2), grey, 0.006); cons.position.set(0, 0.47, 0.9); group.add(cons);
  for (const sd of [-1, 1]) { const tl = inkd(mbox(0.05, 0.22, 0.05), dark, 0.003); tl.position.set(sd * 0.1, 1.05, 0.8); group.add(tl); const kn = new THREE.Mesh(mbox(0.12, 0.05, 0.06), toonMat({ color: "#e8e8e0" })); kn.position.set(sd * 0.1, 1.17, 0.8); group.add(kn); }

  const sp = new THREE.Group(); sp.position.set(C.switchAt[0], C.switchAt[1], C.switchAt[2]); group.add(sp);
  const spl = inkd(mbox(0.06, 0.34, 1.6), toonMat({ color: "#2e3a3c" }), 0.004); spl.position.set(-0.02, 0, -0.42); sp.add(spl);
  let proudBtn = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const b = new THREE.Group(); b.position.set(0.02, (i % 2 ? -0.07 : 0.07), -1.1 + Math.floor(i / 2) * 0.24 + (i % 2) * 0.12); sp.add(b);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 16), toonMat({ color: "#f2f0e8" })); collar.rotation.z = Math.PI / 2; b.add(collar);
    const btn = inkd(new THREE.CylinderGeometry(0.028, 0.028, 0.06, 14), toonMat({ color: "#16181a" }), 0.003); btn.rotation.z = Math.PI / 2; btn.position.x = 0.0; b.add(btn);
    if (i === 7) { proudBtn = b; b.position.set(0.02, 0.0, 0.0); }
  }

  const proudCollar = proudBtn.children[0] as THREE.Mesh, proudCap = proudBtn.children[1] as THREE.Mesh;
  const proud = (k: number) => { proudCollar.position.x = 0.05 * k + 0.005; proudCap.position.x = 0.07 * k; };
  proud(1);
  const switchGlint = glowSprite("#ffffff", 0.18); switchGlint.position.set(0.09, 0.03, 0.02); proudBtn.add(switchGlint); switchGlint.visible = false;
  const peanut = inkd(new THREE.CapsuleGeometry(0.022, 0.04, 4, 8), toonMat({ color: "#c89a5a" }), 0.003); peanut.rotation.z = 1.3; peanut.position.set(C.switchAt[0] + 0.16, 0.03, C.switchAt[2] + 0.12); group.add(peanut);
  const penCap = inkd(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), toonMat({ color: "#2a5ac8" }), 0.003); penCap.rotation.z = Math.PI / 2; penCap.rotation.y = 0.5; penCap.position.set(C.switchAt[0] + 0.2, 0.015, C.switchAt[2] - 0.18); group.add(penCap);

  const thermos = inkd(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 14), toonMat({ color: "#c8ccd0" }), 0.004); thermos.position.set(2.1, 1.0, 0.6); group.add(thermos);
  const cap = new THREE.Group(); cap.position.set(1.6, 2.0, -1.9); group.add(cap);
  { const cr = inkd(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 18), toonMat({ color: "#1e2a48" }), 0.004); cap.add(cr); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.03, 18, 1, false, 0, Math.PI), toonMat({ color: "#16161a" })); br.position.set(0, -0.06, 0.04); cap.add(br); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.04, 18), toonMat({ color: "#d6a940" })); band.position.y = -0.02; cap.add(band); }
  const binder = new THREE.Group(); group.add(binder);
  { const bb = inkd(mbox(0.42, 0.1, 0.55), toonMat({ color: "#2a5a9a" }), 0.004); binder.add(bb); const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.3), new THREE.MeshBasicMaterial({ map: signTex(["CHECKLISTS", "(ALL OF THEM)"], 0.38, 0.3, { kind: "paper", fg: "#1a2a48", border: null, seed: 4, sub: 0.7 }) })); lab.rotation.x = -Math.PI / 2; lab.position.y = 0.052; binder.add(lab);
    const pages = new THREE.Mesh(mbox(0.4, 0.08, 0.52), toonMat({ color: "#f4efe2" })); pages.position.set(0.02, 0, 0); binder.add(pages); }

  const outside = new THREE.Group(); group.add(outside);
  const gtex = paintTex(1024, 1024, (g) => { const cols = ["#7aa04a", "#9ab454", "#b8a85a", "#6a9444", "#a8b860"]; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = cols[Math.floor(hash(i * 13 + j * 5) * 5)]; g.fillRect(i * 64, j * 64, 64, 64); } mottle(g, 1024, 1024, 600, 3, 0.12, 0.08, 40); g.fillStyle = "#5a5856"; g.fillRect(500, 0, 24, 1024); g.fillRect(0, 600, 1024, 20); });
  gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(30, 30);
  const groundMat = new THREE.MeshBasicMaterial({ map: gtex, fog: true });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60000, 60000), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -900; outside.add(ground);
  const city = new THREE.Group(); outside.add(city); city.visible = false;
  { const dots = new THREE.InstancedMesh(new THREE.BoxGeometry(6, 2, 6), new THREE.MeshBasicMaterial({ color: "#ffb04a", fog: false }), 1600); dots.frustumCulled = false;
    const M = new THREE.Matrix4(); for (let i = 0; i < 1600; i++) { const gx = Math.floor(hash(i * 1.3) * 60) - 30, gz = Math.floor(hash(i * 2.7) * 60); M.makeTranslation(gx * 60 + (hash(i) - 0.5) * 30, -880, 300 + gz * 60); dots.setMatrixAt(i, M); }
    city.add(dots); }
  const apron = new THREE.Group(); outside.add(apron); apron.visible = false;
  { const ap = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: "#1a1e24" })); ap.rotation.x = -Math.PI / 2; ap.position.y = -4; apron.add(ap);
    for (let i = 0; i < 12; i++) { const s = glowSprite(i % 3 ? "#ffcf80" : "#fff0d0", 6); s.position.set(-200 + i * 40, 6, 260 + hash(i) * 120); apron.add(s); } }
  return { group, outside, ground, groundMat, city, apron, gearLights, hyd, hydGlow, needle, guard, toggle, proudBtn, proud, peanut, penCap, wheels, lever, binder, thermos, cap, walls, sticky, panel, switchGlint, overhead };
};

export const CABIN = {
  rows: 9, pitch: 1.62, aisle: 0.62, seatW: 0.92, wall: 3.55, winY: 1.62,

  seat: (r: number, l: "A" | "B" | "C" | "D" | "E" | "F"): V3 => {
    const i = "ABCDEF".indexOf(l), sd = i < 3 ? 1 : -1, k = i < 3 ? 2 - i : i - 3;
    return [sd * (0.62 + 0.46 + k * 0.92), 0.52, -r * 1.62 - 0.05];
  },
};
const carpetTex = () => paintTex(256, 256, (g) => { g.fillStyle = "#4a3a5e"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? "rgba(255,220,240,0.08)" : "rgba(20,10,30,0.15)"; g.beginPath(); g.arc((i % 8) * 32 + 16, Math.floor(i / 8) * 32 + 16, 8, 0, 7); g.fill(); } mottle(g, 256, 256, 120, 2, 0.1, 0.06, 14); }, [6, 30]);
const seatTex = (col: string) => paintTex(256, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 256); strokes(g, 256, 256, 400, 3, "rgba(255,255,255,0.06)", 10, 2, 0, 0.3); strokes(g, 256, 256, 400, 4, "rgba(0,0,0,0.08)", 10, 2, 1.57, 0.3); mottle(g, 256, 256, 60, 5, 0.1, 0.05, 12); });
export type CabinRig = {
  group: THREE.Group; backdrop: THREE.Mesh; backMat: THREE.MeshBasicMaterial; view: (t: THREE.Texture) => void; seatMats: THREE.MeshToonMaterial[]; shafts: THREE.Mesh[]; grille: THREE.Mesh;
  wallMat: THREE.MeshToonMaterial; trays: THREE.Mesh[]; seatColor: (c: string, c2?: string) => void;
};
export const cabinSet = (): CabinRig => {
  const K = CABIN, group = new THREE.Group();
  const len = K.rows * K.pitch + 4, zFront = 1.6, zBack = zFront - len;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * K.wall, len), setMat({ map: carpetTex() })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (zFront + zBack) / 2); fl.receiveShadow = true; group.add(fl);

  const wallMat = setMat({ color: "#e8e0e6" }) as THREE.MeshToonMaterial;
  const oval = (cz: number, cy: number, rw: number, rh: number): [number, number][] => { const p: [number, number][] = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; p.push([cz + Math.cos(a) * rw, cy + Math.sin(a) * rh]); } return p; };
  for (const sd of [-1, 1]) {
    const holes: [number, number][][] = [];
    for (let r = -1; r < K.rows + 1; r++) holes.push(oval(-r * K.pitch + 0.25, K.winY, 0.28, 0.4));

    const outer: [number, number][] = [[zBack, 0.0], [zFront, 0.0], [zFront, 2.45], [zBack, 2.45]];
    const g = sd > 0 ? plateGeo(outer, holes, 0.12, [K.wall, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]) : plateGeo(outer, holes, 0.12, [-K.wall, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]);
    const w = new THREE.Mesh(g, wallMat); w.receiveShadow = true; group.add(w);

    for (let r = -1; r < K.rows + 1; r++) { const bz = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 24), toonMat({ color: "#d4ccd6" })); bz.scale.set(0.28, 0.4, 1); bz.position.set(sd * (K.wall - 0.02), K.winY, -r * K.pitch + 0.25); bz.rotation.y = Math.PI / 2; group.add(bz); }
  }

  const ceil = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, len, 24, 1, true, -0.9, 1.8), toonMat({ color: "#f0eaf0", side: THREE.BackSide })); ceil.rotation.x = -Math.PI / 2; ceil.position.set(0, -0.6, (zFront + zBack) / 2); group.add(ceil);
  const binM = setMat({ color: "#ebe4ec" });
  for (const sd of [-1, 1]) { const b = inkd(mbox(1.5, 0.62, len), binM, 0.006); b.position.set(sd * (K.wall - 0.75), 2.72, (zFront + zBack) / 2); group.add(b);
    for (let r = 0; r < K.rows; r++) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.6), toonMat({ color: "#a89aa8" })); ln.position.set(sd * (K.wall - 1.505), 2.72, -r * K.pitch + 0.8); ln.rotation.y = sd * -Math.PI / 2; group.add(ln); } }
  const grille = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ map: paintTex(64, 64, (g) => { g.fillStyle = "#4a4450"; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.fillStyle = "#1a1620"; for (let i = 0; i < 25; i++) { g.beginPath(); g.arc(12 + (i % 5) * 10, 12 + Math.floor(i / 5) * 10, 2.5, 0, 7); g.fill(); } }) }));
  grille.position.set(K.seat(0, "A")[0] - 0.3, 2.405, 0.05); grille.rotation.x = Math.PI / 2; group.add(grille);

  const seatMats = [setMat({ map: seatTex("#7a3e72") }) as THREE.MeshToonMaterial, setMat({ color: "#e8dcc8" }) as THREE.MeshToonMaterial];
  const trays: THREE.Mesh[] = [];
  const legM = toonMat({ color: "#8a8490" });
  for (let r = 0; r < K.rows; r++) for (const l of ["A", "B", "C", "D", "E", "F"] as const) {
    const p = K.seat(r, l), s = new THREE.Group(); s.position.set(p[0], 0, p[2]); group.add(s);
    const cu = inkd(mbox(0.86, 0.18, 0.66), seatMats[0], 0.006); cu.position.set(0, 0.5, 0.02); s.add(cu);
    const bk = inkd(mbox(0.86, 0.85, 0.2), seatMats[0], 0.006); bk.position.set(0, 0.93, -0.34); bk.rotation.x = -0.1; s.add(bk);
    const hr = inkd(mbox(0.6, 0.26, 0.04), seatMats[1], 0.004); hr.position.set(0, 1.38, -0.24); hr.rotation.x = -0.1; s.add(hr);
    const tray = new THREE.Mesh(mbox(0.5, 0.36, 0.03), toonMat({ color: "#c8bcc8" })); tray.position.set(0, 0.98, -0.455); tray.rotation.x = -0.1; s.add(tray); trays.push(tray);
    const leg = new THREE.Mesh(mbox(0.06, 0.42, 0.06), legM); leg.position.set(0, 0.21, 0.1); s.add(leg);
    if (l === "C" || l === "D") { const ar = inkd(mbox(0.07, 0.07, 0.55), seatMats[0], 0.003); ar.position.set(Math.sign(p[0]) * -0.45, 0.78, 0.0); s.add(ar); }
  }

  const gal = inkd(mbox(2 * K.wall, 2.5, 0.2), setMat({ color: "#d8d0dc" }), 0.006); gal.position.set(0, 1.25, zBack + 0.2); group.add(gal);
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.1), toonMat({ color: "#5a3a6a" })); curtain.position.set(0, 1.05, zBack + 0.32); group.add(curtain);
  const front = inkd(mbox(2 * K.wall, 2.5, 0.2), setMat({ color: "#d8d0dc" }), 0.006); front.position.set(0, 1.25, zFront); group.add(front);

  const backMat = new THREE.MeshBasicMaterial({ color: "#ffffff", side: THREE.BackSide, fog: false });
  const backdrop = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 40, 32, 1, true), backMat); backdrop.position.set(0, 1.6, (zFront + zBack) / 2); group.add(backdrop);
  const view = (t: THREE.Texture) => { backMat.map = t; backMat.needsUpdate = true; };

  const shafts: THREE.Mesh[] = [];
  const shM = new THREE.MeshBasicMaterial({ color: "#ffd890", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (let r = 0; r < K.rows; r++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 3.6), shM); s.position.set(K.wall - 1.6, 1.0, -r * K.pitch + 0.25); s.rotation.set(0, 0, 1.05); group.add(s); shafts.push(s); }
  const seatColor = (c: string, c2?: string) => { seatMats[0].map = seatTex(c); seatMats[0].needsUpdate = true; if (c2) seatMats[1].color.set(c2); };
  void clamp;
  return { group, backdrop, backMat, view, seatMats, shafts, grille, wallMat, trays, seatColor };
};

export const cabinView = (kind: "gold" | "airport" | "sunset" | "fire" | "lilac" | "night", seed = 1) => paintTex(2048, 1024, (g) => {
  const pal = { gold: ["#f4c46a", "#ffe4a8", "#b89a5a"], airport: ["#5a9ae0", "#c8e2f4", "#7aa04a"], sunset: ["#e86a8a", "#ffb478", "#8a6a8a"], fire: ["#f4c46a", "#ffe4a8", "#6a6460"], lilac: ["#c8a8e8", "#f0dcf8", "#a890c0"], night: ["#1a2240", "#3a4a70", "#1a1a24"] }[kind];
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, pal[0]); gr.addColorStop(0.55, pal[1]); gr.addColorStop(0.56, pal[2]); gr.addColorStop(1, pal[2]); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  mottle(g, 2048, 1024, 300, seed, 0.06, 0.08, 60);
  for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(hash(i * 3 + seed) * 2048, 120 + hash(i * 7) * 300, 80 + hash(i) * 120, 20 + hash(i * 5) * 20, 0, 0, 7); g.fill(); }
  if (kind === "airport") {
    g.fillStyle = "#4e4c4a"; g.beginPath(); g.moveTo(300, 1024); g.lineTo(1700, 600); g.lineTo(1760, 620); g.lineTo(420, 1024); g.fill();
    g.strokeStyle = "#f2eee2"; g.lineWidth = 4; g.setLineDash([30, 24]); g.beginPath(); g.moveTo(360, 1024); g.lineTo(1730, 610); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 6; i++) { g.fillStyle = "#d4302a"; g.fillRect(700 + i * 120, 830 - i * 36, 22, 12); }
    g.fillStyle = "#e2dccc"; g.fillRect(1300, 560, 10, 60); g.fillStyle = "#2a4458"; g.fillRect(1292, 548, 26, 14);
  }
  if (kind === "fire") {
    g.fillStyle = "#d8d2c6"; g.beginPath(); g.ellipse(1024, 640, 300, 150, 0, 0, 7); g.fill(); g.strokeStyle = "#4a3525"; g.lineWidth = 8; g.stroke();
    g.fillStyle = "#26282a"; g.beginPath(); g.ellipse(1260, 640, 70, 130, 0, 0, 7); g.fill();
    for (let i = 0; i < 5; i++) { g.fillStyle = ["#ff8a1a", "#ffc040", "#ff5a10"][i % 3]; g.beginPath(); g.moveTo(900 + i * 50, 800); g.quadraticCurveTo(920 + i * 50, 700 - hash(i) * 60, 950 + i * 50, 800); g.fill(); }
  }
  if (kind === "sunset") { g.fillStyle = "#ffe0a0"; g.beginPath(); g.arc(1400, 520, 70, 0, 7); g.fill(); g.fillStyle = "#d8d2c6"; g.beginPath(); g.moveTo(200, 700); g.lineTo(1100, 640); g.lineTo(1150, 670); g.lineTo(200, 760); g.fill(); g.fillStyle = "#c8c2b6"; g.beginPath(); g.ellipse(700, 740, 160, 70, 0, 0, 7); g.fill(); }
  if (kind === "night") for (let i = 0; i < 300; i++) { g.fillStyle = "#ffb04a"; g.fillRect(hash(i * 3) * 2048, 600 + hash(i * 7) * 400, 4, 3); }
});
