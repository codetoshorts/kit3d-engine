// The set pieces of "Last stop", all modelled and painted in code (no 3D files):
//   station()     a platform with a track pit, tiled walls, a tunnel mouth with a NO ENTRY sign, a station name   (used twice)
//   ghostStation() the closed station on the loop: a brick barrel vault, green arches, a skylight, chandeliers, a CITY HALL sign
//   loopMap()     the line as a toy map under a snowy city lid: the track loop, two platforms, a toy train, a glowing path
//   carousel()    a baggage-claim carousel: an oval belt of slats and suitcases
//   suitcase(), pigeon()
import * as THREE from "three";
import { V3, hash, kcanvas, toonMat, glowSprite, arrow } from "../../src/kit3d";
import { box, rod, inkd, tm, basic, paint, tmE } from "./wagon";

const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* ---------- painted textures ---------- */
const tileTex = (base: string, line: string, band?: string) => paint(512, 512, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 128) {
    const o = (y / 64) % 2 ? 64 : 0, k = hash(x * 7 + y * 3);
    c.fillStyle = `rgba(255,255,255,${0.12 + 0.18 * k})`; c.fillRect(x + o + 4, y + 4, 120, 56);
  }
  c.strokeStyle = line; c.lineWidth = 5;
  for (let y = 0; y <= 512; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
  for (let y = 0; y < 512; y += 64) for (let x = 0; x < 512; x += 128) { const o = (y / 64) % 2 ? 64 : 0; c.beginPath(); c.moveTo(x + o, y); c.lineTo(x + o, y + 64); c.stroke(); }
  if (band) { c.fillStyle = band; c.fillRect(0, 300, 512, 34); }
}, [1, 1]);
const brickTex = (base = "#46558a", mortar = "#2c3664") => paint(512, 512, (c) => {
  c.fillStyle = mortar; c.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = -64; x < 512; x += 64) {
    const o = (y / 32) % 2 ? 32 : 0, k = hash(x * 13 + y * 5 + 3);
    const r = parseInt(base.slice(1, 3), 16), g = parseInt(base.slice(3, 5), 16), b = parseInt(base.slice(5, 7), 16), d = (k - 0.5) * 34;
    c.fillStyle = `rgb(${r + d | 0},${g + d | 0},${b + d * 1.2 | 0})`; c.fillRect(x + o + 3, y + 3, 58, 26);
  }
  kcanvas.grain(c, 512, 512, 900, 5, ["rgba(255,255,255,0.12)", "rgba(10,10,30,0.2)"], 2);
}, [1, 1]);
const concreteTex = (base: string, seed = 2) => paint(512, 512, (c) => { c.fillStyle = base; c.fillRect(0, 0, 512, 512); kcanvas.grain(c, 512, 512, 2600, seed, ["rgba(255,255,255,0.22)", "rgba(30,30,40,0.3)"], 2.4); }, [1, 1]);
/** the yellow tactile strip at the platform edge: a field of bumps */
const bumpsTex = () => paint(256, 256, (c) => {
  c.fillStyle = "#f4c21c"; c.fillRect(0, 0, 256, 256);
  for (let y = 16; y < 256; y += 32) for (let x = 16; x < 256; x += 32) { c.fillStyle = "#d89a10"; c.beginPath(); c.arc(x + 2, y + 3, 10, 0, 7); c.fill(); c.fillStyle = "#ffe066"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
}, [1, 1]);
const plaque = (text: string, w: number, h: number, bg: string, fg: string, border: string, font = "900 #px Arial") => paint(w * 256, h * 256, (c) => {
  const W = w * 256, H = h * 256; c.fillStyle = border; c.fillRect(0, 0, W, H); c.fillStyle = bg; c.fillRect(H * 0.08, H * 0.08, W - H * 0.16, H - H * 0.16);
  c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; c.font = font.replace("#", String(Math.round(H * 0.5))); c.fillText(text, W / 2, H * 0.54, W * 0.86);
});

/* ---------- small props ---------- */
export const suitcase = (col = "#2fb0a8") => {
  const g = new THREE.Group(), body = tm(col), dark = tm("#1e5a5a");
  const b = box(g, 0.44, 0.62, 0.24, [0, 0.39, 0], body, 0.012);
  for (const x of [-0.12, 0.12]) box(g, 0.035, 0.6, 0.02, [x, 0.39, 0.125], dark, 0.004, false);
  rod(g, [-0.12, 0.7, -0.08], [-0.12, 1.02, -0.08], 0.012, tm("#8a96a8"), 0.004); rod(g, [0.12, 0.7, -0.08], [0.12, 1.02, -0.08], 0.012, tm("#8a96a8"), 0.004);
  rod(g, [-0.14, 1.02, -0.08], [0.14, 1.02, -0.08], 0.022, tm("#2a2a34"), 0.004);
  const st = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), basic("#fff4d8")); st.position.set(0, 0.42, 0.122); g.add(st);
  const st2 = new THREE.Mesh(new THREE.CircleGeometry(0.05, 3), basic("#e6a21e")); st2.position.set(0, 0.42, 0.124); g.add(st2);
  for (const x of [-0.17, 0.17]) { const w = inkd(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12), tm("#24242c"), 0.004); w.rotation.z = Math.PI / 2; w.position.set(x, 0.045, -0.07); g.add(w); }
  b.name = "body";
  return g;
};

