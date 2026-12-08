// Shared building blocks for the Bahala Na blocky world:
// rounded matte blocks, a wood-grain bump texture, canvas textures.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- seeded random so every render is identical ----------
let seed = 7;
export function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
export function reseed(s) { seed = s; }

// ---------- canvas textures ----------
export function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

// ROUGH BLOCK SURFACE (the reference look): blotchy carved-wood / stone grain,
// speckles, small chips and scratches. One map darkens the colour, one bumps the surface.
function roughNoise(g, w, h, s) {
  reseed(s);
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h);
  // large soft blotches
  for (let i = 0; i < 90; i++) { const v = 150 + rand() * 90 | 0, r = 20 + rand() * 70; g.globalAlpha = 0.18; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(rand() * w, rand() * h, r, 0, 7); g.fill(); }
  // mid grain: short horizontal strokes like carved wood
  for (let i = 0; i < 900; i++) { const v = 120 + rand() * 120 | 0; g.globalAlpha = 0.35; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rand() * w, rand() * h, 4 + rand() * 22, 1 + rand() * 2.5); }
  // fine speckle
  g.globalAlpha = 1;
  const d = g.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) { const n = (rand() - 0.5) * 70; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; }
  g.putImageData(d, 0, 0);
  // pits and chips
  for (let i = 0; i < 160; i++) { const v = 60 + rand() * 50 | 0; g.globalAlpha = 0.55; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rand() * w, rand() * h, 1 + rand() * 4, 1 + rand() * 4); }
  // worn, darker edges
  g.globalAlpha = 0.25; g.strokeStyle = '#555'; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
  g.globalAlpha = 1;
}
export const grainTex = canvasTex(512, 512, (g, w, h) => roughNoise(g, w, h, 11), { srgb: false });
export const roughColor = canvasTex(512, 512, (g, w, h) => {
  roughNoise(g, w, h, 29);
  // lift towards white so it only darkens the paint a little
  g.globalAlpha = 0.45; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
});

// ---------- materials ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (matCache.has(key) && !o.map) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? 0.92, metalness: o.metal ?? 0,
    bumpMap: o.noBump ? null : grainTex, bumpScale: (o.bump ?? 1) * 1.6,
    map: o.map || (o.smooth ? null : roughColor), transparent: !!o.opacity, opacity: o.opacity ?? 1,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 1,
    side: o.side ?? THREE.FrontSide,
  });
  if (!o.map) matCache.set(key, m);
  return m;
}
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: o.toneMapped ?? true, map: o.map || null, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide, fog: o.fog ?? true });

// ---------- geometry ----------
const geoCache = new Map();
export function rboxGeo(w, h, d, r = 0.012) {
  const k = [w, h, d, r].map(v => v.toFixed(4)).join();
  if (!geoCache.has(k)) {
    const rr = Math.max(0.0004, Math.min(r, Math.min(w, h, d) / 2 - 0.0002));
    geoCache.set(k, new RoundedBoxGeometry(w, h, d, 2, rr));
  }
  return geoCache.get(k);
}

/** add a rounded block to parent. m = color number/string or a Material */
export function box(parent, w, h, d, m, x = 0, y = 0, z = 0, o = {}) {
  const material = (m && m.isMaterial) ? m : mat(m, o.mat || {});
  const mesh = new THREE.Mesh(rboxGeo(w, h, d, o.r ?? Math.min(0.008, Math.min(w, h, d) * 0.12)), material);
  mesh.position.set(x, y, z);
  if (o.rot) mesh.rotation.set(o.rot[0] || 0, o.rot[1] || 0, o.rot[2] || 0);
  mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.receive ?? true;
  if (o.name) mesh.name = o.name;
  parent.add(mesh);
  return mesh;
}

/** a flat plane (for printed faces, posters, papers) */
export function plane(parent, w, h, material, x = 0, y = 0, z = 0, rot = [0, 0, 0]) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.position.set(x, y, z); mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function cyl(parent, rTop, rBot, h, m, x = 0, y = 0, z = 0, o = {}) {
  const material = (m && m.isMaterial) ? m : mat(m, o.mat || {});
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, o.seg ?? 16, 1, o.open ?? false), material);
  mesh.position.set(x, y, z);
  if (o.rot) mesh.rotation.set(o.rot[0] || 0, o.rot[1] || 0, o.rot[2] || 0);
  mesh.castShadow = o.cast ?? true; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function group(parent, x = 0, y = 0, z = 0, name = '') {
  const g = new THREE.Group(); g.position.set(x, y, z); g.name = name; if (parent) parent.add(g); return g;
}

/** a sagging wire between two points */
export function wire(parent, a, b, sag, color = 0x1a1a1a, radius = 0.006) {
  const mid = a.clone().lerp(b, 0.5); mid.y -= sag;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 5, false), mat(color, { rough: 0.6 }));
  mesh.castShadow = true; parent.add(mesh); return mesh;
}

// ---------- palette ----------
export const C = {
  skin: 0xb27650, skinDeep: 0x9a6342, skinLight: 0xc48a62,
  hair: 0x1f1712, navy: 0x1f2c4f, white: 0xf1eee6, grey: 0x9b9a95,
  yellow: 0xf4d21e, // the highlighter accent in every location
};
