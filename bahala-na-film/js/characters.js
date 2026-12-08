// Blocky cast for Bahala Na.
// ONE ANATOMY for everybody, matched to the reference figures:
//   head  = a cube, a touch wider than the torso, ~40% of total height, no neck
//   face  = two dark set-in rectangle eyes, a small nose block, block brows, block ears, no mouth
//   torso = a box as wide as the head        arms = blocks flush to the torso, chunky hand blocks
//   legs  = two blocks side by side           shoes = blocks that stick out at the front
// Characters differ ONLY by skin, hair, clothes, props and an overall scale.
// Every figure is rigged (hips, torso, head, shoulders, legs) for the video later.
import * as THREE from 'three';
import { box, cyl, group, mat, canvasTex, plane, C, rand, reseed, grainTex } from './kit.js';

export const ANAT = {
  head: 0.36,
  torsoW: 0.34, torsoH: 0.27, torsoD: 0.21,
  legH: 0.22, legW: 0.162, legD: 0.18,
  armW: 0.095, armL: 0.27, hand: 0.106,
  shoeH: 0.05,
};
// eye centres in head units (x from centre, y from the bottom of the head)
const EYE_X = 0.2, EYE_Y = 0.5, EYE_W = 0.13, EYE_H = 0.155;

// ---------- printed eyes (and the few face marks the story needs) ----------
export function faceTexture(f = {}) {
  return canvasTex(512, 512, (g) => {
    const cx = [256 - EYE_X * 512, 256 + EYE_X * 512], cy = 512 - EYE_Y * 512;
    const w = EYE_W * 512, h = EYE_H * 512;
    if (f.bags) { g.fillStyle = 'rgba(60,30,30,0.33)'; cx.forEach(x => g.fillRect(x - w * 0.62, cy + h * 0.55, w * 1.24, h * 0.32)); }
    cx.forEach(x => {
      let ew = w, eh = h, oy = 0;
      if (f.eyes === 'tired') { eh = h * 0.42; oy = h * 0.22; }
      if (f.eyes === 'closed') { eh = h * 0.14; oy = h * 0.3; }
      if (f.eyes === 'wide') { ew = w * 1.15; eh = h * 1.2; }
      // set-in look: a soft darker rim, then the solid eye
      g.fillStyle = 'rgba(40,20,10,0.35)'; g.fillRect(x - ew / 2 - 5, cy - eh / 2 + oy - 5, ew + 10, eh + 10);
      g.fillStyle = '#140d09'; g.fillRect(x - ew / 2, cy - eh / 2 + oy, ew, eh);
    });
    g.fillStyle = '#4a2420';
    if (f.mouth === 'small') g.fillRect(232, 400, 48, 10);
    if (f.mouth === 'o') g.fillRect(240, 388, 32, 32);
    if (f.mouth === 'flat') g.fillRect(222, 404, 68, 9);
    // yellow highlighter stripe across HER LEFT cheek (frame right when she faces camera)
    if (f.stripe) {
      g.save(); g.translate(372, 352); g.rotate(-0.2);
      g.fillStyle = 'rgba(246,214,24,0.95)'; g.fillRect(-64, -14, 128, 28);
      g.fillStyle = 'rgba(255,244,140,0.55)'; g.fillRect(-60, -12, 120, 7);
      g.restore();
    }
  });
}

