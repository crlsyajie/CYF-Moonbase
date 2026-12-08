// The three locations of Bahala Na, built at chibi scale (a figure is ~0.9 tall)
// in the same rough-block style, lit only by each place's real light.
// Highlighter yellow (C.yellow) appears in every location.
import * as THREE from 'three';
import { box, cyl, group, mat, canvasTex, plane, wire, C, rand, reseed, grainTex, basic } from './kit.js';
import { makeReviewer, makeHighlighter, makeMug, makePhone, makeCoil, makeYellowPad } from './props.js';

const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.9, bumpMap: grainTex, bumpScale: o.bump ?? 1.3, color: o.color ?? 0xffffff });
const gradTex = (stops) => canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

function shadowSun(light, { size = 6, map = 4096, target = new THREE.Vector3() } = {}) {
  light.castShadow = true; light.shadow.mapSize.set(map, map);
  Object.assign(light.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.1, far: 80 });
  light.shadow.bias = -0.0004; light.shadow.normalBias = 0.02; light.shadow.radius = 3;
  light.target.position.copy(target);
  return light;
}

function tileTex(a, b, n = 8, grout = '#6d6258') {
  return canvasTex(512, 512, (g, w, h) => {
    const s = w / n; reseed(4);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); g.fillStyle = `rgba(0,0,0,${rand() * 0.07})`; g.fillRect(i * s, j * s, s, s); }
    g.fillStyle = grout; for (let i = 0; i <= n; i++) { g.fillRect(i * s - 1.5, 0, 3, h); g.fillRect(0, i * s - 1.5, w, 3); }
  }, { repeat: [1, 1] });
}

/** a wall with rectangular openings: builds boxes around each hole. axis 'x' = wall spans x (at given z) */
function wallWithHoles(parent, { axis = 'x', from, to, at, h, t = 0.06, holes = [], m }) {
  const put = (a0, a1, y0, y1) => {
    if (a1 - a0 < 0.001 || y1 - y0 < 0.001) return;
    const len = a1 - a0, mid = (a0 + a1) / 2;
    if (y0 === 0) y0 = -0.06;
    if (axis === 'x') box(parent, len, y1 - y0, t, m, mid, (y0 + y1) / 2, at, { r: 0.002 });
    else box(parent, t, y1 - y0, len, m, at, (y0 + y1) / 2, mid, { r: 0.002 });
  };
  const hs = [...holes].sort((p, q) => p.a0 - q.a0);
  from -= t; to += t;
  let cur = from;
  hs.forEach(o => { put(cur, o.a0, 0, h); put(o.a0, o.a1, 0, o.y0); put(o.a0, o.a1, o.y1, h); cur = o.a1; });
  put(cur, to, 0, h + 0.05);
}

/** jalousie window: frame, glass louvres, security grill outside. built facing +z in a local group */
function jalousie(parent, w, h, { louvres = 9, open = 0.55, frame = 0xd8d4c8, grill = 0x2b2b2b, glass = 0xb9cfcc } = {}) {
  const g = group(parent);
  const fm = mat(frame, { rough: 0.6 }), t = 0.03;
  box(g, w, t, 0.05, fm, 0, h / 2 - t / 2, 0); box(g, w, t, 0.05, fm, 0, -h / 2 + t / 2, 0);
  box(g, t, h, 0.05, fm, -w / 2 + t / 2, 0, 0); box(g, t, h, 0.05, fm, w / 2 - t / 2, 0, 0);
  box(g, t * 0.8, h, 0.04, fm, 0, 0, 0);
  const gm = new THREE.MeshStandardMaterial({ color: glass, transparent: true, opacity: 0.42, roughness: 0.25, metalness: 0.1 });
  const step = (h - 2 * t) / louvres;
  for (let i = 0; i < louvres; i++) {
    [-1, 1].forEach(s => { const sl = box(g, w / 2 - t * 1.4, 0.005, step * 1.1, gm, s * w / 4, -h / 2 + t + step * (i + 0.5), 0, { r: 0.001 }); sl.rotation.x = -open; sl.castShadow = false; });
  }
  const grm = mat(grill, { metal: 0.4, rough: 0.6 });
  for (let i = 1; i < 6; i++) box(g, 0.012, h, 0.012, grm, -w / 2 + i * w / 6, 0, -0.06);
  [0.33, 0.66].forEach(f => box(g, w, 0.012, 0.012, grm, 0, -h / 2 + h * f, -0.06));
  return g;
}

function bookShelf(parent, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z); g.rotation.y = rotY;
  box(g, 0.42, 0.02, 0.12, 0x7a4e2c, 0, 0, 0);
  reseed(31); let bx = -0.19;
  const cols = [0x8c2f2f, 0x2f5a8c, 0xe0c341, 0x3f7a4a, 0xd9d2c3, 0x6a3f7a, 0xc96b2c];
  for (let i = 0; i < 8 && bx < 0.17; i++) { const bw = 0.025 + rand() * 0.02, bh = 0.08 + rand() * 0.05; box(g, bw, bh, 0.09, cols[i % cols.length], bx + bw / 2, bh / 2 + 0.01, 0); bx += bw + 0.004; }
  box(g, 0.05, 0.1, 0.09, 0x2f5a8c, 0.17, 0.05, 0, { rot: [0, 0, 0.35] });
  return g;
}

export function standFan(parent, x, z, rotY) {
  const g = group(parent, x, 0, z, 'standFan'); g.rotation.y = rotY;
  const wm = mat(0xe8e4da, { rough: 0.55 });
  box(g, 0.2, 0.03, 0.2, wm, 0, 0.015, 0);
  box(g, 0.03, 0.62, 0.03, wm, 0, 0.33, 0);
  box(g, 0.08, 0.08, 0.1, wm, 0, 0.66, -0.04);
  const head = group(g, 0, 0.7, 0.04, 'fanHead'); head.rotation.x = -0.08;
  const cm = mat(0xdedad0, { rough: 0.5, metal: 0.2 });
  const S = 0.3;
  for (let i = 0; i <= 6; i++) { box(head, 0.008, S, 0.008, cm, -S / 2 + i * S / 6, 0, 0.035); box(head, S, 0.008, 0.008, cm, 0, -S / 2 + i * S / 6, 0.035); }
  box(head, S, S, 0.008, new THREE.MeshStandardMaterial({ color: 0xd8d4ca, transparent: true, opacity: 0.25 }), 0, 0, -0.035, { cast: false });
  [[S / 2, 0], [-S / 2, 0], [0, S / 2], [0, -S / 2]].forEach(([a, b]) => box(head, a ? 0.012 : S, b ? 0.012 : S, 0.07, cm, a, b, 0));
  box(head, 0.06, 0.06, 0.03, 0x8fb7d0, 0, 0, 0.005);
  for (let i = 0; i < 3; i++) { const bl = box(head, 0.11, 0.05, 0.008, 0x9cc9e0, 0, 0, 0.01, { mat: { rough: 0.4 } }); bl.geometry = bl.geometry.clone(); bl.geometry.translate(0.06, 0, 0); bl.rotation.z = i * 2.094 + 0.3; }
  return g;
}

