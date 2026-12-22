import * as THREE from "three";
import { V3, hash, clamp, lerp } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, grain, signTex, letters } from "./canvas";
import { mbox } from "./vehicle";
import { cottonwoods } from "./plains";
import { glowSprite } from "./props";
import { puffTex } from "./weather";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);
const sm = (c: string) => setMat({ color: c });

export const AIRFIELD = { rwW: 46, rwLen: 3400, cross: 420, taxiX: -170, towerAt: [-230, 0, 300] as V3, stationAt: [-120, 0, 150] as V3 };

const asphaltTex = (seed = 1) => paintTex(512, 512, (g) => {
  g.fillStyle = "#4e4c4a"; g.fillRect(0, 0, 512, 512);
  mottle(g, 512, 512, 900, seed, 0.16, 0.06, 26, "20,18,16", "160,154,146");
  grain(g, 512, 512, 5000, seed + 3, ["rgba(20,18,16,0.5)", "rgba(190,184,176,0.35)"], 1.6);

  for (let i = 0; i < 26; i++) { const x = 150 + hash(i * 3 + seed) * 210; g.fillStyle = `rgba(16,14,12,${0.12 + hash(i) * 0.14})`; g.fillRect(x, 0, 4 + hash(i * 7) * 14, 512); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(30,26,22,0.5)"; g.lineWidth = 2; g.beginPath(); let x = hash(i * 9) * 512, y = hash(i * 5) * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (hash(i * 11 + k) - 0.5) * 60; y += 20 + hash(k + i) * 30; g.lineTo(x, y); } g.stroke(); }
}, [1, 1]);

const runwayPaintTex = () => paintTex(256, 512, (g) => {
  g.clearRect(0, 0, 256, 512);
  g.fillStyle = "rgba(244,240,228,0.92)"; g.fillRect(6, 0, 8, 512); g.fillRect(242, 0, 8, 512);
  g.fillRect(124, 0, 8, 306);
  mottle(g, 256, 512, 200, 4, 0.0, 0.0, 6);
});
const grassTex = (seed = 1, base = "#7aa84a") => paintTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  mottle(g, 512, 512, 500, seed, 0.12, 0.08, 40, "40,70,20", "220,240,160");
  strokes(g, 512, 512, 1400, seed + 1, "rgba(200,230,130,0.3)", 10, 2.5, -1.5, 0.6);
  strokes(g, 512, 512, 1200, seed + 2, "rgba(40,80,26,0.3)", 9, 2.5, -1.6, 0.6);
}, [1, 1]);
const fieldsTex = () => paintTex(2048, 2048, (g) => {
  const cols = ["#8ab04e", "#a8b858", "#c8b464", "#6e9a44", "#b8a058", "#9ab454", "#d0c070", "#7aa04a"];
  for (let i = 0; i < 18; i++) for (let j = 0; j < 18; j++) { g.fillStyle = cols[Math.floor(hash(i * 31 + j * 7) * cols.length)]; g.fillRect(i * 114, j * 114, 114, 114); }
  for (let i = 0; i < 18; i++) { g.strokeStyle = "rgba(70,90,40,0.5)"; g.lineWidth = 6; g.beginPath(); g.moveTo(i * 114, 0); g.lineTo(i * 114, 2048); g.moveTo(0, i * 114); g.lineTo(2048, i * 114); g.stroke(); }
  mottle(g, 2048, 2048, 1400, 5, 0.12, 0.08, 60, "50,60,30", "240,240,200");
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(60,90,40,0.6)"; g.beginPath(); g.arc(hash(i * 3) * 2048, hash(i * 7) * 2048, 20 + hash(i) * 40, 0, 7); g.fill(); }
});