/** a pigeon: blob body, round head, tail, beak, legs. pose(f, hop) bobs the head and hops */
export const pigeon = () => {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const grey = tm("#8e93a8"), dark = tm("#5a5f78"), neck = tmE("#5aa890", 0.2);
  const body = inkd(new THREE.SphereGeometry(0.12, 20, 14), grey, 0.008); body.scale.set(1.35, 0.95, 1); body.position.y = 0.16; g.add(body);
  const tail = inkd(new THREE.ConeGeometry(0.07, 0.18, 10), dark, 0.006); tail.rotation.z = Math.PI / 2 + 0.5; tail.position.set(-0.2, 0.2, 0); g.add(tail);
  const wing = inkd(new THREE.SphereGeometry(0.1, 16, 10), dark, 0.006); wing.scale.set(1.3, 0.6, 0.5); wing.position.set(-0.03, 0.18, 0.09); g.add(wing);
  const wing2 = wing.clone(); wing2.position.z = -0.09; g.add(wing2);
  const head = new THREE.Group(); head.position.set(0.13, 0.29, 0); g.add(head);
  const hd = inkd(new THREE.SphereGeometry(0.065, 16, 12), grey, 0.006); head.add(hd);
  const nk = inkd(new THREE.SphereGeometry(0.06, 14, 10), neck, 0.004); nk.position.set(-0.03, -0.06, 0); head.add(nk);
  const beak = inkd(new THREE.ConeGeometry(0.018, 0.06, 8), tm("#e8b04a"), 0.003); beak.rotation.z = -Math.PI / 2; beak.position.set(0.075, -0.005, 0); head.add(beak);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), basic("#f08a24")); e.position.set(0.035, 0.018, s * 0.055); head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 4), basic("#140a10")); p.position.set(0.045, 0.02, s * 0.064); head.add(p); }
  for (const s of [-1, 1]) rod(g, [0.01, 0.0, s * 0.04], [0.01, 0.09, s * 0.04], 0.009, tm("#d86a5a"), 0.002, false);
  const pose = (f: number, hop = 0) => { const k = (f % 10) / 10; head.position.x = 0.13 + 0.035 * Math.sin(k * Math.PI * 2); g.position.y = hop * 0.12 * Math.abs(Math.sin(f * 0.6)); };
  return { root, pose };
};

