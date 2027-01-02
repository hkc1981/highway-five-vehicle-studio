// High-detail R2 candidates built directly on the beloved baseline coach designs
// (dist/coach-mesh.mjs), scaled to true 1:1 Taiwan Highway 5 Class-A coach dimensions,
// fixing baseline's A-pillar corner fold and Kuo-Kuang's bilateral middle-door bug,
// adding authentic 3D exterior/chassis/roof/lamp/mirror/rear details, restoring the
// visible 3D interior, and applying subtle commuter weathering (~10% patina).
// Baseline coach-mesh.mjs remains 100% untouched. Y-up, +Z forward, metres.
const PI = Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

const SPECS = {
 kamalan: {
  L: 12.20, W: 2.50, H: 3.56, acH: 0.18, acZ0: -2.05, acZ1: 1.75, acW: 0.76,
  frontAxle: 3.45, rearAxle: -2.55, frontRake: 0.24, frontCorner: 0.26
 },
 capital: {
  L: 12.10, W: 2.50, H: 3.52, acH: 0.16, acZ0: -2.00, acZ1: 1.70, acW: 0.74,
  frontAxle: 3.40, rearAxle: -2.60, frontRake: 0.36, frontCorner: 0.30
 },
 kuokuang: {
  L: 12.10, W: 2.50, H: 3.50, acH: 0.25, acZ0: -2.45, acZ1: 2.30, acW: 0.84,
  frontAxle: 3.45, rearAxle: -2.65, frontRake: 0.15, frontCorner: 0.22
 }
};