// ---------- the base body ----------
export function baseFigure(o = {}) {
  const A = ANAT, H = A.head;
  const skinCol = o.skin ?? C.skin, browCol = o.brow ?? C.hair;
  const skin = mat(skinCol);
  const root = group(null, 0, 0, 0, o.name || 'figure');
  const body = group(root, 0, 0, 0, 'body');           // scaled per character

  const hips = group(body, 0, A.legH, 0, 'hips');
  const legX = A.legW / 2 + 0.006;
  const legL = group(hips, legX, 0, 0, 'legL'), legR = group(hips, -legX, 0, 0, 'legR');
  [legL, legR].forEach(l => box(l, A.legW, A.legH, A.legD, skin, 0, -A.legH / 2, 0));

  const torso = group(hips, 0, 0, 0, 'torso');
  box(torso, A.torsoW, A.torsoH, A.torsoD, skin, 0, A.torsoH / 2, 0);

  const head = group(torso, 0, A.torsoH, 0, 'head');
  box(head, H, H, H, skin, 0, H / 2, 0, { r: 0.01 });
  box(head, 0.068, 0.072, 0.046, skin, 0, H * 0.37, H / 2 + 0.02);                 // nose block
  [-1, 1].forEach(s => box(head, 0.04, 0.078, 0.064, skin, s * (H / 2 + 0.018), H * 0.46, -0.01)); // ears
  const brows = [-1, 1].map(s => box(head, 0.086, 0.022, 0.02, browCol, s * EYE_X * H, H * 0.7, H / 2 + 0.008, { name: 'brow' }));

  const shY = A.torsoH;
  const armX = A.torsoW / 2 + A.armW / 2 + 0.003;
  const armL = group(torso, armX, shY, 0, 'armL'), armR = group(torso, -armX, shY, 0, 'armR');
  [armL, armR].forEach(a => {
    const up = A.armL - A.hand * 0.8;
    box(a, A.armW, up, A.armW * 1.05, skin, 0, -up / 2, 0);
    box(a, A.hand, A.hand, A.hand, skin, 0, -A.armL + A.hand / 2, 0.004, { name: 'hand' });
  });

  const P = { root, body, hips, torso, head, legL, legR, armL, armR, brows, A, skin: skinCol };
  P.setFace = (f = {}) => {
    if (P.faceMesh) head.remove(P.faceMesh);
    const m = new THREE.MeshStandardMaterial({ map: faceTexture(f), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
    P.faceMesh = plane(head, H * 0.98, H * 0.98, m, 0, H / 2, H / 2 + 0.0015);
    // brows carry the expression
    const tilt = { worried: 0.3, tired: 0.2, raised: 0, determined: -0.3, neutral: 0 }[f.brows || 'neutral'];
    const lift = { raised: 0.018, worried: 0.008, tired: -0.012 }[f.brows] || 0;
    brows.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * tilt; b.position.y = H * 0.7 + lift; });
  };
  P.setScale = (s) => body.scale.setScalar(s);
  P.finish = () => { root.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return P; };
  P.setFace({});
  return P;
}