/* ---------- the station ---------- */
export const STN = { len: 34, platZ: [1.42, 4.8] as const, pitY: -1.05, farZ: -3.1, wallH: 4.2 };
/** one station: the car stands at x 0, z 0 (floor = platform level). Platform on +z, track pit below, far wall at -z. */
export const station = (name: string, o: { tiles?: string; band?: string; tunnelX?: number } = {}) => {
  const g = new THREE.Group(), L = STN.len, [z0, z1] = STN.platZ;
  const tiles = toonMat({ map: tileTex(o.tiles ?? "#ebe4d2", "rgba(140,130,120,0.55)") }); tiles.map!.repeat.set(0.7, 0.7);
  const floor = toonMat({ map: concreteTex("#a8a6a8") }); floor.map!.repeat.set(0.4, 0.4);
  // platform slab and its yellow tactile edge
  box(g, L, 0.3, z1 - z0, [0, -0.15, (z0 + z1) / 2], floor, 0.012);
  const bm = toonMat({ map: bumpsTex() }); bm.map!.repeat.set(2.5, 2.5);
  box(g, L, 0.02, 0.62, [0, 0.01, z0 + 0.33], bm, 0, false);
  box(g, L, 0.02, 0.06, [0, 0.012, z0 + 0.7], tm("#ffffff"), 0, false);
  box(g, L, Math.abs(STN.pitY) - 0.3, 0.1, [0, (STN.pitY - 0.3) / 2, z0 - 0.02], tm("#6a6670"), 0.01);
  // walls: behind the platform, beyond the tracks, and the ceiling
  box(g, L, STN.wallH, 0.2, [0, STN.wallH / 2 - 0.3, z1 + 0.1], tiles, 0.012);
  box(g, L, 0.36, 0.06, [0, 2.0, z1 - 0.01], tm(o.band ?? "#2a8a5a"), 0.006, false);
  box(g, L, 0.12, 0.06, [0, 1.74, z1 - 0.01], tm("#f2b632"), 0.004, false);
  box(g, L, STN.wallH - STN.pitY, 0.2, [0, (STN.wallH + STN.pitY) / 2 - 0.3, STN.farZ], tiles, 0.012);
  box(g, L, 0.36, 0.06, [0, 2.0, STN.farZ + 0.11], tm(o.band ?? "#2a8a5a"), 0.006, false);
  box(g, L, 0.2, z1 - STN.farZ + 0.4, [0, STN.wallH - 0.2, (z1 + STN.farZ) / 2], tm("#d8d4cc"), 0.012, false);
  for (let x = -L / 2 + 2; x < L / 2; x += 4) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.28), basic("#fffdf2")); l.position.set(x, STN.wallH - 0.32, 2.8); g.add(l); }
  // the pit: ballast, sleepers, rails
  const pit = toonMat({ map: concreteTex("#4a4450", 7) }); pit.map!.repeat.set(0.5, 0.5);
  box(g, L, 0.1, z0 - STN.farZ, [0, STN.pitY - 0.05, (z0 + STN.farZ) / 2], pit, 0.01);
  for (let x = -L / 2; x < L / 2; x += 0.6) box(g, 0.22, 0.06, 2.0, [x, STN.pitY + 0.03, 0], tm("#5a4a40"), 0, false);
  for (const z of [-0.72, 0.72]) box(g, L, 0.1, 0.08, [0, STN.pitY + 0.11, z], tm("#b8bcc8"), 0.006, false);
  // station name boards on the back wall
  const nameT = plaque(name, 4, 0.7, "#ffffff", "#1a1a24", "#1a1a24", "800 #px Arial");
  for (const x of [-9, 3, 12]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.42), new THREE.MeshBasicMaterial({ map: nameT, toneMapped: false })); s.position.set(x, 2.62, z1 - 0.02); s.rotation.y = Math.PI; g.add(s); }
  // benches
  for (const x of [-6, 7]) { box(g, 1.8, 0.08, 0.42, [x, 0.46, z1 - 0.45], tm("#9a5a2a"), 0.01); box(g, 1.8, 0.3, 0.06, [x, 0.72, z1 - 0.24], tm("#9a5a2a"), 0.01); for (const dx of [-0.75, 0.75]) box(g, 0.08, 0.46, 0.36, [x + dx, 0.23, z1 - 0.45], tm("#3a3440"), 0.006); }
  // the tunnel mouth at one end, with NO ENTRY
  const tx = o.tunnelX ?? -L / 2;
  const portal = new THREE.Group(); portal.position.x = tx; g.add(portal);
  const ww = z1 - STN.farZ + 0.4, cz = (z1 + STN.farZ) / 2;
  const s2 = new THREE.Shape(); s2.moveTo(-ww / 2, STN.pitY); s2.lineTo(ww / 2, STN.pitY); s2.lineTo(ww / 2, STN.wallH); s2.lineTo(-ww / 2, STN.wallH); s2.lineTo(-ww / 2, STN.pitY);
  const hole = new THREE.Path(); const hz = 0 - cz; hole.moveTo(hz - 1.7, STN.pitY); hole.lineTo(hz + 1.7, STN.pitY); hole.lineTo(hz + 1.7, 1.9); hole.absarc(hz, 1.9, 1.7, 0, Math.PI, false); hole.lineTo(hz - 1.7, STN.pitY); s2.holes.push(hole);
  const pm = inkd(new THREE.ShapeGeometry(s2, 24), toonMat({ map: tileTex(o.tiles ?? "#ebe4d2", "rgba(140,130,120,0.55)") }), 0, false, false);
  pm.rotation.y = Math.PI / 2; pm.position.z = cz; portal.add(pm);
  (pm.material as THREE.MeshToonMaterial).side = THREE.DoubleSide;
  const rim = inkd(new THREE.TorusGeometry(1.75, 0.09, 8, 32, Math.PI), tm("#2a7a4a"), 0.008); rim.rotation.y = Math.PI / 2; rim.position.set(0.02, 1.9, 0); portal.add(rim);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4), basic("#07060c")); dark.rotation.y = Math.PI / 2; dark.position.set(-1.2, 1.0, 0); portal.add(dark);
  const ne = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.36), new THREE.MeshBasicMaterial({ map: plaque("NO ENTRY", 3.6, 1, "#e8262a", "#ffffff", "#ffffff"), toneMapped: false }));
  ne.rotation.y = Math.PI / 2; ne.position.set(0.05, 2.6, 2.2); portal.add(ne);
  return g;
};