export type AirfieldRig = {
  group: THREE.Group; tower: THREE.Group; clock: (hands: number) => void; station: THREE.Group; stationDoors: THREE.Mesh[]; hangars: THREE.Group;
  edgeLights: THREE.InstancedMesh; lightsOn: (k: number) => void; grassMat: THREE.MeshToonMaterial; asphaltMats: THREE.MeshToonMaterial[]; far: THREE.Group; terminal: THREE.Group; windowsMat: THREE.MeshBasicMaterial;
};
export const airfield = (): AirfieldRig => {
  const F = AIRFIELD, group = new THREE.Group();

  const gt = grassTex(1); gt.repeat.set(160, 160);
  const grassMat = setMat({ map: gt }) as THREE.MeshToonMaterial;
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), grassMat); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; group.add(grass);
  const ft = fieldsTex(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(6, 6);
  const fields = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), setMat({ map: ft })); fields.rotation.x = -Math.PI / 2; fields.position.y = -0.3; group.add(fields);

  const asphaltMats: THREE.MeshToonMaterial[] = [];
  const strip = (w: number, len: number, at: V3, ry: number, paint: boolean, rep: number) => {
    const at1 = asphaltTex(3); at1.repeat.set(w / 24, len / 24);
    const m = setMat({ map: at1 }) as THREE.MeshToonMaterial; asphaltMats.push(m);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, len), m); s.rotation.set(-Math.PI / 2, 0, ry); s.position.set(at[0], 0.02 + at[1], at[2]); s.receiveShadow = true; group.add(s);
    if (paint) { const pt = runwayPaintTex(); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(1, len / rep);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshToonMaterial({ map: pt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); p.rotation.set(-Math.PI / 2, 0, ry); p.position.set(at[0], 0.04 + at[1], at[2]); p.receiveShadow = true; group.add(p); }
    return s;
  };
  strip(F.rwW, F.rwLen, [0, 0, 0], 0, true, 50);
  strip(F.rwW, F.rwLen, [0, 0.005, F.cross], Math.PI / 2, true, 50);
  strip(22, F.rwLen * 0.8, [F.taxiX, 0, 0], 0, false, 50);
  for (const z of [-400, 0, 400]) strip(18, Math.abs(F.taxiX) - F.rwW / 2 + 4, [F.taxiX / 2, 0.003, z], Math.PI / 2, false, 50);

  { const pk = new THREE.MeshToonMaterial({ color: "#f2eee2" });
    for (const zEnd of [-F.rwLen / 2 + 30, F.rwLen / 2 - 30]) for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 30), pk); b.rotation.x = -Math.PI / 2; b.position.set(-19 + i * 3.45, 0.05, zEnd); group.add(b); } }

  const pts: V3[] = [];
  for (let z = -F.rwLen / 2; z <= F.rwLen / 2; z += 60) for (const sd of [-1, 1]) pts.push([sd * (F.rwW / 2 + 1.5), 0.35, z]);
  for (let x = -F.rwLen / 2; x <= F.rwLen / 2; x += 60) for (const sd of [-1, 1]) if (Math.abs(x) > F.rwW) pts.push([x, 0.35, F.cross + sd * (F.rwW / 2 + 1.5)]);
  const elGeo = new THREE.CylinderGeometry(0.22, 0.28, 0.7, 8);
  const elMat = new THREE.MeshBasicMaterial({ color: "#f8f0d0" });
  const edgeLights = new THREE.InstancedMesh(elGeo, elMat, pts.length);
  pts.forEach((p, i) => edgeLights.setMatrixAt(i, new THREE.Matrix4().makeTranslation(...p)));
  group.add(edgeLights);
  const lightsOn = (k: number) => elMat.color.set(new THREE.Color("#8a8678").lerp(new THREE.Color("#fff2c0"), k));

  const tower = new THREE.Group(); tower.position.set(...F.towerAt); group.add(tower);
  { const conc = sm("#e2dccc");
    const shaft = inkd(new THREE.CylinderGeometry(3.2, 4.2, 34, 16), conc, 0.06); shaft.position.y = 17; tower.add(shaft);
    const cab = inkd(new THREE.CylinderGeometry(7.2, 6.2, 5.5, 8), toonMat({ color: "#2a4458" }), 0.06); cab.position.y = 37; tower.add(cab);
    const band = inkd(new THREE.CylinderGeometry(7.4, 7.4, 0.8, 8), conc, 0.04); band.position.y = 34.2; tower.add(band);
    const roof = inkd(new THREE.CylinderGeometry(7.8, 7.6, 1.0, 8), conc, 0.05); roof.position.y = 40.2; tower.add(roof);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8, 6), toonMat({ color: "#c84a3a" })); ant.position.y = 44.5; tower.add(ant);
    const bea = glowSprite("#ff4a3a", 2.4); bea.position.y = 48.6; tower.add(bea);
  }
  const clockG = new THREE.Group(); clockG.position.set(4.3, 24, 0); clockG.rotation.y = Math.PI / 2; tower.add(clockG);
  const hands: THREE.Mesh[] = [];
  { const face = inkd(new THREE.CylinderGeometry(3.2, 3.2, 0.3, 32), toonMat({ color: "#f6f0e0" }), 0.04); face.rotation.x = Math.PI / 2; clockG.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.2, 8, 40), toonMat({ color: "#3a3430" })); clockG.add(rim);
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.05), toonMat({ color: "#2b2420" })); const a = (i / 12) * Math.PI * 2; t.position.set(Math.sin(a) * 2.6, Math.cos(a) * 2.6, 0.18); t.rotation.z = -a; clockG.add(t); }
    for (const [L, w] of [[2.4, 0.18], [1.6, 0.26]] as const) { const h = new THREE.Mesh(new THREE.BoxGeometry(w, L, 0.06), toonMat({ color: "#2b2420" })); h.geometry.translate(0, L / 2, 0); h.position.z = 0.22; clockG.add(h); hands.push(h); } }
  const clock = (k: number) => { hands[0].rotation.z = -k * Math.PI * 2; hands[1].rotation.z = -k * Math.PI * 2 / 12 - 1.2; };
  clock(0.25);

  const station = new THREE.Group(); station.position.set(...F.stationAt); group.add(station);
  const stationDoors: THREE.Mesh[] = [];
  { const wallT = paintTex(512, 256, (g) => { g.fillStyle = "#d8cdb8"; g.fillRect(0, 0, 512, 256); for (let y = 0; y < 256; y += 16) for (let x = (y / 16) % 2 ? 0 : 16; x < 512; x += 32) { g.strokeStyle = "rgba(120,96,70,0.35)"; g.lineWidth = 2; g.strokeRect(x, y, 32, 16); } mottle(g, 512, 256, 120, 3, 0.08, 0.05, 14); });
    const body = inkd(mbox(14, 9, 34), toonMat({ map: wallT }), 0.04); body.position.set(0, 4.5, 0); station.add(body);
    const roof = inkd(mbox(15, 0.8, 35), sm("#7a3a2e"), 0.03); roof.position.set(0, 9.3, 0); station.add(roof);
    const doorT = paintTex(256, 256, (g) => { g.fillStyle = "#c8322a"; g.fillRect(0, 0, 256, 256); for (let y = 8; y < 256; y += 20) { g.fillStyle = "rgba(60,10,8,0.35)"; g.fillRect(0, y, 256, 4); g.fillStyle = "rgba(255,220,200,0.18)"; g.fillRect(0, y + 4, 256, 3); } mottle(g, 256, 256, 80, 5, 0.1, 0.05, 10); });
    for (let i = 0; i < 3; i++) {
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 6.6), toonMat({ color: "#2a2422" })); hole.rotation.y = Math.PI / 2; hole.position.set(7.02, 3.3, -10.5 + i * 10.5); station.add(hole);
      const d = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 6.4), toonMat({ map: doorT })); d.rotation.y = Math.PI / 2; d.position.set(7.06, 3.3, -10.5 + i * 10.5); d.userData.y0 = 3.3; station.add(d); stationDoors.push(d);
      const lamp = glowSprite("#ffb050", 2.0); lamp.position.set(7.6, 7.6, -10.5 + i * 10.5); station.add(lamp); lamp.userData.sodium = true;
    }
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), setMat({ color: "#8a8680" })); apron.rotation.x = -Math.PI / 2; apron.position.set(26, 0.015, 0); apron.receiveShadow = true; station.add(apron);
  }

  const hangars = new THREE.Group(); group.add(hangars);
  { const cols = ["#c8ccd0", "#d6d0c4", "#b8c0c8", "#d0ccc0", "#c4c8ce"];
    for (let i = 0; i < 5; i++) {
      const h = new THREE.Group(); h.position.set(200, 0, -360 + i * 150); hangars.add(h);
      const b = inkd(mbox(40, 14, 60), sm(cols[i]), 0.06); b.position.y = 7; h.add(b);
      const r = inkd(new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), sm("#8a9298"), 0.06); r.scale.set(40, 9, 30); r.position.y = 14; h.add(r);
      const door = new THREE.Mesh(new THREE.PlaneGeometry(52, 12), toonMat({ color: "#6a7480" })); door.position.set(-20.05, 6.2, 0); door.rotation.y = -Math.PI / 2; h.add(door);
    }
  }
  const terminal = new THREE.Group(); terminal.position.set(-300, 0, -120); group.add(terminal);
  const windowsMat = new THREE.MeshBasicMaterial({ color: "#3a5a74" });
  { const b = inkd(mbox(60, 16, 260), sm("#d8d2c4"), 0.06); b.position.y = 8; terminal.add(b);
    const glassB = new THREE.Mesh(new THREE.PlaneGeometry(258, 6), windowsMat); glassB.rotation.y = Math.PI / 2; glassB.position.set(30.1, 9, 0); terminal.add(glassB);
    const rf = inkd(mbox(64, 1.4, 264), sm("#8a8e94"), 0.05); rf.position.y = 16.6; terminal.add(rf); }

  const far = new THREE.Group(); group.add(far);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + hash(i) * 0.1, R = 760 + hash(i * 3) * 220; const t = cottonwoods(5 + Math.floor(hash(i * 5) * 4), i + 3, 1.3); t.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); t.rotation.y = a + Math.PI / 2; far.add(t); }
  { const town = new THREE.Group(); far.add(town); const tc = ["#e8dcc4", "#d4dce4", "#ecd8cc", "#d8e4d0", "#e4e0d8"], rc = ["#9a5a42", "#6a6a74", "#8a4e3e", "#5a6a7a"];
    for (let i = 0; i < 90; i++) { const a = -0.9 + hash(i * 3) * 1.8, R = 1500 + hash(i * 7) * 900, h = 8 + hash(i * 11) * (hash(i) > 0.85 ? 50 : 14), w = 14 + hash(i * 13) * 20;
      const b = new THREE.Mesh(mbox(w, h, w), toonMat({ color: tc[i % 5] })); b.position.set(Math.sin(a) * R, h / 2, Math.cos(a) * R); town.add(b);
      const r = new THREE.Mesh(new THREE.ConeGeometry(w * 0.75, w * 0.35, 4), toonMat({ color: rc[i % 4] })); r.position.set(b.position.x, h + w * 0.17, b.position.z); r.rotation.y = Math.PI / 4; town.add(r); }
    const church = inkd(new THREE.ConeGeometry(8, 40, 4), sm("#b8b0a4"), 0.1); church.position.set(-500, 34, 1900); far.add(church);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, R = 5200 + hash(i) * 1600; const h = new THREE.Mesh(new THREE.SphereGeometry(900 + hash(i * 3) * 700, 16, 8), toonMat({ color: i % 2 ? "#7e9a7a" : "#8aa486" })); h.scale.set(1.6, 0.16 + hash(i * 5) * 0.12, 1); h.position.set(Math.sin(a) * R, -20, Math.cos(a) * R); far.add(h); } }
  return { group, tower, clock, station, stationDoors, hangars, edgeLights, lightsOn, grassMat, asphaltMats, far, terminal, windowsMat };
};

