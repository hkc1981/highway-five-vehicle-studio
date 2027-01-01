// Hand-authored ROC Army M1A2T Abrams (SEPv3-export configuration) r2 revision.
// Exact public dimensions: hull 7.93 m, gun-forward 9.77 m, width 3.66 m, turret roof 2.44 m.
// +Y up, +Z forward, metres. Right-hand rule: +X = left (loader), -X = right (commander/gunner).
const PI = Math.PI;
const mix = (a, b, t) => a + (b - a) * t;

function normal(v) {
 const [a, b, c] = v;
 const x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
 const y = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
 return [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
}

// Smooth 3-tone NATO CARC woodland camouflage clipper (Green 383 / Brown 383 / Black).
function applyNatoCamo(faces, detail) {
 const result = [];
 const eligible = new Set(['paint', 'paintHi', 'paintDark', 'armorTop', 'armorEdge']);
 // Large-scale organic ROC Army / NATO 3-tone woodland blotches in local metres.
 const value = ([x, y, z]) =>
  Math.sin(x * 1.15 + z * 0.68 + Math.sin(y * 1.9 + z * 0.42) * 1.45) +
  0.58 * Math.sin(z * 1.35 - x * 1.05 + y * 1.4) +
  0.22 * Math.cos(x * 2.6 + z * 1.1);
 const colour = a => (a > 0.72 ? 'camoBlack' : a < -0.55 ? 'camoBrown' : 'camoGreen');
 const pushFace = (v, f, mat) => {
  if (v.length < 3) return;
  const n = normal(v), l = Math.hypot(...n);
  if (l < 1e-7) return;
  result.push({ ...f, v, n: n.map(k => k / l), mat });
 };
 function clip(poly, threshold, above) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
   const a = poly[i], b = poly[(i + 1) % poly.length];
   const ai = above ? a.s >= threshold : a.s <= threshold;
   const bi = above ? b.s >= threshold : b.s <= threshold;
   if (ai) out.push(a);
   if (ai !== bi) {
    const t = (threshold - a.s) / (b.s - a.s);
    out.push({ p: [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t, a.p[2] + (b.p[2] - a.p[2]) * t], s: threshold });
   }
  }
  return out;
 }
 function tile(v, f) {
  const pts = v.map(p => ({ p, s: value(p) }));
  let lo = Infinity, hi = -Infinity, sum = 0;
  for (const q of pts) { if (q.s < lo) lo = q.s; if (q.s > hi) hi = q.s; sum += q.s; }
  if (!detail || hi < -0.55 || lo > 0.72 || (lo >= -0.55 && hi <= 0.72)) {
   pushFace(v, f, colour(sum / pts.length));
   return;
  }
  pushFace(clip(pts, -0.55, false).map(q => q.p), f, 'camoBrown');
  pushFace(clip(clip(pts, -0.55, true), 0.72, false).map(q => q.p), f, 'camoGreen');
  pushFace(clip(pts, 0.72, true).map(q => q.p), f, 'camoBlack');
 }
 const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
 const step = detail ? 0.36 : 0.85;
 for (const f of faces) {
  if (!eligible.has(f.mat)) { result.push(f); continue; }
  const v = f.v;
  if (v.length === 4) {
   const nx = Math.max(1, Math.min(10, Math.ceil(Math.max(dist(v[0], v[1]), dist(v[2], v[3])) / step)));
   const ny = Math.max(1, Math.min(10, Math.ceil(Math.max(dist(v[0], v[3]), dist(v[1], v[2])) / step)));
   const p = (u, t) => [0, 1, 2].map(k => (v[0][k] * (1 - u) + v[1][k] * u) * (1 - t) + (v[3][k] * (1 - u) + v[2][k] * u) * t);
   for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    tile([p(i / nx, j / ny), p((i + 1) / nx, j / ny), p((i + 1) / nx, (j + 1) / ny), p(i / nx, (j + 1) / ny)], f);
   }
  } else {
   const ctr = [0, 0, 0];
   for (const q of v) { ctr[0] += q[0] / v.length; ctr[1] += q[1] / v.length; ctr[2] += q[2] / v.length; }
   for (let k = 0; k < v.length; k++) {
    const a = v[k], b = v[(k + 1) % v.length];
    const n = Math.max(1, Math.min(6, Math.ceil(Math.max(dist(ctr, a), dist(ctr, b), dist(a, b)) / step)));
    const p = (i, j) => [0, 1, 2].map(l => ctr[l] + (a[l] - ctr[l]) * i / n + (b[l] - ctr[l]) * j / n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
     tile([p(i, j), p(i + 1, j), p(i, j + 1)], f);
     if (i + j < n - 1) tile([p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], f);
    }
   }
  }
 }
 return result;
}

