// Props and vehicles for Bahala Na, in the same rough-block style.
import * as THREE from 'three';
import { box, cyl, group, mat, canvasTex, plane, C, rand, reseed, grainTex } from './kit.js';

const texMat = (tex, o = {}) => new THREE.MeshStandardMaterial({ map: tex, roughness: o.rough ?? 0.9, bumpMap: grainTex, bumpScale: o.bump ?? 1.2, metalness: o.metal ?? 0 });

// the photocopied reviewer: top page printed with lines, most of them highlighted
export const pageTex = (allYellow = false) => canvasTex(256, 330, (g, w, h) => {
  g.fillStyle = '#f3f0e6'; g.fillRect(0, 0, w, h);
  reseed(allYellow ? 3 : 9);
  for (let y = 26; y < h - 16; y += 11) {
    const len = 150 + rand() * 70;
    if (allYellow || rand() > 0.45) { g.fillStyle = 'rgba(246,214,24,0.75)'; g.fillRect(16, y - 5, len + 6, 10); }
    g.fillStyle = 'rgba(40,40,40,0.55)'; g.fillRect(20, y - 1, len, 2.5);
  }
  g.fillStyle = 'rgba(40,40,40,0.75)'; g.fillRect(20, 8, 110, 6); // heading bar, not readable text
});

export function makeReviewer(parent, x, y, z, { rotY = 0, thick = 0.035, allYellow = false } = {}) {
  const g = group(parent, x, y, z, 'reviewer'); g.rotation.y = rotY;
  box(g, 0.17, thick, 0.22, 0xeeeadd, 0, thick / 2, 0, { r: 0.003 });
  for (let i = 0; i < 4; i++) box(g, 0.172, 0.002, 0.222, 0xd8d3c4, 0, thick * (0.2 + i * 0.2), 0, { r: 0.0005, cast: false });
  const top = plane(g, 0.168, 0.218, new THREE.MeshStandardMaterial({ map: pageTex(allYellow), roughness: 0.95 }), 0, thick + 0.0008, 0, [-Math.PI / 2, 0, 0]);
  box(g, 0.05, 0.012, 0.022, 0x151515, 0, thick + 0.004, -0.1, { mat: { rough: 0.4 } }); // binder clip
  box(g, 0.04, 0.03, 0.004, 0x9a9a9a, 0, thick + 0.018, -0.105, { rot: [0.5, 0, 0], mat: { metal: 0.7, rough: 0.4 } });
  return g;
}
export function makeHighlighter(parent, x, y, z, rotY = 0, capOn = true) {
  const g = group(parent, x, y, z, 'highlighter'); g.rotation.y = rotY;
  box(g, 0.02, 0.018, 0.09, C.yellow, 0, 0.009, 0, { mat: { rough: 0.6 } });
  if (capOn) box(g, 0.022, 0.02, 0.035, 0xd9b80e, 0, 0.01, 0.058, { mat: { rough: 0.6 } });
  else box(g, 0.012, 0.012, 0.012, 0xc9a50a, 0, 0.009, 0.05);
  return g;
}
export function makeMug(parent, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'mug'); g.rotation.y = rotY;
  const enamel = mat(0xf2efe8, { rough: 0.5, bump: 0.4 });
  cyl(g, 0.031, 0.029, 0.066, enamel, 0, 0.033, 0, { seg: 20 });
  cyl(g, 0.0325, 0.0325, 0.006, 0x1f3a7a, 0, 0.064, 0, { seg: 20, mat: { rough: 0.45 } }); // navy rim
  cyl(g, 0.027, 0.027, 0.002, 0x2a1a10, 0, 0.012, 0, { seg: 20 });                          // empty, just a coffee stain
  box(g, 0.012, 0.045, 0.03, enamel, 0.036, 0.034, 0);
  box(g, 0.008, 0.008, 0.002, 0x2a2a2a, -0.012, 0.05, 0.03);                                 // chip
  return g;
}
export function makePhone(parent, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'phone'); g.rotation.y = rotY;
  box(g, 0.058, 0.009, 0.12, 0x161616, 0, 0.0045, 0, { mat: { rough: 0.45 }, r: 0.004 });
  box(g, 0.022, 0.003, 0.022, 0x2c2c2c, -0.012, 0.0095, -0.04, { r: 0.002 }); // camera bump (face down)
  return g;
}
export function makeCoil(parent, x, y, z) {
  const g = group(parent, x, y, z, 'mosquitoCoil');
  cyl(g, 0.045, 0.045, 0.006, 0x9c9a95, 0, 0.003, 0, { seg: 18, mat: { metal: 0.6, rough: 0.5 } }); // tin lid
  const pts = []; for (let i = 0; i < 120; i++) { const a = i * 0.21, r = 0.006 + i * 0.00028; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.01, Math.sin(a) * r)); }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.0028, 4), mat(0x2f4a2a, { rough: 0.9 }));
  coil.castShadow = true; g.add(coil);
  box(g, 0.006, 0.006, 0.006, 0xff6a20, 0.039, 0.011, 0, { mat: { emissive: 0xff4a10, emissiveIntensity: 2 } }); // glowing tip
  const smoke = []; for (let i = 0; i < 40; i++) smoke.push(new THREE.Vector3(0.039 + Math.sin(i * 0.35) * 0.012 * (i / 40), 0.012 + i * 0.005, Math.cos(i * 0.27) * 0.01 * (i / 40)));
  const sm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(smoke), 80, 0.0022, 4), new THREE.MeshBasicMaterial({ color: 0xd8d8e0, transparent: true, opacity: 0.16, depthWrite: false }));
  sm.castShadow = false; sm.userData.noShadow = true; g.add(sm);
  return g;
}
export function makePandesalBag(parent, x, y, z, rotY = 0) {
  const g = group(parent, x, y, z, 'pandesal'); g.rotation.y = rotY;
  const paper = mat(0xb08a5c, { bump: 1.4 });
  box(g, 0.12, 0.13, 0.07, paper, 0, 0.065, 0, { r: 0.004 });
  box(g, 0.124, 0.02, 0.06, 0x9c7a50, 0, 0.13, 0, { rot: [0.25, 0, 0], r: 0.003 });
  const bun = mat(0xc88a4a, { bump: 1.6 });
  [[-0.03, 0.01], [0.025, -0.008], [0.0, 0.02]].forEach(([bx, bz], i) => {
    box(g, 0.055, 0.04, 0.045, bun, bx, 0.15 + i * 0.006, bz, { r: 0.012, rot: [0.2 * i, 0.4 * i, 0.1] });
    box(g, 0.05, 0.008, 0.04, 0xe2c39a, bx, 0.172 + i * 0.006, bz, { r: 0.003, rot: [0.2 * i, 0.4 * i, 0.1] }); // breadcrumb top
  });
  return g;
}
export function makeYellowPad(parent, x, y, z, rotY = 0) {
  const tex = canvasTex(256, 360, (g, w, h) => {
    g.fillStyle = '#f2df7a'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(70,110,170,0.55)'; for (let yy = 40; yy < h; yy += 13) g.fillRect(0, yy, w, 1.5);
    g.fillStyle = 'rgba(190,60,60,0.6)'; g.fillRect(34, 0, 2, h);
    g.fillStyle = 'rgba(200,170,60,0.6)'; for (let yy = 0; yy < 8; yy++) g.fillRect(0, yy, w, 1); // torn top edge
  });
  const g = group(parent, x, y, z, 'yellowPad'); g.rotation.y = rotY;
  plane(g, 0.15, 0.21, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide }), 0, 0.001, 0, [-Math.PI / 2, 0, 0]);
  return g;
}