export function monoblocChair(parent, x, z, rotY, color = 0xe7e3d8) {
  const g = group(parent, x, 0, z, 'chair'); g.rotation.y = rotY;
  const m = mat(color, { rough: 0.5, bump: 0.5 });
  box(g, 0.27, 0.03, 0.26, m, 0, 0.22, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(g, 0.035, 0.22, 0.035, m, a * 0.115, 0.11, b * 0.11, { rot: [b * 0.06, 0, -a * 0.06] }));
  box(g, 0.27, 0.2, 0.03, m, 0, 0.36, -0.125, { rot: [-0.12, 0, 0] });
  [-1, 1].forEach(a => box(g, 0.03, 0.03, 0.22, m, a * 0.13, 0.31, -0.01));
  return g;
}

// ======================================================================
// L1 — BEA'S BEDROOM, STUDY CORNER   time: 'night' | 'dawn'
// ======================================================================
export function buildBedroom(time = 'night', { bare = false } = {}) {
  const s = new THREE.Scene();
  const R = group(s, 0, 0, 0, 'bedroom');
  const X0 = -1.3, X1 = 1.3, Z0 = -1.1, Z1 = 1.1, Hh = 1.55;
  const wallM = mat(0xb5cdb0, { bump: 1.1 }), trimM = mat(0xe9e5da);

  // floor + ceiling
  const floorTex = tileTex('#d9cbb0', '#a5573c', 10); floorTex.repeat.set(2.6, 2.2);
  box(R, X1 - X0, 0.04, Z1 - Z0, texMat(floorTex, { rough: 0.7 }), 0, -0.02, 0, { r: 0.002 });
  box(R, X1 - X0, 0.04, Z1 - Z0, mat(0xe6e2d6), 0, Hh + 0.02, 0, { r: 0.002 });
  box(R, 0.5, 0.04, 0.08, trimM, 0, Hh - 0.02, 0); cyl(R, 0.015, 0.015, 0.46, 0xf0f0f0, 0, Hh - 0.05, 0, { rot: [0, 0, Math.PI / 2], seg: 8 }); // fluorescent tube, off

  // walls: back (window), front (door), left, right
  const win = { a0: -0.35, a1: 0.55, y0: 0.62, y1: 1.28 };
  wallWithHoles(R, { axis: 'x', from: X0, to: X1, at: Z0 - 0.03, h: Hh, holes: [win], m: wallM });
  const door = { a0: -0.72, a1: -0.17, y0: 0, y1: 1.15 };
  wallWithHoles(R, { axis: 'x', from: X0, to: X1, at: Z1 + 0.03, h: Hh, holes: [door], m: wallM });
  wallWithHoles(R, { axis: 'z', from: Z0, to: Z1, at: X0 - 0.03, h: Hh, m: wallM });
  wallWithHoles(R, { axis: 'z', from: Z0, to: Z1, at: X1 + 0.03, h: Hh, m: wallM });
  // skirting
  box(R, X1 - X0, 0.05, 0.015, trimM, 0, 0.025, Z0 + 0.008); box(R, 0.015, 0.05, Z1 - Z0, trimM, X0 + 0.008, 0.025, 0);

  // jalousie window above the desk + outside world
  const jw = jalousie(R, win.a1 - win.a0, win.y1 - win.y0, { open: time === 'night' ? 0.5 : 0.7 });
  jw.position.set((win.a0 + win.a1) / 2, (win.y0 + win.y1) / 2, Z0 - 0.03);
  box(R, win.a1 - win.a0 + 0.06, 0.03, 0.09, trimM, (win.a0 + win.a1) / 2, win.y0 - 0.015, Z0 + 0.02); // sill
  const sky = time === 'night'
    ? gradTex([[0, '#0b1430'], [0.6, '#1d2c55'], [1, '#33426b']])
    : gradTex([[0, '#8fa7c9'], [0.45, '#f2c58f'], [0.8, '#ffb070'], [1, '#ffd8a0']]);
  plane(R, 8, 5, basic(0xffffff, { map: sky, fog: false }), 0.1, 1.2, -4.5);
  // neighbour houses outside the window
  reseed(time === 'night' ? 41 : 41);
  const nb = mat(time === 'night' ? 0x1c2238 : 0x9b8a7a, { bump: 1 });
  [[-1.2, 1.3, 1.8], [0.2, 1.6, 2.2], [1.6, 1.2, 2.0]].forEach(([x, w, h], i) => {
    box(R, w, h, 0.8, nb, x, h / 2 - 0.2, -2.6 - i * 0.3, { cast: false });
    box(R, w + 0.1, 0.06, 0.95, time === 'night' ? 0x141a2c : 0x7a4a3a, x, h - 0.17, -2.6 - i * 0.3, { rot: [0.12, 0, 0], cast: false });
    if (i === 1) box(R, 0.25, 0.2, 0.02, 0xffc677, x + 0.2, 1.0, -2.19, { mat: { emissive: time === 'night' ? 0xffb050 : 0x000000, emissiveIntensity: 1.6 } });
  });

  // desk against the back wall
  const wood = mat(0x8a5a34, { bump: 1.4 });
  const D = group(R, 0.1, 0, -0.86, 'desk');
  box(D, 0.98, 0.035, 0.44, wood, 0, 0.402, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(D, 0.04, 0.385, 0.04, wood, a * 0.45, 0.192, b * 0.19));
  box(D, 0.36, 0.07, 0.4, wood, 0.25, 0.35, 0); box(D, 0.06, 0.015, 0.01, 0x2a2a2a, 0.25, 0.35, 0.205);
  // on the desk
  const top = 0.42;
  const lamp = group(D, -0.34, top, -0.08, 'deskLamp');
  const lm = mat(0x2f4f3a, { rough: 0.5 });
  box(lamp, 0.1, 0.022, 0.1, lm, 0, 0.011, 0); box(lamp, 0.018, 0.24, 0.018, lm, 0, 0.13, 0);
  box(lamp, 0.018, 0.018, 0.16, lm, 0, 0.25, 0.07, { rot: [0.25, 0, 0] });
  const shade = group(lamp, 0, 0.235, 0.15); shade.rotation.x = 0.55;
  box(shade, 0.11, 0.06, 0.09, lm, 0, 0, 0);
  box(shade, 0.05, 0.015, 0.05, 0xfff2c8, 0, -0.035, 0, { mat: { emissive: 0xffd590, emissiveIntensity: time === 'night' ? 6 : 2 }, cast: false });
  makeReviewer(D, 0.3, top, -0.1, { rotY: -0.2, thick: 0.06 });
  makePhone(D, -0.2, top, -0.1, 0.3);
  if (!bare) {
    makeReviewer(D, 0.05, top, 0.02, { rotY: 0.08 });
    makeHighlighter(D, -0.12, top, 0.1, 0.9, time === 'night');
    makeMug(D, 0.39, top, 0.08, 0.6);
  }
  if (time === 'dawn') {
    for (let i = 0; i < 4; i++) { const p = plane(D, 0.17, 0.22, new THREE.MeshStandardMaterial({ color: 0xf1ede2, roughness: 0.95, side: THREE.DoubleSide }), -0.1 + i * 0.1, top + 0.002 + i * 0.001, 0.1 - i * 0.03, [-Math.PI / 2, 0, 0.3 * i - 0.4]); p.castShadow = true; }
  }
  makeCoil(R, 0.45, 0, -0.75);
  if (!bare) monoblocChair(R, 0.42, -0.38, -0.55);

  // left side: plastic drawer cabinet + stand fan
  const cab = group(R, -1.08, 0, -0.9);
  box(cab, 0.36, 0.6, 0.34, 0xe7e4dc, 0, 0.3, 0, { mat: { rough: 0.5 } });
  [0xe58aa5, 0x8fc4e0, 0xf2d26a].forEach((c, i) => { box(cab, 0.32, 0.17, 0.02, c, 0, 0.11 + i * 0.19, 0.17, { mat: { rough: 0.45 } }); box(cab, 0.08, 0.02, 0.02, 0xffffff, 0, 0.17 + i * 0.19, 0.185); });
  box(cab, 0.08, 0.1, 0.08, 0xf4f1e8, -0.08, 0.65, 0); // tissue box
  const fan = bare ? null : standFan(R, -0.78, -0.48, 0.7);

  // right side: calendar, shelf, bed
  const cal = canvasTex(200, 280, (g, w, h) => {
    g.fillStyle = '#f5f2ea'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c94a3a'; g.fillRect(0, 0, w, 70);
    g.fillStyle = '#e8b04a'; g.fillRect(20, 16, 160, 38); // picture block, no text
    g.strokeStyle = '#bbb'; g.lineWidth = 2;
    for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(10 + i * 25.7, 90); g.lineTo(10 + i * 25.7, 260); g.stroke(); }
    for (let j = 0; j <= 6; j++) { g.beginPath(); g.moveTo(10, 90 + j * 28.3); g.lineTo(190, 90 + j * 28.3); g.stroke(); }
    g.fillStyle = 'rgba(246,214,24,0.8)'; g.fillRect(113, 175, 24, 26); // exam day, circled in highlighter
  });
  plane(R, 0.22, 0.3, new THREE.MeshStandardMaterial({ map: cal, roughness: 0.9 }), 0.92, 0.92, Z0 + 0.003);
  bookShelf(R, 0.92, 1.24, Z0 + 0.07);
  const floral = canvasTex(256, 256, (g) => {
    g.fillStyle = '#efe2c8'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 16; i++) { const x = (i % 4) * 64 + ((i >> 2) % 2) * 32 + 8, y = (i >> 2) * 64 + 14; g.fillStyle = '#e07a3a'; g.fillRect(x, y, 24, 24); g.fillRect(x + 7, y - 7, 10, 38); g.fillRect(x - 7, y + 7, 38, 10); g.fillStyle = '#7a9a4a'; g.fillRect(x + 26, y + 26, 12, 8); }
  });
  floral.wrapS = floral.wrapT = THREE.RepeatWrapping; floral.repeat.set(2, 3);
  const bed = group(R, 0.98, 0, 0.2);
  box(bed, 0.6, 0.16, 1.5, wood, 0, 0.08, 0);
  box(bed, 0.58, 0.1, 1.46, texMat(floral), 0, 0.21, 0);
  box(bed, 0.42, 0.07, 0.2, 0xf2efe6, 0, 0.29, -0.58, { r: 0.02 });
  box(bed, 0.62, 0.5, 0.05, wood, 0, 0.25, -0.77);
  box(bed, 0.5, 0.05, 0.6, 0xc9a36a, -0.02, 0.28, 0.35, { rot: [0, 0.1, 0], r: 0.015 }); // folded blanket

  // front wall: door with light under it, wardrobe, photo frame, switch
  const dr = group(R, (door.a0 + door.a1) / 2, 0, Z1);
  box(dr, door.a1 - door.a0, 1.13, 0.04, 0x7a4e2c, 0, 0.575, 0, { mat: { bump: 1.4 } });
  [0.35, 0.82].forEach(y => box(dr, 0.38, 0.3, 0.01, 0x6a4224, 0, y, -0.025));
  box(dr, 0.03, 0.03, 0.04, 0xc0a060, 0.2, 0.55, -0.04, { mat: { metal: 0.6, rough: 0.4 } });
  box(dr, door.a1 - door.a0 - 0.02, 0.012, 0.02, 0xfff5e0, 0, 0.006, 0.0, { mat: { emissive: 0xfff0d0, emissiveIntensity: time === 'night' ? 4 : 0.6 }, cast: false });
  const ward = group(R, -1.05, 0, 0.85);
  box(ward, 0.42, 1.2, 0.42, wood, 0, 0.6, 0);
  box(ward, 0.005, 1.1, 0.01, 0x4a2e1a, 0, 0.6, -0.215);
  [-1, 1].forEach(sd => box(ward, 0.02, 0.06, 0.02, 0xc0a060, sd * 0.03, 0.65, -0.22));
  const frame = group(R, 0.55, 0.95, Z1 - 0.01); frame.rotation.y = Math.PI;
  box(frame, 0.2, 0.25, 0.02, 0x5a3a20, 0, 0, 0);
  box(frame, 0.16, 0.21, 0.005, 0xd8c8a0, 0, 0, 0.012);
  box(frame, 0.08, 0.08, 0.005, 0x6a4a30, 0, 0.03, 0.016); box(frame, 0.1, 0.07, 0.005, 0x2a2a2a, 0, -0.05, 0.016); // a little graduate portrait
  box(R, 0.05, 0.08, 0.01, 0xf0ede4, 0.05, 0.62, Z1 - 0.005);

  // ---- light ----
  if (time === 'night') {
    s.add(new THREE.HemisphereLight(0x2e3d66, 0x120c08, 0.5));
    const moon = shadowSun(new THREE.DirectionalLight(0x86a6e6, 2.6), { size: 2.5, target: new THREE.Vector3(0.1, 0.4, -0.6) });
    moon.position.set(0.9, 2.6, -4.2); s.add(moon, moon.target);
    const sp = new THREE.SpotLight(0xffa954, 9, 0, 1.1, 0.6, 2);
    const w = new THREE.Vector3(); shade.updateWorldMatrix(true, true); shade.getWorldPosition(w);
    sp.position.copy(w).add(new THREE.Vector3(0, -0.02, 0)); sp.target.position.set(w.x + 0.12, 0.42, -0.72);
    sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.bias = -0.0004; sp.shadow.radius = 4; sp.shadow.camera.near = 0.02;
    s.add(sp, sp.target);
    const bounce = new THREE.PointLight(0xff9a48, 0.7, 0, 2); bounce.position.set(0.1, 0.7, -0.5); s.add(bounce);
    const under = new THREE.PointLight(0xdfe8ff, 0.08, 0, 2); under.position.set((door.a0 + door.a1) / 2, 0.03, Z1 - 0.05); s.add(under);
  } else {
    s.add(new THREE.HemisphereLight(0xffd9b0, 0x3a2a20, 0.45));
    const sun = shadowSun(new THREE.DirectionalLight(0xffb062, 8.5), { size: 2.5, target: new THREE.Vector3(0.1, 0.5, -0.5) });
    sun.position.set(-1.4, 2.6, -4.2); s.add(sun, sun.target);
    const sp = new THREE.PointLight(0xffc070, 0.12, 0, 2); const w = new THREE.Vector3(); shade.updateWorldMatrix(true, true); shade.getWorldPosition(w); sp.position.copy(w); s.add(sp);
    const fill = new THREE.PointLight(0xffd6a0, 0.5, 0, 2); fill.position.set(0, 1.2, 0.3); s.add(fill);
  }
  s.background = new THREE.Color(time === 'night' ? 0x0b1020 : 0xf0c08a);

  const cams = {
    front: camAt([0.1, 0.66, 1.02], [0.08, 0.52, -1.1]),
    reverse: camAt([0.12, 0.74, -0.9], [-0.05, 0.5, 1.1]),
  };
  return { scene: s, cams, exposure: time === 'night' ? 1.15 : 1.0, room: R, desk: D, shade };
}