// ---------- clothes, all hugging the same body ----------
const A = ANAT;
function tee(P, color, { longer = 0, sleeveLen = 0.11, loose = 0 } = {}) {
  const m = (color && color.isMaterial) ? color : mat(color);
  const h = A.torsoH + longer;
  box(P.torso, A.torsoW + 0.016 + loose, h, A.torsoD + 0.016 + loose, m, 0, A.torsoH - h / 2, 0);
  if (sleeveLen) [P.armL, P.armR].forEach(a => box(a, A.armW + 0.018 + loose, sleeveLen, A.armW * 1.05 + 0.018 + loose, m, 0, -sleeveLen / 2 + 0.006, 0));
  return m;
}
function pants(P, color, len = A.legH, { waist = true } = {}) {
  const m = (color && color.isMaterial) ? color : mat(color);
  [P.legL, P.legR].forEach(l => box(l, A.legW + 0.014, len, A.legD + 0.014, m, 0, -len / 2, 0));
  if (waist) box(P.hips, A.torsoW + 0.014, 0.05, A.torsoD + 0.014, m, 0, -0.02, 0);
  return m;
}
function skirt(P, color, len = 0.15) {
  const m = (color && color.isMaterial) ? color : mat(color);
  box(P.hips, A.torsoW + 0.04, len, A.torsoD + 0.04, m, 0, 0.02 - len / 2, 0);
  return m;
}
function shoes(P, color, { sock = null, sockH = 0.05, slipper = false } = {}) {
  [P.legL, P.legR].forEach(l => {
    if (sock) box(l, A.legW + 0.01, sockH, A.legD + 0.01, sock, 0, -A.legH + A.shoeH + sockH / 2 - 0.004, 0);
    if (slipper) {
      box(l, A.legW + 0.02, 0.02, A.legD + 0.06, color, 0, -A.legH + 0.01, 0.025);
      box(l, A.legW + 0.024, 0.026, 0.05, color, 0, -A.legH + 0.034, 0.035);
    } else box(l, A.legW + 0.02, A.shoeH, A.legD + 0.05, color, 0, -A.legH + A.shoeH / 2, 0.022);
  });
}
function glasses(P, { color = 0x111111, t = 0.016, size = 0.104, low = 0 } = {}) {
  const H = A.head, z = H / 2 + 0.02, y = H * EYE_Y - low;
  const g = group(P.head, 0, 0, 0, 'glasses');
  const m = mat(color, { rough: 0.6, bump: 0.3 });
  [-1, 1].forEach(s => {
    const cx = s * EYE_X * H;
    box(g, size, t, t, m, cx, y + size / 2 - t / 2, z); box(g, size, t, t, m, cx, y - size / 2 + t / 2, z);
    box(g, t, size, t, m, cx - size / 2 + t / 2, y, z); box(g, t, size, t, m, cx + size / 2 - t / 2, y, z);
    box(g, t, t, H / 2 + 0.01, m, s * (H / 2 + 0.008), y + size / 2 - t, 0.0);
  });
  box(g, 2 * EYE_X * H - size + 0.006, t, t, m, 0, y + 0.012, z);
  return g;
}
/** blocky hair: a slab cap over the top, back and sides, with a straight front edge */
function hairCap(P, color, { front = 0.8, back = 0.55, side = 0.5, thick = 0.04, sweep = 0 } = {}) {
  const H = A.head, m = mat(color, { bump: 1.2 });
  const g = group(P.head, 0, 0, 0, 'hair');
  const W = H + 2 * thick * 0.42;
  box(g, W, thick, W, m, 0, H + thick / 2 - 0.004, 0);                                  // top slab
  box(g, W, H * back + thick, thick * 0.7, m, 0, H - H * back / 2, -H / 2 - thick * 0.3); // back
  [-1, 1].forEach(s => box(g, thick * 0.7, H * side, H * 0.86, m, s * (H / 2 + thick * 0.3), H - H * side / 2, -H * 0.07)); // sides
  const fh = H * (1 - front);
  box(g, W, fh, thick * 0.7, m, 0, H - fh / 2 + 0.004, H / 2 + thick * 0.3);           // straight front edge
  if (sweep) box(g, H * 0.5, fh * 0.75, thick * 0.7, m, sweep * H * 0.24, H - fh - fh * 0.3, H / 2 + thick * 0.33); // side-swept step
  return { g, m };
}

// ======================================================================
// DEFAULT — the template every character is built from
// ======================================================================
export function makeDefault() {
  const P = baseFigure({ name: 'Default', skin: C.skin });
  tee(P, 0x8d8c88);
  pants(P, 0x3b3b3d);
  shoes(P, 0x2a2a2a);
  return P.finish();
}