export type FireTruckRig = { root: THREE.Group; turret: THREE.Group; barrel: THREE.Group; nozzle: THREE.Object3D; beacons: THREE.Sprite[]; wheels: THREE.Group[]; cab: THREE.Mesh };
export const fireTruck = (sign?: string[]): FireTruckRig => {
  const root = new THREE.Group(), red = setMat({ color: "#d4302a" }), white = toonMat({ color: "#f2eee6" }), chrome = toonMat({ color: "#d6dade" }), dark = toonMat({ color: "#26282a" });
  const bodyT = paintTex(1024, 256, (g) => {
    g.fillStyle = "#d4302a"; g.fillRect(0, 0, 1024, 256); mottle(g, 1024, 256, 200, 7, 0.1, 0.06, 18);
    for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(90,12,10,0.28)"; g.fillRect(40 + i * 240, 30, 200, 150); for (let y = 36; y < 176; y += 14) { g.fillStyle = "rgba(255,210,200,0.2)"; g.fillRect(44 + i * 240, y, 192, 3); } }
    g.fillStyle = "#f2eee6"; g.fillRect(0, 196, 1024, 22); g.fillStyle = "#e8c81e"; g.fillRect(0, 218, 1024, 10);
  });
  const body = inkd(mbox(3.0, 2.9, 7.4), toonMat({ map: bodyT }), 0.02); body.position.set(0, 2.3, -1.3); root.add(body);
  const cab = inkd(mbox(3.0, 2.5, 2.6), red, 0.02); cab.position.set(0, 2.1, 3.4); root.add(cab);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), toonMat({ color: "#3a4a58" })); ws.position.set(0, 2.75, 4.71); root.add(ws);
  for (const sd of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), toonMat({ color: "#3a4a58" })); sw.position.set(sd * 1.51, 2.8, 3.5); sw.rotation.y = sd * Math.PI / 2; root.add(sw); }
  const bump = inkd(mbox(3.1, 0.45, 0.4), chrome, 0.01); bump.position.set(0, 0.85, 4.8); root.add(bump);
  const grille = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.7), toonMat({ color: "#2a2a2c" })); grille.position.set(0, 1.55, 4.71); root.add(grille);
  for (const sd of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: "#fff4c8" })); hl.position.set(sd * 1.15, 1.55, 4.72); root.add(hl); }
  const stripe = new THREE.Mesh(mbox(3.04, 0.22, 2.62), white); stripe.position.set(0, 1.45, 3.4); root.add(stripe);

  const turret = new THREE.Group(); turret.position.set(0, 3.45, 3.2); root.add(turret);
  const tb = inkd(new THREE.CylinderGeometry(0.4, 0.5, 0.4, 12), chrome, 0.01); tb.position.y = 0.2; turret.add(tb);
  const barrel = new THREE.Group(); barrel.position.y = 0.45; turret.add(barrel);
  const bm = inkd(new THREE.CylinderGeometry(0.14, 0.2, 1.8, 10), chrome, 0.01); bm.rotation.x = Math.PI / 2; bm.position.z = 0.9; barrel.add(bm);
  const nozzle = new THREE.Object3D(); nozzle.position.z = 1.85; barrel.add(nozzle);

  const beacons: THREE.Sprite[] = [];
  for (const sd of [-1, 1]) { const b = inkd(new THREE.BoxGeometry(0.5, 0.25, 0.3), new THREE.MeshBasicMaterial({ color: "#ff5a3a" }), 0.006); b.position.set(sd * 1.0, 3.45, 4.2); root.add(b); const s = glowSprite(sd > 0 ? "#ff3a2a" : "#ff8a2a", 1.8); s.position.set(sd * 1.0, 3.6, 4.3); root.add(s); beacons.push(s); }

  const wheels: THREE.Group[] = [];
  for (const z of [3.3, -0.8, -2.8]) for (const sd of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sd * 1.35, 0.68, z); root.add(g); wheels.push(g);
    const t = inkd(new THREE.CylinderGeometry(0.68, 0.68, 0.5, 18), dark, 0.012); t.rotation.z = Math.PI / 2; g.add(t);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.52, 12), chrome); h.rotation.z = Math.PI / 2; g.add(h);
  }
  if (sign) {
    const st = signTex(sign, 5.6, 1.6, { kind: "board", bg: "#f4ecd6", fg: "#c8261e", border: "#2b1a14", seed: 21 });
    const sgn = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.6), new THREE.MeshBasicMaterial({ map: st })); sgn.position.set(1.53, 2.55, -1.3); sgn.rotation.y = Math.PI / 2; root.add(sgn);
    const sgn2 = sgn.clone(); sgn2.position.x = -1.53; sgn2.rotation.y = -Math.PI / 2; root.add(sgn2);
  }
  return { root, turret, barrel, nozzle, beacons, wheels, cab };
};