export function camAt(pos, look, fov = 40) {
  const c = new THREE.PerspectiveCamera(fov, 16 / 9, 0.02, 200);
  c.position.set(...pos); c.lookAt(new THREE.Vector3(...look)); return c;
}

// ======================================================================
// L2 — HOUSE GATE AND NARROW STREET, DAWN. Street runs along x; the low sun is at -x.
// ======================================================================
export function buildStreet() {
  const s = new THREE.Scene();
  const R = group(s, 0, 0, 0, 'street');
  s.fog = new THREE.Fog(0xf0bf8a, 7, 42);

  // sky dome + low sun disk far down the street (-x)
  const skyTex = gradTex([[0, '#7f9cc8'], [0.35, '#d6b8b0'], [0.5, '#f7c48a'], [0.56, '#ffcf8e'], [1, '#e0a070']]);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), basic(0xffffff, { map: skyTex, side: THREE.BackSide, fog: false }));
  dome.rotation.y = 0; s.add(dome);
  const sunDisk = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 12), basic(0xfff1c8, { fog: false, toneMapped: false }));
  sunDisk.position.set(-70, 4.2, 1.5); s.add(sunDisk);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 12), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0.25, fog: false, depthWrite: false }));
  glow.position.copy(sunDisk.position); s.add(glow);

  // road, gutters, sidewalks
  const asphalt = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a4744'; g.fillRect(0, 0, w, h); reseed(51);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${90 + rand() * 40 | 0},${88 + rand() * 36 | 0},${84 + rand() * 30 | 0},0.35)`; g.fillRect(rand() * w, rand() * h, 30 + rand() * 120, 20 + rand() * 60); }
    g.strokeStyle = 'rgba(20,20,20,0.6)'; g.lineWidth = 2;
    for (let i = 0; i < 10; i++) { g.beginPath(); let x = rand() * w, y = rand() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rand() - 0.5) * 60; y += (rand() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
  });
  asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(14, 1);
  box(R, 40, 0.04, 1.3, texMat(asphalt, { rough: 0.95 }), -12, -0.02, 0, { r: 0.002 });
  const conc = mat(0xa39b90, { bump: 1.5 });
  [-1, 1].forEach(sd => {
    box(R, 40, 0.06, 0.12, mat(0x7d766c), -12, -0.04, sd * 0.71);          // gutter channel
    box(R, 40, 0.06, 0.3, conc, -12, 0.03, sd * 0.92);                     // sidewalk edge
  });

  // ---- north side: fence + green gate + the family house ----
  const fenceM = mat(0xe8b49a, { bump: 1.2 }), capM = mat(0xd49c80);
  const fz = -1.1;
  box(R, 1.15, 0.8, 0.12, fenceM, -1.02, 0.4, fz); box(R, 1.2, 0.05, 0.16, capM, -1.02, 0.82, fz);
  box(R, 0.85, 0.8, 0.12, fenceM, 0.87, 0.4, fz); box(R, 0.9, 0.05, 0.16, capM, 0.87, 0.82, fz);
  [-0.47, 0.47].forEach(x => { box(R, 0.14, 1.0, 0.16, fenceM, x, 0.5, fz); box(R, 0.18, 0.06, 0.2, capM, x, 1.03, fz); });
  const gateM = mat(0x2f7350, { rough: 0.6, metal: 0.2, bump: 0.8 });
  [-1, 1].forEach(sd => {
    const leaf = group(R, sd * 0.2, 0, fz + 0.01);
    box(leaf, 0.38, 0.035, 0.035, gateM, 0, 0.88, 0); box(leaf, 0.38, 0.035, 0.035, gateM, 0, 0.06, 0); box(leaf, 0.38, 0.03, 0.03, gateM, 0, 0.47, 0);
    box(leaf, 0.035, 0.85, 0.035, gateM, -0.17, 0.47, 0); box(leaf, 0.035, 0.85, 0.035, gateM, 0.17, 0.47, 0);
    for (let i = 1; i < 7; i++) box(leaf, 0.016, 0.82, 0.016, gateM, -0.17 + i * 0.0486, 0.47, 0);
    for (let i = 0; i < 4; i++) box(leaf, 0.03, 0.06, 0.016, gateM, -0.12 + i * 0.08, 0.93, 0); // spikes
  });
  box(R, 0.06, 0.06, 0.02, 0x9a9a9a, 0.02, 0.5, fz + 0.04, { mat: { metal: 0.6 } }); // latch
  // the house behind the gate
  const H1 = group(R, 0, 0, -2.3);
  box(H1, 2.6, 1.5, 1.8, mat(0xefc9a4, { bump: 1.1 }), 0, 0.75, 0);
  box(H1, 2.9, 0.08, 2.1, mat(0x8a3a2a, { bump: 1.2 }), 0, 1.62, 0.1, { rot: [0.12, 0, 0] });
  [-0.7, 0.7].forEach(x => {
    box(H1, 0.5, 0.42, 0.03, 0x2a3540, x, 0.95, 0.9, { mat: { rough: 0.3 } });
    for (let i = 0; i < 5; i++) box(H1, 0.012, 0.42, 0.012, 0x222222, x - 0.2 + i * 0.1, 0.95, 0.925);
    box(H1, 0.56, 0.03, 0.06, 0xe9e2d4, x, 0.72, 0.92);
  });
  box(H1, 0.42, 0.85, 0.03, 0x7a4e2c, 0, 0.43, 0.91);
  box(H1, 0.9, 0.04, 0.9, mat(0xb6aea0), 0, 0.02, 1.3);                 // front yard slab
  // plants in old paint cans along the fence
  reseed(61);
  [[-1.4, 0.7], [-0.85, 0.65], [0.7, 0.7], [1.08, 0.68]].forEach(([x], i) => {
    const can = group(R, x, 0, fz + 0.2);
    box(can, 0.13, 0.15, 0.13, [0xd8d4cc, 0x9aa0a8, 0xc8b8a0, 0xa04030][i], 0, 0.075, 0, { mat: { metal: 0.3, rough: 0.6 } });
    box(can, 0.135, 0.02, 0.135, 0x8a5a30, 0, 0.02, 0, { mat: { rough: 0.9 } });             // rust band
    for (let k = 0; k < 9; k++) { const sz = 0.05 + rand() * 0.05; box(can, sz, sz, sz, [0x3f7a3a, 0x58923f, 0x2f6a34][k % 3], (rand() - 0.5) * 0.14, 0.17 + rand() * 0.2, (rand() - 0.5) * 0.12, { rot: [rand(), rand(), rand()] }); }
  });

  // ---- corner store (sari-sari) to the right of the gate ----
  const ST = group(R, 1.95, 0, -1.25);
  box(ST, 1.0, 1.25, 0.9, mat(0x9ec9b8, { bump: 1.1 }), 0, 0.625, -0.3);
  box(ST, 1.2, 0.04, 0.55, mat(0x9aa4a8, { metal: 0.5, rough: 0.5 }), 0, 1.25, 0.3, { rot: [-0.2, 0, 0] }); // awning
  box(ST, 0.7, 0.5, 0.05, 0x2b2016, 0, 0.75, 0.16);
  const shelfCols = [0xc23b2e, C.yellow, 0x2a57a8, 0xf0f0f0, 0x2f8a5a, 0xe07a3a];
  for (let r = 0; r < 3; r++) { box(ST, 0.66, 0.012, 0.06, 0x7a4e2c, 0, 0.56 + r * 0.16, 0.12); for (let k = 0; k < 9; k++) box(ST, 0.05, 0.08, 0.04, shelfCols[(k + r) % 6], -0.28 + k * 0.07, 0.6 + r * 0.16, 0.12, { mat: { emissive: 0x000000 } }); }
  for (let i = 0; i <= 10; i++) box(ST, 0.012, 0.52, 0.012, 0x2a2a2a, -0.35 + i * 0.07, 0.75, 0.2);
  box(ST, 0.8, 0.05, 0.16, 0x7a4e2c, 0, 0.5, 0.24);                                    // counter
  box(ST, 0.06, 0.06, 0.06, C.yellow, -0.25, 0.555, 0.24);                             // a yellow tin on the counter
  // light inside the store
  const stl = new THREE.PointLight(0xfff0d0, 0.15, 0, 2); stl.position.set(1.95, 0.95, -1.15); s.add(stl);

  // ---- the rest of the street, both sides, procedurally ----
  reseed(71);
  const pal = [0xe9d8b4, 0xc9d9c0, 0xe8c0a8, 0xbfcfdc, 0xf0e0a0, 0xd6d0c4, 0xb8b0a4];
  const houseRow = (side, xStart, xEnd, skipA, skipB) => {
    let x = xStart;
    while (x > xEnd) {
      const w = 1.6 + rand() * 1.1, cx = x - w / 2;
      if (!(cx + w / 2 > skipA && cx - w / 2 < skipB)) {
        const h = 1.1 + rand() * 0.9, dep = 1.6, z = side * (1.15 + dep / 2 + rand() * 0.15);
        const hollow = rand() > 0.75;
        const wm = hollow ? texMat(canvasTex(256, 256, (g) => { g.fillStyle = '#9a958c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#7d786f'; for (let yy = 0; yy < 256; yy += 32) g.fillRect(0, yy, 256, 3); for (let yy = 0; yy < 256; yy += 32) for (let xx = (yy / 32 % 2) * 32; xx < 256; xx += 64) g.fillRect(xx, yy, 3, 32); })) : mat(pal[(rand() * pal.length) | 0], { bump: 1.1 });
        box(R, w - 0.06, h, dep, wm, cx, h / 2, z);
        if (rand() > 0.45) { box(R, w + 0.1, 0.07, dep + 0.3, mat([0x8a3a2a, 0x6d7a80, 0x4a5a4a][(rand() * 3) | 0], { metal: 0.2, bump: 1.2 }), cx, h + 0.1, z - side * 0.05, { rot: [side * 0.14, 0, 0] }); }
        else { box(R, w - 0.04, 0.06, dep + 0.02, mat(0x8f8a82), cx, h + 0.03, z); for (let k = 0; k < 4; k++) box(R, 0.012, 0.18, 0.012, 0x6a4030, cx - w / 2 + 0.2 + k * 0.3, h + 0.15, z - side * (dep / 2 - 0.1)); } // rebar on a flat roof
        const nW = Math.max(1, Math.floor(w / 0.7));
        for (let k = 0; k < nW; k++) {
          const wx = cx - w / 2 + (k + 0.5) * (w / nW), wy = h * 0.6;
          box(R, 0.34, 0.3, 0.03, 0x2a3540, wx, wy, z - side * (dep / 2 + 0.005), { mat: { rough: 0.3 } });
          for (let b = 0; b < 4; b++) box(R, 0.01, 0.3, 0.01, 0x222222, wx - 0.12 + b * 0.08, wy, z - side * (dep / 2 + 0.02));
        }
        if (rand() > 0.5) box(R, 0.3, 0.6, 0.03, [0x7a4e2c, 0x3a5a7a, 0x8a2a2a][(rand() * 3) | 0], cx + w * 0.3, 0.3, z - side * (dep / 2 + 0.005));
        if (rand() > 0.6) for (let k = 0; k < 5; k++) box(R, 0.08, 0.1, 0.005, [0xc23b2e, 0x2a57a8, 0xf0f0f0, C.yellow, 0x2f8a5a][k], cx - 0.3 + k * 0.13, h * 0.85, z - side * (dep / 2 + 0.06), { rot: [0, 0, (rand() - 0.5) * 0.3] }); // laundry
      }
      x -= w;
    }
  };
  houseRow(-1, 6, -28, -1.7, 2.5);
  houseRow(1, 6, -28, -3.5, 4.5);

  // power poles + tangled wires on the north side
  const poleM = mat(0xb4ada2, { bump: 1.4 });
  const poles = [];
  for (let x = 1.4; x > -28; x -= 4.2) {
    box(R, 0.1, 2.7, 0.1, poleM, x, 1.35, -0.82);
    box(R, 0.7, 0.06, 0.06, poleM, x, 2.45, -0.82); box(R, 0.5, 0.05, 0.05, poleM, x, 2.2, -0.82);
    if (Math.abs(x - 1.4) < 0.01 || Math.abs(x + 11.2) < 0.1) box(R, 0.22, 0.3, 0.2, 0x7d8288, x, 1.95, -0.72, { mat: { metal: 0.4 } }); // transformer
    poles.push(x);
  }
  for (let i = 0; i < poles.length - 1; i++) {
    const a = poles[i], b = poles[i + 1];
    [[-0.3, 2.47, 0.28], [0.3, 2.47, 0.32], [0, 2.47, 0.36], [-0.2, 2.22, 0.3], [0.2, 2.22, 0.42]].forEach(([dz, y, sag]) => wire(R, new THREE.Vector3(a, y, -0.82 + dz), new THREE.Vector3(b, y, -0.82 + dz), sag, 0x161616, 0.007));
  }
  // service drops to the house and the store, plus a messy bundle near the gate pole
  wire(R, new THREE.Vector3(1.4, 2.2, -0.82), new THREE.Vector3(0.4, 1.45, -1.45), 0.2);
  wire(R, new THREE.Vector3(1.4, 2.2, -0.82), new THREE.Vector3(1.9, 1.3, -1.0), 0.1);
  wire(R, new THREE.Vector3(1.4, 2.47, -0.82), new THREE.Vector3(-1.6, 2.0, 1.3), 0.4);
  for (let k = 0; k < 4; k++) wire(R, new THREE.Vector3(1.4, 1.75 + k * 0.05, -0.75), new THREE.Vector3(1.4, 1.6 + k * 0.04, -0.75 + 0.01), 0.18 + k * 0.05, 0x161616, 0.008); // coiled loops

  // ---- dawn light ----
  s.add(new THREE.HemisphereLight(0xbcc8e8, 0x8a6a50, 0.9));
  const sun = shadowSun(new THREE.DirectionalLight(0xffb468, 4.0), { size: 16, target: new THREE.Vector3(-8, 0, 0) });
  sun.position.set(-8 - 18, 4.4, 1.6); s.add(sun, sun.target);
  const cams = {
    front: camAt([0.25, 0.62, 2.45], [0.25, 0.8, -1.5]),
    reverse: camAt([0.35, 0.7, -0.5], [-12, 1.05, 0.05], 38),
  };
  return { scene: s, cams, exposure: 1.0, bloom: 0.5 };
}