export function coachReviewV2(v, variant, detail, b) {
 const sp = SPECS[variant] || SPECS.kamalan;
 const hi = !!detail;
 const B = sp.W / 2, H = sp.H, L = sp.L, r = -L / 2, f = L / 2;
 const R = 0.515, cy = R + 0.003; // 295/80R22.5 coach tire
 const ar = R + 0.072;            // wheel arch cutout radius (0.587 m)
 const axles = [sp.rearAxle, sp.frontAxle];
 const yFloor = 0.42;

 let curPart = '';
 const group = (name, fn) => { curPart = name; fn(); };
 const add = (pts, mat, dir = null) => {
  if (dir && pts.length >= 3) {
   const a = pts[0], x = pts[1].map((n, i) => n - a[i]), y = pts[2].map((n, i) => n - a[i]);
   if ((x[1] * y[2] - x[2] * y[1]) * dir[0] + (x[2] * y[0] - x[0] * y[2]) * dir[1] + (x[0] * y[1] - x[1] * y[0]) * dir[2] < 0) pts = [...pts].reverse();
  }
  const n = b.faces.length; b.add(pts, mat, true);
  if (b.faces.length > n) b.faces.at(-1).part = curPart;
 };
 const quad = (a, b0, c, d, mat, dir = null) => add([a, b0, c, d], mat, dir);
 const grid = (fn, nu, nv, mat, dir = null) => {
  let prev;
  for (let j = 0; j <= nv; j++) {
   const row = Array.from({ length: nu + 1 }, (_, i) => fn(i / nu, j / nv));
   if (prev) for (let i = 0; i < nu; i++) quad(prev[i], prev[i + 1], row[i + 1], row[i], mat, dir);
   prev = row;
  }
 };
 const box = (x1, x2, y1, y2, z1, z2, mat, top = mat) => {
  const n = b.faces.length;
  b.box(Math.min(x1, x2), Math.max(x1, x2), Math.min(y1, y2), Math.max(y1, y2), Math.min(z1, z2), Math.max(z1, z2), mat, top);
  for (let i = n; i < b.faces.length; i++) b.faces[i].part = curPart;
 };
 const cylX = (x0, x1, y0, z0, rad, mat, n = hi ? 14 : 8) => {
  grid((u, t) => [mix(x0, x1, t), y0 + rad * Math.cos(u * 2 * PI), z0 + rad * Math.sin(u * 2 * PI)], n, 1, mat);
  add(Array.from({ length: n }, (_, i) => [x0, y0 + rad * Math.cos(i * 2 * PI / n), z0 + rad * Math.sin(i * 2 * PI / n)]), mat, [-1, 0, 0]);
  add(Array.from({ length: n }, (_, i) => [x1, y0 + rad * Math.cos(i * 2 * PI / n), z0 + rad * Math.sin(i * 2 * PI / n)]), mat, [1, 0, 0]);
 };
 const cylZ = (x0, y0, z0, z1, rad, mat, n = hi ? 14 : 8) => {
  grid((u, t) => [x0 + rad * Math.cos(u * 2 * PI), y0 + rad * Math.sin(u * 2 * PI), mix(z0, z1, t)], n, 1, mat);
  add(Array.from({ length: n }, (_, i) => [x0 + rad * Math.cos(i * 2 * PI / n), y0 + rad * Math.sin(i * 2 * PI / n), z0]), mat, [0, 0, -1]);
  add(Array.from({ length: n }, (_, i) => [x0 + rad * Math.cos(i * 2 * PI / n), y0 + rad * Math.sin(i * 2 * PI / n), z1]), mat, [0, 0, 1]);
 };
 const tube = (pts, rad, sides, mat) => {
  const rings = [];
  for (let k = 0; k < pts.length; k++) {
   const p = pts[k], prev = pts[Math.max(0, k - 1)], next = pts[Math.min(pts.length - 1, k + 1)];
   let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2], tl = Math.hypot(tx, ty, tz) || 1;
   tx /= tl; ty /= tl; tz /= tl;
   let ux = Math.abs(ty) < 0.9 ? 0 : 1, uy = Math.abs(ty) < 0.9 ? 1 : 0, uz = 0;
   let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux, bl = Math.hypot(bx, by, bz) || 1;
   bx /= bl; by /= bl; bz /= bl;
   ux = by * tz - bz * ty; uy = bz * tx - bx * tz; uz = bx * ty - by * tx;
   rings.push(Array.from({ length: sides }, (_, i) => {
    const a = 2 * PI * i / sides, ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
    return [p[0] + bx * ca + ux * sa, p[1] + by * ca + uy * sa, p[2] + bz * ca + uz * sa];
   }));
  }
  const n0 = b.faces.length; b.ringMesh(rings, () => mat, mat, mat);
  for (let i = n0; i < b.faces.length; i++) b.faces[i].part = curPart;
 };
 const disc3 = (cx, cy0, cz, rx, ry, seg, mat, axis = 'z', sign = 1) => {
  const pts = Array.from({ length: seg }, (_, i) => {
   const a = 2 * PI * i / seg, c = Math.cos(a), s = Math.sin(a);
   if (axis === 'z') return [cx + rx * c, cy0 + ry * s, cz];
   if (axis === 'x') return [cx, cy0 + ry * s, cz + rx * c];
   return [cx + rx * c, cy0, cz + ry * s];
  });
  add(pts, mat, axis === 'z' ? [0, 0, sign] : axis === 'x' ? [sign, 0, 0] : [0, sign, 0]);
 };

 // Exact beloved baseline operator palettes
 const baseMat = variant === 'kuokuang' ? 'paint' : variant === 'capital' ? 'coachBlue' : 'coachSky';
 const skirtMat = variant === 'kuokuang' ? 'paint' : 'coachDeep';
 const roofMat = variant === 'kuokuang' ? 'paintHi' : baseMat;
 const bumpMat = variant === 'kuokuang' ? 'crossSkid' : variant === 'kamalan' ? 'coachDeep' : baseMat;

 // Baseline smooth wrap-around parametric front/rear surfaces
 const frontRake = sp.frontRake, frontCorner = sp.frontCorner;
 const fm = (u, y, o = 0) => {
  const t = clamp((y - yFloor) / (H - yFloor), 0, 1);
  const w = (B - 0.01) * (1 - 0.065 * t * t);
  const sweep = frontCorner * Math.pow(Math.abs(u), 2.6);
  const rake = frontRake * Math.pow(t, 1.35);
  const belly = 0.055 * Math.sin(PI * clamp((y - 0.45) / 0.85, 0, 1));
  return [u * w, y, f - rake - sweep + belly + o];
 };
 const rm = (u, y, o = 0) => {
  const t = clamp((y - yFloor) / (H - yFloor), 0, 1);
  const w = (B - 0.01) * (1 - 0.05 * t * t);
  const sweep = 0.18 * Math.pow(Math.abs(u), 2.8);
  const rake = 0.10 * Math.pow(t, 1.5);
  return [u * w, y, r + rake + sweep - o];
 };
 const sideX = (s, y, o = 0) => {
  const t = clamp((y - yFloor) / (H - yFloor), 0, 1);
  const tumble = t > 0.82 ? 0.065 * Math.pow((t - 0.82) / 0.18, 1.8) : 0;
  const skirtTuck = t < 0.12 ? 0.03 * Math.pow((0.12 - t) / 0.12, 1.6) : 0;
  return s * (B - tumble - skirtTuck + o);
 };

 // Height-tracked corner boundaries eliminate baseline's A-pillar backward fold!
 const zFrontSide = y => fm(0.92, y)[2] - 0.14;
 const zRearSide = y => rm(0.92, y)[2] + 0.12;

 const archY = z => {
  let best = yFloor;
  for (const az of axles) {
   const dz = z - az;
   if (Math.abs(dz) < ar) {
    const y = cy + Math.sqrt(Math.max(0, ar * ar - dz * dz));
    if (y > best) best = y;
   }
  }
  return best;
 };

 const beltY = z => {
  const t = clamp((z - r) / L, 0, 1);
  if (variant === 'kamalan') {
   if (t < 0.68) return 1.98;
   if (t < 0.82) return mix(1.98, 1.18, (t - 0.68) / 0.14);
   return 1.18;
  }
  if (variant === 'capital') {
   if (t < 0.34) return 2.04;
   const u = clamp((t - 0.34) / 0.52, 0, 1);
   return 2.04 - 0.84 * (3 * u * u - 2 * u * u * u);
  }
  return 1.92; // kuokuang flat beltline
 };

 const fwLo = variant === 'kuokuang' ? 1.24 : variant === 'capital' ? 1.18 : 1.16;
 const fwHi = variant === 'kamalan' ? H - 0.20 : H - 0.18;
 const rwLo = 1.92, rwHi = H - 0.28;
 const dz1 = Math.min(f - 0.64, zFrontSide(H - 0.24) - 0.06);
 const dz0 = dz1 - 0.92;
 const zWinStart = r + 0.54;
 const zWinEnd = variant === 'kuokuang' ? zFrontSide(H - 0.24) - 0.08 : dz0 - 0.08;
 const zRoofR = zRearSide(H - 0.05), zRoofF = zFrontSide(H - 0.05);

 // =========================================================================
 // 1. SMOOTH BASELINE-STYLE BODY SHELL + FIXED CORNERS + CHASSIS UNDERBODY
 // =========================================================================
 group('coach-body-shell', () => {
  const zMin = zRearSide(yFloor), zMax = zFrontSide(yFloor);
  const zsSet = new Set();
  const nBodyZ = hi ? 26 : 10;
  for (let i = 0; i <= nBodyZ; i++) zsSet.add(mix(zMin, zMax, i / nBodyZ));
  for (const az of axles) {
   const nA = hi ? 16 : 6;
   for (let i = 0; i <= nA; i++) zsSet.add(clamp(az + ar * Math.cos(PI * i / nA), zMin, zMax));
  }
  const zs = [...zsSet].sort((a, b0) => a - b0);

  for (const s of [-1, 1]) {
   // Side lower body wall with wheel-arch cutouts & height-tracked edges
   for (let i = 0; i < zs.length - 1; i++) {
    const z0 = zs[i], z1 = zs[i + 1];
    const yLo0 = archY(z0), yLo1 = archY(z1);
    const yHi0 = beltY(z0), yHi1 = beltY(z1);
    const nV = 3;
    for (let j = 0; j < nV; j++) {
     const v0 = j / nV, v1 = (j + 1) / nV;
     const ya0 = mix(yLo0, yHi0, v0), yb0 = mix(yLo0, yHi0, v1);
     const ya1 = mix(yLo1, yHi1, v0), yb1 = mix(yLo1, yHi1, v1);
     const zA0 = clamp(z0, zRearSide(ya0), zFrontSide(ya0));
     const zB0 = clamp(z0, zRearSide(yb0), zFrontSide(yb0));
     const zA1 = clamp(z1, zRearSide(ya1), zFrontSide(ya1));
     const zB1 = clamp(z1, zRearSide(yb1), zFrontSide(yb1));
     const mat = (yb0 + yb1) * 0.5 < 1.02 ? skirtMat : baseMat;
     quad([sideX(s, ya0), ya0, zA0], [sideX(s, ya1), ya1, zA1], [sideX(s, yb1), yb1, zB1], [sideX(s, yb0), yb0, zB0], mat, [s, 0, 0]);
    }
   }
   // Upper roof rail cantrail following height-tracked front/rear corner lines
   grid((u, v0) => {
    const y = mix(H - 0.25, H - 0.05, v0);
    return [sideX(s, y), y, mix(zRearSide(y), zFrontSide(y), u)];
   }, hi ? 16 : 6, 3, roofMat, [s, 0, 0]);

   // Smooth rounded front & rear corners (ZERO backward fold on Capital Star!)
   grid((u, v0) => {
    const y = mix(0.45, H - 0.05, v0);
    const pSide = [sideX(s, y), y, zFrontSide(y)], pFront = fm(s * 0.92, y), a = u * PI / 2;
    return [mix(pSide[0], pFront[0], 1 - Math.cos(a)), y, mix(pSide[2], pFront[2], Math.sin(a))];
   }, hi ? 7 : 3, hi ? 12 : 4, baseMat, [s, 0, 1]);
   grid((u, v0) => {
    const y = mix(0.45, H - 0.05, v0);
    const pSide = [sideX(s, y), y, zRearSide(y)], pRear = rm(s * 0.92, y), a = u * PI / 2;
    return [mix(pSide[0], pRear[0], 1 - Math.cos(a)), y, mix(pSide[2], pRear[2], Math.sin(a))];
   }, hi ? 6 : 3, hi ? 10 : 4, baseMat, [s, 0, -1]);

   // 3D window sill ledge ONLY (no side black blocking wall, so 3D interior is visible!)
   for (let i = 0; i < zs.length - 1; i++) {
    const z0 = zs[i], z1 = zs[i + 1];
    const yb0 = beltY(z0), yb1 = beltY(z1);
    const z0b = clamp(z0, zRearSide(yb0), zFrontSide(yb0)), z1b = clamp(z1, zRearSide(yb1), zFrontSide(yb1));
    quad([sideX(s, yb0), yb0, z0b], [sideX(s, yb1), yb1, z1b],
     [sideX(s, yb1, -0.055), yb1, z1b], [sideX(s, yb0, -0.055), yb0, z0b], 'black', [0, 1, 0]);
   }
  }

  // Curved front skin w/ windshield cutout & rubber gasket
  grid((u, v0) => fm(mix(-0.92, 0.92, u), mix(0.45, fwLo, v0)), hi ? 14 : 6, hi ? 5 : 3, baseMat, [0, 0, 1]);
  grid((u, v0) => fm(mix(-0.92, 0.92, u), mix(fwHi, H - 0.05, v0)), hi ? 14 : 6, 2, roofMat, [0, 0, 1]);
  for (const s of [-1, 1]) {
   grid((u, v0) => fm(s * mix(0.85, 0.92, u), mix(fwLo, fwHi, v0)), 2, hi ? 8 : 4, baseMat, [0, 0, 1]);
   grid((u, v0) => fm(s * mix(0.82, 0.855, u), mix(fwLo, fwHi, v0), 0.008), 1, hi ? 8 : 4, 'black', [0, 0, 1]);
  }
  grid((u, v0) => fm(mix(-0.85, 0.85, u), mix(fwLo, fwLo + 0.04, v0), 0.008), hi ? 12 : 6, 1, 'black', [0, 0, 1]);
  grid((u, v0) => fm(mix(-0.85, 0.85, u), mix(fwHi - 0.04, fwHi, v0), 0.008), hi ? 12 : 6, 1, 'black', [0, 0, 1]);

  // Curved rear skin w/ rear window cutout
  grid((u, v0) => rm(mix(-0.92, 0.92, u), mix(0.45, rwLo, v0)), hi ? 12 : 6, hi ? 6 : 3, baseMat, [0, 0, -1]);
  grid((u, v0) => rm(mix(-0.92, 0.92, u), mix(rwHi, H - 0.05, v0)), hi ? 12 : 6, 2, roofMat, [0, 0, -1]);
  for (const s of [-1, 1]) {
   grid((u, v0) => rm(s * mix(0.76, 0.92, u), mix(rwLo, rwHi, v0)), 2, hi ? 4 : 2, baseMat, [0, 0, -1]);
   grid((u, v0) => rm(s * mix(0.73, 0.765, u), mix(rwLo, rwHi, v0), 0.008), 1, hi ? 4 : 2, 'black', [0, 0, -1]);
  }
  grid((u, v0) => rm(mix(-0.76, 0.76, u), mix(rwLo, rwLo + 0.04, v0), 0.008), hi ? 10 : 5, 1, 'black', [0, 0, -1]);
  grid((u, v0) => rm(mix(-0.76, 0.76, u), mix(rwHi - 0.04, rwHi, v0), 0.008), hi ? 10 : 5, 1, 'black', [0, 0, -1]);

  // Crowned roof panel sealing cleanly to top cantrail + front/rear rounded header caps
  const rwTop = sideX(1, H - 0.05);
  grid((u, v0) => {
   const ux = mix(-1, 1, u), z = mix(zRoofR, zRoofF, v0);
   return [ux * rwTop, H - 0.05 + 0.055 * (1 - ux * ux), z];
  }, hi ? 10 : 4, hi ? 12 : 6, roofMat, [0, 1, 0]);
  grid((u, v0) => {
   const p = fm(mix(-0.92, 0.92, u), H - 0.05);
   return [p[0], H - 0.05 + 0.055 * (1 - clamp((p[0] / rwTop) ** 2, 0, 1)), mix(zRoofF, p[2], v0)];
  }, hi ? 10 : 4, 2, roofMat, [0, 1, 0]);
  grid((u, v0) => {
   const p = rm(mix(-0.92, 0.92, u), H - 0.05);
   return [p[0], H - 0.05 + 0.055 * (1 - clamp((p[0] / rwTop) ** 2, 0, 1)), mix(zRoofR, p[2], v0)];
  }, hi ? 10 : 4, 2, roofMat, [0, 1, 0]);

  // Dark cockpit interior ceiling & rear bulkhead (deep interior framing)
  box(-B * 0.86, B * 0.86, H - 0.24, H - 0.16, r + 0.35, zRoofF, 'bumper');
  box(-B * 0.84, B * 0.84, 1.20, H - 0.24, r + 0.38, r + 0.46, 'black');
  box(-B * 0.86, B * 0.86, 1.88, 1.94, r + 0.46, zFrontSide(1.92) - 0.9, 'bumper'); // interior floor deck

  // Underbody chassis: ladder frame rails, drive axle, diff, twin air brake tanks, spare tire
  box(-B * 0.78, B * 0.78, 0.37, 0.44, r + 0.35, f - 0.35, 'underbody');
  for (const s of [-1, 1]) box(s * 0.44 - 0.055, s * 0.44 + 0.055, 0.30, 0.44, r + 0.55, f - 0.55, 'underbody');
  cylX(-0.96, 0.96, cy, sp.rearAxle, 0.072, 'deltaDarkSteel', 12);
  cylX(-0.18, 0.18, cy, sp.rearAxle, 0.165, 'underbody', 12);
  cylZ(0.42, 0.33, -0.85, 0.35, 0.115, 'deltaDarkSteel', 10);
  cylZ(0.68, 0.33, -0.85, 0.35, 0.115, 'deltaDarkSteel', 10);
  // Underbody spare tire carrier ahead of front axle
  grid((u, t) => [0.50 * Math.cos(u * 2 * PI), mix(0.28, 0.42, t), sp.frontAxle + 1.20 + 0.50 * Math.sin(u * 2 * PI)], 14, 1, 'rubber');
  add(Array.from({ length: 14 }, (_, i) => [0.50 * Math.cos(i * 2 * PI / 14), 0.28, sp.frontAxle + 1.20 + 0.50 * Math.sin(i * 2 * PI / 14)]), 'tireDust', [0, -1, 0]);

  // Sculpted 3D Wheel Arch Flares + Deep Inner Wheelhouse Wells + Rubber Mudflaps
  const archSeg = hi ? 22 : 10;
  for (const s of [-1, 1]) for (const [ai, az] of axles.entries()) {
   const xDeep = s * (ai === 0 ? B - 0.74 : B - 0.44);
   for (let k = 0; k < archSeg; k++) {
    const a0 = PI * k / archSeg, a1 = PI * (k + 1) / archSeg;
    const y0 = Math.max(yFloor, cy + ar * Math.sin(a0)), z0 = az + ar * Math.cos(a0);
    const y1 = Math.max(yFloor, cy + ar * Math.sin(a1)), z1 = az + ar * Math.cos(a1);
    const y0o = Math.max(yFloor, cy + (ar + 0.055) * Math.sin(a0)), z0o = az + (ar + 0.055) * Math.cos(a0);
    const y1o = Math.max(yFloor, cy + (ar + 0.055) * Math.sin(a1)), z1o = az + (ar + 0.055) * Math.cos(a1);
    const xBody = sideX(s, y0), xLip = sideX(s, y0, 0.028);
    quad([xDeep, y0, z0], [xDeep, y1, z1], [xBody, y1, z1], [xBody, y0, z0], 'underbody', [0, -1, 0]);
    quad([xDeep, yFloor, z0], [xDeep, yFloor, z1], [xDeep, y1, z1], [xDeep, y0, z0], 'underbody', [s, 0, 0]);
    const flareMat = variant === 'kuokuang' ? 'paintHi' : 'black';
    quad([xBody, y0, z0], [xBody, y1, z1], [xLip, y1, z1], [xLip, y0, z0], flareMat, [0, -1, 0]);
    quad([xLip, y0, z0], [xLip, y1, z1], [xLip, y1o, z1o], [xLip, y0o, z0o], flareMat, [s, 0, 0]);
    quad([xLip, y0o, z0o], [xLip, y1o, z1o], [xBody, y1o, z1o], [xBody, y0o, z0o], flareMat, [0, 1, 0]);
   }
   // Rubber mudflaps behind both front and rear arches
   const flapW = ai === 0 ? 0.64 : 0.36;
   box(s * (B - 0.06), s * (B - 0.06 - flapW), 0.16, 0.56, az - ar - 0.05, az - ar - 0.02, 'tireDust');
  }
 });

 // =========================================================================
 // 2. ROOF A/C FAIRING (6-BLADE FANS + SHROUDS), RAIN GUTTER RAILS & SPOILER
 // =========================================================================
 group('coach-roof-equipment', () => {
  // Longitudinal roof rain-gutter drip rails + rear lip spoiler
  for (const s of [-1, 1]) {
   box(s * (sideX(1, H - 0.05) - 0.03), s * (sideX(1, H - 0.05) + 0.015), H - 0.04, H + 0.015, zRoofR + 0.08, zRoofF - 0.08, variant === 'kuokuang' ? 'chromeDark' : 'black');
  }
  box(-B * 0.78, B * 0.78, H - 0.02, H + 0.045, zRoofR - 0.04, zRoofR + 0.14, roofMat);

  // Two roof emergency escape hatches with raised latches
  for (const hz of [-3.55, 3.05]) {
   box(-0.38, 0.38, H, H + 0.045, hz - 0.36, hz + 0.36, roofMat);
   box(-0.34, 0.34, H + 0.045, H + 0.062, hz - 0.32, hz + 0.32, 'seam');
   for (const sx of [-0.24, 0.24]) box(sx - 0.03, sx + 0.03, H + 0.062, H + 0.075, hz - 0.05, hz + 0.05, 'black');
  }
  // Aerodynamic roof A/C pod w/ 4 shrouded 6-blade condenser fans + louvers
  const { acZ0, acZ1, acH, acW } = sp;
  const acRing = (z, w, h) => [[-w, H - 0.01, z], [w, H - 0.01, z], [w * 0.92, H + h * 0.75, z], [w * 0.72, H + h, z], [-w * 0.72, H + h, z], [-w * 0.92, H + h * 0.75, z]];
  const n0 = b.faces.length;
  b.ringMesh([
   acRing(acZ0 - 0.45, acW * 0.70, 0.02),
   acRing(acZ0, acW, acH),
   acRing(acZ1, acW, acH),
   acRing(acZ1 + 0.45, acW * 0.70, 0.02)
  ], (j, i) => i === 3 ? roofMat : variant === 'kuokuang' ? 'paintHi' : baseMat, roofMat, roofMat);
  for (let k = n0; k < b.faces.length; k++) b.faces[k].part = curPart;

  for (let k = 0; k < 4; k++) {
   const fz = mix(acZ0 + 0.45, acZ1 - 0.45, k / 3);
   disc3(0, H + acH + 0.004, fz, 0.31, 0.31, hi ? 16 : 8, 'chromeDark', 'y', 1); // shroud ring
   disc3(0, H + acH + 0.009, fz, 0.27, 0.27, hi ? 16 : 8, 'grille', 'y', 1);
   disc3(0, H + acH + 0.014, fz, 0.07, 0.07, 8, 'chromeDark', 'y', 1);
   for (let b0 = 0; b0 < 6; b0++) {
    const a = b0 * PI / 3;
    quad([-0.03 * Math.sin(a), H + acH + 0.012, fz + 0.03 * Math.cos(a)], [0.24 * Math.cos(a), H + acH + 0.012, fz + 0.24 * Math.sin(a)],
     [0.24 * Math.cos(a + 0.18), H + acH + 0.012, fz + 0.24 * Math.sin(a + 0.18)], [0.03 * Math.sin(a), H + acH + 0.012, fz - 0.03 * Math.cos(a)], 'black', [0, 1, 0]);
   }
  }
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
   const lz = mix(acZ0 + 0.25, acZ1 - 0.25, k / 6);
   box(s * acW * 0.91, s * acW * 0.97, H + 0.03, H + acH * 0.68, lz - 0.17, lz + 0.17, 'grille');
  }

  // Clearance marker lamps + rear backup camera pod + GPS fin + twin whip antennas
  for (const s of [-1, 1]) {
   box(s * 0.88 - 0.05, s * 0.88 + 0.05, H - 0.02, H + 0.045, zRoofF - 0.14, zRoofF, 'amberLamp');
   box(s * 0.88 - 0.05, s * 0.88 + 0.05, H - 0.02, H + 0.045, zRoofR, zRoofR + 0.12, 'ledRed');
  }
  box(-0.18, 0.18, H - 0.02, H + 0.06, r + 0.06, r + 0.26, 'black');
  box(-0.14, 0.14, H, H + 0.035, r + 0.04, r + 0.08, 'ledRed');
  box(-0.02, 0.02, H + 0.02, H + 0.14, f - 1.25, f - 1.05, 'black');
  tube([[0.32, H + 0.03, f - 1.18], [0.32, H + 0.24, f - 1.24]], 0.006, 5, 'black');
  tube([[-0.32, H + 0.03, r + 0.55], [-0.32, H + 0.22, r + 0.48]], 0.006, 5, 'black');
 });

 // =========================================================================
 // 3. VISIBLE 3D INTERIOR (10 SEAT ROWS, PARCEL RACKS, COCKPIT & CURTAINS)
 // =========================================================================
 group('coach-interior', () => {
  const rows = hi ? 10 : 5;
  const seatMat = variant === 'capital' ? 'coachWhite' : variant === 'kamalan' ? 'coachBlue' : 'kuoNavy';
  for (let k = 0; k < rows; k++) {
   const sz = mix(r + 1.05, f - 2.35, k / (rows - 1));
   for (const s of [-1, 1]) {
    const x0 = s * (B - 0.14), x1 = s * (B - 0.62);
    box(x0, x1, 1.98, 2.52, sz - 0.14, sz - 0.04, seatMat);
    box(s * (B - 0.18), s * (B - 0.58), 2.52, 2.70, sz - 0.12, sz - 0.05, 'coachWhite');
   }
  }
  // Overhead luggage parcel racks along upper interior walls
  for (const s of [-1, 1]) {
   box(s * (B - 0.14), s * (B - 0.56), H - 0.62, H - 0.55, r + 0.85, f - 2.15, 'bumper');
  }
  // Driver cockpit: wrap dashboard + steering wheel + column
  box(-B * 0.82, B * 0.82, 1.15, 1.38, f - 1.12, f - 0.44, 'black');
  disc3(-0.62, 1.54, f - 1.16, 0.20, 0.20, 12, 'pillar', 'z', -1);
  tube([[-0.62, 1.34, f - 0.96], [-0.62, 1.54, f - 1.16]], 0.025, 6, 'black');

  // Pleated curtains along side windows
  for (const s of [-1, 1]) {
   const xC = sideX(s, 2.5, -0.036);
   const nW = variant === 'kuokuang' ? 7 : 6;
   for (let k = 0; k < nW; k++) {
    const z0 = mix(zWinStart, zWinEnd, k / nW) + 0.06, z1 = mix(zWinStart, zWinEnd, (k + 1) / nW) - 0.06;
    const yLo = beltY((z0 + z1) / 2) + 0.06, yHi = H - 0.29;
    if (variant === 'kamalan') {
     for (let p = 0; p < 3; p++) {
      const pz0 = mix(z0, z1, p / 3), pz1 = mix(z0, z1, (p + 1) / 3);
      add([[xC, yHi - 0.22, pz0], [xC, yHi - 0.28, (pz0 + pz1) / 2], [xC, yHi - 0.22, pz1], [xC, yHi, pz1], [xC, yHi, pz0]], 'coachWhite', [s, 0, 0]);
     }
     quad([xC, yLo, z0], [xC, yLo, z0 + 0.20], [xC, yHi, z0 + 0.16], [xC, yHi, z0], 'coachSky', [s, 0, 0]);
    } else if (variant === 'capital') {
     quad([xC, yLo, z0], [xC, yLo, z0 + 0.22], [xC, yHi, z0 + 0.15], [xC, yHi, z0], 'kamGreen', [s, 0, 0]);
     quad([xC, yLo, z1 - 0.18], [xC, yLo, z1], [xC, yHi, z1], [xC, yHi, z1 - 0.14], 'kamGreen', [s, 0, 0]);
    }
   }
  }
 });

 // =========================================================================
 // 4. SIDE GLAZING, EMERGENCY WINDOWS, ASYMMETRIC DOORS, BAYS & BOLD LIVERIES
 // =========================================================================
 group('coach-side-details-and-livery', () => {
  const nW = variant === 'kuokuang' ? 7 : 6;
  const bay0 = sp.rearAxle + ar + 0.12, bay1 = sp.frontAxle - ar - 0.12;
  const mz0 = -1.18, mz1 = -0.32; // Kuo-Kuang RIGHT-side middle door only!

  for (const s of [-1, 1]) {
   // Window pillars + recessed panes + upper sky sheen + 2 push-out emergency windows
   for (let k = 0; k <= nW; k++) {
    const pz = mix(zWinStart, zWinEnd, k / nW), y0 = beltY(pz), y1 = H - 0.24;
    box(sideX(s, y0, -0.042), sideX(s, y0, 0.009), y0, y1, pz - 0.032, pz + 0.032, 'pillar');
   }
   for (let k = 0; k < nW; k++) {
    const z0 = mix(zWinStart, zWinEnd, k / nW) + 0.032, z1 = mix(zWinStart, zWinEnd, (k + 1) / nW) - 0.032;
    const y0 = beltY(z0) + 0.02, y1 = beltY(z1) + 0.02, yTop = H - 0.27;
    quad([sideX(s, y0, -0.018), y0, z0], [sideX(s, y1, -0.018), y1, z1], [sideX(s, yTop, -0.018), yTop, z1], [sideX(s, yTop, -0.018), yTop, z0], 'glassSwift', [s, 0, 0]);
    quad([sideX(s, yTop - 0.14, -0.014), yTop - 0.14, z0 + 0.06], [sideX(s, yTop - 0.14, -0.014), yTop - 0.14, z1 - 0.06],
     [sideX(s, yTop - 0.04, -0.014), yTop - 0.04, z1 - 0.06], [sideX(s, yTop - 0.04, -0.014), yTop - 0.04, z0 + 0.06], 'glassReflect', [s, 0, 0]);
    if (variant === 'kuokuang') {
     box(sideX(s, yTop, -0.022), sideX(s, yTop, 0.006), H - 0.64, H - 0.60, z0, z1, 'black');
     box(sideX(s, yTop, -0.020), sideX(s, yTop, 0.004), H - 0.60, yTop, (z0 + z1) / 2 - 0.015, (z0 + z1) / 2 + 0.015, 'black');
    }
    if (k === 1 || k === nW - 2) {
     const ym = mix((y0 + y1) / 2, yTop, 0.55);
     box(sideX(s, ym, -0.014), sideX(s, ym, 0.012), y0 + 0.03, y0 + 0.055, z0 + 0.03, z1 - 0.03, 'chromeDark');
     box(sideX(s, ym, -0.014), sideX(s, ym, 0.012), yTop - 0.055, yTop - 0.03, z0 + 0.03, z1 - 0.03, 'chromeDark');
     box(sideX(s, ym, -0.010), sideX(s, ym, 0.015), y0 + 0.14, y0 + 0.24, z1 - 0.16, z1 - 0.06, 'kamRed');
    }
   }

   // ASYMMETRIC DOORS (Fixes Kuo-Kuang bilateral middle door bug!)
   if (variant !== 'kuokuang') {
    box(sideX(s, 1.2, -0.04), sideX(s, 1.2, 0.012), 1.18, H - 0.24, dz0 - 0.03, dz0 + 0.03, 'pillar');
    box(sideX(s, 1.2, -0.04), sideX(s, 1.2, 0.012), 1.18, H - 0.24, dz1 - 0.03, dz1 + 0.03, 'pillar');
    quad([sideX(s, 1.2, -0.016), 1.22, dz0 + 0.03], [sideX(s, 1.2, -0.016), 1.22, dz1 - 0.03],
     [sideX(s, H - 0.27, -0.016), H - 0.27, dz1 - 0.03], [sideX(s, H - 0.27, -0.016), H - 0.27, dz0 + 0.03], 'glassSwift', [s, 0, 0]);
    if (s === 1) {
     // Right passenger door lower observation glass + chrome handle + emergency release box
     box(sideX(s, 0.8, 0.002), sideX(s, 0.8, 0.014), 0.56, 1.12, dz0 + 0.12, dz1 - 0.12, 'black');
     quad([sideX(s, 0.8, 0.016), 0.60, dz0 + 0.16], [sideX(s, 0.8, 0.016), 0.60, dz1 - 0.16],
      [sideX(s, 0.8, 0.016), 1.08, dz1 - 0.16], [sideX(s, 0.8, 0.016), 1.08, dz0 + 0.16], 'glass', [s, 0, 0]);
     box(sideX(s, 1.25, 0.016), sideX(s, 1.25, 0.032), 1.18, 1.46, dz0 + 0.06, dz0 + 0.10, 'chrome');
     box(sideX(s, 1.05, 0.004), sideX(s, 1.05, 0.018), 0.98, 1.12, dz0 - 0.18, dz0 - 0.06, 'black');
     box(sideX(s, 1.05, 0.018), sideX(s, 1.05, 0.024), 1.01, 1.09, dz0 - 0.15, dz0 - 0.09, 'kamRed');
     // Side LED route display board behind front door
     const ledZ0 = dz0 - 0.92, ledZ1 = dz0 - 0.12, ledY = beltY((ledZ0 + ledZ1) / 2) + 0.06;
     box(sideX(s, ledY, 0.002), sideX(s, ledY, 0.018), ledY, ledY + 0.22, ledZ0, ledZ1, 'black');
     box(sideX(s, ledY + 0.05, 0.018), sideX(s, ledY + 0.05, 0.024), ledY + 0.06, ledY + 0.16, ledZ0 + 0.08, ledZ1 - 0.08, 'ledAmber');
    } else {
     // Left driver sliding sash + rear-left emergency exit door
     box(sideX(s, 1.6, -0.018), sideX(s, 1.6, 0.010), 1.22, 1.98, (dz0 + dz1) / 2 - 0.016, (dz0 + dz1) / 2 + 0.016, 'black');
     const emZ0 = r + 1.15, emZ1 = r + 1.95, emLo = 1.40, emHi = H - 0.26;
     box(sideX(s, emLo + 0.2, 0.002), sideX(s, emLo + 0.2, 0.014), emLo, emHi, emZ0, emZ0 + 0.035, 'seam');
     box(sideX(s, emLo + 0.2, 0.002), sideX(s, emLo + 0.2, 0.014), emLo, emHi, emZ1 - 0.035, emZ1, 'seam');
     box(sideX(s, emLo, 0.002), sideX(s, emLo, 0.014), emLo, emLo + 0.035, emZ0, emZ1, 'seam');
     box(sideX(s, emLo + 0.14, 0.012), sideX(s, emLo + 0.14, 0.020), emLo + 0.12, emLo + 0.22, emZ0 + 0.05, emZ1 - 0.05, 'kamRed');
     box(sideX(s, emLo + 0.36, 0.014), sideX(s, emLo + 0.36, 0.025), emLo + 0.32, emLo + 0.42, emZ1 - 0.20, emZ1 - 0.10, 'black');
    }
   } else {
    if (s === 1) {
     // Kuo-Kuang RIGHT curb side: middle passenger door + front boarding door outline + LED board!
     box(sideX(s, 1.5, 0.002), sideX(s, 1.5, 0.022), 0.50, 2.72, mz0, mz0 + 0.07, 'paintHi');
     box(sideX(s, 1.5, 0.002), sideX(s, 1.5, 0.022), 0.50, 2.72, mz1 - 0.07, mz1, 'paintHi');
     box(sideX(s, 1.5, 0.002), sideX(s, 1.5, 0.022), 2.62, 2.72, mz0, mz1, 'paintHi');
     box(sideX(s, 1.5, 0.002), sideX(s, 1.5, 0.022), 1.24, 1.34, mz0, mz1, 'paintHi');
     quad([sideX(s, 2.0, 0.018), 1.34, mz0 + 0.07], [sideX(s, 2.0, 0.018), 1.34, mz1 - 0.07],
      [sideX(s, 2.0, 0.018), 2.62, mz1 - 0.07], [sideX(s, 2.0, 0.018), 2.62, mz0 + 0.07], 'glass', [s, 0, 0]);
     quad([sideX(s, 0.9, 0.018), 0.58, mz0 + 0.07], [sideX(s, 0.9, 0.018), 0.58, mz1 - 0.07],
      [sideX(s, 0.9, 0.018), 1.24, mz1 - 0.07], [sideX(s, 0.9, 0.018), 1.24, mz0 + 0.07], 'glass', [s, 0, 0]);
     box(sideX(s, 1.3, 0.020), sideX(s, 1.3, 0.034), 1.26, 1.32, mz0 + 0.12, mz0 + 0.28, 'chrome');
     box(sideX(s, 0.54, 0.004), sideX(s, 0.54, 0.026), 0.48, 0.56, mz0, mz1, 'crossSkid');
     // Front boarding door seam + LED route board behind it
     box(sideX(s, 1.5, 0.002), sideX(s, 1.5, 0.012), 0.48, 1.92, dz0, dz0 + 0.03, 'seam');
     box(sideX(s, 1.5, 0.002), sideX(s, 1.5, 0.012), 0.48, 1.92, dz1 - 0.03, dz1, 'seam');
     box(sideX(s, 1.05, 0.004), sideX(s, 1.05, 0.018), 0.98, 1.12, dz0 - 0.18, dz0 - 0.06, 'black');
     box(sideX(s, 1.05, 0.018), sideX(s, 1.05, 0.024), 1.01, 1.09, dz0 - 0.15, dz0 - 0.09, 'kamRed');
     box(sideX(s, 2.0, 0.002), sideX(s, 2.0, 0.018), 1.98, 2.20, dz0 - 0.88, dz0 - 0.10, 'black');
     box(sideX(s, 2.05, 0.018), sideX(s, 2.05, 0.024), 2.04, 2.14, dz0 - 0.80, dz0 - 0.18, 'ledAmber');
    } else {
     // Kuo-Kuang LEFT driver side: NO middle door! Clean rear-left emergency exit door
     const emZ0 = r + 1.15, emZ1 = r + 1.95, emLo = 1.40, emHi = H - 0.26;
     box(sideX(s, emLo + 0.2, 0.002), sideX(s, emLo + 0.2, 0.014), emLo, emHi, emZ0, emZ0 + 0.035, 'seam');
     box(sideX(s, emLo + 0.2, 0.002), sideX(s, emLo + 0.2, 0.014), emLo, emHi, emZ1 - 0.035, emZ1, 'seam');
     box(sideX(s, emLo, 0.002), sideX(s, emLo, 0.014), emLo, emLo + 0.035, emZ0, emZ1, 'seam');
     box(sideX(s, emLo + 0.14, 0.012), sideX(s, emLo + 0.14, 0.020), emLo + 0.12, emLo + 0.22, emZ0 + 0.05, emZ1 - 0.05, 'kamRed');
     box(sideX(s, emLo + 0.36, 0.014), sideX(s, emLo + 0.36, 0.025), emLo + 0.32, emLo + 0.42, emZ1 - 0.20, emZ1 - 0.10, 'black');
    }
   }

   // 5 Detailed Luggage Bay Doors (skip middle door cutout on Kuo-Kuang right side!)
   const nBays = 5;
   const inMidDoor = z => variant === 'kuokuang' && s === 1 && z > mz0 - 0.04 && z < mz1 + 0.04;
   for (let k = 0; k <= nBays; k++) {
    const bz = mix(bay0, bay1, k / nBays);
    if (!inMidDoor(bz)) box(sideX(s, 0.9, 0.002), sideX(s, 0.9, 0.010), 0.48, 1.38, bz - 0.008, bz + 0.008, 'seam');
    if (k < nBays) {
     const mid = mix(bay0, bay1, (k + 0.5) / nBays);
     if (!inMidDoor(mid)) {
      box(sideX(s, 0.65, 0.002), sideX(s, 0.65, 0.016), 0.60, 0.68, mid - 0.08, mid + 0.08, 'black');
      box(sideX(s, 0.65, 0.014), sideX(s, 0.65, 0.022), 0.63, 0.66, mid - 0.06, mid + 0.06, 'chrome');
      // Subtle top hinge bumps
      for (const hz of [mid - 0.24, mid + 0.24]) {
       if (!inMidDoor(hz)) box(sideX(s, 1.35, 0.004), sideX(s, 1.35, 0.016), 1.34, 1.38, hz - 0.022, hz + 0.022, 'chromeDark');
      }
     }
    }
   }
   box(sideX(s, 1.38, 0.002), sideX(s, 1.38, 0.010), 1.37, 1.39, bay0, bay1, 'seam');
   // Fuel filler flap & AdBlue cap behind front arch (left side)
   if (s === -1) {
    box(sideX(s, 0.90, 0.004), sideX(s, 0.90, 0.016), 0.78, 0.98, sp.frontAxle - ar - 0.55, sp.frontAxle - ar - 0.28, 'seam');
    disc3(sideX(s, 0.86, 0.018), 0.86, sp.frontAxle - ar - 0.68, 0.045, 0.045, 8, 'coachBlue', 'x', s);
   }
   // Lower rubber rub rail + 6 amber side marker lamps
   box(sideX(s, 0.50, 0.004), sideX(s, 0.50, 0.018), 0.48, 0.53, bay0, bay1, 'black');
   for (const mz of [r + 0.95, -1.65, -0.1, 1.25, 2.55, f - 0.88]) {
    box(sideX(s, 0.58, 0.004), sideX(s, 0.58, 0.022), 0.56, 0.62, mz - 0.06, mz + 0.06, 'amberLamp');
   }

   // Rear Engine Louver Vents (10 angled 3D blades + upper side air intake scoop!)
   box(sideX(s, 0.95, 0.002), sideX(s, 0.95, 0.010), 0.58, 1.34, r + 0.44, r + 1.38, 'black');
   for (let k = 0; k < 10; k++) {
    const vy = 0.62 + k * 0.070;
    quad([sideX(s, vy, 0.008), vy, r + 0.48], [sideX(s, vy, 0.008), vy, r + 1.34],
     [sideX(s, vy, 0.028), vy - 0.024, r + 1.34], [sideX(s, vy, 0.028), vy - 0.024, r + 0.48], baseMat, [s, 0, 0]);
   }
   box(sideX(s, 1.60, 0.004), sideX(s, 1.60, 0.026), 1.48, 1.72, r + 0.52, r + 0.96, 'grille');
   box(sideX(s, 1.60, 0.022), sideX(s, 1.60, 0.032), 1.48, 1.72, r + 0.46, r + 0.54, baseMat);

   // EXACT BELOVED BOLD BASELINE LIVERIES (cleanly offset outside body)
   const xD1 = sideX(s, 1.3, 0.013), xD2 = sideX(s, 1.3, 0.018);
   if (variant === 'kamalan') {
    const cxZ = -0.35, cyY = 1.24, rad = 0.74;
    disc3(xD1, cyY, cxZ, rad, rad, hi ? 32 : 14, 'coachWhite', 'x', s);
    add([[xD2, cyY - 0.02, cxZ - 0.57], [xD2, cyY + 0.14, cxZ - 0.24], [xD2, cyY + 0.31, cxZ + 0.06], [xD2, cyY + 0.09, cxZ + 0.37], [xD2, cyY - 0.02, cxZ + 0.57]], 'kamGreen', [s, 0, 0]);
    add([[xD2, cyY - 0.04, cxZ - 0.57], [xD2, cyY - 0.24, cxZ - 0.20], [xD2, cyY - 0.27, cxZ + 0.16], [xD2, cyY - 0.04, cxZ + 0.57]], 'coachDeep', [s, 0, 0]);
    for (const [bz, by, bs] of [[cxZ + 0.12, cyY + 0.44, 0.14], [cxZ + 0.35, cyY + 0.28, 0.09]]) {
     add([[xD2, by, bz], [xD2, by + bs * 0.65, bz - bs], [xD2, by + bs * 0.2, bz], [xD2, by + bs * 0.72, bz + bs]], 'coachDeep', [s, 0, 0]);
    }
    for (let k = 0; k < 8; k++) {
     const z0 = r + 1.45 + k * 0.36;
     add([[xD1, 1.18, z0], [xD1, 1.18, z0 + 0.28], [xD1, 1.36, z0 + 0.14]], k % 2 === 0 ? 'kamRed' : 'kamGreen', [s, 0, 0]);
    }
    quad([xD1, 1.44, r + 1.45], [xD1, 1.44, r + 3.45], [xD1, 1.61, r + 3.45], [xD1, 1.61, r + 1.45], 'capGold', [s, 0, 0]);
   } else if (variant === 'capital') {
    const sz = 0.62, sy = 1.36, oR = 0.58, iR = 0.24;
    for (let k = 0; k < 5; k++) {
     const a0 = PI / 2 + k * 2 * PI / 5, a1 = a0 + PI / 5, a2 = a0 + 2 * PI / 5;
     add([[xD1, sy, sz], [xD1, sy + (oR + 0.03) * Math.sin(a0), sz + (oR + 0.03) * Math.cos(a0)], [xD1, sy + (iR + 0.02) * Math.sin(a1), sz + (iR + 0.02) * Math.cos(a1)]], 'black', [s, 0, 0]);
     add([[xD1, sy, sz], [xD1, sy + (iR + 0.02) * Math.sin(a1), sz + (iR + 0.02) * Math.cos(a1)], [xD1, sy + (oR + 0.03) * Math.sin(a2), sz + (oR + 0.03) * Math.cos(a2)]], 'black', [s, 0, 0]);
     add([[xD2, sy, sz], [xD2, sy + oR * Math.sin(a0), sz + oR * Math.cos(a0)], [xD2, sy + iR * Math.sin(a1), sz + iR * Math.cos(a1)]], 'capGold', [s, 0, 0]);
     add([[xD2, sy, sz], [xD2, sy + iR * Math.sin(a1), sz + iR * Math.cos(a1)], [xD2, sy + oR * Math.sin(a2), sz + oR * Math.cos(a2)]], 'capGold', [s, 0, 0]);
    }
    for (let k = 0; k < 16; k++) {
     const t0 = k / 16, t1 = (k + 1) / 16, az0 = mix(sz - 0.25, sz - 3.45, t0), az1 = mix(sz - 0.25, sz - 3.45, t1);
     const ay0 = 1.44 - 0.50 * Math.sin(PI * t0 * 0.86), ay1 = 1.44 - 0.50 * Math.sin(PI * t1 * 0.86);
     const w0 = 0.035 + 0.13 * Math.sin(PI * t0), w1 = 0.035 + 0.13 * Math.sin(PI * t1);
     quad([xD1, ay0, az0], [xD1, ay1, az1], [xD1, ay1 + w1, az1], [xD1, ay0 + w0, az0], 'capGold', [s, 0, 0]);
    }
   } else {
    // Kuo-Kuang smooth sweeping purple/navy waves + crisp thin crimson upper accent!
    for (let k = 0; k < 20; k++) {
     const t0 = k / 20, t1 = (k + 1) / 20, z0 = mix(f - 1.85, r + 1.35, t0), z1 = mix(f - 1.85, r + 1.35, t1);
     const yLo0 = 1.10 + 0.34 * Math.sin(t0 * PI * 1.35) + 0.36 * t0, yLo1 = 1.10 + 0.34 * Math.sin(t1 * PI * 1.35) + 0.36 * t1;
     const yHi0 = yLo0 + 0.12 + 0.32 * Math.sin(PI * t0), yHi1 = yLo1 + 0.12 + 0.32 * Math.sin(PI * t1);
     quad([xD1, yLo0, z0], [xD1, yLo1, z1], [xD1, yHi1, z1], [xD1, yHi0, z0], 'kuoPurple', [s, 0, 0]);
     quad([xD2, yHi0, z0], [xD2, yHi1, z1], [xD2, yHi1 + 0.055, z1], [xD2, yHi0 + 0.055, z0], 'kamRed', [s, 0, 0]);
     if (k >= 6) {
      const yN0 = yLo0 - 0.20 * Math.sin(PI * (t0 - 0.28)), yN1 = yLo1 - 0.20 * Math.sin(PI * (t1 - 0.28));
      quad([xD2, yN0, z0], [xD2, yN1, z1], [xD2, yLo1, z1], [xD2, yLo0, z0], 'kuoNavy', [s, 0, 0]);
     }
    }
   }
  }
 });

 // =========================================================================
 // 5. UPGRADED BASELINE-STYLE FRONT & DISTINCT REAR FASCIAS + SPOTTER MIRRORS
 // =========================================================================
 group('coach-front-and-rear', () => {
  const bY0 = 0.43, bY1 = variant === 'kuokuang' ? 0.78 : 0.72;
  grid((u, v0) => fm(mix(-0.95, 0.95, u), mix(bY0, bY1, v0), 0.045 * Math.sin(PI * v0) + 0.025), hi ? 14 : 6, 3, bumpMat, [0, 0, 1]);
  grid((u, v0) => fm(mix(-0.48, 0.48, u), mix(0.47, 0.59, v0), 0.072), 6, 2, 'grille', [0, 0, 1]);
  // Horizontal bumper intake slats + recessed tow-hook covers
  for (let k = 0; k < 2; k++) {
   const yy = 0.50 + k * 0.045;
   grid((u, v0) => fm(mix(-0.46, 0.46, u), mix(yy, yy + 0.014, v0), 0.076), 6, 1, 'grilleSlat', [0, 0, 1]);
  }
  for (const s of [-1, 1]) {
   const th = fm(s * 0.56, 0.54, 0.068);
   box(th[0] - 0.035, th[0] + 0.035, th[1] - 0.03, th[1] + 0.03, th[2] - 0.008, th[2] + 0.008, 'seam');
  }

  if (variant === 'kamalan') {
   // Upper curved windshield w/ sun-shade tint + brow bar + LED board + lower driver glass
   grid((u, v0) => fm(mix(-0.83, 0.83, u), mix(2.40, fwHi - 0.03, v0), -0.004), hi ? 12 : 6, 4, 'glassSwift', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.82, 0.82, u), mix(fwHi - 0.20, fwHi - 0.03, v0), 0.004), 8, 1, 'glassRoof', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.92, 0.92, u), mix(2.14, 2.40, v0), 0.095 * Math.sin(PI * v0) + 0.03), hi ? 12 : 6, 3, 'coachSky', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.58, 0.58, u), mix(2.20, 2.36, v0), 0.095), 6, 1, 'black', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.48, 0.48, u), mix(2.23, 2.33, v0), 0.100), 6, 1, 'ledAmber', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.82, 0.82, u), mix(1.20, 2.14, v0), -0.004), hi ? 10 : 5, 3, 'glass', [0, 0, 1]);
   // Nose dark-chrome slats + upgraded multi-element headlamps w/ LED DRLs + fog lamps
   grid((u, v0) => fm(mix(-0.48, 0.48, u), mix(0.76, 1.00, v0), 0.030), 6, 2, 'grille', [0, 0, 1]);
   for (let k = 0; k < 3; k++) {
    const yy = 0.80 + k * 0.068;
    grid((u, v0) => fm(mix(-0.46, 0.46, u), mix(yy, yy + 0.018, v0), 0.036), 6, 1, 'chromeDark', [0, 0, 1]);
   }
   for (const s of [-1, 1]) {
    grid((u, v0) => fm(s * mix(0.54, 0.89, u), mix(0.74, 0.96, v0), 0.035), 4, 2, 'lampHousing', [0, 0, 1]);
    const p1 = fm(s * 0.64, 0.85, 0.048), p2 = fm(s * 0.79, 0.85, 0.048);
    disc3(p1[0], p1[1], p1[2], 0.066, 0.066, 12, 'chrome', 'z', 1);
    disc3(p1[0], p1[1], p1[2] + 0.004, 0.054, 0.054, 12, 'head', 'z', 1);
    disc3(p2[0], p2[1], p2[2], 0.055, 0.055, 12, 'amberLamp', 'z', 1);
    grid((u, v0) => fm(s * mix(0.56, 0.87, u), mix(0.75, 0.775, v0), 0.048), 4, 1, 'ledWhite', [0, 0, 1]);
    const fp = fm(s * 0.72, 0.56, 0.072);
    disc3(fp[0], fp[1], fp[2], 0.054, 0.048, 10, 'chrome', 'z', 1);
    disc3(fp[0], fp[1], fp[2] + 0.005, 0.038, 0.034, 10, 'head', 'z', 1);
   }
   // Brow-mounted mirrors w/ reflective mirror glass + lower convex spotter + right curb mirror
   tube([[-B * 0.86, 2.26, f - 0.16], [-B - 0.18, 2.26, f + 0.12], [-B - 0.20, 2.12, f + 0.34]], 0.026, 8, 'coachSky');
   box(-B - 0.26, -B - 0.12, 1.74, 2.14, f + 0.28, f + 0.40, 'black');
   quad([-B - 0.24, 1.76, f + 0.276], [-B - 0.14, 1.76, f + 0.276],
    [-B - 0.14, 2.12, f + 0.276], [-B - 0.24, 2.12, f + 0.276], 'mirror', [0, 0, -1]);
   box(-B - 0.24, -B - 0.14, 1.54, 1.68, f + 0.29, f + 0.38, 'black'); // spotter pod
   tube([[B * 0.86, 2.26, f - 0.16], [B + 0.16, 2.22, f + 0.08], [B + 0.18, 2.08, f + 0.24]], 0.024, 8, 'black');
   box(B + 0.10, B + 0.24, 1.74, 2.10, f + 0.18, f + 0.30, 'black');
   quad([B + 0.12, 1.76, f + 0.176], [B + 0.22, 1.76, f + 0.176], [B + 0.22, 2.08, f + 0.176], [B + 0.12, 2.08, f + 0.176], 'mirror', [0, 0, -1]);
   box(B + 0.12, B + 0.22, 1.54, 1.68, f + 0.19, f + 0.28, 'black'); // spotter pod
   // Right-side front curb under-mirror
   tube([[B * 0.84, 2.40, f - 0.10], [B + 0.06, 2.34, f + 0.26]], 0.015, 6, 'black');
   disc3(B + 0.06, 2.29, f + 0.29, 0.085, 0.065, 10, 'black', 'y', -1);
  } else if (variant === 'capital') {
   // Sweeping single curved windshield + sun shade + top LED board + smiling chrome V-bar
   grid((u, v0) => fm(mix(-0.86, 0.86, u), mix(1.20, fwHi - 0.02, v0), 0.014), hi ? 14 : 6, 6, 'glassSwift', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.85, 0.85, u), mix(fwHi - 0.22, fwHi - 0.02, v0), 0.019), 8, 1, 'glassRoof', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.70, 0.70, u), mix(fwHi - 0.34, fwHi - 0.04, v0), 0.022), 8, 2, 'black', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.56, 0.56, u), mix(fwHi - 0.28, fwHi - 0.10, v0), 0.028), 6, 2, 'ledRed', [0, 0, 1]);
   grid((u, v0) => {
    const uu = mix(-0.52, 0.52, u), yBase = 0.74 + 0.06 * uu * uu;
    return fm(uu, yBase + v0 * 0.075, 0.045);
   }, 10, 2, 'chrome', [0, 0, 1]);
   grid((u, v0) => {
    const uu = mix(-0.46, 0.46, u), yBase = 0.86 + 0.04 * uu * uu;
    return fm(uu, yBase + v0 * 0.025, 0.040);
   }, 8, 1, 'chromeDark', [0, 0, 1]);
   for (const s of [-1, 1]) {
    grid((u, v0) => {
     const uu = s * mix(0.46, 0.92, u), yLo = mix(0.75, 0.86, u), yHi = mix(0.86, 1.01, u);
     return fm(uu, mix(yLo, yHi, v0), 0.042);
    }, 5, 2, 'lampHousing', [0, 0, 1]);
    grid((u, v0) => {
     const uu = s * mix(0.49, 0.89, u), yLo = mix(0.77, 0.87, u), yHi = mix(0.84, 0.98, u);
     return fm(uu, mix(yLo, yHi, v0), 0.052);
    }, 5, 2, 'head', [0, 0, 1]);
    grid((u, v0) => {
     const uu = s * mix(0.49, 0.89, u), yLo = mix(0.845, 0.965, u);
     return fm(uu, yLo + v0 * 0.018, 0.056);
    }, 4, 1, 'ledWhite', [0, 0, 1]);
    const fp = fm(s * 0.72, 0.57, 0.074);
    disc3(fp[0], fp[1], fp[2], 0.062, 0.055, 12, 'chrome', 'z', 1);
    disc3(fp[0], fp[1], fp[2] + 0.008, 0.042, 0.036, 12, 'head', 'z', 1);
    // Rabbit-ear dual-tube black mirrors + mirror glass + spotter pods
    tube([[s * B * 0.84, 2.52, f - 0.24], [s * (B + 0.18), 2.56, f + 0.06], [s * (B + 0.20), 2.42, f + 0.26]], 0.025, 8, 'black');
    box(s * (B + 0.12), s * (B + 0.26), 2.04, 2.44, f + 0.18, f + 0.32, 'black');
    quad([s * (B + 0.14), 2.06, f + 0.176], [s * (B + 0.24), 2.06, f + 0.176], [s * (B + 0.24), 2.42, f + 0.176], [s * (B + 0.14), 2.42, f + 0.176], 'mirror', [0, 0, -1]);
    box(s * (B + 0.14), s * (B + 0.24), 1.84, 1.98, f + 0.19, f + 0.29, 'black');
   }
   tube([[B * 0.82, 2.46, f - 0.12], [B + 0.05, 2.40, f + 0.24]], 0.015, 6, 'black');
   disc3(B + 0.05, 2.35, f + 0.27, 0.085, 0.065, 10, 'black', 'y', -1);
  } else {
   // Kuo-Kuang: upright curved windshield + sun shade + slatted grille + twin round projector lamps
   grid((u, v0) => fm(mix(-0.86, 0.86, u), mix(1.26, fwHi - 0.02, v0), 0.014), hi ? 12 : 6, 5, 'glassSwift', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.85, 0.85, u), mix(fwHi - 0.20, fwHi - 0.02, v0), 0.019), 8, 1, 'glassRoof', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.72, 0.72, u), mix(fwHi - 0.34, fwHi - 0.04, v0), 0.022), 8, 2, 'black', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.58, 0.58, u), mix(fwHi - 0.28, fwHi - 0.12, v0), 0.028), 6, 2, 'ledRed', [0, 0, 1]);
   grid((u, v0) => fm(mix(-0.44, 0.44, u), mix(0.84, 1.06, v0), 0.030), 6, 2, 'grille', [0, 0, 1]);
   for (let k = 0; k < 3; k++) {
    const yy = 0.88 + k * 0.062;
    grid((u, v0) => fm(mix(-0.42, 0.42, u), mix(yy, yy + 0.016, v0), 0.036), 6, 1, 'crossSkid', [0, 0, 1]);
   }
   for (const s of [-1, 1]) {
    grid((u, v0) => fm(s * mix(0.48, 0.90, u), mix(0.82, 1.06, v0), 0.034), 5, 2, 'crossSkid', [0, 0, 1]);
    for (const [lu, ly, rad, mat] of [[0.60, 0.93, 0.064, 'head'], [0.76, 0.95, 0.064, 'head'], [0.86, 0.96, 0.036, 'amberLamp']]) {
     const lp = fm(s * lu, ly, 0.044);
     disc3(lp[0], lp[1], lp[2], rad * 1.18, rad * 1.18, 14, 'lampHousing', 'z', 1);
     disc3(lp[0], lp[1], lp[2] + 0.008, rad, rad, 14, mat, 'z', 1);
    }
    const fp = fm(s * 0.72, 0.58, 0.072);
    disc3(fp[0], fp[1], fp[2], 0.056, 0.052, 10, 'black', 'z', 1);
    disc3(fp[0], fp[1], fp[2] + 0.007, 0.038, 0.035, 10, 'head', 'z', 1);
    tube([[s * B * 0.84, 2.50, f - 0.15], [s * (B + 0.16), 2.54, f + 0.10], [s * (B + 0.18), 2.40, f + 0.26]], 0.024, 8, 'paintHi');
    box(s * (B + 0.10), s * (B + 0.24), 2.06, 2.42, f + 0.18, f + 0.30, 'paintHi', 'kuoPurple');
    quad([s * (B + 0.12), 2.08, f + 0.176], [s * (B + 0.22), 2.08, f + 0.176], [s * (B + 0.22), 2.40, f + 0.176], [s * (B + 0.12), 2.40, f + 0.176], 'mirror', [0, 0, -1]);
    box(s * (B + 0.12), s * (B + 0.22), 1.88, 2.00, f + 0.19, f + 0.28, 'paintHi');
   }
  }

  // Dual 3D articulated wipers + washer nozzles + front license plate
  for (const s of [-1, 1]) {
   tube([fm(s * 0.42, 1.24, 0.028), fm(s * 0.08, 1.56, 0.028)], 0.012, 6, 'black');
   tube([fm(s * 0.02, 1.44, 0.026), fm(s * 0.58, 1.60, 0.026)], 0.014, 6, 'black');
   const wn = fm(s * 0.42, 1.20, 0.032);
   box(wn[0] - 0.015, wn[0] + 0.015, wn[1] - 0.01, wn[1] + 0.01, wn[2] - 0.01, wn[2] + 0.01, 'black');
  }
  const pf = fm(0, 0.61, 0.074), pr = rm(0, 0.64, 0.045);
  box(pf[0] - 0.26, pf[0] + 0.26, pf[1] - 0.075, pf[1] + 0.075, pf[2] - 0.01, pf[2] + 0.01, 'plateFrame');
  quad([pf[0] - 0.24, pf[1] - 0.06, pf[2] + 0.012], [pf[0] + 0.24, pf[1] - 0.06, pf[2] + 0.012],
   [pf[0] + 0.24, pf[1] + 0.06, pf[2] + 0.012], [pf[0] - 0.24, pf[1] + 0.06, pf[2] + 0.012], 'plate', [0, 0, 1]);

  // --- Sculpted Operator-Specific Rear Fascias w/ Louvers, Lamps & Plate Light ---
  const rdir = [0, 0, -1];
  grid((u, v0) => rm(mix(-0.94, 0.94, u), mix(0.43, 0.72, v0), 0.04 * Math.sin(PI * v0) + 0.02), hi ? 12 : 6, 3, bumpMat, rdir);
  grid((u, v0) => rm(mix(-0.76, 0.76, u), mix(rwLo, rwHi, v0), 0.014), hi ? 10 : 5, 3, 'glass', rdir);
  box(pr[0] - 0.26, pr[0] + 0.26, pr[1] - 0.075, pr[1] + 0.075, pr[2] - 0.01, pr[2] + 0.01, 'plateFrame');
  quad([pr[0] - 0.24, pr[1] - 0.06, pr[2] - 0.012], [pr[0] + 0.24, pr[1] - 0.06, pr[2] - 0.012],
   [pr[0] + 0.24, pr[1] + 0.06, pr[2] - 0.012], [pr[0] - 0.24, pr[1] + 0.06, pr[2] - 0.012], 'plate', rdir);
  box(-0.18, 0.18, pr[1] + 0.075, pr[1] + 0.105, pr[2] - 0.02, pr[2] + 0.01, 'black'); // plate light hood

  if (variant === 'kamalan') {
   grid((u, v0) => rm(mix(-0.62, 0.62, u), mix(0.76, 1.62, v0), 0.012), 6, 2, 'seam', rdir);
   grid((u, v0) => rm(mix(-0.60, 0.60, u), mix(0.78, 1.60, v0), 0.016), 6, 2, baseMat, rdir);
   box(-0.12, 0.12, 0.82, 0.86, r - 0.025, r + 0.02, 'chrome');
   for (const lx of [-0.42, 0.42]) box(lx - 0.03, lx + 0.03, 0.82, 0.88, r - 0.024, r + 0.01, 'chromeDark');
   for (const s of [-1, 1]) {
    grid((u, v0) => rm(s * mix(0.66, 0.91, u), mix(0.78, 1.40, v0), 0.026), 3, 2, 'lampHousing', rdir);
    for (const [ly, mat] of [[1.28, 'tail'], [1.14, 'ledRed'], [1.00, 'amberLamp'], [0.87, 'reverse']]) {
     const lp = rm(s * 0.785, ly, 0.036);
     disc3(lp[0], lp[1], lp[2], 0.065, 0.042, 12, mat, 'z', -1);
    }
    for (let k = 0; k < 4; k++) {
     const vy = 1.48 + k * 0.052;
     grid((u, v0) => rm(s * mix(0.66, 0.90, u), mix(vy, vy + 0.016, v0), 0.022), 3, 1, 'chromeDark', rdir);
    }
    grid((u, v0) => rm(s * mix(0.68, 0.88, u), mix(0.50, 0.56, v0), 0.056), 2, 1, 'reflector', rdir);
   }
  } else if (variant === 'capital') {
   grid((u, v0) => rm(mix(-0.46, 0.46, u), mix(rwHi - 0.28, rwHi - 0.08, v0), 0.020), 6, 1, 'black', rdir);
   grid((u, v0) => rm(mix(-0.38, 0.38, u), mix(rwHi - 0.23, rwHi - 0.13, v0), 0.026), 4, 1, 'ledAmber', rdir);
   grid((u, v0) => rm(mix(-0.88, 0.88, u), mix(1.42, 1.50, v0), 0.024), 8, 1, 'chrome', rdir);
   // Mini golden 5-point rear star badge
   const sy = 1.66, oR = 0.13, iR = 0.055;
   for (let k = 0; k < 5; k++) {
    const a0 = PI / 2 + k * 2 * PI / 5, a1 = a0 + PI / 5, a2 = a0 + 2 * PI / 5;
    add([rm(0, sy, 0.022), rm(oR * Math.cos(a0), sy + oR * Math.sin(a0), 0.022), rm(iR * Math.cos(a1), sy + iR * Math.sin(a1), 0.022)], 'capGold', rdir);
    add([rm(0, sy, 0.022), rm(iR * Math.cos(a1), sy + iR * Math.sin(a1), 0.022), rm(oR * Math.cos(a2), sy + oR * Math.sin(a2), 0.022)], 'capGold', rdir);
   }
   grid((u, v0) => rm(mix(-0.56, 0.56, u), mix(0.76, 1.38, v0), 0.012), 6, 2, 'seam', rdir);
   grid((u, v0) => rm(mix(-0.54, 0.54, u), mix(0.78, 1.36, v0), 0.016), 6, 2, baseMat, rdir);
   box(-0.12, 0.12, 0.82, 0.86, r - 0.025, r + 0.02, 'chrome');
   for (const s of [-1, 1]) {
    grid((u, v0) => rm(s * mix(0.58, 0.94, u), mix(0.84, 1.08, v0), 0.028), 4, 2, 'lampHousing', rdir);
    grid((u, v0) => rm(s * mix(0.60, 0.92, u), mix(0.99, 1.06, v0), 0.036), 4, 1, 'ledRed', rdir);
    grid((u, v0) => rm(s * mix(0.60, 0.78, u), mix(0.88, 0.97, v0), 0.036), 3, 1, 'amberLamp', rdir);
    grid((u, v0) => rm(s * mix(0.80, 0.92, u), mix(0.88, 0.97, v0), 0.036), 2, 1, 'reverse', rdir);
    grid((u, v0) => rm(s * mix(0.64, 0.88, u), mix(0.50, 0.56, v0), 0.056), 2, 1, 'reflector', rdir);
   }
  } else {
   grid((u, v0) => rm(mix(-0.76, 0.76, u), mix(1.56, rwLo, v0), 0.014), 8, 2, 'black', rdir);
   grid((u, v0) => rm(mix(-0.62, 0.62, u), mix(0.80, 1.48, v0), 0.014), 6, 2, 'grille', rdir);
   for (let k = 0; k < 6; k++) {
    const yy = 0.86 + k * 0.10;
    grid((u, v0) => rm(mix(-0.60, 0.60, u), mix(yy, yy + 0.024, v0), 0.022), 6, 1, 'crossSkid', rdir);
   }
   for (const s of [-1, 1]) {
    grid((u, v0) => rm(s * mix(0.66, 0.93, u), mix(1.60, 1.74, v0), 0.018), 3, 1, 'kamRed', rdir);
    grid((u, v0) => rm(s * mix(0.66, 0.93, u), mix(1.46, 1.60, v0), 0.018), 3, 1, 'kuoPurple', rdir);
    grid((u, v0) => rm(s * mix(0.66, 0.93, u), mix(1.36, 1.46, v0), 0.018), 3, 1, 'kuoNavy', rdir);
    grid((u, v0) => rm(s * mix(0.66, 0.92, u), mix(0.78, 1.34, v0), 0.028), 3, 2, 'lampHousing', rdir);
    grid((u, v0) => rm(s * mix(0.69, 0.89, u), mix(1.19, 1.31, v0), 0.036), 3, 1, 'ledRed', rdir);
    grid((u, v0) => rm(s * mix(0.69, 0.89, u), mix(1.05, 1.17, v0), 0.036), 3, 1, 'tail', rdir);
    grid((u, v0) => rm(s * mix(0.69, 0.89, u), mix(0.92, 1.03, v0), 0.036), 3, 1, 'amberLamp', rdir);
    grid((u, v0) => rm(s * mix(0.69, 0.89, u), mix(0.81, 0.90, v0), 0.036), 3, 1, 'reverse', rdir);
    grid((u, v0) => rm(s * mix(0.68, 0.88, u), mix(0.50, 0.56, v0), 0.056), 2, 1, 'reflector', rdir);
   }
  }

  for (const ex of [-0.66, -0.52]) {
   tube([[ex, 0.38, r + 0.35], [ex, 0.38, r - 0.06]], 0.042, 10, 'chrome');
   disc3(ex, 0.38, r - 0.062, 0.032, 0.032, 10, 'black', 'z', -1);
  }
 });

 // =========================================================================
 // 6. 295/80R22.5 COACH WHEELS (TREAD GROOVES + FRONT SINGLE + REAR DUAL!)
 // =========================================================================
 group('coach-wheels', () => {
  const n = hi ? 32 : 12;
  const buildWheel = (cx, cz, s, w, isFront, hasRim) => {
   const prof = [[-0.50, 0.62], [-0.52, 0.78], [-0.48, 0.93], [-0.34, 1.00], [0.34, 1.00], [0.48, 0.93], [0.52, 0.78], [0.50, 0.62]];
   const rings = prof.map(([off, k]) => Array.from({ length: n }, (_, j) => {
    const t = j * 2 * PI / n; return [cx + s * off * w, cy + Math.cos(t) * R * k, cz + Math.sin(t) * R * k];
   }));
   for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < n; j++) {
    const mat = k === 3 ? 'tread' : (k >= 5 && j % 3 === 0) ? 'tireDust' : 'rubber';
    quad(rings[k][j], rings[k][(j + 1) % n], rings[k + 1][(j + 1) % n], rings[k + 1][j], mat);
   }
   if (hi) {
    for (let j = 0; j < n; j += 2) {
     const a = j * 2 * PI / n, pt = (o, t) => [cx + s * o * w, cy + Math.cos(t) * R * 1.003, cz + Math.sin(t) * R * 1.003];
     quad(pt(-0.28, a), pt(0.28, a + 0.02), pt(0.28, a + 0.05), pt(-0.28, a + 0.03), 'treadGroove');
    }
   }
   if (!hasRim) {
    disc3(cx + s * 0.50 * w, cy, cz, R * 0.62, R * 0.62, n, 'rubber', 'x', s);
    disc3(cx - s * 0.50 * w, cy, cz, R * 0.62, R * 0.62, n, 'rubber', 'x', -s);
    return;
   }
   const rimProf = isFront
    ? [[0.50, 0.62], [0.52, 0.54], [0.58, 0.30], [0.62, 0.18], [0.62, 0.0]]
    : [[0.50, 0.62], [0.45, 0.56], [0.18, 0.46], [0.18, 0.22], [0.46, 0.17], [0.48, 0.0]];
   const rRings = rimProf.map(([off, k]) => Array.from({ length: n }, (_, j) => {
    const t = j * 2 * PI / n; return [cx + s * off * w, cy + Math.cos(t) * R * k, cz + Math.sin(t) * R * k];
   }));
   const rimMat = variant === 'kuokuang' ? 'chrome' : 'rim';
   for (let k = 0; k < rRings.length - 1; k++) for (let j = 0; j < n; j++) {
    quad(rRings[k][j], rRings[k][(j + 1) % n], rRings[k + 1][(j + 1) % n], rRings[k + 1][j], k === 2 && !isFront ? 'rimDark' : rimMat);
   }
   const lugX = cx + s * (isFront ? 0.57 : 0.20) * w, holeX = cx + s * (isFront ? 0.54 : 0.32) * w;
   for (let k = 0; k < 10; k++) {
    const a = 2 * PI * k / 10;
    disc3(holeX, cy + Math.cos(a) * R * 0.44, cz + Math.sin(a) * R * 0.44, 0.036, 0.036, 8, 'black', 'x', s);
    const ly = cy + Math.cos(a) * R * 0.24, lz = cz + Math.sin(a) * R * 0.24;
    box(lugX - 0.012, lugX + 0.012, ly - 0.015, ly + 0.015, lz - 0.015, lz + 0.015, 'chrome');
   }
  };
  for (const s of [-1, 1]) {
   buildWheel(s * (B - 0.19), sp.frontAxle, s, 0.30, true, true);
   buildWheel(s * (B - 0.19), sp.rearAxle, s, 0.28, false, true);
   buildWheel(s * (B - 0.52), sp.rearAxle, s, 0.28, false, false);
  }
 });

 // =========================================================================
 // 7. ULTRA-SUBTLE COMMUTER WEATHERING (~10% patina, preserves bright paint!)
 // =========================================================================
 group('coach-subtle-weathering', () => {
  const zLowMin = zRearSide(yFloor) + 0.04, zLowMax = zFrontSide(yFloor) - 0.04;
  const nz = hi ? 28 : 12;
  for (const s of [-1, 1]) {
   const sdir = [s, 0, 0];
   // Very thin dark road-film hem strictly along bottom 8-10 cm rocker edge
   for (let i = 0; i < nz; i++) {
    const za = mix(zLowMin, zLowMax, i / nz), zb = mix(zLowMin, zLowMax, (i + 1) / nz);
    const yLoA = archY(za) + 0.01, yLoB = archY(zb) + 0.01;
    if (yLoA < 0.52 && yLoB < 0.52) {
     quad([sideX(s, yLoA, 0.010), yLoA, za], [sideX(s, yLoB, 0.010), yLoB, zb],
      [sideX(s, 0.52, 0.010), 0.52, zb], [sideX(s, 0.52, 0.010), 0.52, za], 'tireDust', sdir);
    }
   }
   // Faint wheel-spray dust patch tucked right behind front & rear wheel arches
   for (const az of axles) {
    quad([sideX(s, 0.44, 0.012), 0.44, az - ar - 0.56], [sideX(s, 0.44, 0.012), 0.44, az - ar - 0.05],
     [sideX(s, 0.72, 0.012), 0.72, az - ar - 0.05], [sideX(s, 0.66, 0.012), 0.66, az - ar - 0.56], 'cargoGrime', sdir);
   }
   // 6 slim rainwater drip streaks beneath mirror mounts, cantrail joints & rear corner
   for (let k = 0; k < 6; k++) {
    const z = mix(r + 0.85, f - 1.75, k / 5);
    const yTop = k % 2 === 0 ? H - 0.06 : beltY(z) - 0.02;
    const len = 0.16 + ((k * 23 + (s > 0 ? 3 : 5)) % 4) * 0.04;
    quad([sideX(s, yTop, 0.009), yTop, z - 0.018], [sideX(s, yTop, 0.009), yTop, z + 0.018],
     [sideX(s, yTop - len, 0.009), yTop - len, z + 0.008], [sideX(s, yTop - len, 0.009), yTop - len, z - 0.008], 'cargoStreak', sdir);
   }
   // Faint grime halo around rear engine louvers
   quad([sideX(s, 0.58, 0.012), 0.58, r + 0.44], [sideX(s, 0.58, 0.012), 0.58, r + 1.38],
    [sideX(s, 1.34, 0.012), 1.34, r + 1.38], [sideX(s, 1.34, 0.012), 1.34, r + 0.44], 'cargoGrime', sdir);
  }
  // Subtle dust on top outer corners of front windshield outside wiper sweep
  const wsOff = variant === 'kamalan' ? 0.002 : 0.019;
  for (const s of [-1, 1]) {
   add([fm(s * 0.83, fwHi - 0.04, wsOff), fm(s * 0.48, fwHi - 0.04, wsOff), fm(s * 0.83, fwHi - 0.28, wsOff)], 'deltaGlassDust', [0, 0, 1]);
  }
  // Subtle dark exhaust soot plume above left dual chrome tips
  add([[-0.76, 0.43, r - 0.024], [-0.42, 0.43, r - 0.024], [-0.46, 0.62, r - 0.024], [-0.74, 0.62, r - 0.024]], 'truckSoot', [0, 0, -1]);
  // Light dust on top of roof A/C fan deck
  const { acZ0, acZ1, acH, acW } = sp;
  quad([-acW * 0.60, H + acH + 0.003, acZ0 + 0.05], [acW * 0.60, H + acH + 0.003, acZ0 + 0.05],
   [acW * 0.60, H + acH + 0.003, acZ1 - 0.05], [-acW * 0.60, H + acH + 0.003, acZ1 - 0.05], 'cargoGrime', [0, 1, 0]);
 });

 return {
  faces: b.faces,
  precision: 'TAIWAN HIGHWAY COACH R2',
  construction: 'coach-' + variant + '-r2',
  axles,
  bt: H * 0.58,
  R,
  plateFront: 0.61,
  plateRear: 0.64
 };
}