export const truckBeacons = (T: FireTruckRig, f: number, k = 1, seed = 0) => T.beacons.forEach((b, i) => { const on = Math.floor((f + seed * 3 + i * 4) / 4) % 2 === 0; b.visible = k > 0; b.material.opacity = on ? k : 0.15 * k; });

const foamTex = () => paintTex(512, 512, (g) => {
  g.fillStyle = "#f2e8cc"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { const x = hash(i * 1.3) * 512, y = hash(i * 2.9) * 512, r = 3 + hash(i * 4.1) * 16; g.fillStyle = hash(i) > 0.5 ? "rgba(255,252,240,0.8)" : "rgba(200,184,150,0.35)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = "rgba(170,150,120,0.35)"; g.lineWidth = 1.5; g.stroke(); }
}, [1, 1]);
export type FoamCarpetRig = { mesh: THREE.Mesh; reveal: (k: number) => void; rows: number };

export const foamCarpet = (w = 15, len = 520, z0 = -80): FoamCarpetRig => {
  const cols = 30, rows = 520;
  const g = new THREE.PlaneGeometry(w, len, cols, rows);
  const p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), e = 1 - Math.pow(Math.abs(x) / (w / 2), 3);
    const n = 0.55 * Math.sin(y * 0.9 + x * 0.6) * Math.sin(x * 1.3 - y * 0.4) + 0.3 * Math.sin(y * 2.3 + x * 2.9) + 0.25 * hash(i * 0.37);
    p.setZ(i, Math.max(0, e) * (0.35 + 0.22 * n));
  }
  g.computeVertexNormals();
  const t = foamTex(); t.repeat.set(w / 6, len / 6);
  const mesh = new THREE.Mesh(g, toonMat({ map: t, color: "#fff6e4" }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(0, 0.03, z0 + len / 2); mesh.receiveShadow = true; mesh.castShadow = false;
  const reveal = (k: number) => {
    const r = Math.round(clamp(k) * rows); mesh.visible = r > 0;

    g.setDrawRange(0, r * cols * 6);
  };
  reveal(1);
  return { mesh, reveal, rows };
};
export type BlobRopeRig = { mesh: THREE.InstancedMesh; update: (t: number, from: THREE.Vector3, to: THREE.Vector3, arc: number, on?: number, size?: number) => void };

export const foamRope = (n = 40, seed = 1, col = "#f6ecd2"): BlobRopeRig => {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), toonMat({ color: col }), n);
  mesh.frustumCulled = false; mesh.castShadow = true;
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  const update = (t: number, from: THREE.Vector3, to: THREE.Vector3, arc: number, on = 1, size = 0.55) => {
    mesh.visible = on > 0;
    for (let i = 0; i < n; i++) {
      const u = ((i / n) + t * 0.9 + hash(i * 3.1 + seed) * 0.02) % 1;
      const reach = clamp(on);
      const uu = u * reach;
      P.copy(from).lerp(to, uu); P.y += arc * 4 * uu * (1 - uu);
      P.x += (hash(i * 5.3 + seed) - 0.5) * 0.5 * uu; P.z += (hash(i * 7.7 + seed) - 0.5) * 0.5 * uu;
      const s = size * (0.6 + 0.9 * uu) * (0.7 + 0.6 * hash(i * 9.1 + seed));
      S.set(s * 1.2, s, s * 1.1); Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i); M.compose(P, Q, S); mesh.setMatrixAt(i, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  mesh.visible = false;
  return { mesh, update };
};

export type SparksRig = { mesh: THREE.InstancedMesh; update: (t: number, at: THREE.Vector3 | V3, dir: V3, o?: { spread?: number; speed?: number; life?: number; on?: number; g?: number; len?: number; size?: number; drift?: V3 }) => void };

export const sparks = (n = 80, seed = 1, cols = ["#fff2a0", "#ffc040", "#ff8a1a", "#ffe070"]): SparksRig => {
  const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0, -0.5);
  const mat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.frustumCulled = false; mesh.castShadow = false; mesh.renderOrder = 7;
  for (let i = 0; i < n; i++) mesh.setColorAt(i, new THREE.Color(cols[i % cols.length]));
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Vv = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  const update: SparksRig["update"] = (t, at, dir, o = {}) => {
    const on = o.on ?? 1; mesh.visible = on > 0;
    if (!mesh.visible) return;
    const life = o.life ?? 0.5, sp = o.speed ?? 9, spread = o.spread ?? 0.45, g = o.g ?? 9.8, len = o.len ?? 0.06, size = o.size ?? 0.035;
    const d = new THREE.Vector3(...dir).normalize(), up = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const a = new THREE.Vector3().crossVectors(d, up).normalize(), b = new THREE.Vector3().crossVectors(d, a).normalize();
    const base = at instanceof THREE.Vector3 ? at : new THREE.Vector3(...at);
    const drift = o.drift ? new THREE.Vector3(...o.drift) : null;
    for (let i = 0; i < n; i++) {
      const ph = hash(i * 1.71 + seed) * life, age = (t + ph) % life;
      const visible = hash(i * 9.3 + seed) < on;
      const th = (hash(i * 1.3 + seed) - 0.5) * 2 * spread, pp = (hash(i * 2.9 + seed) - 0.5) * 2 * spread;
      Vv.copy(d).addScaledVector(a, Math.tan(th)).addScaledVector(b, Math.tan(pp)).normalize().multiplyScalar(sp * (0.5 + 0.8 * hash(i * 4.7 + seed)));
      P.copy(base).addScaledVector(Vv, age); P.y -= 0.5 * g * age * age;
      if (drift) P.addScaledVector(drift, age);
      const vel = Vv.clone(); vel.y -= g * age; if (drift) vel.add(drift);
      const speed = vel.length(); Q.setFromUnitVectors(Z, vel.normalize());
      const k = visible ? 1 - (age / life) ** 2 : 0;
      S.set(size * k * 1.4, size * k * 1.4, Math.max(0.001, len * speed * 0.5 + size) * k); M.compose(P, Q, S); mesh.setMatrixAt(i, M);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  mesh.visible = false;
  return { mesh, update };
};
export type SmokeRig = { group: THREE.Group; update: (t: number, at: THREE.Vector3 | V3, o?: { dir?: V3; speed?: number; life?: number; size?: number; on?: number; grow?: number; frozen?: boolean }) => void };

export const smokePuffs = (n = 10, seed = 1, fill = "#8a8682", rim = "#4a4440"): SmokeRig => {
  const group = new THREE.Group();
  const tex = puffTex(fill, rim, "rgba(255,250,240,0.3)", seed);
  const sp: THREE.Sprite[] = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); s.material.rotation = hash(i * 3 + seed) * 6; s.renderOrder = 4; group.add(s); sp.push(s); }
  const update: SmokeRig["update"] = (t, at, o = {}) => {
    const on = o.on ?? 1; group.visible = on > 0; if (!group.visible) return;
    const life = o.life ?? 1.2, dir = new THREE.Vector3(...(o.dir ?? [0, 0.6, -1])), speed = o.speed ?? 4, size = o.size ?? 1.6;
    const base = at instanceof THREE.Vector3 ? at : new THREE.Vector3(...at);
    sp.forEach((s, i) => {
      const age = (t + hash(i * 1.9 + seed) * life) % life, k = age / life;
      s.position.copy(base).addScaledVector(dir, age * speed * (0.7 + 0.6 * hash(i * 2.3 + seed))).add(new THREE.Vector3((hash(i * 5.1 + seed) - 0.5) * 1.5 * k, (hash(i * 6.7 + seed)) * 1.2 * k, (hash(i * 8.3 + seed) - 0.5) * 1.5 * k));
      const sc = size * (0.4 + (o.grow ?? 1.6) * k); s.scale.set(sc, sc, 1); s.material.opacity = (1 - k * k) * on;
    });
  };
  group.visible = false;
  return { group, update };
};

