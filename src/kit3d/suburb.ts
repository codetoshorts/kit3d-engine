import * as THREE from "three";
import { hash } from "./palette";
import { toonMat, inked as inkedT, SET_LINE } from "./toon";
import { setMat } from "./set";
import { paintTex, mottle, strokes, grain } from "./canvas";
import { mbox } from "./vehicle";
import { waterTower } from "./plains";

const inkd = (geo: THREE.BufferGeometry, mat: THREE.Material, w: number, smooth = true, shadow = true) => inkedT(geo, mat, w, smooth, shadow, SET_LINE);

const concreteTex = () => paintTex(512, 1024, (g) => {
  g.fillStyle = "#cfcbc2"; g.fillRect(0, 0, 512, 1024);
  mottle(g, 512, 1024, 600, 4, 0.08, 0.06, 30, "120,110,96");
  grain(g, 512, 1024, 1600, 6, ["rgba(90,86,80,0.35)", "rgba(255,255,250,0.4)"], 1.6);
  g.strokeStyle = "rgba(80,74,66,0.6)"; g.lineWidth = 4; for (const y of [256, 512, 768]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 1024); g.stroke();
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(90,80,60,0.18)"; g.beginPath(); g.ellipse(120 + hash(i) * 280, 300 + hash(i * 3) * 500, 60, 30, 0, 0, 7); g.fill(); }
});
const crackTex = () => paintTex(512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.strokeStyle = "rgba(40,34,30,0.9)"; g.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    let x = 256, y = 256, a = (i / 11) * Math.PI * 2 + hash(i) * 0.4; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 7; k++) { a += (hash(i * 7 + k) - 0.5) * 0.7; x += Math.cos(a) * 32; y += Math.sin(a) * 32; g.lineTo(x, y); g.lineWidth = 7 - k * 0.8; }
    g.stroke();
  }
});
const lawnTex = () => paintTex(512, 512, (g) => {
  g.fillStyle = "#6cb04a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "rgba(255,255,200,0.12)" : "rgba(30,80,20,0.1)"; g.fillRect(i * 64, 0, 64, 512); }
  strokes(g, 512, 512, 1500, 3, "rgba(190,230,120,0.35)", 12, 2.5, -1.5, 0.5); strokes(g, 512, 512, 1200, 5, "rgba(40,90,30,0.3)", 10, 2.5, -1.6, 0.5);
});
const sidingTex = (col = "#f2deb0") => paintTex(512, 512, (g) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) { g.fillStyle = "rgba(120,90,50,0.22)"; g.fillRect(0, y + 20, 512, 4); g.fillStyle = "rgba(255,255,240,0.25)"; g.fillRect(0, y, 512, 3); }
  mottle(g, 512, 512, 140, 2, 0.06, 0.05, 20);
});
const garageDoorTex = () => paintTex(512, 400, (g) => {
  g.fillStyle = "#f6f3ec"; g.fillRect(0, 0, 512, 400);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.strokeStyle = "rgba(120,110,100,0.5)"; g.lineWidth = 5; g.strokeRect(18 + c * 122, 14 + r * 96, 110, 82); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(22 + c * 122, 18 + r * 96, 102, 10); }
  for (let r = 1; r < 4; r++) { g.fillStyle = "rgba(90,84,76,0.45)"; g.fillRect(0, r * 96 + 4, 512, 4); }
  g.fillStyle = "rgba(100,90,80,0.2)"; g.fillRect(0, 360, 512, 40);
});
const windowTex = () => paintTex(256, 256, (g) => {
  g.fillStyle = "#7aaed0"; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, "rgba(255,255,255,0.4)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#f6f3ec"; g.lineWidth = 22; g.strokeRect(11, 11, 234, 234); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
});
export type LotRig = { group: THREE.Group; crack: (k: number) => void; sprinkle: (t: number, jump?: number) => void; flamingoSpot: THREE.Vector3; roofSpot: THREE.Vector3; crackMesh: THREE.Mesh; sprinkler: THREE.Group };
export const suburbLot = () => {
  const group = new THREE.Group();

  const lt = lawnTex(); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; lt.repeat.set(30, 30);
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), setMat({ map: lt })); lawn.rotation.x = -Math.PI / 2; lawn.receiveShadow = true; group.add(lawn);
  const ct = concreteTex();
  const drive = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 15.5), setMat({ map: ct })); drive.rotation.x = -Math.PI / 2; drive.position.set(0, 0.01, -6.5); drive.receiveShadow = true; group.add(drive);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(220, 9), setMat({ color: "#5e5c5a" })); street.rotation.x = -Math.PI / 2; street.position.set(0, 0.008, 6.2); street.receiveShadow = true; group.add(street);
  const curb = inkd(mbox(220, 0.15, 0.3), toonMat({ color: "#d8d4cc" }), 0.006); curb.position.set(0, 0.075, 1.65); group.add(curb);
  const crackMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  crackMesh.rotation.x = -Math.PI / 2; crackMesh.position.set(0, 0.02, -5.2); group.add(crackMesh);

  const house = new THREE.Group(); house.position.set(1.5, 0, -17.5); group.add(house);
  const hb = inkd(mbox(16, 5.2, 9), toonMat({ map: sidingTex() }), 0.02); hb.position.y = 2.6; house.add(hb);
  const rs = new THREE.Shape([new THREE.Vector2(-8.6, 0), new THREE.Vector2(8.6, 0), new THREE.Vector2(6, 2.8), new THREE.Vector2(-6, 2.8)]);
  const roof = inkd(new THREE.ExtrudeGeometry(rs, { depth: 10, bevelEnabled: false }), toonMat({ color: "#7a4e3e" }), 0.02); roof.position.set(0, 5.2, -5); house.add(roof);
  const gd = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.4), toonMat({ map: garageDoorTex() })); gd.position.set(-1.5, 1.7, 4.52); house.add(gd);
  const trim = inkd(mbox(6.0, 0.25, 0.1), toonMat({ color: "#f6f3ec" }), 0.006); trim.position.set(-1.5, 3.5, 4.55); house.add(trim);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.5), toonMat({ map: windowTex() })); win.position.set(4.8, 2.6, 4.52); house.add(win);
  const fd = inkd(mbox(1.1, 2.3, 0.1), toonMat({ color: "#3a6a8a" }), 0.008); fd.position.set(2.6, 1.15, 4.52); house.add(fd);

  const ng = new THREE.Group(); ng.position.set(-11.5, 0, -12); ng.rotation.y = 0.18; group.add(ng);
  const nb = inkd(mbox(7, 3.2, 7), toonMat({ map: sidingTex("#d8e4ec") }), 0.02); nb.position.y = 1.6; ng.add(nb);
  const nr = inkd(mbox(7.4, 0.25, 7.4), toonMat({ color: "#6a6a70" }), 0.012); nr.position.y = 3.32; ng.add(nr);
  const ngd = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.7), toonMat({ map: garageDoorTex() })); ngd.position.set(0, 1.35, 3.52); ng.add(ngd);
  const roofSpot = new THREE.Vector3(0, 3.45, 0).applyMatrix4(new THREE.Matrix4().compose(ng.position, new THREE.Quaternion().setFromEuler(ng.rotation), new THREE.Vector3(1, 1, 1)));

  const hm = toonMat({ color: "#4e8a3a" });
  for (let i = 0; i < 6; i++) { const h = inkd(new THREE.SphereGeometry(1, 12, 8), hm, 0.012); h.scale.set(1.1, 0.9, 0.9); h.position.set(5.2 + i * 1.7, 0.7, -3 - hash(i) * 0.3); group.add(h); }
  const mb = new THREE.Group(); mb.position.set(4.6, 0, 1.0); group.add(mb);
  const mp = inkd(mbox(0.1, 1.1, 0.1), toonMat({ color: "#f2ece2" }), 0.005); mp.position.y = 0.55; mb.add(mp);
  const mx = inkd(mbox(0.32, 0.3, 0.55), toonMat({ color: "#2a4a7a" }), 0.006); mx.position.y = 1.2; mb.add(mx);
  const pm = toonMat({ color: "#3e7a34" }), tr = toonMat({ color: "#5a4632" });
  for (const [x, z, h] of [[10, -22, 13], [-6, -26, 15], [16, -12, 11], [-20, -30, 14]] as const) {
    const t = new THREE.Group(); t.position.set(x, 0, z); group.add(t);
    const tk = inkd(new THREE.CylinderGeometry(0.2, 0.3, h * 0.3, 6), tr, 0.01); tk.position.y = h * 0.15; t.add(tk);
    const cn = inkd(new THREE.SphereGeometry(1, 12, 10), pm, 0.02); cn.scale.set(1.6, h * 0.42, 1.6); cn.position.y = h * 0.55; t.add(cn);
  }
  const roofCols = ["#8a4e3e", "#5a6a7a", "#7a6a5a", "#9a5a42"];
  for (let i = 0; i < 8; i++) { const r = inkd(mbox(9, 4 + hash(i) * 2, 8), toonMat({ color: ["#e8dcc0", "#d0dce4", "#ecd8c8", "#dce8d0"][i % 4] }), 0.03); r.position.set(-40 + i * 12, 2.5, -45 - hash(i * 3) * 8); group.add(r); const rr = inkd(new THREE.ConeGeometry(6.6, 3, 4), toonMat({ color: roofCols[i % 4] }), 0.03); rr.position.set(r.position.x, 6.5 + hash(i) * 2, r.position.z); rr.rotation.y = Math.PI / 4; group.add(rr); }
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), toonMat({ color: "#7ab05a" })); hill.scale.set(120, 22, 40); hill.position.set(30, -6, -140); group.add(hill);
  const wt = waterTower(0.9); wt.position.set(-34, 0, -90); group.add(wt);
  const kite = new THREE.Group(); kite.position.set(14, 26, -60); group.add(kite);
  const ks = new THREE.Shape([new THREE.Vector2(0, 1.2), new THREE.Vector2(0.7, 0), new THREE.Vector2(0, -1.4), new THREE.Vector2(-0.7, 0)]);
  kite.add(inkd(new THREE.ShapeGeometry(ks), toonMat({ color: "#e84a4a", side: THREE.DoubleSide }), 0));
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), toonMat({ color: ["#ffd24a", "#4a8ae8"][i % 2], side: THREE.DoubleSide })); b.position.set(Math.sin(i) * 0.3, -1.8 - i * 0.6, 0); kite.add(b); }
  const van = new THREE.Group(); van.position.set(-30, 0, 7); group.add(van);
  const vb = inkd(mbox(5, 2.4, 2.2), toonMat({ color: "#f2ece0" }), 0.02); vb.position.y = 1.5; van.add(vb);
  const vc = inkd(mbox(1.6, 1.6, 2.1), toonMat({ color: "#e06a3a" }), 0.02); vc.position.set(2.9, 1.1, 0); van.add(vc);

  const sprinkler = new THREE.Group(); sprinkler.position.set(6.2, 0, -7.5); group.add(sprinkler);
  const sh = inkd(new THREE.CylinderGeometry(0.06, 0.1, 0.16, 10), toonMat({ color: "#3a8a5a" }), 0.004); sh.position.y = 0.08; sprinkler.add(sh);
  const drops: THREE.Mesh[] = [];
  const dm = new THREE.MeshBasicMaterial({ color: "#d8f0ff", transparent: true, opacity: 0.85 });
  for (let i = 0; i < 30; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), dm); sprinkler.add(d); drops.push(d); }
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.03, 0), new THREE.Vector3(1.2, 0.03, 0.8), new THREE.Vector3(2.0, 0.03, 2.4), new THREE.Vector3(1.4, 0.03, 4.0)]), 24, 0.03, 6), toonMat({ color: "#3aa04a" }));
  sprinkler.add(hose);
  const sprinkle = (t: number, jump = 0) => {
    const tick = Math.floor(t * 6) / 6, a0 = Math.sin(tick * 1.4) * 0.9;
    drops.forEach((d, i) => { const arc = i % 3, u = (i / 3 | 0) / 10, a = a0 + (arc - 1) * 0.25; d.position.set(Math.cos(a) * u * 3.2, 0.2 + Math.sin(u * Math.PI) * 1.2 + jump, Math.sin(a) * u * 3.2); });
    sprinkler.position.y = jump;
  };
  sprinkle(0);
  const crack = (k: number) => { crackMesh.visible = k > 0.01; crackMesh.scale.setScalar(0.5 + 6.5 * k); };
  crack(0);
  return { group, crack, sprinkle, flamingoSpot: new THREE.Vector3(-5.4, 0, -3.2), roofSpot, crackMesh, sprinkler } as LotRig;
};