// ======================================================================
// BEA — lead, 19. Variants: 'fresh' | 'wrecked' (night) | 'uniform' (dawn + class)
// ======================================================================
export function makeBea(variant = 'fresh', { backpack = false } = {}) {
  const P = baseFigure({ name: 'Bea', skin: C.skin });
  const H = A.head;
  const { g: hair, m: hm } = hairCap(P, C.hair, { front: 0.8, back: 0.7, side: 0.62, sweep: 1 });
  const bun = group(hair, 0, H + 0.1, -H * 0.15, 'bun');
  box(bun, 0.14, 0.12, 0.14, hm, 0, 0, 0);
  box(bun, 0.08, 0.05, 0.07, hm, 0.03, 0.07, 0.02);
  box(bun, 0.2, 0.016, 0.016, 0x2b56b8, 0, 0.01, 0.02, { rot: [0, 0.3, 0.45] });            // the pen through the bun
  box(bun, 0.03, 0.02, 0.02, 0xf2f2f2, 0.1, 0.055, 0.05, { rot: [0, 0.3, 0.45] });

  const gl = glasses(P);
  if (variant === 'fresh' || variant === 'wrecked') {
    // oversized faded grey shirt, navy jersey shorts, blue rubber slippers
    tee(P, 0xa3a29c, { longer: 0.05, sleeveLen: 0.13, loose: 0.014 });
    pants(P, C.navy, 0.07);
    [P.legL, P.legR].forEach(l => box(l, A.legW + 0.018, 0.012, 0.01, 0xf0f0f0, 0, -0.066, A.legD / 2 + 0.01));
    shoes(P, 0x2f63b0, { slipper: true });
    if (variant === 'fresh') P.setFace({ eyes: 'open', brows: 'raised' });
    else {
      P.setFace({ eyes: 'tired', brows: 'tired', bags: true });
      bun.rotation.z = 0.55; bun.position.x = 0.08; bun.position.y -= 0.03;
      box(hair, 0.03, 0.1, 0.03, hm, H * 0.42, H * 0.9, H * 0.2, { rot: [0, 0, -0.6] });
      box(hair, 0.03, 0.08, 0.03, hm, -H * 0.45, H * 0.72, H * 0.25, { rot: [0, 0, 0.7] });
      box(hair, 0.026, 0.09, 0.026, hm, -H * 0.1, H + 0.1, H * 0.3, { rot: [0.5, 0, 0.3] });
      gl.rotation.z = 0.07; gl.position.y = -0.01;
      P.head.rotation.z = -0.05; P.torso.rotation.x = 0.05;
    }
  } else {
    // school uniform: white blouse, navy necktie, navy pleated skirt, white socks, black shoes
    tee(P, C.white, { sleeveLen: 0.1 });
    [-1, 1].forEach(s => box(P.torso, 0.09, 0.035, 0.03, C.white, s * 0.05, A.torsoH - 0.01, A.torsoD / 2 + 0.014, { rot: [0, 0, s * -0.35] }));
    box(P.torso, 0.04, 0.036, 0.02, C.navy, 0, A.torsoH - 0.036, A.torsoD / 2 + 0.018);
    box(P.torso, 0.034, 0.15, 0.014, C.navy, 0, A.torsoH - 0.13, A.torsoD / 2 + 0.016);
    const pleats = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#1f2c4f'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.3)'; for (let x = 0; x < w; x += 21) g.fillRect(x, 0, 4, h); });
    skirt(P, new THREE.MeshStandardMaterial({ map: pleats, roughness: 0.92, bumpMap: grainTex, bumpScale: 1.4 }), 0.14);
    shoes(P, 0x151515, { sock: 0xf3f1ea });
    P.setFace({ eyes: 'open', brows: 'neutral', stripe: true, bags: true });
    if (backpack) {
      box(P.torso, A.torsoW * 0.86, 0.25, 0.1, 0x22305a, 0, A.torsoH * 0.5, -A.torsoD / 2 - 0.05);
      box(P.torso, A.torsoW * 0.6, 0.1, 0.04, 0x1a2547, 0, A.torsoH * 0.32, -A.torsoD / 2 - 0.115);
      [-1, 1].forEach(s => box(P.torso, 0.032, A.torsoH * 0.92, 0.012, 0x1a2547, s * A.torsoW * 0.3, A.torsoH * 0.52, A.torsoD / 2 + 0.012));
    }
  }
  return P.finish();
}

// ======================================================================
// NANAY LORNA — 49, a little shorter, floral house dress, hair in a claw clip, slippers
// ======================================================================
export function makeNanay() {
  const P = baseFigure({ name: 'Nanay', skin: C.skinDeep, brow: 0x231a15 });
  P.setScale(0.96);
  const H = A.head;
  const floral = canvasTex(256, 256, (g) => {
    g.fillStyle = '#8fb6cb'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 25; i++) {
      const x = (i % 5) * 52 + ((i / 5 | 0) % 2) * 26 + 6, y = (i / 5 | 0) * 52 + 10;
      g.fillStyle = '#5d8f4e'; g.fillRect(x + 14, y + 22, 14, 8); g.fillRect(x - 4, y + 4, 10, 8);
      g.fillStyle = i % 3 ? '#e58aa5' : '#f0a46a';
      g.fillRect(x, y, 22, 22); g.fillRect(x + 6, y - 6, 10, 34); g.fillRect(x - 6, y + 6, 34, 10);
      g.fillStyle = '#f6dd6a'; g.fillRect(x + 7, y + 7, 8, 8);
    }
  });
  const dm = new THREE.MeshStandardMaterial({ map: floral, roughness: 0.92, bumpMap: grainTex, bumpScale: 1.4 });
  tee(P, dm, { sleeveLen: 0.11, loose: 0.01 });
  skirt(P, dm, 0.19);                                    // dress to below the knee
  shoes(P, 0xe6dfd0, { slipper: true });
  const { g: hair, m: hm } = hairCap(P, 0x231a15, { front: 0.88, back: 0.6, side: 0.45 });
  box(hair, 0.16, 0.13, 0.08, hm, 0, H * 0.72, -H / 2 - 0.06);                                   // gathered hair
  box(hair, 0.18, 0.05, 0.05, 0x8a4f22, 0, H * 0.75, -H / 2 - 0.1, { mat: { rough: 0.6 } });      // tortoiseshell claw clip
  box(hair, 0.15, 0.035, 0.03, 0xb57a3a, 0, H * 0.7, -H / 2 - 0.12, { mat: { rough: 0.6 } });
  P.setFace({ eyes: 'open', brows: 'neutral' });
  return P.finish();
}