// ======================================================================
// JEEPNEY — generic, chrome body, painted stripes with yellow trim, open rear step.
// No brand, no readable route sign. Length runs along +x (front at +x).
// ======================================================================
export function makeJeepney() {
  const J = group(null, 0, 0, 0, 'jeepney');
  const chrome = mat(0xc9ced2, { metal: 0.75, rough: 0.32, bump: 0.5 });
  const dark = mat(0x1d1d1f, { rough: 0.8 });
  const L = 3.2, W = 1.12, floorY = 0.36, beltY = 0.78, roofY = 1.2;

  // painted side panel: white base, red + blue stripes, yellow trim, abstract shapes (no text)
  const sideTex = canvasTex(1024, 160, (g, w, h) => {
    g.fillStyle = '#ece9e1'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c23b2e'; g.fillRect(0, 34, w, 26);
    g.fillStyle = '#2a57a8'; g.fillRect(0, 66, w, 18);
    g.fillStyle = '#f4d21e'; g.fillRect(0, 26, w, 8); g.fillRect(0, 88, w, 8); g.fillRect(0, h - 12, w, 12);
    for (let i = 0; i < 9; i++) { const x = 60 + i * 110; g.fillStyle = ['#c23b2e', '#2a57a8', '#2f8a5a'][i % 3]; g.beginPath(); g.moveTo(x, 104); g.lineTo(x + 40, 104); g.lineTo(x + 20, 140); g.fill(); }
  });
  const sideM = texMat(sideTex, { rough: 0.55, bump: 0.6 });

  // chassis, wheels, fenders
  box(J, L * 0.96, 0.12, W * 0.86, dark, 0, floorY - 0.08, 0);
  [[1.02, 1], [1.02, -1], [-0.95, 1], [-0.95, -1]].forEach(([x, s]) => {
    const w = group(J, x, 0.19, s * (W / 2 - 0.04));
    cyl(w, 0.19, 0.19, 0.14, 0x141414, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 8, mat: { rough: 0.9 } });
    cyl(w, 0.1, 0.1, 0.15, chrome, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], seg: 8 });
    box(J, 0.5, 0.04, 0.2, chrome, x, 0.42, s * (W / 2 - 0.02));
  });
  // cabin body (side panels both sides), floor, rear
  [-1, 1].forEach(s => {
    box(J, 2.85, beltY - floorY, 0.05, sideM, -0.17, (beltY + floorY) / 2, s * W / 2);
    box(J, 2.85, 0.03, 0.06, chrome, -0.17, beltY + 0.015, s * W / 2); // belt chrome trim
    // window pillars
    for (let i = 0; i < 7; i++) box(J, 0.05, roofY - beltY, 0.05, chrome, -1.55 + i * 0.44, (roofY + beltY) / 2, s * W / 2);
  });
  box(J, 2.85, 0.04, W, mat(0x6b5a48), -0.17, floorY, 0);
  // benches (red vinyl) along both sides inside
  [-1, 1].forEach(s => { box(J, 2.4, 0.06, 0.2, 0xa8322a, -0.25, floorY + 0.2, s * (W / 2 - 0.14), { mat: { rough: 0.55 } }); box(J, 2.4, 0.2, 0.04, 0xa8322a, -0.25, floorY + 0.34, s * (W / 2 - 0.05), { mat: { rough: 0.55 } }); });
  // roof with rails
  box(J, 3.0, 0.08, W + 0.06, chrome, -0.1, roofY + 0.04, 0);
  box(J, 2.9, 0.05, W - 0.1, sideM, -0.1, roofY + 0.1, 0);
  [-1, 1].forEach(s => box(J, 2.6, 0.03, 0.03, chrome, -0.2, roofY + 0.16, s * (W / 2 - 0.08)));
  // rear: open doorway with a step and grab rails
  box(J, 0.05, beltY - floorY, 0.28, sideM, -1.6, (beltY + floorY) / 2, W / 2 - 0.14);
  box(J, 0.05, beltY - floorY, 0.28, sideM, -1.6, (beltY + floorY) / 2, -W / 2 + 0.14);
  box(J, 0.05, roofY - beltY, W, chrome, -1.6, roofY - 0.04, 0, { r: 0.004 }).scale.y = 0.15;
  box(J, 0.18, 0.04, 0.5, chrome, -1.72, 0.22, 0);                                       // rear step
  [-0.2, 0.2].forEach(z => box(J, 0.03, 0.12, 0.03, chrome, -1.66, 0.28, z));            // step brackets
  [-1, 1].forEach(s => cyl(J, 0.012, 0.012, roofY - floorY, chrome, -1.63, (roofY + floorY) / 2, s * 0.25, { seg: 8 }));
  box(J, 0.06, 0.08, 0.1, 0xb02020, -1.63, 0.5, W / 2 - 0.05, { mat: { emissive: 0x500000 } }); // tail lights
  box(J, 0.06, 0.08, 0.1, 0xb02020, -1.63, 0.5, -W / 2 + 0.05, { mat: { emissive: 0x500000 } });
  // windshield, visor, blank route board
  box(J, 0.04, roofY - beltY - 0.06, W - 0.1, new THREE.MeshStandardMaterial({ color: 0x8fa6b0, transparent: true, opacity: 0.35, roughness: 0.1 }), 1.25, (roofY + beltY) / 2, 0, { cast: false });
  box(J, 0.04, 0.14, W - 0.16, C.yellow, 1.28, roofY + 0.08, 0, { mat: { rough: 0.6 } }); // blank yellow route board
  box(J, 0.045, 0.03, W - 0.16, 0xc23b2e, 1.29, roofY + 0.03, 0);
  // hood and front
  box(J, 0.45, 0.42, W * 0.82, chrome, 1.42, 0.62, 0);
  box(J, 0.36, 0.05, W * 0.84, chrome, 1.4, 0.85, 0, { rot: [0, 0, -0.12] });
  box(J, 0.05, 0.34, W * 0.6, dark, 1.66, 0.6, 0);
  for (let i = 0; i < 7; i++) box(J, 0.06, 0.32, 0.02, chrome, 1.67, 0.6, -0.26 + i * 0.087); // grille bars
  [-1, 1].forEach(s => {
    box(J, 0.06, 0.1, 0.12, 0xfff3c8, 1.66, 0.74, s * 0.4, { mat: { emissive: 0xffe8a0, emissiveIntensity: 0.3 } }); // square headlights
    box(J, 0.04, 0.12, 0.04, chrome, 1.22, roofY - 0.02, s * (W / 2 + 0.06));               // mirror arm
    box(J, 0.03, 0.1, 0.08, chrome, 1.22, roofY - 0.1, s * (W / 2 + 0.11));                 // mirror
  });
  box(J, 0.12, 0.08, W + 0.06, chrome, 1.72, 0.36, 0);                                     // bumper
  // two small chrome horse ornaments on the hood
  [-1, 1].forEach(s => {
    const h = group(J, 1.46, 0.9, s * 0.28); h.rotation.z = -0.12;
    box(h, 0.1, 0.05, 0.035, chrome, 0, 0.06, 0); box(h, 0.04, 0.07, 0.03, chrome, 0.055, 0.1, 0, { rot: [0, 0, -0.4] });
    [-0.035, 0.035].forEach(lx => box(h, 0.014, 0.05, 0.03, chrome, lx, 0.02, 0));
    box(h, 0.04, 0.012, 0.03, chrome, -0.06, 0.07, 0, { rot: [0, 0, 0.6] });
  });
  J.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return J;
}