export function m1a2tReviewV2(v, detail = true, makeBuilder) {
 const b = makeBuilder();
 const t = makeBuilder();
 const hi = !!detail;
 const r3 = v.reviewRevision === 'r3';

 // Real M1A2T dimensions: hull 7.93 m (-3.965..+3.965), width 3.66 m (-1.83..+1.83), roof 2.44 m.
 const L = 3.965;
 const B = 1.83;
 const tc = 0.12; // turret ring longitudinal center

 const addDir = (owner, pts, mat, dir = null, part = '') => {
  let p = pts;
  if (dir && p.length >= 3) {
   const n = normal(p);
   if (n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0) p = [...p].reverse();
  }
  const before = owner.faces.length;
  owner.add(p, mat, true);
  if (part && owner.faces.length > before) owner.faces.at(-1).part = part;
 };
 const boxP = (owner, x1, x2, y1, y2, z1, z2, mat, top = mat, part = '') => {
  const start = owner.faces.length;
  owner.box(x1, x2, y1, y2, z1, z2, mat, top);
  if (part) for (let i = start; i < owner.faces.length; i++) owner.faces[i].part = part;
 };
 const cylX = (owner, x1, x2, y, z, r, mat, n = 16, part = '') => {
  const rings = [x1, x2].map(x => Array.from({ length: n }, (_, j) => [x, y + Math.cos(j * 2 * PI / n) * r, z + Math.sin(j * 2 * PI / n) * r]));
  for (let j = 0; j < n; j++) addDir(owner, [rings[0][j], rings[0][(j + 1) % n], rings[1][(j + 1) % n], rings[1][j]], mat, null, part);
  addDir(owner, rings[0], mat, [-1, 0, 0], part);
  addDir(owner, rings[1], mat, [1, 0, 0], part);
 };
 const cylY = (owner, x, z, y1, y2, r1, r2, mat, n = 16, capTop = mat, part = '') => {
  const rings = [[y1, r1], [y2, r2]].map(([y, r]) => Array.from({ length: n }, (_, j) => [x + Math.cos(j * 2 * PI / n) * r, y, z + Math.sin(j * 2 * PI / n) * r]));
  for (let j = 0; j < n; j++) addDir(owner, [rings[0][j], rings[0][(j + 1) % n], rings[1][(j + 1) % n], rings[1][j]], mat, null, part);
  if (capTop) addDir(owner, rings[1], capTop, [0, 1, 0], part);
 };
 const cylZ = (owner, z1, z2, x, y, r1, r2, mat, n = 16, capFar = null, part = '') => {
  const rings = [[z1, r1], [z2, r2]].map(([z, r]) => Array.from({ length: n }, (_, j) => [x + Math.cos(j * 2 * PI / n) * r, y + Math.sin(j * 2 * PI / n) * r, z]));
  for (let j = 0; j < n; j++) addDir(owner, [rings[0][j], rings[0][(j + 1) % n], rings[1][(j + 1) % n], rings[1][j]], mat, null, part);
  if (capFar) addDir(owner, rings[1], capFar, [0, 0, 1], part);
 };
 // Angled cylinder between arbitrary 3D points a -> b (for smoke tubes, MG barrels, bustle rack).
 const tube = (owner, a, c, r1, r2, mat, n = 10, cap = null, part = '') => {
  const dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2], len = Math.hypot(dx, dy, dz) || 1;
  const ax = dx / len, ay = dy / len, az = dz / len;
  const ref = Math.abs(ay) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let ux = ref[1] * az - ref[2] * ay, uy = ref[2] * ax - ref[0] * az, uz = ref[0] * ay - ref[1] * ax;
  const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
  const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
  const ring = (p, r) => Array.from({ length: n }, (_, j) => {
   const ang = j * 2 * PI / n, co = Math.cos(ang) * r, si = Math.sin(ang) * r;
   return [p[0] + ux * co + vx * si, p[1] + uy * co + vy * si, p[2] + uz * co + vz * si];
  });
  const rA = ring(a, r1), rB = ring(c, r2);
  for (let j = 0; j < n; j++) addDir(owner, [rA[j], rA[(j + 1) % n], rB[(j + 1) % n], rB[j]], mat, null, part);
  if (cap) addDir(owner, rB, cap, [ax, ay, az], part);
 };

 // =========================================================================
 // 1. HULL ARMOR SHELL (low, wide, sharp-beak glacis & raised engine deck)
 // =========================================================================
 const hw = 1.15; // inner hull tub half-width (between tracks)
 const fw = B;    // fender/sponson outer half-width (1.83 m)
 // Central armored hull profile stations: [z, yBot, yTop, halfWidth]
 const hullProfile = [
  [-L,       0.78, 1.36, 1.24], // rear exhaust wall
  [-L + 0.22,0.52, 1.38, 1.24], // lower rear slope
  [-2.60,    0.43, 1.38, hw],   // rear engine deck
  [-1.55,    0.43, 1.36, hw],   // engine deck step
  [-1.40,    0.43, 1.32, hw],   // main fighting compartment deck
  [1.76,     0.43, 1.32, hw],   // glacis hinge line
  [3.28,     0.43, 1.03, hw],   // lower glacis bottom crease
  [L,        0.90, 0.94, 1.22]  // sharp Abrams front beak
 ];
 for (let i = 0; i < hullProfile.length - 1; i++) {
  const [z0, b0, t0, w0] = hullProfile[i], [z1, b1, t1, w1] = hullProfile[i + 1];
  addDir(b, [[-w0, t0, z0], [w0, t0, z0], [w1, t1, z1], [-w1, t1, z1]], 'paint', [0, 1, 0], 'hull');
  addDir(b, [[-w0, b0, z0], [-w1, b1, z1], [w1, b1, z1], [w0, b0, z0]], 'underbody', [0, -1, 0], 'hull');
  for (const s of [-1, 1]) {
   addDir(b, [[s * w0, b0, z0], [s * w0, t0, z0], [s * w1, t1, z1], [s * w1, b1, z1]], 'paintDark', [s, 0, 0], 'hull');
  }
 }
 // Front beak & rear transom caps
 addDir(b, [[-1.22, 0.90, L], [1.22, 0.90, L], [1.22, 0.94, L], [-1.22, 0.94, L]], 'armorEdge', [0, 0, 1], 'hull');
 addDir(b, [[-1.24, 0.78, -L], [-1.24, 1.36, -L], [1.24, 1.36, -L], [1.24, 0.78, -L]], 'paintDark', [0, 0, -1], 'hull');

 // Full-width upper sponsons / fenders over the tracks (x from ±1.14 to ±1.83)
 for (const s of [-1, 1]) {
  const xIn = s * 1.13, xOut = s * fw;
  const x0 = Math.min(xIn, xOut), x1 = Math.max(xIn, xOut);
  // Main flat fender top deck
  boxP(b, x0, x1, 1.24, 1.32, -3.72, 3.35, 'paint', 'paint', 'hull');
  // Sloped front fender nose & mudguard over front idler
  addDir(b, [[x0, 1.32, 3.35], [x1, 1.32, 3.35], [x1, 1.04, 3.92], [x0, 1.04, 3.92]], 'paint', [0, 1, 0.4], 'hull');
  addDir(b, [[x0, 1.04, 3.92], [x1, 1.04, 3.92], [x1, 0.88, 3.96], [x0, 0.88, 3.96]], 'armorDark', [0, 0, 1], 'hull');
  // Rear fender slope over drive sprocket
  addDir(b, [[x0, 1.32, -3.72], [x1, 1.32, -3.72], [x1, 1.14, -3.96], [x0, 1.14, -3.96]], 'paint', [0, 1, -0.5], 'hull');
  // Front rubber mudflap & rear rubber mudflap
  boxP(b, x0 + 0.04, x1 - 0.04, 0.62, 0.89, 3.93, 3.98, 'rubber', 'rubber', 'hull');
  boxP(b, x0 + 0.04, x1 - 0.04, 0.72, 1.15, -3.99, -3.94, 'rubber', 'rubber', 'hull');
  // Armored headlight brush guards + dual headlights on front fenders
  const hx = s * 1.44;
  boxP(b, hx - 0.17, hx + 0.17, 1.14, 1.34, 3.48, 3.68, 'armorDark', 'armorEdge', 'hull');
  addDir(b, [[hx - 0.13, 1.18, 3.685], [hx - 0.02, 1.18, 3.685], [hx - 0.02, 1.29, 3.685], [hx - 0.13, 1.29, 3.685]], 'head', [0, 0, 1], 'hull');
  addDir(b, [[hx + 0.02, 1.18, 3.685], [hx + 0.13, 1.18, 3.685], [hx + 0.13, 1.29, 3.685], [hx + 0.02, 1.29, 3.685]], 'amberLamp', [0, 0, 1], 'hull');
  // Heavy front tow shackles / clevises on lower beak
  const tx = s * 0.78;
  boxP(b, tx - 0.07, tx + 0.07, 0.76, 0.92, 3.88, 4.06, 'armorDark', 'armorEdge', 'hull');
  // Rear tow hooks & recessed blackout taillights
  boxP(b, s * 0.82 - 0.06, s * 0.82 + 0.06, 0.66, 0.82, -4.08, -3.94, 'armorDark', 'armorEdge', 'hull');
  boxP(b, s * 1.44 - 0.12, s * 1.44 + 0.12, 1.14, 1.26, -3.97, -3.88, 'lampHousing', 'lampHousing', 'hull');
  addDir(b, [[s * 1.44 - 0.09, 1.16, -3.975], [s * 1.44 + 0.09, 1.16, -3.975], [s * 1.44 + 0.09, 1.24, -3.975], [s * 1.44 - 0.09, 1.24, -3.975]], 'tail', [0, 0, -1], 'hull');
 }

 // Driver's armored hatch & 3 forward periscopes centered on the shallow upper glacis
 boxP(b, -0.34, 0.34, 1.23, 1.32, 2.02, 2.58, 'armorEdge', 'paint', 'hull');
 for (const px of [-0.18, 0, 0.18]) {
  boxP(b, px - 0.065, px + 0.065, 1.29, 1.38, 2.48, 2.62, 'armorDark', 'armorEdge', 'hull');
  addDir(b, [[px - 0.05, 1.31, 2.625], [px + 0.05, 1.31, 2.625], [px + 0.05, 1.36, 2.625], [px - 0.05, 1.36, 2.625]], 'optic', [0, 0, 1], 'hull');
 }

 // Rear engine deck cooling/intake louvered grilles (AGT1500 gas turbine)
 for (const [x0, x1] of [[-1.08, -0.14], [0.14, 1.08]]) {
  boxP(b, x0, x1, 1.375, 1.415, -3.76, -1.72, 'armorDark', 'armorEdge', 'hull');
  const slats = hi ? 14 : 6;
  for (let k = 0; k < slats; k++) {
   const zz = mix(-3.70, -1.78, k / (slats - 1));
   boxP(b, x0 + 0.05, x1 - 0.05, 1.412, 1.438, zz - 0.032, zz + 0.032, 'vent', 'armorDark', 'hull');
  }
 }
 // Rear transom triple-bay AGT1500 turbine exhaust grilles (wide center hot exhaust + 2 side grilles)
 for (const [x0, x1] of [[-0.58, 0.58], [-1.14, -0.68], [0.68, 1.14]]) {
  boxP(b, x0, x1, 0.84, 1.28, -4.01, -3.95, 'armorDark', 'armorEdge', 'hull');
  const bars = hi ? 6 : 3;
  for (let k = 0; k < bars; k++) {
   const yy = mix(0.88, 1.24, k / (bars - 1));
   boxP(b, x0 + 0.03, x1 - 0.03, yy - 0.016, yy + 0.016, -4.035, -3.99, 'vent', 'armorEdge', 'hull');
  }
 }

 // =========================================================================
 // 2. RUNNING GEAR (7 road wheels, front idler, rear sprocket, T158 tracks)
 // =========================================================================
 const roadZ = [-2.42, -1.64, -0.86, -0.08, 0.70, 1.48, 2.26];
 const wheelR = 0.33, wheelY = 0.37;
 const idlerZ = 3.30, idlerY = 0.74, idlerR = 0.31;
 const sprockZ = -3.44, sprockY = 0.72, sprockR = 0.33;

 for (const s of [-1, 1]) {
  const xOut = s * 1.76, xIn = s * 1.14;
  const lo = Math.min(xOut, xIn), hiX = Math.max(xOut, xIn);
  const wSeg = hi ? 16 : 8;

  // 7 road wheels with rubber tires, recessed rims, and central hubs
  for (const [wi, wz] of roadZ.entries()) {
   const muddy = r3 && (wi % 2 === 0 || wi === 1 || wi === 5);
   cylX(b, lo + 0.03, hiX - 0.03, wheelY, wz, wheelR, muddy ? 'tankMudDark' : 'rubber', wSeg, 'tracks');
   cylX(b, xOut - s * 0.06, xOut + s * 0.01, wheelY, wz, wheelR * 0.76, r3 ? (wi % 2 ? 'tankMud' : 'tankMudDark') : 'hub', wSeg, 'tracks');
   cylX(b, xOut + s * 0.01, xOut + s * 0.025, wheelY, wz, wheelR * 0.50, r3 ? 'tankMudDark' : 'hubDark', 12, 'tracks');
   cylX(b, xOut + s * 0.025, xOut + s * 0.05, wheelY, wz, wheelR * 0.22, r3 ? 'tankRust' : 'hub', 10, 'tracks');
  }
  // Raised front idler wheel
  cylX(b, lo + 0.05, hiX - 0.05, idlerY, idlerZ, idlerR, r3 ? 'tankMudDark' : 'armorDark', wSeg, 'tracks');
  cylX(b, xOut - s * 0.05, xOut + s * 0.02, idlerY, idlerZ, idlerR * 0.65, r3 ? 'tankMud' : 'hub', 12, 'tracks');
  // Raised rear toothed drive sprocket
  cylX(b, lo + 0.04, hiX - 0.04, sprockY, sprockZ, sprockR, r3 ? 'tankMudDark' : 'armorDark', wSeg, 'tracks');
  cylX(b, xOut - s * 0.04, xOut + s * 0.04, sprockY, sprockZ, sprockR * 0.58, r3 ? 'tankRust' : 'hub', 12, 'tracks');
  cylX(b, xOut + s * 0.04, xOut + s * 0.07, sprockY, sprockZ, sprockR * 0.28, 'hubDark', 10, 'tracks');

  // Continuous T158 track loop wrapping idler -> 7 road wheels -> sprocket -> return run
  const trackPts = [];
  // Front idler arc (bottom-front to top)
  for (let k = 0; k <= 6; k++) {
   const a = mix(-0.42 * PI, 0.5 * PI, k / 6);
   trackPts.push([idlerY + Math.sin(a) * (idlerR + 0.04), idlerZ + Math.cos(a) * (idlerR + 0.04)]);
  }
  // Top return run (front to rear)
  for (let k = 1; k <= 12; k++) {
   trackPts.push([mix(idlerY + idlerR + 0.04, sprockY + sprockR + 0.04, k / 12), mix(idlerZ, sprockZ, k / 12)]);
  }
  // Rear drive sprocket arc (top to bottom-rear)
  for (let k = 1; k <= 6; k++) {
   const a = mix(0.5 * PI, 1.38 * PI, k / 6);
   trackPts.push([sprockY + Math.sin(a) * (sprockR + 0.04), sprockZ + Math.cos(a) * (sprockR + 0.04)]);
  }
  // Bottom ground run under the 7 road wheels (rear to front)
  for (let k = 0; k <= 14; k++) {
   trackPts.push([0.04, mix(roadZ[0] - 0.12, roadZ[6] + 0.12, k / 14)]);
  }
  for (let j = 0; j < trackPts.length; j++) {
   const [y0, z0] = trackPts[j], [y1, z1] = trackPts[(j + 1) % trackPts.length];
   const tmat = r3 ? (j % 3 === 0 ? 'tankMud' : j % 2 ? 'tankMudDark' : 'track') : (j % 2 ? 'track' : 'trackLink');
   addDir(b, [[lo, y0, z0], [hiX, y0, z0], [hiX, y1, z1], [lo, y1, z1]], tmat, null, 'tracks');
   // Rubber Bigfoot track pad ridge
   const dz = z1 - z0, dy = y1 - y0, ll = Math.hypot(dz, dy) || 1;
   const ny = dz / ll, nz = -dy / ll; // outward normal in YZ
   const h = 0.022;
   addDir(b, [
    [lo + 0.04, y0 + ny * h, z0 + nz * h],
    [hiX - 0.04, y0 + ny * h, z0 + nz * h],
    [hiX - 0.04, y0 + dy * 0.55 + ny * h, z0 + dz * 0.55 + nz * h],
    [lo + 0.04, y0 + dy * 0.55 + ny * h, z0 + dz * 0.55 + nz * h]
   ], r3 && j % 4 === 0 ? 'tankMud' : 'trackRidge', null, 'tracks');
  }

  // =========================================================================
  // 3. 7-PANEL BALLISTIC SIDE SKIRTS (with heavy front panels, rear cutout & r3 battle damage)
  // =========================================================================
  const skirtStarts = [3.62, 2.58, 1.56, 0.54, -0.48, -1.50, -2.52, -3.52];
  for (let p = 0; p < 7; p++) {
   const zF = skirtStarts[p] - 0.015, zR = skirtStarts[p + 1] + 0.015;
   const thick = p < 2 ? 0.075 : 0.055; // thicker heavy composite front skirts
   const xS0 = s > 0 ? B - thick : -B;
   const xS1 = s > 0 ? B : -B + thick;
   const yBot = p === 6 ? 0.88 : p === 0 ? 0.68 : 0.58; // rear panel #7 raised cutout for drive sprocket
   // R3 Battle Damage: Left side (+1) panel #2 blown off completely (exposes muddy suspension & bent hinges!)
   if (r3 && s > 0 && p === 1) {
    for (const pz of [mix(zR, zF, 0.22), mix(zR, zF, 0.78)]) {
     boxP(b, B - 0.04, B + 0.03, 1.18, 1.29, pz - 0.06, pz + 0.06, 'tankRust', 'tankExposedSteel', 'damage');
    }
    boxP(b, B - 0.06, B - 0.01, 1.16, 1.28, zR + 0.08, zF - 0.14, 'tankSoot', 'tankScorch', 'damage');
    continue;
   }
   // R3 Battle Damage: Right side (-1) panel #3 has jagged RPG/shell blast cutout + scorched steel rim
   if (r3 && s < 0 && p === 2) {
    boxP(b, xS0, xS1, 0.94, 1.28, zR, zF, 'paint', 'armorEdge', 'skirts');
    boxP(b, xS0, xS1, yBot, 0.94, zR, mix(zR, zF, 0.34), 'paint', 'armorEdge', 'skirts');
    boxP(b, xS0, xS1, yBot + 0.06, 0.94, mix(zR, zF, 0.74), zF, 'paint', 'armorEdge', 'skirts');
    // Jagged exposed steel + soot rim around the blown-out blast notch
    boxP(b, -B - 0.015, -B + 0.04, 0.89, 0.98, mix(zR, zF, 0.30), mix(zR, zF, 0.78), 'tankExposedSteel', 'tankSoot', 'damage');
    boxP(b, -B - 0.018, -B + 0.02, 0.96, 1.14, mix(zR, zF, 0.36), mix(zR, zF, 0.70), 'tankSoot', 'tankScorch', 'damage');
    continue;
   }
   // R3 Battle Damage: Right panel #5 buckled slightly inward
   const buckle = r3 && s < 0 && p === 4 ? 0.032 : 0;
   boxP(b, xS0 + (s < 0 ? buckle : 0), xS1 - (s > 0 ? buckle : 0), yBot, 1.28, zR, zF, 'paint', 'armorEdge', 'skirts');
   // Recessed latch pins along upper skirt hinge
   const pinX0 = s > 0 ? B - 0.01 : -B - 0.018;
   const pinX1 = s > 0 ? B + 0.018 : -B + 0.01;
   for (const pz of [mix(zR, zF, 0.25), mix(zR, zF, 0.75)]) {
    boxP(b, pinX0, pinX1, 1.15, 1.20, pz - 0.03, pz + 0.03, r3 && p % 2 ? 'tankRust' : 'armorDark', 'armorDark', 'skirts');
   }
  }
 }

 // =========================================================================
 // 4. ASYMMETRIC M1A2T TURRET (sharp wedge cheeks, long bustle, blow-off roof)
 // =========================================================================
 cylY(b, 0, tc, 1.32, 1.44, 1.18, 1.18, 'turretRing', 24, null, 'hull');

 // Turret polygon outline in local turret coords (centered at z = tc, roof y = 2.44):
 // Left (+X) and right (-X) sharp arrowhead cheeks + long flat-sided rear bustle.
 const tPoly = [
  [-0.34, tc + 1.92], // right mantlet corner
  [-1.44, tc + 0.98], // right front cheek corner
  [-1.56, tc + 0.42], // right mid shoulder
  [-1.54, tc - 1.18], // right mid-rear
  [-1.42, tc - 2.46], // right rear bustle corner
  [ 1.42, tc - 2.46], // left rear bustle corner
  [ 1.54, tc - 1.18], // left mid-rear
  [ 1.56, tc + 0.42], // left mid shoulder
  [ 1.44, tc + 0.98], // left front cheek corner
  [ 0.34, tc + 1.92]  // left mantlet corner
 ];
 const yLow = 1.44, yChine = 1.66, yRoof = 2.44;
 const ringLow = tPoly.map(([x, z], i) => [x * 0.94, i === 4 || i === 5 ? 1.64 : yLow, i === 0 || i === 9 ? z - 0.08 : z]);
 const ringMid = tPoly.map(([x, z]) => [x, yChine, z]);
 const ringTop = tPoly.map(([x, z], i) => {
  // Sharp inward slope on front cheeks (i=0,1,8,9), gentler slope on bustle sides
  const sx = (i === 0 || i === 9) ? 0.98 : (i === 1 || i === 8) ? 0.84 : 0.89;
  const dz = (i === 0 || i === 9) ? -0.24 : (i === 1 || i === 8) ? -0.18 : (i === 4 || i === 5) ? 0.08 : 0;
  return [x * sx, yRoof, z + dz];
 });
 for (let i = 0; i < tPoly.length; i++) {
  const j = (i + 1) % tPoly.length;
  addDir(t, [ringLow[i], ringLow[j], ringMid[j], ringMid[i]], 'paintDark', null, 'turret');
  addDir(t, [ringMid[i], ringMid[j], ringTop[j], ringTop[i]], 'paint', null, 'turret');
 }
 addDir(t, ringTop, 'paintHi', [0, 1, 0], 'turret');
 addDir(t, [...ringLow].reverse(), 'armorDark', [0, -1, 0], 'turret');

 // Recessed armored gun mantlet rotor between the two front cheeks
 boxP(t, -0.33, 0.33, 1.68, 2.30, tc + 1.64, tc + 1.94, 'armorDark', 'armorEdge', 'turret');
 boxP(t, -0.26, 0.26, 1.76, 2.22, tc + 1.94, tc + 2.04, 'paint', 'armorEdge', 'turret');
 // Coaxial M240 port & auxiliary sight aperture on mantlet
 cylZ(t, tc + 2.03, tc + 2.16, -0.17, 1.99, 0.022, 0.018, 'armorDark', 8, 'muzzle', 'turret');
 cylZ(t, tc + 2.03, tc + 2.09, 0.16, 2.04, 0.028, 0.028, 'optic', 8, 'optic', 'turret');

 // Two large rectangular blow-off ammunition compartment panels on rear bustle roof
 for (const [x0, x1] of [[-1.12, -0.06], [0.06, 1.12]]) {
  boxP(t, x0, x1, yRoof, yRoof + 0.05, tc - 2.28, tc - 1.12, 'paint', 'armorEdge', 'turret');
 }

 // =========================================================================
 // 5. ASYMMETRIC M1A2T TOP-DECK OPTICS & WEAPONS (GPS, CITV, LP-CROWS, M240)
 // =========================================================================
 // A) Gunner's Primary Sight (GPS "doghouse") — RIGHT-FRONT (-X)
 boxP(t, -0.94, -0.44, yRoof, yRoof + 0.27, tc + 0.62, tc + 1.38, 'paint', 'armorTop', 'optics');
 boxP(t, -0.90, -0.48, yRoof + 0.04, yRoof + 0.24, tc + 1.38, tc + 1.44, 'armorDark', 'armorEdge', 'optics');
 addDir(t, [[-0.86, yRoof + 0.07, tc + 1.445], [-0.52, yRoof + 0.07, tc + 1.445], [-0.52, yRoof + 0.21, tc + 1.445], [-0.86, yRoof + 0.21, tc + 1.445]], 'optic', [0, 0, 1], 'optics');

 // B) Commander's Independent Thermal Viewer (CITV) — LEFT-FRONT (+X)
 cylY(t, 0.72, tc + 0.76, yRoof, yRoof + 0.14, 0.23, 0.21, 'armorEdge', 16, 'armorTop', 'optics');
 cylY(t, 0.72, tc + 0.76, yRoof + 0.14, yRoof + 0.36, 0.19, 0.18, 'paint', 16, 'armorTop', 'optics');
 boxP(t, 0.56, 0.88, yRoof + 0.18, yRoof + 0.33, tc + 0.86, tc + 0.96, 'armorDark', 'armorEdge', 'optics');
 addDir(t, [[0.60, yRoof + 0.21, tc + 0.965], [0.84, yRoof + 0.21, tc + 0.965], [0.84, yRoof + 0.31, tc + 0.965], [0.60, yRoof + 0.31, tc + 0.965]], 'optic', [0, 0, 1], 'optics');

 // C) Commander's Cupola + LP-CROWS (.50-cal M2HB) — RIGHT-MID (-X)
 cylY(t, -0.62, tc - 0.18, yRoof, yRoof + 0.15, 0.38, 0.36, 'armorEdge', 18, 'paintHi', 'crows');
 // Cupola vision blocks
 for (let k = 0; k < 6; k++) {
  const ang = k * PI / 3;
  const vx = -0.62 + Math.cos(ang) * 0.35, vz = tc - 0.18 + Math.sin(ang) * 0.35;
  boxP(t, vx - 0.04, vx + 0.04, yRoof + 0.05, yRoof + 0.13, vz - 0.04, vz + 0.04, 'optic', 'armorDark', 'crows');
 }
 // LP-CROWS low-profile stabilized turret mount
 const cx = -0.62, cz = tc + 0.12, cy0 = yRoof + 0.15;
 cylY(t, cx, cz, cy0, cy0 + 0.08, 0.20, 0.18, 'armorDark', 14, 'armorEdge', 'crows');
 boxP(t, cx - 0.16, cx + 0.16, cy0 + 0.08, cy0 + 0.26, cz - 0.18, cz + 0.16, 'armorEdge', 'armorTop', 'crows');
 // Electro-optical sensor ball on left of CROWS
 boxP(t, cx + 0.14, cx + 0.30, cy0 + 0.10, cy0 + 0.29, cz - 0.08, cz + 0.14, 'armorDark', 'armorEdge', 'crows');
 addDir(t, [[cx + 0.17, cy0 + 0.14, cz + 0.145], [cx + 0.27, cy0 + 0.14, cz + 0.145], [cx + 0.27, cy0 + 0.25, cz + 0.145], [cx + 0.17, cy0 + 0.25, cz + 0.145]], 'optic', [0, 0, 1], 'crows');
 // .50-cal ammo box on right of CROWS
 boxP(t, cx - 0.32, cx - 0.15, cy0 + 0.09, cy0 + 0.25, cz - 0.14, cz + 0.10, 'armorDark', 'paint', 'crows');
 // M2HB .50-caliber heavy machine gun receiver & barrel
 boxP(t, cx - 0.06, cx + 0.06, cy0 + 0.18, cy0 + 0.31, cz - 0.26, cz + 0.32, 'muzzle', 'armorDark', 'crows');
 cylZ(t, cz + 0.32, cz + 0.62, cx, cy0 + 0.25, 0.032, 0.028, 'armorDark', 10, null, 'crows');
 cylZ(t, cz + 0.62, cz + 1.24, cx, cy0 + 0.25, 0.018, 0.016, 'muzzle', 10, 'muzzle', 'crows');

 // D) Loader's Hatch + M240 7.62mm pintle MG — LEFT-MID (+X)
 cylY(t, 0.66, tc - 0.22, yRoof, yRoof + 0.10, 0.34, 0.32, 'armorEdge', 16, 'paintHi', 'optics');
 // M240 pintle post & receiver
 cylY(t, 0.66, tc + 0.12, yRoof, yRoof + 0.28, 0.03, 0.03, 'armorDark', 8, null, 'optics');
 boxP(t, 0.62, 0.70, yRoof + 0.24, yRoof + 0.33, tc - 0.12, tc + 0.28, 'muzzle', 'armorDark', 'optics');
 cylZ(t, tc + 0.28, tc + 0.84, 0.66, yRoof + 0.29, 0.014, 0.012, 'muzzle', 8, 'muzzle', 'optics');

 // E) Dual 6-Tube M250 Smoke Grenade Dischargers on front turret cheek flanks
 for (const s of [-1, 1]) {
  const bx = s * 1.46, by = 1.98, bz = tc + 0.90;
  boxP(t, bx - 0.06, bx + 0.06, by - 0.09, by + 0.09, bz - 0.09, bz + 0.09, 'armorDark', 'armorEdge', 'smoke');
  for (let row = 0; row < 2; row++) {
   for (let col = 0; col < 3; col++) {
    const a = [bx + s * 0.02, by + (row - 0.5) * 0.08, bz + (col - 1) * 0.065];
    const c = [a[0] + s * 0.18, a[1] + 0.13 + row * 0.02, a[2] + 0.14 + (col - 1) * 0.04];
    tube(t, a, c, 0.024, 0.024, 'armorDark', 8, 'muzzle', 'smoke');
   }
  }
 }

 // F) Crosswind Sensor Mast (rear-right roof) & Dual Whip Antennas (rear corners)
 cylY(t, -1.04, tc - 2.08, yRoof, yRoof + 0.58, 0.022, 0.018, 'armorDark', 8, null, 'optics');
 cylZ(t, tc - 2.16, tc - 2.00, -1.04, yRoof + 0.58, 0.032, 0.032, 'armorEdge', 10, 'armorDark', 'optics');
 for (const s of [-1, 1]) {
  cylY(t, s * 1.24, tc - 2.34, yRoof, yRoof + 0.12, 0.035, 0.025, 'armorDark', 8, null, 'optics');
  cylY(t, s * 1.24, tc - 2.34, yRoof + 0.12, yRoof + 1.28, 0.010, 0.005, 'muzzle', 6, null, 'optics');
 }

 // G) Rear Turret Bustle Rack + EAPU (External Auxiliary Power Unit) + Side Stowage Rails
 const zB0 = tc - 2.46, zB1 = tc - 3.12, yR0 = 1.72, yR1 = 2.22;
 // Bustle rack floor & side frames
 boxP(t, -1.34, 1.34, yR0, yR0 + 0.04, zB1, zB0, 'armorDark', 'armorDark', 'bustle');
 // Rear & side tubular railings
 for (const yr of [yR0 + 0.04, yR1]) {
  tube(t, [-1.36, yr, zB0], [-1.32, yr, zB1], 0.022, 0.022, 'armorEdge', 8, null, 'bustle');
  tube(t, [ 1.36, yr, zB0], [ 1.32, yr, zB1], 0.022, 0.022, 'armorEdge', 8, null, 'bustle');
  tube(t, [-1.32, yr, zB1], [ 1.32, yr, zB1], 0.022, 0.022, 'armorEdge', 8, null, 'bustle');
 }
 for (let k = 0; k <= 8; k++) {
  const rx = mix(-1.30, 1.30, k / 8);
  tube(t, [rx, yR0 + 0.04, zB1], [rx, yR1, zB1], 0.016, 0.016, 'armorEdge', 6, null, 'bustle');
 }
 // Armored EAPU / stowage boxes inside bustle rack
 boxP(t, 0.42, 1.24, yR0 + 0.04, yR1 - 0.02, zB1 + 0.06, zB0 - 0.04, 'paintDark', 'armorEdge', 'bustle');
 boxP(t, -1.24, -0.52, yR0 + 0.04, yR1 - 0.06, zB1 + 0.08, zB0 - 0.04, 'armorDark', 'armorEdge', 'bustle');
 // Turret side stowage bins & grab rails
 for (const s of [-1, 1]) {
  const sx = s * 1.56;
  boxP(t, sx - 0.05, sx + 0.05, 1.76, 2.24, tc - 2.28, tc - 1.26, 'paintDark', 'armorEdge', 'bustle');
  tube(t, [sx + s * 0.04, 2.26, tc - 2.20], [sx + s * 0.04, 2.26, tc - 0.10], 0.018, 0.018, 'armorEdge', 6, null, 'bustle');
 }

 // =========================================================================
 // 6. 120mm M256 L/44 SMOOTHBORE MAIN GUN (extends 1.84m past hull nose!)
 // =========================================================================
 const gy = 2.00;
 const bSeg = hi ? 20 : 10;
 // Armored recoil sleeve
 cylZ(t, tc + 1.98, tc + 2.52, 0, gy, 0.148, 0.118, 'barrel', bSeg, null, 'gun');
 // Rear thermal shroud
 cylZ(t, tc + 2.52, tc + 3.24, 0, gy, 0.098, 0.094, 'barrel', bSeg, null, 'gun');
 // Eccentric Bore Evacuator (fume extractor, slightly offset +0.014m upward like real M256)
 cylZ(t, tc + 3.24, tc + 3.36, 0, gy + 0.012, 0.095, 0.146, 'barrelBand', bSeg, null, 'gun');
 cylZ(t, tc + 3.36, tc + 3.88, 0, gy + 0.014, 0.146, 0.146, 'barrelBand', bSeg, null, 'gun');
 cylZ(t, tc + 3.88, tc + 4.00, 0, gy + 0.012, 0.146, 0.090, 'barrelBand', bSeg, null, 'gun');
 // Forward thermal shroud (tapering cleanly to muzzle at z = +5.80 -> total length 9.765 m!)
 if (r3) {
  cylZ(t, tc + 4.00, tc + 5.05, 0, gy, 0.088, 0.081, 'barrel', bSeg, null, 'gun');
  // Cordite carbon fouling darkening the last 0.65m of barrel from live fire
  cylZ(t, tc + 5.05, tc + 5.34, 0, gy, 0.081, 0.079, 'tankScorch', bSeg, null, 'gun');
  cylZ(t, tc + 5.34, tc + 5.54, 0, gy, 0.079, 0.078, 'tankSoot', bSeg, null, 'gun');
  // Steel scrape along bore evacuator
  boxP(t, -0.148, -0.134, gy + 0.02, gy + 0.07, tc + 3.44, tc + 3.80, 'tankExposedSteel', 'tankRust', 'damage');
 } else {
  cylZ(t, tc + 4.00, tc + 5.54, 0, gy, 0.088, 0.078, 'barrel', bSeg, null, 'gun');
 }
 // Clamping bands along thermal shroud
 for (const bz of [tc + 2.86, tc + 4.42, tc + 4.98]) {
  cylZ(t, bz - 0.03, bz + 0.03, 0, gy, 0.094, 0.094, 'armorDark', 14, null, 'gun');
 }
 // Muzzle collar + dark smoothbore opening + Muzzle Reference Sensor (MRS) post
 cylZ(t, tc + 5.54, tc + 5.68, 0, gy, 0.084, 0.084, r3 ? 'tankSoot' : 'barrelBand', bSeg, 'muzzle', 'gun');
 cylY(t, 0, tc + 5.63, gy + 0.08, gy + 0.19, 0.016, 0.012, r3 ? 'tankSoot' : 'armorDark', 8, 'armorEdge', 'gun');

 // =========================================================================
 // 7. R3 COMBAT BATTLE DAMAGE & HEAVY MUD / SOOT / RUST WEATHERING
 // =========================================================================
 if (r3) {
  // Helper: irregular organic 3D surface decal/scorch/mud patch lying on a plane defined by origin, axes U/V, and normal N
  const decal = (owner, o, u, w, n, rx, ry, seed, mat, lift, part = 'damage', pts = hi ? 12 : 7) => {
   const poly = [];
   for (let i = 0; i < pts; i++) {
    const a = i * 2 * PI / pts;
    const rad = 0.72 + 0.24 * Math.sin(a * 3 + seed) + 0.14 * Math.cos(a * 5 - seed * 1.6);
    const cu = Math.cos(a) * rx * rad, cv = Math.sin(a) * ry * rad;
    poly.push([
     o[0] + u[0] * cu + w[0] * cv + n[0] * lift,
     o[1] + u[1] * cu + w[1] * cv + n[1] * lift,
     o[2] + u[2] * cu + w[2] * cv + n[2] * lift
    ]);
   }
   addDir(owner, poly, mat, n, part);
  };
  const quadNorm = (p0, p1, p2, p3) => {
   const c = [0, 1, 2].map(k => (p0[k] + p1[k] + p2[k] + p3[k]) / 4);
   const u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], ul = Math.hypot(...u) || 1;
   const uN = u.map(k => k / ul);
   const vRaw = [p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]];
   const nRaw = normal([p0, p1, p2]), nl = Math.hypot(...nRaw) || 1;
   const nN = nRaw.map(k => k / nl);
   const wN = [nN[1] * uN[2] - nN[2] * uN[1], nN[2] * uN[0] - nN[0] * uN[2], nN[0] * uN[1] - nN[1] * uN[0]];
   return { c, uN, wN, nN };
  };

  // A) LEFT FRONT TURRET CHEEK (+X): Glancing APFSDS/HEAT ricochet crater + soot blast halo + bright exposed steel gouge!
  const lCheek = quadNorm(ringMid[8], ringMid[9], ringTop[9], ringTop[8]);
  // Ensure normal points outward (+X, +Y, +Z)
  if (lCheek.nN[2] < 0) lCheek.nN = lCheek.nN.map(k => -k);
  const hitL = [lCheek.c[0] + 0.06, lCheek.c[1] + 0.04, lCheek.c[2] - 0.02];
  decal(t, hitL, lCheek.uN, lCheek.wN, lCheek.nN, 0.34, 0.24, 1.3, 'tankScorch', 0.008, 'damage');
  decal(t, hitL, lCheek.uN, lCheek.wN, lCheek.nN, 0.24, 0.16, 2.7, 'tankSoot', 0.013, 'damage');
  decal(t, hitL, lCheek.uN, lCheek.wN, lCheek.nN, 0.15, 0.065, 4.1, 'tankExposedSteel', 0.018, 'damage');
  // Secondary shrapnel pockmarks on left cheek
  const hitL2 = [lCheek.c[0] - 0.24, lCheek.c[1] - 0.12, lCheek.c[2] + 0.18];
  decal(t, hitL2, lCheek.uN, lCheek.wN, lCheek.nN, 0.10, 0.08, 5.2, 'tankSoot', 0.011, 'damage');
  decal(t, hitL2, lCheek.uN, lCheek.wN, lCheek.nN, 0.045, 0.038, 6.1, 'tankExposedSteel', 0.016, 'damage');

  // B) RIGHT FRONT TURRET CHEEK (-X): Diagonal steel scrape + shrapnel hits
  const rCheek = quadNorm(ringMid[0], ringMid[1], ringTop[1], ringTop[0]);
  if (rCheek.nN[2] < 0) rCheek.nN = rCheek.nN.map(k => -k);
  const hitR = [rCheek.c[0] - 0.08, rCheek.c[1] - 0.05, rCheek.c[2] + 0.04];
  decal(t, hitR, rCheek.uN, rCheek.wN, rCheek.nN, 0.26, 0.12, 3.3, 'tankScorch', 0.008, 'damage');
  decal(t, hitR, rCheek.uN, rCheek.wN, rCheek.nN, 0.19, 0.042, 4.9, 'tankExposedSteel', 0.014, 'damage');
  // Smoke-launcher blast soot streak sweeping backward along left turret flank
  const lSide = quadNorm(ringMid[6], ringMid[7], ringTop[7], ringTop[6]);
  if (lSide.nN[0] < 0) lSide.nN = lSide.nN.map(k => -k);
  decal(t, [lSide.c[0], 2.04, tc + 0.28], lSide.uN, lSide.wN, lSide.nN, 0.42, 0.20, 7.1, 'tankSoot', 0.010, 'damage');
  decal(t, [lSide.c[0], 1.92, tc - 0.42], lSide.uN, lSide.wN, lSide.nN, 0.28, 0.16, 8.4, 'tankMud', 0.009, 'weathering');
  // Right turret side: shrapnel scars & mud
  const rSide = quadNorm(ringMid[2], ringMid[3], ringTop[3], ringTop[2]);
  if (rSide.nN[0] > 0) rSide.nN = rSide.nN.map(k => -k);
  decal(t, [rSide.c[0], 2.05, tc - 0.22], rSide.uN, rSide.wN, rSide.nN, 0.24, 0.15, 9.2, 'tankSoot', 0.010, 'damage');
  decal(t, [rSide.c[0], 2.05, tc - 0.22], rSide.uN, rSide.wN, rSide.nN, 0.11, 0.05, 9.8, 'tankExposedSteel', 0.015, 'damage');
  decal(t, [rSide.c[0], 1.88, tc - 0.72], rSide.uN, rSide.wN, rSide.nN, 0.30, 0.14, 10.5, 'tankMud', 0.009, 'weathering');
  // Turret roof dust, mud footprints, & rust streaks around blow-off panels
  decal(t, [0.35, yRoof, tc - 0.65], [1, 0, 0], [0, 0, 1], [0, 1, 0], 0.55, 0.42, 11.2, 'tankMud', 0.008, 'weathering');
  decal(t, [-0.45, yRoof, tc - 1.55], [1, 0, 0], [0, 0, 1], [0, 1, 0], 0.48, 0.38, 12.1, 'tankScorch', 0.055, 'weathering');
  decal(t, [0.55, yRoof, tc - 1.75], [1, 0, 0], [0, 0, 1], [0, 1, 0], 0.38, 0.30, 13.4, 'tankRust', 0.056, 'weathering');

  // C) HULL UPPER GLACIS & FRONT BEAK: Ramming scrapes, shrapnel crater, & heavy mud splatters
  const gN = [0, 0.98, 0.19], gU = [1, 0, 0], gW = [0, -0.19, 0.98];
  decal(b, [-0.45, 1.06, 3.22], gU, gW, gN, 0.32, 0.22, 1.8, 'tankMud', 0.014, 'weathering');
  decal(b, [0.52, 1.03, 3.38], gU, gW, gN, 0.36, 0.24, 2.9, 'tankMudDark', 0.015, 'weathering');
  decal(b, [0.10, 0.96, 3.68], gU, gW, gN, 0.44, 0.16, 3.7, 'tankMud', 0.016, 'weathering');
  // Steel scraping gouges across front beak & glacis
  decal(b, [-0.62, 0.99, 3.56], gU, gW, gN, 0.24, 0.045, 4.5, 'tankExposedSteel', 0.018, 'damage');
  decal(b, [0.34, 1.13, 2.86], gU, gW, gN, 0.20, 0.15, 5.6, 'tankSoot', 0.016, 'damage');
  decal(b, [0.34, 1.13, 2.86], gU, gW, gN, 0.09, 0.06, 6.2, 'tankExposedSteel', 0.021, 'damage');
  // Heavy mud on front fenders & rear fenders
  for (const s of [-1, 1]) {
   decal(b, [s * 1.48, 1.32, 2.85], [1, 0, 0], [0, 0, 1], [0, 1, 0], 0.28, 0.45, 2.1 + s, 'tankMud', 0.008, 'weathering');
   decal(b, [s * 1.48, 1.32, -2.95], [1, 0, 0], [0, 0, 1], [0, 1, 0], 0.28, 0.52, 4.3 + s, 'tankMudDark', 0.008, 'weathering');
   // Mud & grime splashing along lower ballistic side skirts
   for (const [mz, my, rx, ry, m] of [
    [3.05, 0.78, 0.42, 0.15, 'tankMud'], [0.95, 0.68, 0.48, 0.16, 'tankMudDark'],
    [-0.95, 0.69, 0.52, 0.17, 'tankMud'], [-2.05, 0.74, 0.46, 0.18, 'tankMudDark'],
    [-2.95, 0.96, 0.40, 0.14, 'tankMud'], [0.05, 0.72, 0.35, 0.14, 'tankRust']
   ]) {
    // Skip missing left panel #2 and blasted right panel #3 holes
    if (s > 0 && mz > 1.5 && mz < 2.6) continue;
    if (s < 0 && mz > 0.5 && mz < 1.6) continue;
    decal(b, [s * (B + 0.006), my, mz], [0, 0, 1], [0, 1, 0], [s, 0, 0], rx, ry, mz * 2.1 + s, m, 0.008, 'weathering');
   }
  }
  // D) REAR AGT1500 TURBINE EXHAUST HEAVY BLACK SOOT & ENGINE DECK GRIME
  decal(b, [0, 1.08, -4.03], [1, 0, 0], [0, 1, 0], [0, 0, -1], 0.78, 0.30, 7.7, 'tankSoot', 0.012, 'weathering');
  decal(b, [-0.88, 1.04, -4.03], [1, 0, 0], [0, 1, 0], [0, 0, -1], 0.32, 0.24, 8.8, 'tankScorch', 0.010, 'weathering');
  decal(b, [0.88, 1.04, -4.03], [1, 0, 0], [0, 1, 0], [0, 0, -1], 0.32, 0.24, 9.9, 'tankScorch', 0.010, 'weathering');
  decal(b, [0, 1.43, -2.78], [1, 0, 0], [0, 0, 1], [0, 1, 0], 0.85, 0.65, 10.1, 'tankSoot', 0.014, 'weathering');
 }

 return {
  faces: applyNatoCamo(b.faces, detail),
  turret: applyNatoCamo(t.faces, detail),
  bt: 1.32,
  reference: 'M1A2T',
  length: 9.77,
  hullLength: 7.93,
  width: 3.66,
  height: 2.44
 };
}