/* ---------- the closed station on the loop ---------- */
export const GHOST = { R: 4.6, len: 40 };
export const ghostStation = () => {
  const g = new THREE.Group(), R = GHOST.R, L = GHOST.len;
  const bt = brickTex(); bt.repeat.set(0.9, 0.9);
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 48, 1, true, 0, Math.PI), toonMat({ map: bt, side: THREE.BackSide }));
  // UVs in metres so the bricks keep their size
  { const uv = vault.geometry.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * R, uv.getY(i) * L); }
  vault.rotation.z = Math.PI / 2; vault.position.y = 0.2; vault.receiveShadow = true; g.add(vault);
  // arches every 3.2 m: green outer band, brown inner band
  const arches: THREE.Object3D[] = [];
  for (let x = -L / 2 + 2; x < L / 2; x += 3.2) {
    const a = new THREE.Group(); a.position.set(x, 0.2, 0); g.add(a); arches.push(a);
    const t1 = inkd(new THREE.TorusGeometry(R - 0.12, 0.16, 8, 48, Math.PI), tm("#3a9a6a"), 0.01); t1.rotation.y = Math.PI / 2; a.add(t1);
    const t2 = inkd(new THREE.TorusGeometry(R - 0.34, 0.1, 8, 48, Math.PI), tm("#8a4a2a"), 0.008); t2.rotation.y = Math.PI / 2; a.add(t2);
  }
  // the platform (curved edge cheat: a slab) and the track
  const fl = toonMat({ map: concreteTex("#6c7090", 4) }); fl.map!.repeat.set(0.5, 0.5);
  box(g, L, 0.4, 2.6, [0, -0.2, 2.2], fl, 0.012);
  box(g, L, 0.03, 0.4, [0, 0.01, 1.1], tm("#e0e4f0"), 0, false);
  box(g, L, 0.1, 6, [0, STN.pitY - 0.05, -0.5], toonMat({ map: concreteTex("#3a3a50", 9) }), 0, false);
  for (let x = -L / 2; x < L / 2; x += 0.6) box(g, 0.22, 0.06, 2.0, [x, STN.pitY + 0.03, 0], tm("#4a4050"), 0, false);
  for (const z of [-0.72, 0.72]) box(g, L, 0.1, 0.08, [0, STN.pitY + 0.11, z], tm("#9aa0b8"), 0.006, false);
  // the skylight and its shaft of light
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), basic("#e8f4ff")); sky.rotation.x = Math.PI / 2; sky.position.set(-2, R + 0.15, 0.6); g.add(sky);
  const shaftM = new THREE.MeshBasicMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.9, R + 1, 24, 1, true), shaftM); shaft.position.set(-2.4, (R - 1) / 2 + 0.2, 1.0); shaft.rotation.z = 0.12; g.add(shaft);
  // chandeliers: a brass ring, spokes, five bulbs
  const brass = tm("#d6a23a"), bulbM = basic("#fffbe8");
  const lamps: THREE.Group[] = [];
  for (const x of [-12.4, -3.2, 6.0, 15.2]) {
    const c = new THREE.Group(); c.position.set(x, 3.05, 0.9); g.add(c); lamps.push(c);
    rod(c, [0, 0, 0], [0, 1.6, 0], 0.025, brass, 0.006, false);
    const ring = inkd(new THREE.TorusGeometry(0.55, 0.04, 8, 32), brass, 0.008); ring.rotation.x = Math.PI / 2; c.add(ring);
    const hub = inkd(new THREE.SphereGeometry(0.11, 14, 10), brass, 0.008); c.add(hub);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, px = Math.cos(a) * 0.55, pz = Math.sin(a) * 0.55;
      rod(c, [0, 0, 0], [px, 0, pz], 0.02, brass, 0.005, false);
      const b = inkd(new THREE.SphereGeometry(0.13, 16, 12), bulbM, 0.008, true, false); b.position.set(px, -0.14, pz); c.add(b);
      const gl = glowSprite("#ffe8b0", 0.7); gl.position.copy(b.position); c.add(gl); }
  }
  // the station sign and a bench, in an arched niche on the platform wall
  const niche = new THREE.Group(); niche.position.set(9.4, 0, 3.5); g.add(niche);
  const nm = tm("#26305a"); box(niche, 2.6, 2.2, 0.1, [0, 1.1, 0.05], nm, 0.01);
  const nt = inkd(new THREE.TorusGeometry(1.3, 0.12, 8, 32, Math.PI), tm("#3a9a6a"), 0.01); nt.position.set(0, 2.2, 0); niche.add(nt);
  const nc = new THREE.Mesh(new THREE.CircleGeometry(1.3, 32, 0, Math.PI), nm); nc.position.set(0, 2.2, 0.04); niche.add(nc);
  const ch = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.46), new THREE.MeshBasicMaterial({ map: plaque("CITY HALL", 4.2, 1, "#1e4a3a", "#f2ead0", "#c8b878", "700 #px Georgia"), toneMapped: false }));
  ch.position.set(0, 2.25, -0.02); ch.rotation.y = Math.PI; niche.add(ch);
  const wood = tm("#8a5a30");
  box(niche, 1.8, 0.07, 0.4, [0, 0.48, -0.32], wood, 0.01); box(niche, 1.8, 0.1, 0.05, [0, 0.82, -0.1], wood, 0.008); box(niche, 1.8, 0.1, 0.05, [0, 0.98, -0.1], wood, 0.008);
  for (const dx of [-0.8, 0.8]) box(niche, 0.07, 0.48, 0.34, [dx, 0.24, -0.32], tm("#2a2434"), 0.006);
  return { group: g, lamps, arches, niche };
};