// ======================================================================
// MA'AM REYES — 56, beige cardigan, white blouse, permed short hair, reading glasses on a chain
// ======================================================================
export function makeReyes() {
  const P = baseFigure({ name: 'Reyes', skin: C.skinLight, brow: 0x3a2a22 });
  P.setScale(0.98);
  const H = A.head;
  tee(P, C.white, { sleeveLen: 0 });
  const beige = 0xc5aa82;
  box(P.torso, A.torsoW + 0.03, A.torsoH + 0.035, 0.03, beige, 0, A.torsoH / 2 - 0.018, -A.torsoD / 2 - 0.012);
  [-1, 1].forEach(s => {
    box(P.torso, A.torsoW * 0.36, A.torsoH + 0.035, 0.03, beige, s * A.torsoW * 0.33, A.torsoH / 2 - 0.018, A.torsoD / 2 + 0.012);
    box(P.torso, 0.03, A.torsoH + 0.035, A.torsoD + 0.03, beige, s * (A.torsoW / 2 + 0.012), A.torsoH / 2 - 0.018, 0);
    for (let i = 0; i < 3; i++) box(P.torso, 0.016, 0.016, 0.01, 0x6b4e2e, s * A.torsoW * 0.17, A.torsoH * 0.75 - i * 0.07, A.torsoD / 2 + 0.03);
  });
  [P.armL, P.armR].forEach(a => box(a, A.armW + 0.022, A.armL - A.hand * 0.8, A.armW * 1.05 + 0.022, beige, 0, -(A.armL - A.hand * 0.8) / 2 + 0.006, 0)); // long sleeves
  skirt(P, 0x2a3350, 0.18);
  shoes(P, 0x5a3a24);
  // permed hair: a cap made of curl cubes
  const hm = mat(0x2a201a, { bump: 1.3 }), hg = mat(0x77716b, { bump: 1.3 });
  const hair = group(P.head, 0, 0, 0, 'hair');
  box(hair, H + 0.02, 0.05, H + 0.02, hm, 0, H + 0.015, 0);
  reseed(21);
  for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) { const s = 0.078 + rand() * 0.02; box(hair, s, s, s, rand() > 0.82 ? hg : hm, ix * H * 0.2, H + 0.05 + rand() * 0.015, iz * H * 0.2); }
  [-1, 1].forEach(sd => { for (let iz = -2; iz <= 1; iz++) for (let iy = 0; iy < 2; iy++) { const s = 0.072; box(hair, s, s, s, hm, sd * (H / 2 + 0.014), H * 0.86 - iy * 0.072, iz * H * 0.2); } });
  for (let ix = -2; ix <= 2; ix++) for (let iy = 0; iy < 3; iy++) box(hair, 0.076, 0.076, 0.076, hm, ix * H * 0.2, H * 0.88 - iy * 0.074, -H / 2 - 0.014);
  for (let ix = -2; ix <= 2; ix++) box(hair, 0.07, 0.06, 0.05, hm, ix * H * 0.2, H + 0.012, H / 2 + 0.004);
  glasses(P, { color: 0x6b3d1e, low: 0.03, size: 0.088, t: 0.012 });
  const bead = mat(0xc9a26a, { rough: 0.5, bump: 0.3 });
  for (let i = 0; i < 8; i++) { const t = i / 7; [-1, 1].forEach(s => box(P.head, 0.012, 0.012, 0.012, bead, s * (H / 2 + 0.016 - t * 0.03), H * 0.4 - t * 0.17, 0.02 + t * 0.1)); }
  P.setFace({ eyes: 'open', brows: 'neutral' });
  return P.finish();
}