// ======================================================================
// L3 — PUBLIC UNIVERSITY CLASSROOM, MORNING. Windows on the left wall (-x).
// ======================================================================
function armchair(parent, x, z, rot = 0) {
  const g = group(parent, x, 0, z, 'armchair'); g.rotation.y = rot;
  const metal = mat(0x2b2b2b, { metal: 0.5, rough: 0.5 }), wood = mat(0x9a6a3c, { bump: 1.4 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(g, 0.02, 0.22, 0.02, metal, a * 0.12, 0.11, b * 0.11));
  box(g, 0.28, 0.025, 0.27, wood, 0, 0.225, 0);
  box(g, 0.28, 0.15, 0.025, wood, 0, 0.36, -0.13, { rot: [-0.1, 0, 0] });
  [-1, 1].forEach(a => box(g, 0.02, 0.2, 0.02, metal, a * 0.12, 0.33, -0.13));
  box(g, 0.13, 0.02, 0.3, wood, 0.18, 0.35, 0.02);                    // writing tablet on the right
  box(g, 0.02, 0.13, 0.02, metal, 0.2, 0.285, -0.1);
  return g;
}
export function buildClassroom() {
  const s = new THREE.Scene();
  const R = group(s, 0, 0, 0, 'classroom');
  const X0 = -3, X1 = 3, Z0 = -3.5, Z1 = 3.5, Hh = 1.9;
  const upper = mat(0xeadfb8, { bump: 1.1 }), lower = mat(0x6f9070, { bump: 1.1 });

  const floorTex = tileTex('#c9c5bb', '#b2ada2', 12, '#8a857c'); floorTex.repeat.set(4, 5);
  box(R, X1 - X0, 0.04, Z1 - Z0, texMat(floorTex, { rough: 0.8 }), 0, -0.02, 0, { r: 0.002 });
  box(R, X1 - X0, 0.04, Z1 - Z0, mat(0xe9e6dc), 0, Hh + 0.02, 0, { r: 0.002 });

  // left wall: three window openings
  const wins = [-2.1, -0.1, 1.9].map(z => ({ a0: z - 0.62, a1: z + 0.62, y0: 0.62, y1: 1.52 }));
  const dado = 0.6;
  // build left wall in two colour bands
  wallWithHoles(R, { axis: 'z', from: Z0, to: Z1, at: X0 - 0.03, h: Hh, holes: wins, m: upper });
  box(R, 0.012, dado, Z1 - Z0, lower, X0 + 0.006, dado / 2, 0, { r: 0.001 });
  wins.forEach(w => { const j = jalousie(R, w.a1 - w.a0, w.y1 - w.y0, { louvres: 11, open: 0.85, frame: 0x8a6a4a }); j.position.set(X0 - 0.03, (w.y0 + w.y1) / 2, (w.a0 + w.a1) / 2); j.rotation.y = Math.PI / 2; });
  // faded yellow curtain bunched at the front window
  for (let i = 0; i < 5; i++) box(R, 0.05, 1.0, 0.07, 0xe3cd6e, X0 + 0.08, 1.04, wins[0].a1 - 0.05 - i * 0.07, { rot: [0, 0, (i % 2 ? 0.03 : -0.03)], mat: { rough: 0.95, bump: 1.6 } });
  box(R, 0.03, 0.03, 1.4, 0x6a4a30, X0 + 0.08, 1.56, wins[0].a1 - 0.6);

  // other walls
  const board = { a0: 0, a1: 0, y0: 0, y1: 0 };
  wallWithHoles(R, { axis: 'x', from: X0, to: X1, at: Z0 - 0.03, h: Hh, m: upper });
  const backDoor = { a0: 1.9, a1: 2.6, y0: 0, y1: 1.35 };
  wallWithHoles(R, { axis: 'x', from: X0, to: X1, at: Z1 + 0.03, h: Hh, holes: [backDoor], m: upper });
  wallWithHoles(R, { axis: 'z', from: Z0, to: Z1, at: X1 + 0.03, h: Hh, m: upper });
  box(R, X1 - X0, dado, 0.012, lower, 0, dado / 2, Z0 + 0.006, { r: 0.001 });
  box(R, X1 - X0, dado, 0.012, lower, 0, dado / 2, Z1 - 0.006, { r: 0.001 });
  box(R, 0.012, dado, Z1 - Z0, lower, X1 - 0.006, dado / 2, 0, { r: 0.001 });

  // chalkboard on the front wall
  const chalk = canvasTex(1024, 300, (g, w, h) => {
    g.fillStyle = '#2f5543'; g.fillRect(0, 0, w, h); reseed(81);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(230,235,225,${0.03 + rand() * 0.05})`; const x = rand() * w, y = rand() * h; g.save(); g.translate(x, y); g.rotate((rand() - 0.5) * 0.6); g.fillRect(-90, -14, 120 + rand() * 120, 28 + rand() * 20); g.restore(); }
  });
  box(R, 3.4, 0.95, 0.05, 0x6a4a2c, 0, 1.03, Z0 + 0.02);
  box(R, 3.25, 0.82, 0.02, texMat(chalk, { rough: 0.95, bump: 0.6 }), 0, 1.03, Z0 + 0.05);
  box(R, 3.3, 0.03, 0.08, 0x6a4a2c, 0, 0.6, Z0 + 0.08);
  [-1.2, -0.4, 0.9].forEach((x, i) => box(R, 0.05, 0.012, 0.012, i === 2 ? C.yellow : 0xf3f1ea, x, 0.622, Z0 + 0.08)); // chalk, one yellow
  box(R, 0.12, 0.03, 0.05, 0x3a3a3a, 0.4, 0.63, Z0 + 0.08); box(R, 0.12, 0.012, 0.05, 0xd8c8a8, 0.4, 0.645, Z0 + 0.08); // eraser
  // wall clock above the board
  const clockTex = canvasTex(256, 256, (g) => { g.fillStyle = '#f5f3ec'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#222'; for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 6); g.fillRect(-4, -112, 8, i % 3 ? 14 : 24); g.restore(); } g.save(); g.translate(128, 128); g.rotate(-0.4); g.fillRect(-5, -70, 10, 76); g.restore(); g.save(); g.translate(128, 128); g.rotate(2.6); g.fillRect(-3, -96, 6, 100); g.restore(); });
  box(R, 0.26, 0.26, 0.04, 0x2a2a2a, 0, 1.68, Z0 + 0.02);
  plane(R, 0.22, 0.22, new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.6 }), 0, 1.68, Z0 + 0.045);

  // teacher's table, front left
  const T = group(R, -1.75, 0, -2.75);
  const tw = mat(0x7a4e2c, { bump: 1.4 });
  box(T, 0.9, 0.04, 0.45, tw, 0, 0.42, 0);
  box(T, 0.88, 0.38, 0.03, tw, 0, 0.21, 0.2);
  [-1, 1].forEach(a => box(T, 0.04, 0.4, 0.43, tw, a * 0.43, 0.2, 0));
  box(T, 0.22, 0.05, 0.28, 0x2a4a7a, -0.2, 0.465, 0); box(T, 0.2, 0.04, 0.26, 0x8a2a2a, -0.2, 0.505, 0.0, { rot: [0, 0.15, 0] }); // class record + book
  makeReviewer(T, 0.15, 0.44, 0.02, { rotY: -0.3 });                                       // stack of test papers
  cyl(T, 0.03, 0.03, 0.08, 0x3a6a8a, 0.36, 0.48, -0.1, { seg: 8 }); box(T, 0.01, 0.1, 0.01, C.yellow, 0.36, 0.53, -0.1); // pen cup with a yellow pen
  monoblocChair(R, -1.75, -3.15, 0, 0x2e6a8a);

  // 5 rows x 6 armchairs
  reseed(91);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
    const ch = armchair(R, -1.95 + c * 0.78 + (rand() - 0.5) * 0.05, -1.55 + r * 0.82 + (rand() - 0.5) * 0.05, (rand() - 0.5) * 0.1);
    if (rand() > 0.72) box(ch, 0.16, 0.18, 0.08, [0x22305a, 0x8a2a2a, 0x2f6a4a, 0x3a3a3a][(rand() * 4) | 0], 0, 0.33, -0.1, { r: 0.02 }); // a bag on the backrest
  }

  // ceiling fans + fluorescent fixtures (off)
  [[0, -1.0], [0, 1.6]].forEach(([x, z]) => {
    const f = group(R, x, Hh, z);
    box(f, 0.03, 0.18, 0.03, 0xe8e4da, 0, -0.09, 0); box(f, 0.1, 0.05, 0.1, 0xe8e4da, 0, -0.2, 0);
    for (let i = 0; i < 3; i++) { const b = group(f, 0, -0.2, 0); b.rotation.y = i * 2.094 + 0.4; box(b, 0.42, 0.01, 0.08, 0xd8d2c4, 0.25, 0, 0); }
  });
  [[-1.4, -1.8], [1.4, -1.8], [-1.4, 1.2], [1.4, 1.2]].forEach(([x, z]) => { box(R, 0.6, 0.03, 0.1, 0xe8e6e0, x, Hh - 0.02, z); cyl(R, 0.014, 0.014, 0.56, 0xf6f6f2, x, Hh - 0.05, z, { rot: [0, 0, Math.PI / 2], seg: 8 }); });

  // back wall: bulletin board, door, cabinet, broom
  const BB = group(R, -1.2, 1.05, Z1 - 0.01);
  box(BB, 1.8, 0.75, 0.03, 0xb98a55, 0, 0, 0, { mat: { bump: 2 } });
  reseed(95);
  for (let i = 0; i < 9; i++) box(BB, 0.22 + rand() * 0.1, 0.16 + rand() * 0.08, 0.008, [0xf0e0a0, 0xc23b2e, 0x2a57a8, 0xf3f1ea, C.yellow, 0x2f8a5a][i % 6], -0.7 + (i % 5) * 0.34, (i < 5 ? 0.17 : -0.17), -0.02, { rot: [0, 0, (rand() - 0.5) * 0.15] });
  const bd = group(R, (backDoor.a0 + backDoor.a1) / 2, 0, Z1);
  box(bd, backDoor.a1 - backDoor.a0, 1.33, 0.04, 0x7a4e2c, 0, 0.665, 0);
  box(bd, 0.04, 0.04, 0.04, 0xc0a060, -0.26, 0.62, -0.04);
  box(R, 0.5, 0.7, 0.35, mat(0x8a8f92, { metal: 0.4, rough: 0.5 }), 1.2, 0.35, Z1 - 0.2);
  box(R, 0.02, 0.8, 0.02, 0x8a6a3a, 2.85, 0.42, Z1 - 0.15, { rot: [0.1, 0, -0.1] }); box(R, 0.16, 0.16, 0.05, 0xc9a050, 2.81, 0.08, Z1 - 0.15, { rot: [0.1, 0, -0.1], mat: { bump: 2 } });
  box(R, 0.2, 0.25, 0.2, 0x2f6a4a, 2.6, 0.125, -3.2);                                     // trash bin, front right

  // outside the windows: bright sky and trees
  const skyTex = gradTex([[0, '#9fc4e8'], [0.7, '#d8e8f2'], [1, '#eef2e8']]);
  const skyP = plane(R, 12, 5, basic(0xffffff, { map: skyTex, fog: false }), -6.5, 1.5, 0, [0, Math.PI / 2, 0]);
  reseed(99);
  for (let i = 0; i < 26; i++) { const sz = 0.4 + rand() * 0.5; box(R, sz, sz, sz, [0x4f8a3f, 0x3f7a35, 0x66a04a][i % 3], -4.2 - rand() * 1.5, 1.2 + rand() * 1.1, -3.5 + rand() * 7, { rot: [rand(), rand(), rand()], cast: false }); }
  [-2.6, 0.4, 2.8].forEach(z => box(R, 0.16, 1.6, 0.16, 0x6a4a30, -4.6, 0.8, z, { cast: false }));

  // ---- morning light ----
  s.add(new THREE.HemisphereLight(0xe8eefc, 0x8a7a60, 1.05));
  const sun = shadowSun(new THREE.DirectionalLight(0xfff0d6, 7.5), { size: 5, target: new THREE.Vector3(0, 0, 0) });
  sun.position.set(-9, 6.5, -2.4); s.add(sun, sun.target);
  const bounce = new THREE.PointLight(0xfff4e0, 0.6, 0, 2); bounce.position.set(0.8, 0.9, 0.5); s.add(bounce);
  s.background = new THREE.Color(0xdfe8ee);
  const cams = {
    front: camAt([0.7, 1.08, 3.3], [0, 0.72, -3.5]),
    reverse: camAt([-0.35, 1.08, -3.25], [0.25, 0.6, 3.5]),
  };
  return { scene: s, cams, exposure: 1.0 };
}