/* ---------- the line as a toy map ---------- */
/** a dark slab with the loop of track, two platforms, a toy train, a white "city" lid that lifts off, a glowing path and an arrow.
 *  Local units: about 1 = 1 m of model, the whole map ~6 x 9. */
export const loopMap = () => {
  const g = new THREE.Group();
  const dirt = paint(512, 512, (c) => { c.fillStyle = "#3a2a9a"; c.fillRect(0, 0, 512, 512); kcanvas.grain(c, 512, 512, 2200, 3, ["rgba(140,120,255,0.35)", "rgba(10,0,60,0.4)"], 3); }, [1, 1]);
  const dm = toonMat({ map: dirt }); dm.map!.repeat.set(0.6, 0.6);
  box(g, 7, 0.6, 10, [0, -0.3, 0], dm, 0.012);
  // track: straight line up the middle, then a loop at the far end (the train never reverses)
  const pts: V3[] = [[0.35, 0.03, 4.6], [0.35, 0.03, 1.5], [0.35, 0.03, -1.0], [0.6, 0.03, -2.4], [1.6, 0.03, -3.6], [1.5, 0.03, -4.4], [0, 0.03, -4.7], [-1.5, 0.03, -4.4], [-1.6, 0.03, -3.6], [-0.6, 0.03, -2.4], [-0.35, 0.03, -1.0], [-0.35, 0.03, 1.5], [-0.35, 0.03, 4.6]];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const rails = new THREE.Group(); g.add(rails);
  for (const off of [-0.09, 0.09]) {
    const rp = curve.getSpacedPoints(240).map((p, i, a) => { const t = curve.getTangentAt(Math.min(1, i / (a.length - 1))); return p.clone().add(new THREE.Vector3(-t.z, 0, t.x).multiplyScalar(off)); });
    rails.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 240, 0.018, 6, false), basic("#c8c0ff")));
  }
  for (let i = 0; i <= 120; i++) { const u = i / 120, p = curve.getPointAt(u), t = curve.getTangentAt(u); const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.3), basic("#8a80d8")); s.position.copy(p); s.position.y = 0.015; s.rotation.y = Math.atan2(t.x, t.z) + Math.PI / 2; s.rotation.y = Math.atan2(-t.z, t.x) + Math.PI / 2; rails.add(s); }
  // the glowing path (revealed with setDrawRange)
  const glowGeo = new THREE.TubeGeometry(curve, 300, 0.07, 8, false);
  const glow = new THREE.Mesh(glowGeo, new THREE.MeshBasicMaterial({ color: "#5ae8ff", toneMapped: false }));
  const glowHalo = new THREE.Mesh(new THREE.TubeGeometry(curve, 300, 0.17, 8, false), new THREE.MeshBasicMaterial({ color: "#3ac0ff", transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  g.add(glow, glowHalo);
  const setGlow = (k: number) => { const n = Math.floor(Math.max(0, Math.min(1, k)) * 300) * 8 * 6; glow.geometry.setDrawRange(0, n); glowHalo.geometry.setDrawRange(0, n); glow.visible = glowHalo.visible = k > 0.003; };
  // platforms: the last stop (right) and the other platform (left)
  const plat = tm("#b4a8ff");
  box(g, 0.8, 0.22, 3.2, [1.1, 0.11, 2.2], plat, 0.01); box(g, 0.06, 0.02, 3.2, [0.72, 0.225, 2.2], tm("#f6c21e"), 0, false);
  box(g, 0.8, 0.22, 3.2, [-1.1, 0.11, 2.2], plat, 0.01); box(g, 0.06, 0.02, 3.2, [-0.72, 0.225, 2.2], tm("#f6c21e"), 0, false);
  // the closed station on the loop: little arches
  for (let i = 0; i < 5; i++) { const a = inkd(new THREE.TorusGeometry(0.16, 0.035, 6, 16, Math.PI), tm("#e8e4ff"), 0.006); a.position.set(-0.7 + i * 0.35, 0.05, -5.0); g.add(a); }
  // the toy train: three cars that follow the curve
  const yellow = tm("#f6c21e"), cars: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) { const c = new THREE.Group(); g.add(c); cars.push(c); box(c, 0.34, 0.26, 0.85, [0, 0.16, 0], yellow, 0.01); box(c, 0.36, 0.05, 0.87, [0, 0.31, 0], tm("#fff0b0"), 0.006);
    for (const z of [-0.25, 0, 0.25]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), basic("#3a3a5a")); w.position.set(s * 0.172, 0.2, z); w.rotation.y = s * Math.PI / 2; c.add(w); } }
  const lamp = inkd(new THREE.SphereGeometry(0.07, 12, 8), basic("#ff3a2a"), 0.006, true, false); cars[0].add(lamp); lamp.position.set(0, 0.2, -0.43);
  const head = glowSprite("#ff8060", 0.6); head.position.copy(lamp.position); cars[0].add(head);
  /** u = position of the front car along the track (0 = start, 1 = end) */
  const setTrain = (u: number) => { cars.forEach((c, i) => { const uu = Math.max(0, Math.min(1, u - i * 0.042)), p = curve.getPointAt(uu), t = curve.getTangentAt(uu); c.position.copy(p); c.rotation.y = Math.atan2(t.x, t.z) + Math.PI; }); };
  // the two riders on the map: you (red dot) in the front car, the friend (dot) on the last-stop platform
  const friendDot = new THREE.Group(); g.add(friendDot); friendDot.position.set(1.15, 0.22, 1.3);
  const fd = inkd(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 16), tm("#2a8a96"), 0.006); fd.position.y = 0.1; friendDot.add(fd);
  const fh = inkd(new THREE.SphereGeometry(0.1, 14, 10), tm("#fffaf1"), 0.006); fh.position.y = 0.28; friendDot.add(fh);
  // the "back up" arrow: from the end of the line backwards, it is crossed out
  const arr = arrow([[0.35, 0.6, 0.0], [0.35, 0.6, 1.0], [0.3, 0.6, 2.0]], { r: 0.1, col: "#e8463a" });
  g.add(arr.group);
  // the city lid (snow, trees, a domed hall): lifts and slides away
  const lid = new THREE.Group(); g.add(lid);
  const lidIn = new THREE.Group(); lid.add(lidIn);
  box(lidIn, 7.1, 0.3, 10.1, [0, 0.15, 0], tm("#ece8ff"), 0.012);
  box(lidIn, 1.0, 0.02, 10, [0.0, 0.31, 0], tm("#d8d2ff"), 0, false);
  for (let i = 0; i < 26; i++) { const x = (hash(i * 3.1) - 0.5) * 6.4, z = (hash(i * 7.7) - 0.5) * 9.4; if (Math.abs(x) < 0.7) continue;
    const t = new THREE.Group(); t.position.set(x, 0.3, z); lidIn.add(t); const s = 0.7 + 0.5 * hash(i);
    const c1 = inkd(new THREE.ConeGeometry(0.32 * s, 0.6 * s, 10), tm("#2a8a8a"), 0.008); c1.position.y = 0.3 * s; t.add(c1);
    const c2 = inkd(new THREE.ConeGeometry(0.22 * s, 0.45 * s, 10), tm("#2a8a8a"), 0.008); c2.position.y = 0.6 * s; t.add(c2);
    const sn = inkd(new THREE.ConeGeometry(0.12 * s, 0.2 * s, 10), tm("#ffffff"), 0.006); sn.position.y = 0.78 * s; t.add(sn); }
  const hall = new THREE.Group(); hall.position.set(-1.5, 0.3, -3.6); lidIn.add(hall);
  box(hall, 1.2, 0.5, 0.8, [0, 0.25, 0], tm("#f6f2ff"), 0.01);
  const dome = inkd(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), tm("#7ab8ff"), 0.008); dome.position.y = 0.5; hall.add(dome);
  for (let i = 0; i < 5; i++) rod(hall, [-0.45 + i * 0.22, 0, 0.42], [-0.45 + i * 0.22, 0.48, 0.42], 0.03, tm("#ffffff"), 0.004, false);
  /** k = 0 closed, 1 = gone (hinged on the left edge, lifts and swings away) */
  const setLid = (k: number) => { lid.visible = k < 0.999; lidIn.position.set(0, 0, 0); lid.position.set(-9 * k * k, 2.2 * Math.sin(Math.PI * Math.min(1, k * 1.4)), 0.8 * k); lid.rotation.z = 0.45 * Math.sin(Math.PI * k); };
  setLid(0); setGlow(0); setTrain(0); arr.set(0);
  return { group: g, curve, setLid, setGlow, setTrain, arrow: arr, cars, friendDot };
};