// ======================================================================
// PAOLO — 19, taller seatmate, white polo, navy trousers
// ======================================================================
export function makePaolo() {
  const P = baseFigure({ name: 'Paolo', skin: 0xa86e48, brow: 0x17110d });
  P.setScale(1.07);
  tee(P, C.white, { sleeveLen: 0.11, longer: 0.02 });
  [-1, 1].forEach(s => box(P.torso, 0.1, 0.03, 0.045, C.white, s * 0.055, A.torsoH + 0.002, A.torsoD / 2 + 0.006, { rot: [0.3, 0, s * -0.3] }));
  [0, 1].forEach(i => box(P.torso, 0.014, 0.014, 0.008, 0xd8d4ca, 0, A.torsoH - 0.04 - i * 0.04, A.torsoD / 2 + 0.012));
  pants(P, C.navy);
  box(P.hips, A.torsoW + 0.02, 0.022, A.torsoD + 0.02, 0x151515, 0, 0.0, 0);
  shoes(P, 0x111111);
  hairCap(P, 0x17110d, { front: 0.84, back: 0.4, side: 0.32, sweep: -1 });
  P.setFace({ eyes: 'open', brows: 'neutral' });
  return P.finish();
}

// ======================================================================
// CLASSMATES — same body, different hair, skin, glasses and height
// ======================================================================
export function makeClassmate(i) {
  reseed(100 + i * 13);
  const girl = i % 2 === 0;
  const skins = [0xb27650, 0x9a6342, 0xc48a62, 0x8c5838, 0xd09a70, 0xa96f4a];
  const hairCol = [0x1f1712, 0x2b1d14, 0x3a2618, 0x15100c][i % 4];
  const P = baseFigure({ name: 'Classmate' + i, skin: skins[i % skins.length], brow: hairCol });
  P.setScale(0.95 + rand() * 0.12);
  const H = A.head;
  tee(P, C.white, { sleeveLen: 0.1 });
  if (girl) {
    box(P.torso, 0.034, 0.14, 0.014, C.navy, 0, A.torsoH - 0.11, A.torsoD / 2 + 0.016);
    skirt(P, C.navy, 0.14);
    shoes(P, 0x151515, { sock: 0xf3f1ea });
    const style = ['long', 'pony', 'bob', 'braid'][(i / 2 | 0) % 4];
    const { g, m } = hairCap(P, hairCol, { front: 0.8, back: style === 'bob' ? 0.62 : 0.9, side: style === 'bob' ? 0.62 : 0.8, sweep: i % 4 ? 1 : -1 });
    if (style === 'long') box(g, H + 0.06, 0.14, 0.035, m, 0, -0.02, -H / 2 - 0.016);
    if (style === 'pony') { box(g, 0.09, 0.09, 0.08, m, 0, H * 0.78, -H / 2 - 0.06); box(g, 0.065, 0.22, 0.06, m, 0, H * 0.55, -H / 2 - 0.07); }
    if (style === 'braid') for (let k = 0; k < 4; k++) box(g, 0.064, 0.064, 0.064, m, 0, H * 0.6 - k * 0.064, -H / 2 - 0.05);
  } else {
    pants(P, C.navy);
    shoes(P, 0x111111);
    hairCap(P, hairCol, { front: 0.84, back: 0.38, side: 0.3, sweep: rand() > 0.5 ? 1 : -1 });
  }
  if (rand() > 0.6) glasses(P, { color: [0x111111, 0x5b2f1a, 0x24304f][i % 3] });
  P.setFace({ eyes: 'open', brows: ['neutral', 'raised', 'neutral', 'worried'][i % 4] });
  return P.finish();
}