const yellow = () => setMat({ color: "#f2bc1e" });
export type CraneRig = { root: THREE.Group; boom: THREE.Group; tip: THREE.Object3D; cable: THREE.Mesh; hook: THREE.Mesh; set: (boomPitch: number, slew: number, cableTo?: THREE.Vector3) => void };
export const mobileCrane = (): CraneRig => {
  const root = new THREE.Group(), Y = yellow(), dark = toonMat({ color: "#2a2826" }), grey = toonMat({ color: "#8a8a86" });
  const chassis = inkd(mbox(3.4, 1.6, 12), Y, 0.02); chassis.position.y = 1.8; root.add(chassis);
  const cab = inkd(mbox(3.0, 2.2, 2.4), Y, 0.02); cab.position.set(0, 3.0, 5.2); root.add(cab);
  const cw = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), toonMat({ color: "#3a4a58" })); cw.position.set(0, 3.4, 6.41); root.add(cw);
  for (const z of [-4.4, -2.2, 2.6, 4.6]) for (const sd of [-1, 1]) { const w = inkd(new THREE.CylinderGeometry(0.8, 0.8, 0.6, 16), dark, 0.012); w.rotation.z = Math.PI / 2; w.position.set(sd * 1.6, 0.8, z); root.add(w); }
  for (const [z, sd] of [[-5, -1], [-5, 1], [4, -1], [4, 1]] as const) { const o = inkd(mbox(3.0, 0.3, 0.4), grey, 0.008); o.position.set(sd * 2.6, 1.2, z); root.add(o); const pad = inkd(mbox(0.9, 0.2, 0.9), dark, 0.006); pad.position.set(sd * 4.0, 0.1, z); root.add(pad); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 6), grey); leg.position.set(sd * 4.0, 0.7, z); root.add(leg); }
  const slewG = new THREE.Group(); slewG.position.set(0, 2.9, -2); root.add(slewG);
  const house = inkd(mbox(3.0, 1.8, 4.0), Y, 0.02); house.position.y = 0.6; slewG.add(house);
  const boom = new THREE.Group(); boom.position.set(0, 1.4, 1.2); slewG.add(boom);
  const L = 26;
  const bm = inkd(mbox(1.0, 1.1, L), Y, 0.02); bm.position.z = L / 2; boom.add(bm);
  const tip = new THREE.Object3D(); tip.position.set(0, 0, L); boom.add(tip);
  const sheave = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.6, 14), grey); sheave.rotation.z = Math.PI / 2; tip.add(sheave);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), dark); root.add(cable);
  const hook = inkd(new THREE.TorusGeometry(0.4, 0.12, 8, 16, Math.PI * 1.4), grey, 0.008); root.add(hook);
  const set = (pitch: number, slew: number, cableTo?: THREE.Vector3) => {
    slewG.rotation.y = slew; boom.rotation.x = -pitch;
    root.updateMatrixWorld(true);
    const tp = tip.getWorldPosition(new THREE.Vector3()), end = cableTo ? cableTo.clone() : tp.clone().add(new THREE.Vector3(0, -8, 0));
    const lp = root.worldToLocal(tp.clone()), le = root.worldToLocal(end.clone());
    cable.position.copy(lp).lerp(le, 0.5); cable.scale.set(1, lp.distanceTo(le), 1); cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lp.clone().sub(le).normalize());
    hook.position.copy(le);
  };
  set(0.75, 0);
  return { root, boom, tip, cable, hook, set };
};
export const airbag = (text?: string[]) => {
  const root = new THREE.Group();
  const tex = paintTex(1024, 512, (g) => { g.fillStyle = "#f4c41e"; g.fillRect(0, 0, 1024, 512); mottle(g, 1024, 512, 200, 4, 0.12, 0.08, 30); for (const y of [60, 452]) { g.fillStyle = "rgba(120,80,10,0.4)"; g.fillRect(0, y, 1024, 10); } if (text) text.forEach((l, i) => letters(g, l, 512, 220 + i * 120, 120, "#2b1a14", { seed: 7 + i })); });
  const geo = new THREE.CylinderGeometry(1.4, 1.4, 3.2, 28, 4); geo.rotateZ(Math.PI / 2);
  const m = inkd(geo, toonMat({ map: tex }), 0.016); root.add(m);
  return root;
};
export const floodTower = () => {
  const root = new THREE.Group(), grey = sm("#8e9296");
  const pole = inkd(new THREE.CylinderGeometry(0.35, 0.6, 22, 8), grey, 0.03); pole.position.y = 11; root.add(pole);
  const head = inkd(mbox(5, 2.4, 0.6), toonMat({ color: "#3a3c40" }), 0.02); head.position.set(0, 22.5, 0.4); root.add(head);
  const glows: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i++) { const lm = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), new THREE.MeshBasicMaterial({ color: "#fff0c0" })); lm.position.set(-1.6 + (i % 3) * 1.6, 23.0 - Math.floor(i / 3) * 1.1, 0.72); root.add(lm); const s = glowSprite("#ffd890", 4.2); s.position.copy(lm.position).add(new THREE.Vector3(0, 0, 0.4)); root.add(s); glows.push(s); }
  root.userData.glows = glows;
  return root;
};
export const cone = () => { const g = new THREE.Group(); const c = inkd(new THREE.ConeGeometry(0.32, 0.9, 14), toonMat({ color: "#f06a1e" }), 0.006); c.position.y = 0.45; g.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.16, 14), toonMat({ color: "#f4f0e6" })); b.position.y = 0.48; g.add(b); const base = inkd(mbox(0.7, 0.06, 0.7), toonMat({ color: "#2a2826" }), 0.004); base.position.y = 0.03; g.add(base); return g; };
export const wrench = (len = 2.0) => {
  const sh = new THREE.Shape(); const w = len * 0.06, hr = len * 0.13;
  sh.moveTo(-w, 0); sh.lineTo(w, 0); sh.lineTo(w, len - hr); sh.absarc(0, len - hr * 0.6, hr, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6, false); sh.lineTo(-w, len - hr);
  const g = new THREE.ExtrudeGeometry(sh, { depth: len * 0.04, bevelEnabled: false }); g.translate(0, -len / 2, -len * 0.02);
  return inkd(g, toonMat({ color: "#b8bcc0" }), 0.01);
};
export const pallet = (text: string[]) => {
  const g = new THREE.Group();
  const base = inkd(mbox(1.6, 0.18, 1.2), toonMat({ color: "#b48a54" }), 0.006); base.position.y = 0.09; g.add(base);
  const box = inkd(mbox(1.4, 1.1, 1.0), toonMat({ map: signTex(text, 1.4, 1.1, { kind: "cardboard", fg: "#2a2018", border: null, seed: 31 }) }), 0.008); box.position.y = 0.75; g.add(box);
  return g;
};
export const jackStand = () => { const g = new THREE.Group(), Y = yellow(); const b = inkd(mbox(1.2, 0.5, 0.8), Y, 0.008); b.position.y = 0.25; g.add(b); const c = inkd(new THREE.CylinderGeometry(0.16, 0.18, 1.2, 10), toonMat({ color: "#c8c6c0" }), 0.006); c.position.y = 1.0; g.add(c); return g; };
export const weldingRig = () => { const g = new THREE.Group(); const b = inkd(mbox(1.0, 0.9, 0.7), toonMat({ color: "#2a6aa8" }), 0.008); b.position.y = 0.55; g.add(b); for (const x of [-0.25, 0.25]) { const c = inkd(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 12), toonMat({ color: x < 0 ? "#3a8a4a" : "#c83a2a" }), 0.006); c.position.set(x, 0.7, -0.55); g.add(c); } const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 10), toonMat({ color: "#2a2826" })); wh.rotation.z = Math.PI / 2; wh.position.set(0.55, 0.15, 0); g.add(wh); return g; };