/* ---------- baggage claim ---------- */
export const carousel = () => {
  const g = new THREE.Group(), RX = 3.4, RZ = 1.6, W = 1.0;
  const path = (u: number) => { const a = u * Math.PI * 2; return P(Math.cos(a) * RX, 0, Math.sin(a) * RZ); };
  box(g, RX * 2 + 0.6, 0.5, RZ * 2 - W * 2 + 0.6, [0, 0.0, 0], tm("#b06ad8"), 0.012);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 96), new THREE.MeshBasicMaterial({ color: "#5ae8ff", toneMapped: false })); ring.scale.set(RX + W * 0.55, RZ + W * 0.55, 1); ring.rotation.x = Math.PI / 2; ring.position.y = 0.36; g.add(ring);
  const ring2 = ring.clone(); ring2.scale.set(RX + W * 1.3, RZ + W * 1.3, 1); ring2.position.y = 0.08; g.add(ring2);
  const slats: THREE.Mesh[] = [], N = 34, sm = [tm("#f6b81e"), tm("#f08a24")];
  for (let i = 0; i < N; i++) { const s = inkd(new THREE.BoxGeometry(0.42, 0.1, W), sm[i % 2], 0.008); g.add(s); slats.push(s); }
  const cases: { o: THREE.Group; u: number }[] = [];
  const cols = ["#e8508a", "#3aa0e8", "#5ac06a", "#e8508a", "#f2f2f2", "#3aa0e8", "#e8508a"];
  const us = [0.05, 0.12, 0.36, 0.45, 0.58, 0.72, 0.86];   // none next to the seat at u ~ 0.23
  cols.forEach((c, i) => { const s = suitcase(c); s.scale.setScalar(1.25); g.add(s); cases.push({ o: s, u: us[i] }); });
  const tagT = paint(256, 160, (c) => { c.fillStyle = "#fffdf4"; c.fillRect(0, 0, 256, 160); c.fillStyle = "#1a1a24"; c.font = "900 62px Arial"; c.textAlign = "center"; c.fillText("YOU", 128, 68); for (let x = 30; x < 226; x += 9) c.fillRect(x, 92, hash(x) > 0.5 ? 5 : 3, 46); });
  const tag = new THREE.Group(); g.add(tag);
  const tg = inkd(new THREE.BoxGeometry(0.3, 0.22, 0.01), new THREE.MeshBasicMaterial({ map: tagT, toneMapped: false }), 0.006, false, false); tag.add(tg);
  // a back wall of neon and a stack of parked cases
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), basic("#2a1a7a")); wall.position.set(0, 3, -4.5); g.add(wall);
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.06), new THREE.MeshBasicMaterial({ color: i % 2 ? "#5ae8ff" : "#ff5ab4", toneMapped: false })); l.position.set(0, 1.0 + i * 0.55, -4.45); g.add(l); }
  for (let i = 0; i < 9; i++) { const s = suitcase(["#e8508a", "#3aa0e8", "#5ac06a", "#f6b81e"][i % 4]); s.position.set(-6 + i * 1.5, 0, -3.6 - hash(i) * 0.4); s.rotation.y = hash(i * 5) - 0.5; g.add(s); }
  /** t in seconds: the belt turns; returns the place and heading of a seat at u0 */
  const set = (t: number, u0: number) => {
    const sp = 0.035;
    slats.forEach((s, i) => { const u = i / N + t * sp, p = path(u), q = path(u + 0.001); s.position.set(p.x * (1 + W / 2 / RX), 0.3, p.z * (1 + W / 2 / RZ)); s.rotation.y = Math.atan2(q.x - p.x, q.z - p.z) + Math.PI / 2; });
    cases.forEach((c) => { const u = c.u + t * sp, p = path(u), q = path(u + 0.001); c.o.position.set(p.x * (1 + W / 2 / RX), 0.35, p.z * (1 + W / 2 / RZ)); c.o.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); });
    const u = u0 + t * sp, p = path(u), a = u * Math.PI * 2;
    return { pos: [p.x * (1 + W / 2 / RX), 0.35, p.z * (1 + W / 2 / RZ)] as V3, yaw: Math.atan2(Math.cos(a) / RX, Math.sin(a) / RZ) };   // yaw = facing out
  };
  return { group: g, set, tag, slats };
};
