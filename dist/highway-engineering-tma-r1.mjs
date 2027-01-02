// Taiwan National Highway Engineering / TMA Attenuator Truck (R1 candidate - v2 visual polish)
// 交通部高速公路局 國道施工警戒緩撞車／蠍子車
// Chassis: Hino 300 Series Wide-Cab (XZU710L) 6.5t–7.5t, 3,430 mm wheelbase, dual rear wheels.
// Body: Signal-yellow utility flatbed, ribbed aluminum toolboxes, traffic cones, hydraulic power pack,
//       headache rack, high-mounted rear LED directional arrow sign board (<<<), cab-roof amber LED lightbar.
// Rear: Deployed TrafFix Scorpion II TMA with dual bowed convex aluminum side impact tube cages,
//       two-stage yellow crash cushion modules, hydraulic fold frame, orange/white upward chevron
//       tail plate (高公局規定橙白相間山形斜紋反光), LED light pods & commercial plates.
// Coordinates in metres; Y-up, +Z forward. Overall deployed envelope: 9.200 x 2.380 x 3.450 m.
const PI = Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Hino 300 wide-cab horizontal loft sections: [y, halfWidth, zFront, zRear, cornerFillet].
// Broad, upright wide-cab shoulders matching real Hino 300 photos.
const CAB = [
 [.44, .972, 4.545, 2.905, .130],
 [.64, .988, 4.575, 2.895, .138],
 [.92, .998, 4.568, 2.888, .148],
 [1.24, .996, 4.542, 2.882, .150],
 [1.54, .986, 4.478, 2.884, .146],
 [1.84, .968, 4.382, 2.892, .138],
 [2.06, .938, 4.292, 2.906, .128],
 [2.18, .902, 4.222, 2.930, .118],
 [2.24, .845, 4.155, 2.968, .102]
];

function cabSection(y) {
 let i = 0; while (i < CAB.length - 2 && y > CAB[i + 1][0]) i++;
 const a = CAB[i], b = CAB[i + 1], p = CAB[Math.max(0, i - 1)], q = CAB[Math.min(CAB.length - 1, i + 2)];
 const h = b[0] - a[0], t = clamp((y - a[0]) / h, 0, 1), tg = (x, z) => (x * z > 0 ? (2 * x * z) / (x + z) : 0);
 return a.slice(1).map((v, k) => {
  k++;
  const d = (b[k] - v) / h, dp = (v - p[k]) / Math.max(.001, a[0] - p[0]), dq = (q[k] - b[k]) / Math.max(.001, q[0] - b[0]);
  return clamp((2 * t ** 3 - 3 * t * t + 1) * v + (t ** 3 - 2 * t * t + t) * h * tg(dp, d) + (-2 * t ** 3 + 3 * t * t) * b[k] + (t ** 3 - t * t) * h * tg(d, dq), Math.min(v, b[k]), Math.max(v, b[k]));
 });
}

export function highwayEngineeringTmaR1(v, design, detail, b) {
 const hi = !!detail, ultra = detail === 'ultra';
 const L = design?.length || 9.20, f = L / 2;
 const R = design?.tire || .384, W = design?.tireWidth || .215, cy = R + .003; // minY >= 0.002
 const frontAxle = f - (design?.frontOverhang || 1.12); // +3.48 m
 const rearAxle = frontAxle - (design?.wheelbase || 3.43); // +0.05 m

 const seg = ultra ? 36 : hi ? 16 : 6, rows = ultra ? 36 : hi ? 16 : 8, around = ultra ? 12 : hi ? 5 : 3;
 let curPart = '';
 const part = (name, fn) => { curPart = name; const i = b.faces.length; fn(); for (let j = i; j < b.faces.length; j++) b.faces[j].part = name; };
 const add = (p, m, dir = null) => {
  if (dir) {
   const a = p[0], x = p[1].map((n, i) => n - a[i]), y = p[2].map((n, i) => n - a[i]);
   if ((x[1] * y[2] - x[2] * y[1]) * dir[0] + (x[2] * y[0] - x[0] * y[2]) * dir[1] + (x[0] * y[1] - x[1] * y[0]) * dir[2] < 0) p.reverse();
  }
  const n = b.faces.length; b.add(p, m, true); if (b.faces.length > n) b.faces.at(-1).part = curPart;
 };
 const grid = (fn, nu, nv, mat, dir = null) => {
  let prev;
  for (let j = 0; j <= nv; j++) {
   const row = Array.from({ length: nu + 1 }, (_, i) => fn(i / nu, j / nv));
   if (prev) for (let i = 0; i < nu; i++) add([prev[i], prev[i + 1], row[i + 1], row[i]], mat, dir);
   prev = row;
  }
 };
 const box = (x1, x2, y1, y2, z1, z2, mat, top = mat) => {
  const i = b.faces.length; b.box(x1, x2, y1, y2, z1, z2, mat, top);
  for (let j = i; j < b.faces.length; j++) b.faces[j].part = curPart;
 };
 const cylX = (x0, x1, y, z, rad, mat, n = hi ? 16 : 8) => {
  grid((u, t) => [mix(x0, x1, t), y + rad * Math.cos(u * 2 * PI), z + rad * Math.sin(u * 2 * PI)], n, 1, mat);
  add(Array.from({ length: n }, (_, i) => [x0, y + rad * Math.cos(i * 2 * PI / n), z + rad * Math.sin(i * 2 * PI / n)]), mat, [-1, 0, 0]);
  add(Array.from({ length: n }, (_, i) => [x1, y + rad * Math.cos(i * 2 * PI / n), z + rad * Math.sin(i * 2 * PI / n)]), mat, [1, 0, 0]);
 };
 const cylY = (x, z, y0, y1, rad0, rad1, mat, n = hi ? 16 : 8, capTop = true, capBot = true) => {
  grid((u, t) => {
   const rad = mix(rad0, rad1, t);
   return [x + rad * Math.cos(u * 2 * PI), mix(y0, y1, t), z + rad * Math.sin(u * 2 * PI)];
  }, n, 1, mat);
  if (capBot) add(Array.from({ length: n }, (_, i) => [x + rad0 * Math.cos(i * 2 * PI / n), y0, z + rad0 * Math.sin(i * 2 * PI / n)]), mat, [0, -1, 0]);
  if (capTop) add(Array.from({ length: n }, (_, i) => [x + rad1 * Math.cos(i * 2 * PI / n), y1, z + rad1 * Math.sin(i * 2 * PI / n)]), mat, [0, 1, 0]);
 };
 const cylZ = (x, y, z0, z1, rad, mat, n = hi ? 14 : 8) => {
  grid((u, t) => [x + rad * Math.cos(u * 2 * PI), y + rad * Math.sin(u * 2 * PI), mix(z0, z1, t)], n, 1, mat);
  add(Array.from({ length: n }, (_, i) => [x + rad * Math.cos(i * 2 * PI / n), y + rad * Math.sin(i * 2 * PI / n), z0]), mat, [0, 0, -1]);
  add(Array.from({ length: n }, (_, i) => [x + rad * Math.cos(i * 2 * PI / n), y + rad * Math.sin(i * 2 * PI / n), z1]), mat, [0, 0, 1]);
 };
 const tube = (pts, rad, mat, nSides = hi ? 12 : 6, capEnds = true) => {
  const rings = [];
  for (let i = 0; i < pts.length; i++) {
   const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(pts.length - 1, i + 1)];
   let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
   const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
   let ux = 0, uy = 1, uz = 0;
   if (Math.abs(ty) > .9) { ux = 1; uy = 0; uz = 0; }
   let rx = ty * uz - tz * uy, ry = tz * ux - tx * uz, rz = tx * uy - ty * ux;
   const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl; rz /= rl;
   ux = ry * tz - rz * ty; uy = rz * tx - rx * tz; uz = rx * ty - ry * tx;
   const ring = [];
   for (let j = 0; j < nSides; j++) {
    const a = j * 2 * PI / nSides, ca = Math.cos(a), sa = Math.sin(a);
    ring.push([pts[i][0] + rad * (ca * rx + sa * ux), pts[i][1] + rad * (ca * ry + sa * uy), pts[i][2] + rad * (ca * rz + sa * uz)]);
   }
   rings.push(ring);
  }
  for (let i = 0; i < rings.length - 1; i++) {
   for (let j = 0; j < nSides; j++) {
    const jn = (j + 1) % nSides;
    add([rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]], mat);
   }
  }
  if (capEnds) { add([...rings[0]].reverse(), mat); add(rings.at(-1), mat); }
 };
 const rod = (a, c, rad, mat, nSides = hi ? 10 : 6) => tube([a, c], rad, mat, nSides, true);

 // Parametric cab surface helpers
 const face = (front, u, y, o = 0) => {
  const [w, zf, zr, c] = cabSection(y);
  return [u * (w - c), y, front ? zf + .026 * (1 - u * u) + o : zr - .010 * (1 - u * u) - o];
 };
 const fm = (u, y, o = 0) => face(true, u, y, o);
 const side = (s, t, y, o = 0) => {
  const [w, zf, zr, c] = cabSection(y);
  return [s * (w + .006 * Math.sin(PI * t) + o), y, mix(zr + c, zf - c, t)];
 };
 const corner = (s, front, a, y, o = 0) => {
  const [w, zf, zr, c] = cabSection(y), ang = a * PI / 2;
  return [s * (w - c + (c + o) * Math.cos(ang)), y, front ? zf - c + (c + o) * Math.sin(ang) : zr + c - (c + o) * Math.sin(ang)];
 };
 const patch = (fn, y0, y1, l0, r0, l1, r1, mat, o, nu = hi ? 10 : 3, nv = hi ? 8 : 3, dir = null) =>
  grid((u, t) => fn(mix(mix(l0, l1, t), mix(r0, r1, t), u), mix(y0, y1, t), o), nu, nv, mat, dir);
 const poly = (fn, pts, mat, o, dir = null) => add(pts.map(q => fn(q[0], q[1], o)), mat, dir);
 const strip = (fn, a, c, w, mat, o, dir = null) => {
  const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, X = -dy / l * w / 2, Y = dx / l * w / 2;
  grid((u, t) => fn(mix(a[0], c[0], t) + mix(-X, X, u), mix(a[1], c[1], t) + mix(-Y, Y, u), o), 1, Math.max(1, Math.ceil(l * (hi ? 8 : 3))), mat, dir);
 };

 // Clean non-overlapping upward orange-and-white chevron panel helper (facing -Z)
 function chevronPanel(x0, x1, y0, y1, zFace, stripeW, matA, matB) {
  const clipHalf = (pts, a, bb, c) => {
   const out = [];
   for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    const dp = a * p[0] + bb * p[1] - c, dq = a * q[0] + bb * q[1] - c;
    const ip = dp >= -1e-6, iq = dq >= -1e-6;
    if (ip) out.push(p);
    if (ip !== iq) { const t = dp / (dp - dq); out.push([mix(p[0], q[0], t), mix(p[1], q[1], t)]); }
   }
   return out;
  };
  for (const s of [-1, 1]) {
   const rect = s < 0 ? [[x0, y0], [0, y0], [0, y1], [x0, y1]] : [[0, y0], [x1, y0], [x1, y1], [0, y1]];
   const slope = 1.0, kMin = y0 - .05, kMax = y1 + (x1 - x0) * .55 + .15;
   let idx = 0;
   for (let k = kMin; k < kMax; k += stripeW) {
    let p = clipHalf(rect, s * slope, 1, k);
    p = clipHalf(p, -s * slope, -1, -(k + stripeW));
    if (p.length >= 3) {
     add(p.map(([px, py]) => [px, py, zFace]), idx % 2 === 0 ? matA : matB, [0, 0, -1]);
    }
    idx++;
   }
  }
 }

 // Crisp Taiwan commercial license plate typography ("HED-508") properly oriented for BOTH front & rear
 function plateGlyphs(cx, cy, zFace, facing, scale = 1) {
  const s = scale, w = .034 * s, h = .078 * s, t = .012 * s, dir = [0, 0, facing], sDir = facing < 0 ? 1 : -1;
  const bar = (x1, y1, x2, y2) => add([
   [x1, y1, zFace], [x2, y1, zFace], [x2, y2, zFace], [x1, y2, zFace]
  ], 'black', dir);
  const segGlyph = (gx, gy, map) => {
   const left = gx - sDir * w / 2, right = gx + sDir * w / 2;
   const lx0 = Math.min(left, left + sDir * t), lx1 = Math.max(left, left + sDir * t);
   const rx0 = Math.min(right - sDir * t, right), rx1 = Math.max(right - sDir * t, right);
   const x0 = Math.min(left, right), x1 = Math.max(left, right);
   const ym = gy, y0 = gy - h / 2, y1 = gy + h / 2;
   if (map.includes('t')) bar(x0, y1 - t, x1, y1);
   if (map.includes('m')) bar(x0, ym - t / 2, x1, ym + t / 2);
   if (map.includes('b')) bar(x0, y0, x1, y0 + t);
   if (map.includes('L')) bar(lx0, ym, lx1, y1);
   if (map.includes('l')) bar(lx0, y0, lx1, ym);
   if (map.includes('R')) bar(rx0, ym, rx1, y1);
   if (map.includes('r')) bar(rx0, y0, rx1, ym);
  };
  const chars = [
   [-.150, 'LlRrm'],  // H
   [-.098, 'tmblL'],  // E
   [-.046, 'tblLrR'], // D-block
   [ .042, 'tmbLr'],  // 5
   [ .094, 'tbLlRr'], // 0
   [ .146, 'tmbLlRr'] // 8
  ];
  for (const [dx, code] of chars) segGlyph(cx + sDir * dx * s, cy, code);
  bar(cx - .015 * s, cy - .007 * s, cx + .015 * s, cy + .007 * s);
 }

 // Commercial wheel generator (single front / dual rear with crisp metallic deep-dish rims)
 function commWheel(cxW, czW, sideSign, isDual) {
  const n = ultra ? 36 : hi ? 22 : 10;
  const drawOneTire = (xc, showOuterRim) => {
   const rings = [], prof = [[-.52, .86], [-.44, 1.0], [.44, 1.0], [.52, .86]];
   for (const [off, k] of prof) {
    const ring = [];
    for (let j = 0; j < n; j++) {
     const a = j * 2 * PI / n;
     ring.push([xc + sideSign * off * W, cy + Math.cos(a) * R * k, czW + Math.sin(a) * R * k]);
    }
    rings.push(ring);
   }
   for (let k = 0; k < rings.length - 1; k++) {
    for (let j = 0; j < n; j++) {
     const jn = (j + 1) % n;
     add([rings[k][j], rings[k][jn], rings[k + 1][jn], rings[k + 1][j]], k === 1 ? 'tread' : 'rubber');
    }
   }
   if (hi) {
    for (let j = 0; j < n; j++) {
     const a = j * 2 * PI / n, rad = R * 1.003;
     const pt = (off, ang) => [xc + sideSign * off * W, cy + Math.cos(ang) * rad, czW + Math.sin(ang) * rad];
     add([pt(-.38, a), pt(.38, a + .03), pt(.38, a + .075), pt(-.38, a + .045)], 'treadGroove');
    }
   }
   const disc = (xPos, rFrac, mat, dirSign) => {
    const pts = [];
    for (let j = 0; j < n; j++) {
     const a = j * 2 * PI / n;
     pts.push([xPos, cy + Math.cos(a) * R * rFrac, czW + Math.sin(a) * R * rFrac]);
    }
    add(pts, mat, [dirSign, 0, 0]);
   };
   const xOut = xc + sideSign * W * .52, xIn = xc - sideSign * W * .52;
   disc(xOut, .86, 'rubber', sideSign);
   disc(xIn, .86, 'rubber', -sideSign);
   if (showOuterRim) {
    const dish = isDual ? -.082 : .018;
    const rimOuter = xOut + sideSign * .020, rimInner = xOut + sideSign * dish;
    // Outer steel lip ring clearly visible on BOTH front and rear dual wheels!
    grid((u, t) => {
     const a = u * 2 * PI, rad = R * mix(.62, .56, t);
     return [rimOuter + sideSign * (t < .5 ? .004 : -.006), cy + Math.cos(a) * rad, czW + Math.sin(a) * rad];
    }, n, 1, 'rim', [sideSign, 0, 0]);
    // Deep-dish stepped steel flange
    grid((u, t) => {
     const a = u * 2 * PI, rad = R * mix(.56, .43, t);
     return [mix(rimOuter - sideSign * .006, rimInner, t), cy + Math.cos(a) * rad, czW + Math.sin(a) * rad];
    }, n, 1, isDual ? 'engSteel' : 'rim', [sideSign, 0, 0]);
    disc(rimInner, .44, isDual ? 'engSteelDark' : 'engSteel', sideSign);
    // 6 chrome lug nuts
    for (let k = 0; k < 6; k++) {
     const a = k * 2 * PI / 6, ly = cy + Math.cos(a) * R * .31, lz = czW + Math.sin(a) * R * .31;
     cylX(rimInner + sideSign * .002, rimInner + sideSign * .030, ly, lz, .022, 'chrome', 6);
    }
    // 6 ventilation hand-holes
    if (hi) {
     for (let k = 0; k < 6; k++) {
      const a = (k + .5) * 2 * PI / 6, vy = cy + Math.cos(a) * R * .495, vz = czW + Math.sin(a) * R * .495;
      cylX(mix(rimOuter, rimInner, .48) - sideSign * .008, mix(rimOuter, rimInner, .48) + sideSign * .014, vy, vz, .033, 'black', 8);
     }
    }
    // Axle hub drum + bright center cap
    cylX(rimInner, rimInner + sideSign * (isDual ? .068 : .068), cy, czW, .112, 'rimDark', 12);
    cylX(rimInner + sideSign * .068, rimInner + sideSign * .086, cy, czW, .068, 'chrome', 10);
   }
  };
  if (isDual) {
   drawOneTire(cxW - sideSign * (W * .58), false);
   drawOneTire(cxW + sideSign * (W * .58), true);
  } else {
   drawOneTire(cxW, true);
  }
 }

 // Wheel-arch cutout solver for Hino 300 cab sides
 const ar = R + .062;
 const sz = (t, y) => side(1, t, y)[2];
 const tf = (z, y) => clamp((z - sz(0, y)) / (sz(1, y) - sz(0, y)), 0, 1);
 const arch = t => {
  const dist = y => Math.hypot(sz(t, y) - frontAxle, y - cy);
  if (dist(cy) >= ar) return .44;
  let lo = cy, hiY = .94;
  for (let i = 0; i < 14; i++) { const m = (lo + hiY) / 2; if (dist(m) < ar) lo = m; else hiY = m; }
  return Math.max(.44, (lo + hiY) / 2);
 };

 // =========================================================================
 // 1. HINO 300 WIDE-CAB SHELL (Signal Yellow 'paint' #eeb216)
 // =========================================================================
 part('hino-cab-shell', () => {
  for (const front of [true, false]) grid((u, t) => face(front, mix(-1, 1, u), mix(.44, 2.24, t)), seg, rows, 'paint', [0, 0, front ? 1 : -1]);
  for (const s of [-1, 1]) {
   const ts = new Set(Array.from({ length: seg + 1 }, (_, i) => i / seg));
   for (let k = 0; k <= (hi ? 18 : 6); k++) { const a = k * PI / (hi ? 18 : 6), y = cy + ar * Math.sin(a); ts.add(tf(frontAxle + ar * Math.cos(a), y)); }
   let prev;
   for (const t of [...ts].sort((a, b) => a - b)) {
    const y = arch(t), row = Array.from({ length: Math.max(3, Math.round(rows * .30)) + 1 }, (_, j) => side(s, t, mix(y, .96, j / Math.max(3, Math.round(rows * .30)))));
    if (prev) for (let k = 0; k < row.length - 1; k++) add([prev[k], row[k], row[k + 1], prev[k + 1]], 'paint', [s, 0, 0]);
    prev = row;
   }
   grid((u, t) => side(s, u, mix(.96, 2.24, t)), seg, Math.round(rows * .70), 'paint', [s, 0, 0]);
   for (const front of [false, true]) grid((u, t) => corner(s, front, u, mix(.44, 2.24, t)), around, rows, 'paint', [s, 0, front ? 1 : -1]);
   grid((u, t) => { const a = u * PI, z = frontAxle + ar * Math.cos(a), y = Math.max(.38, cy + ar * Math.sin(a)), p = side(s, tf(z, y), y); return [s * mix(Math.abs(p[0]) - .20, Math.abs(p[0]), t), y, z]; }, hi ? 20 : 8, 1, 'underbody', [s, 0, 0]);
   grid((u, t) => { const a = u * PI, rA = ar + mix(.004, .052, t), z = frontAxle + rA * Math.cos(a), y = Math.max(.42, cy + rA * Math.sin(a)); return side(s, tf(z, y), y, .012 + .008 * Math.sin(PI * t)); }, hi ? 22 : 8, hi ? 2 : 1, 'paint', [s, 0, 0]);
   // Rearward black splash extension behind front wheel arch
   box(s > 0 ? .95 : -.99, s > 0 ? .99 : -.95, .44, .76, 2.90, 3.06, 'black');
  }
  const [rw, rf, rr] = cabSection(2.24);
  grid((u, t) => [mix(-rw + .09, rw - .09, u), 2.245 + .018 * (1 - (2 * u - 1) ** 2), mix(rr + .08, rf - .08, t)], hi ? 10 : 4, hi ? 8 : 3, 'paint', [0, 1, 0]);
  poly((u, y, o) => face(false, u, y, o), [[-.68, 1.54], [.68, 1.54], [.68, 1.98], [-.68, 1.98]], 'black', .010, [0, 0, -1]);
  poly((u, y, o) => face(false, u, y, o), [[-.63, 1.58], [.63, 1.58], [.63, 1.94], [-.63, 1.94]], 'glass', .018, [0, 0, -1]);
 });

 // =========================================================================
 // 2. HINO 300 FRONT FASCIA: SUBDIVIDED BUMPER, GRILLE, WINGED-H & HEADLAMPS
 // =========================================================================
 part('hino-front-fascia', () => {
  const dir = [0, 0, 1];
  // Tall curved panoramic windshield + rubber gasket + sun-visor strip
  patch(fm, 1.40, 2.13, -.96, .96, -.92, .92, 'black', .012, hi ? 12 : 4, hi ? 8 : 3, dir);
  patch(fm, 1.44, 2.09, -.92, .92, -.88, .88, 'glass', .022, hi ? 12 : 4, hi ? 8 : 3, dir);
  patch(fm, 1.96, 2.07, -.86, .86, -.85, .85, 'glassReflect', .027, 6, 1, dir);
  patch(fm, 1.98, 2.09, -.88, .88, -.86, .86, 'engBoardBlack', .029, 6, 1, dir);
  // Lower black wiper cowl panel & twin wipers
  patch(fm, 1.33, 1.42, -.94, .94, -.94, .94, 'black', .015, 8, 2, dir);
  for (const s of [-1, 1]) {
   strip(fm, [s * .16, 1.38], [s * .54, 1.46], .018, 'black', .034, dir);
   strip(fm, [s * .54, 1.46], [s * .84, 1.45], .020, 'black', .038, dir);
  }
  strip(fm, [-.90, 1.29], [.90, 1.29], .014, 'engYellowDim', .012, dir);

  // Subdivided Hino 300 wide matte-black trapezoidal grille (zero curved clipping!)
  patch(fm, .86, 1.15, -.63, .63, -.67, .67, 'engBoardBlack', .018, hi ? 12 : 4, 3, dir);
  patch(fm, .90, 1.11, -.56, .56, -.59, .59, 'grille', .024, hi ? 10 : 4, 2, dir);
  strip(fm, [-.56, 1.04], [.56, 1.04], .038, 'engSteelDark', .029, dir);
  strip(fm, [-.52, .96], [.52, .96], .030, 'engSteelDark', .029, dir);
  strip(fm, [-.54, 1.078], [.54, 1.078], .014, 'chrome', .033, dir);

  // Iconic Hino stylized oval-shield "Winged H" chrome emblem at center
  const ePts = Array.from({ length: 14 }, (_, i) => {
   const a = i * 2 * PI / 14;
   return [Math.cos(a) * .115, 1.055 + Math.sin(a) * .088];
  });
  poly(fm, ePts, 'chrome', .038, dir);
  const eIn = Array.from({ length: 12 }, (_, i) => {
   const a = i * 2 * PI / 12;
   return [Math.cos(a) * .086, 1.055 + Math.sin(a) * .064];
  });
  poly(fm, eIn, 'engBoardBlack', .042, dir);
  strip(fm, [-.078, 1.055], [.078, 1.055], .024, 'chrome', .047, dir);
  strip(fm, [-.048, 1.095], [.048, 1.015], .018, 'chrome', .048, dir);
  strip(fm, [.048, 1.095], [-.048, 1.015], .018, 'chrome', .048, dir);

  // Larger Hino 300 stacked corner headlamps + DRL bar + amber corner turn signal
  for (const s of [-1, 1]) {
   const m = (u, y, o) => fm(s * u, y, o);
   patch(m, .84, 1.15, .64, .98, .66, .98, 'lampHousing', .022, 4, 2, dir);
   patch(m, .87, 1.12, .67, .88, .69, .88, 'head', .030, 4, 2, dir);
   strip(m, [.68, .90], [.88, .90], .024, 'ledWhite', .035, dir);
   patch(m, .88, 1.11, .88, .96, .88, .96, 'amberLamp', .032, 2, 2, dir);
  }
  patch(fm, 1.19, 1.235, .48, .66, .48, .66, 'engRedReflect', .022, 4, 1, dir);
  patch(fm, 1.19, 1.225, -.66, -.44, -.66, -.44, 'chrome', .022, 4, 1, dir);

  // Subdivided heavy Hino 300 molded commercial front bumper (follows cab curvature cleanly!)
  patch(fm, .47, .82, -.98, .98, -.98, .98, 'engSteelDark', .028, hi ? 14 : 6, 3, dir);
  strip(fm, [-.97, .81], [.97, .81], .024, 'engBoardBlack', .035, dir);
  for (const s of [-1, 1]) {
   patch(fm, .73, .785, s > 0 ? .66 : -.86, s > 0 ? .86 : -.66, s > 0 ? .66 : -.86, s > 0 ? .86 : -.66, 'engOrange', .037, 3, 1, dir);
   patch(fm, .73, .785, s > 0 ? .73 : -.79, s > 0 ? .79 : -.73, s > 0 ? .73 : -.79, s > 0 ? .79 : -.73, 'engWhite', .040, 2, 1, dir);
  }
  // Subdivided central air intake slot
  patch(fm, .54, .71, -.54, .54, -.54, .54, 'grille', .035, hi ? 10 : 4, 2, dir);
  // Recessed round fog lamps
  for (const s of [-1, 1]) {
   const fPts = Array.from({ length: 10 }, (_, i) => {
    const a = i * 2 * PI / 10;
    return [s * .74 + Math.cos(a) * .058, .61 + Math.sin(a) * .055];
   });
   poly(fm, fPts, 'lampHousing', .038, dir);
   const fi = Array.from({ length: 10 }, (_, i) => {
    const a = i * 2 * PI / 10;
    return [s * .74 + Math.cos(a) * .040, .61 + Math.sin(a) * .038];
   });
   poly(fm, fi, 'head', .043, dir);
  }
  // Taiwan commercial front license plate cleanly proud of the curved bumper
  patch(fm, .53, .69, -.24, .24, -.24, .24, 'plateFrame', .045, 6, 2, dir);
  patch(fm, .545, .675, -.22, .22, -.22, .22, 'engWhite', .051, 6, 2, dir);
  const zFrontText = fm(0, .61, .057)[2];
  plateGlyphs(0, .61, zFrontText, 1, .94);
 });

 // =========================================================================
 // 3. CAB DOORS, HINO CURVED SIDE WINDOWS, TUCKED MIRRORS & AMBER LIGHTBAR
 // =========================================================================
 part('hino-doors-mirrors-lightbar', () => {
  for (const s of [-1, 1]) {
   const m = (t, y, o = 0) => side(s, t, y, o), dir = [s, 0, 0];
   poly(m, [[.08, 1.40], [.52, 1.40], [.88, 1.24], [.93, 1.38], [.87, 2.04], [.10, 2.04]], 'black', .010, dir);
   poly(m, [[.11, 1.43], [.51, 1.43], [.85, 1.29], [.89, 1.41], [.84, 2.00], [.13, 2.00]], 'glass', .018, dir);
   strip(m, [.12, 2.04], [.86, 2.03], .042, 'engBoardBlack', .022, dir);
   strip(m, [.07, .52], [.07, 2.08], .008, 'panelGap', .011, dir);
   strip(m, [.94, 1.15], [.94, 2.06], .008, 'panelGap', .011, dir);
   poly(m, [[.13, 1.14], [.21, 1.14], [.21, 1.27], [.13, 1.27]], 'black', .020, dir);
   poly(m, [[.08, .88], [.88, .88], [.88, .96], [.08, .96]], 'engWhite', .014, dir);
   poly(m, [[.18, .88], [.34, .88], [.34, .96], [.18, .96]], 'engOrange', .016, dir);
   poly(m, [[.48, .88], [.64, .88], [.64, .96], [.48, .96]], 'engOrange', .016, dir);
   poly(m, [[.72, 1.00], [.81, 1.00], [.81, 1.06], [.72, 1.06]], 'amberLamp', .019, dir);
   // Boarding step placed cleanly AHEAD of front wheel (z = 3.98 .. 4.34 m — zero wheel overlap!)
   box(s > 0 ? .84 : -.992, s > 0 ? .992 : -.84, .44, .56, 3.98, 4.34, 'engSteelDark');
   // Tucked Hino 300 door-mounted tubular mirror arms + main mirror + lower convex spotter mirror
   const mx = s * 1.12, mz = 4.42;
   box(Math.min(s * .94, mx), Math.max(s * .94, mx), 1.96, 1.99, mz - .015, mz + .015, 'black');
   box(Math.min(s * .95, mx), Math.max(s * .95, mx), 1.44, 1.47, mz - .015, mz + .015, 'black');
   box(mx - .016, mx + .016, 1.44, 1.99, mz - .016, mz + .016, 'black');
   box(mx - .068, mx + .068, 1.62, 1.94, mz - .040, mz + .040, 'black');
   add([[mx - .055, 1.64, mz - .043], [mx + .055, 1.64, mz - .043], [mx + .055, 1.92, mz - .043], [mx - .055, 1.92, mz - .043]], 'mirror', [0, 0, -1]);
   // Lower convex wide-angle mirror pod
   box(mx - .062, mx + .062, 1.47, 1.59, mz - .038, mz + .038, 'black');
   add([[mx - .050, 1.485, mz - .041], [mx + .050, 1.485, mz - .041], [mx + .050, 1.575, mz - .041], [mx - .050, 1.575, mz - .041]], 'mirror', [0, 0, -1]);
   // Tucked passenger/curb-side (-X in Taiwan LHD) front blind-spot convex round mirror
   if (s < 0) {
    box(-1.05, -.92, 2.02, 2.05, 4.38, 4.56, 'black');
    cylZ(-1.05, 2.00, 4.52, 4.58, .084, 'black', 12);
    cylZ(-1.05, 2.00, 4.51, 4.52, .068, 'mirror', 10);
   }
  }

  // Cab roof aerodynamic AMBER LED warning lightbar
  for (const s of [-1, 1]) {
   box(s * .52 - .06, s * .52 + .06, 2.23, 2.29, 3.98, 4.16, 'engSteelDark');
  }
  box(-.68, .68, 2.29, 2.33, 3.96, 4.18, 'engBoardBlack');
  box(-.66, .66, 2.41, 2.44, 3.97, 4.17, 'engBoardBlack');
  box(-.13, .13, 2.33, 2.41, 3.96, 4.18, 'engSteelDark');
  box(-.10, .10, 2.34, 2.40, 4.18, 4.19, 'ledWhite');
  box(-.67, -.13, 2.33, 2.41, 3.965, 4.175, 'engAmberStrobe');
  box(.13, .67, 2.33, 2.41, 3.965, 4.175, 'engAmberStrobeB');
  for (const xRib of [-.42, .42]) {
   box(xRib - .015, xRib + .015, 2.328, 2.412, 3.958, 4.182, 'engBoardBlack');
  }
 });

 // =========================================================================
 // 4. CHASSIS FRAME, FUEL TANK, EXHAUST, UNDERRUN GUARDS & COMMERCIAL WHEELS
 // =========================================================================
 part('chassis-and-wheels', () => {
  for (const s of [-1, 1]) {
   box(s * .42 - .05, s * .42 + .05, .64, .88, -1.62, 4.42, 'engSteelDark');
  }
  for (const cz of [-1.42, -.55, .05, .95, 1.95, 2.86, 3.48, 4.30]) {
   box(-.42, .42, .68, .82, cz - .05, cz + .05, 'engSteelDark');
  }
  cylX(-.86, .86, cy, rearAxle, .068, 'engSteelDark', 12);
  cylZ(0, cy, rearAxle - .15, rearAxle + .15, .145, 'engSteelDark', 12);
  for (const s of [-1, 1]) {
   box(s * .54 - .04, s * .54 + .04, cy + .06, .66, rearAxle - .62, rearAxle + .62, 'engSteelDark');
   cylX(-.80, .80, cy, frontAxle, .048, 'engSteelDark', 8);
  }
  for (const s of [-1, 1]) {
   const gx = s * 1.00;
   for (const gy of [.48, .72]) {
    box(gx - .022, gx + .022, gy, gy + .065, .74, 2.66, 'engSteel');
    for (let k = 0; k < 4; k++) {
     const z0 = .86 + k * .44;
     box(gx + (s > 0 ? .020 : -.026), gx + (s > 0 ? .026 : -.020), gy + .012, gy + .052, z0, z0 + .20, k % 2 === 0 ? 'engRedReflect' : 'engWhite');
    }
   }
   for (const vz of [.96, 1.72, 2.46]) box(gx - .032, gx + .032, .46, .92, vz - .025, vz + .025, 'engSteelDark');
  }
  box(.48, .92, .46, .82, 1.15, 2.05, 'engSteelDark');
  for (const sz of [1.32, 1.88]) box(.47, .93, .45, .83, sz - .02, sz + .02, 'engSteel');
  box(-.90, -.48, .48, .78, 1.72, 2.42, 'engSteelDark');
  cylZ(-.66, .58, .88, 1.56, .115, 'engSteel', 10);

  const fx = (design?.trackFront || 1.655) / 2;
  const rx = (design?.trackRear || 1.520) / 2;
  for (const s of [-1, 1]) {
   commWheel(s * fx, frontAxle, s, false);
   commWheel(s * rx, rearAxle, s, true);
   box(s * rx - .26, s * rx + .26, .84, .91, rearAxle - .48, rearAxle + .48, 'black');
   box(s * rx - .26, s * rx + .26, .28, .84, rearAxle - .51, rearAxle - .48, 'black');
   box(s * rx - .24, s * rx + .24, .29, .34, rearAxle - .518, rearAxle - .510, 'engWhite');
  }
 });

 // =========================================================================
 // 5. YELLOW UTILITY FLATBED, HEADACHE RACK, CONES, TOOLBOXES & POWER PACK
 // =========================================================================
 part('utility-flatbed-and-gear', () => {
  const zR = -1.40, zF = 2.76, hw = 1.09, yDeck = .94, yRail = 1.38;
  box(-hw, hw, .86, yDeck, zR, zF, 'engSteelDark', 'engBoardBlack');
  for (const s of [-1, 1]) {
   const wx = s * hw;
   box(s > 0 ? wx - .065 : wx, s > 0 ? wx : wx + .065, yDeck, yRail, zR, zF, 'paint', 'paintHi');
   box(wx - .035, wx + .035, yRail - .04, yRail + .018, zR - .01, zF + .01, 'engYellowDim');
   box(wx - .038, wx + .038, yDeck - .02, yDeck + .055, zR - .01, zF + .01, 'engSteelDark');
   for (let k = 0; k < 10; k++) {
    const z0 = zR + .10 + k * .39;
    box(wx + (s > 0 ? .002 : -.012), wx + (s > 0 ? .012 : -.002), yDeck + .07, yDeck + .135, z0, z0 + .28, k % 2 === 0 ? 'engRedReflect' : 'engWhite');
   }
   for (const lz of [-1.15, -.10, .95, 2.00]) {
    box(wx + (s > 0 ? -.010 : -.022), wx + (s > 0 ? .022 : .010), yDeck + .02, yRail - .03, lz - .022, lz + .022, 'engSteel');
   }
   for (const mz of [-1.22, .65, 2.55]) {
    box(wx + (s > 0 ? .004 : -.024), wx + (s > 0 ? .024 : -.004), yDeck - .005, yDeck + .045, mz - .04, mz + .04, 'engAmberStrobe');
   }
  }
  box(-hw, hw, yDeck, 1.48, zF - .06, zF, 'paint', 'paintHi');
  for (const s of [-1, 1]) {
   box(s * (hw - .06) - .035, s * (hw - .06) + .035, 1.46, 2.28, zF - .07, zF, 'engSteelDark');
  }
  for (const hy of [1.72, 1.98, 2.24]) {
   box(-hw + .04, hw - .04, hy, hy + .045, zF - .065, zF - .005, 'engSteelDark');
  }
  for (const s of [-1, 1]) {
   box(s * .72 - .07, s * .72 + .07, 2.26, 2.34, zF - .10, zF - .02, 'engBoardBlack');
   add([[s * .72 - .055, 2.275, zF - .102], [s * .72 + .055, 2.275, zF - .102], [s * .72 + .055, 2.325, zF - .102], [s * .72 - .055, 2.325, zF - .102]], 'ledWhite', [0, 0, -1]);
  }
  // Rear flatbed tailgate bulkhead (Taiwan 高公局 orange-white chevron!)
  box(-hw, hw, yDeck, 1.46, zR, zR + .07, 'paint', 'paintHi');
  chevronPanel(-hw + .05, hw - .05, yDeck + .04, 1.42, zR - .012, .22, 'engOrange', 'engWhite');
  box(-hw, -hw + .05, yDeck, 1.46, zR - .018, zR + .01, 'engSteelDark');
  box(hw - .05, hw, yDeck, 1.46, zR - .018, zR + .01, 'engSteelDark');

  // 1) Twin detailed brushed aluminum toolboxes with lid bevels, latches & strengthening ribs
  for (const s of [-1, 1]) {
   const tx0 = s > 0 ? .52 : -1.00, tx1 = s > 0 ? 1.00 : -.52;
   box(tx0, tx1, yDeck, 1.48, 1.56, 2.58, 'engSteel', 'engSteel');
   // Overhanging lid cap + seam line
   box(tx0 - .012, tx1 + .012, 1.43, 1.50, 1.545, 2.595, 'chrome', 'engSteel');
   box(tx0 - .014, tx1 + .014, 1.415, 1.432, 1.55, 2.59, 'engSteelDark');
   // Longitudinal top stiffening ribs
   for (let k = 0; k < 4; k++) {
    const rx = mix(tx0 + .07, tx1 - .07, k / 3);
    box(rx - .014, rx + .014, 1.50, 1.515, 1.60, 2.54, 'chrome');
   }
   // Recessed black paddle latches on rear & outer faces
   const outX = s > 0 ? tx1 : tx0;
   box(outX - .008, outX + s * .018, 1.24, 1.34, 1.98, 2.16, 'engBoardBlack');
   box(outX - .002, outX + s * .022, 1.27, 1.31, 2.02, 2.12, 'chromeDark');
   box(mix(tx0, tx1, .35), mix(tx0, tx1, .65), 1.18, 1.30, 1.548, 1.562, 'engSteelDark');
  }
  // 2) Hydraulic TMA power pack & control cabinet with cooling louvers, gauge & hoses
  box(.36, .96, yDeck, 1.56, .24, 1.18, 'engSteelDark', 'engSteel');
  box(.42, .90, 1.04, 1.50, .21, .245, 'engSteel');
  for (let k = 0; k < 5; k++) {
   const ly = 1.06 + k * .08;
   box(.955, .972, ly, ly + .030, .42, .98, 'black');
  }
  // Pressure gauge dial & amber rotating status beacon
  cylZ(.54, 1.40, .20, .215, .042, 'engWhite', 10);
  cylZ(.54, 1.40, .196, .202, .034, 'engSteelDark', 10);
  cylY(.66, .70, 1.56, 1.68, .056, .048, 'engAmberStrobe', 10);
  cylY(.66, .70, 1.52, 1.56, .062, .062, 'engBoardBlack', 10);
  // Hydraulic hose pair routed cleanly rearward toward TMA hinge
  rod([.52, 1.06, .24], [.52, .96, -.45], .016, 'black', 6);
  rod([.46, 1.06, .24], [.46, .96, -.45], .016, 'black', 6);

  // 3) TWO neat stacks of orange-and-white reflective TRAFFIC CONES (交通錐)
  for (const [cxC, czC] of [[-.56, .92], [-.56, .34]]) {
   box(cxC - .22, cxC + .22, yDeck, yDeck + .04, czC - .22, czC + .22, 'black');
   for (let k = 0; k < 5; k++) {
    const by = yDeck + .04 + k * .042;
    box(cxC - .20, cxC + .20, by, by + .026, czC - .20, czC + .20, 'engOrange');
   }
   const baseY = yDeck + .25;
   cylY(cxC, czC, baseY, baseY + .18, .145, .102, 'engOrange', 12, false, true);
   cylY(cxC, czC, baseY + .18, baseY + .25, .102, .085, 'engWhite', 12, false, false);
   cylY(cxC, czC, baseY + .25, baseY + .32, .085, .068, 'engOrange', 12, false, false);
   cylY(cxC, czC, baseY + .32, baseY + .39, .068, .052, 'engWhite', 12, false, false);
   cylY(cxC, czC, baseY + .39, baseY + .52, .052, .036, 'engOrange', 12, true, false);
  }
  rod([-.82, yDeck, .08], [-.82, yDeck + .48, .08], .018, 'engSteel', 6);
  rod([-.82, yDeck, 1.18], [-.82, yDeck + .48, 1.18], .018, 'engSteel', 6);
  rod([-.82, yDeck + .48, .08], [-.82, yDeck + .48, 1.18], .018, 'engSteel', 6);
  rod([-.30, yDeck, .08], [-.30, yDeck + .48, .08], .018, 'engSteel', 6);
  rod([-.30, yDeck, 1.18], [-.30, yDeck + .48, 1.18], .018, 'engSteel', 6);
  rod([-.30, yDeck + .48, .08], [-.30, yDeck + .48, 1.18], .018, 'engSteel', 6);
  rod([-.82, yDeck + .48, .08], [-.30, yDeck + .48, .08], .018, 'engSteel', 6);
  rod([-.82, yDeck + .48, 1.18], [-.30, yDeck + .48, 1.18], .018, 'engSteel', 6);

  // 4) Stowed A-frame orange/white road work barricade
  for (const bx of [.10, .18]) {
   box(bx, bx + .04, yDeck, 1.78, -.82, -.22, 'engSteelDark');
  }
  for (const ry of [1.26, 1.56]) {
   box(.08, .10, ry, ry + .12, -.84, -.20, 'engOrange');
   box(.078, .084, ry, ry + .12, -.62, -.42, 'engWhite');
  }
 });

 // =========================================================================
 // 6. HIGH-MOUNTED REAR LED DIRECTIONAL ARROW SIGN BOARD (<<<)
 // =========================================================================
 part('led-arrow-board', () => {
  const zB = -1.16, yBot = 2.08, yTop = 3.44, bw = 1.08;
  // Twin structural steel gantry posts rising from flatbed
  for (const s of [-1, 1]) {
   const px = s * .76;
   box(px - .045, px + .045, .94, yBot + .02, zB - .04, zB + .06, 'engSteelDark');
   // Diagonal forward brace struts cleanly anchored to the lower black crossbar (no pass-through!)
   rod([px, 1.38, -.32], [px, yBot - .04, zB + .04], .030, 'engSteelDark', 8);
   // Rear short gusset brackets
   rod([px, 1.46, -1.35], [px, 1.98, zB - .04], .028, 'engSteelDark', 8);
  }
  // Hydraulic lift cylinder tucked cleanly behind crossbar (no rod protruding past bezel)
  cylY(0, zB + .13, .96, 1.74, .048, .048, 'engSteelDark', 10);
  cylY(0, zB + .13, 1.74, yBot - .06, .026, .026, 'chrome', 10);

  // Horizontal steel mounting crossbar
  box(-bw + .08, bw - .08, yBot - .08, yBot, zB - .05, zB + .07, 'engSteelDark');

  // Main matte-black LED sign board housing
  box(-bw, bw, yBot, yTop, zB - .11, zB + .05, 'engBoardBlack');
  const bz = zB - .116;
  box(-bw - .025, bw + .025, yTop - .04, yTop + .01, bz - .008, zB + .055, 'paint');
  box(-bw - .025, bw + .025, yBot - .01, yBot + .04, bz - .008, zB + .055, 'paint');
  box(-bw - .025, -bw + .025, yBot, yTop, bz - .008, zB + .055, 'paint');
  box(bw - .025, bw + .025, yBot, yTop, bz - .008, zB + .055, 'paint');

  // Forward-facing (+Z) back of arrow board: authentic yellow aluminum enclosure with
  // recessed dark perimeter seam, stiffening ribs, hinge bars & center junction box!
  for (const s of [-1, 1]) {
   const cxD = s * .56;
   box(cxD - .42, cxD + .42, yBot + .12, yTop - .12, zB + .050, zB + .072, 'engYellowDim');
   for (let k = 0; k < 5; k++) {
    const ry = mix(yBot + .28, yTop - .28, k / 4);
    box(cxD - .39, cxD + .39, ry - .018, ry + .018, zB + .072, zB + .085, 'paint');
   }
   // Vertical hinge straps
   for (const hy of [yBot + .38, yTop - .38]) {
    box(s > 0 ? .95 : -.99, s > 0 ? .99 : -.95, hy - .04, hy + .04, zB + .070, zB + .088, 'engSteelDark');
   }
  }
  // Center electrical junction box & conduit running down to hydraulic lift column
  box(-.10, .10, yBot + .16, yBot + .46, zB + .050, zB + .105, 'engSteelDark');
  rod([0, yBot + .16, zB + .09], [0, 1.50, zB + .11], .022, 'black', 6);

  // Lower orange-and-white reflective bar across bottom of LED display face
  box(-bw + .08, bw - .08, yBot + .04, yBot + .11, bz - .009, bz - .001, 'engOrange');
  for (let k = -3; k <= 3; k += 2) {
   box(k * .24 - .10, k * .24 + .10, yBot + .04, yBot + .11, bz - .011, bz - .007, 'engWhite');
  }

  // 3 bold left-pointing LED chevrons (<<<) seen from behind (chases right-to-left: engArrow1 -> 2 -> 3)
  const zFace = bz - .010;
  const ledDot = (dx, dy, rad, mat) => {
   const pts = Array.from({ length: 10 }, (_, i) => {
    const a = i * 2 * PI / 10;
    return [dx + Math.cos(a) * rad, dy + Math.sin(a) * rad, zFace - .014];
   });
   add(pts, mat, [0, 0, -1]);
   const ring = Array.from({ length: 10 }, (_, i) => {
    const a = i * 2 * PI / 10;
    return [dx + Math.cos(a) * (rad + .018), dy + Math.sin(a) * (rad + .018), zFace - .004];
   });
   add(ring, 'black', [0, 0, -1]);
  };
  const chevrons = [
   { cx: .56, mat: 'engArrow1' },
   { cx: .00, mat: 'engArrow2' },
   { cx: -.56, mat: 'engArrow3' }
  ];
  const cyBoard = (yBot + yTop) / 2 + .03;
  const offsets = [
   [-.17, 0],
   [-.08, .095], [-.08, -.095],
   [.01, .19], [.01, -.19],
   [.10, .285], [.10, -.285],
   [.19, .38], [.19, -.38]
  ];
  for (const ch of chevrons) {
   for (const [ox, oy] of offsets) ledDot(ch.cx + ox, cyBoard + oy, .048, ch.mat);
  }

  // 4 Corner Amber Strobe Beacons with black hooded visors
  const corners = [
   [-.94, yTop - .14, 'engAmberStrobe'],
   [.94, yTop - .14, 'engAmberStrobeB'],
   [-.94, yBot + .20, 'engAmberStrobeB'],
   [.94, yBot + .20, 'engAmberStrobe']
  ];
  for (const [cxS, cyS, mat] of corners) {
   box(cxS - .085, cxS + .085, cyS - .085, cyS + .085, bz - .030, zFace + .004, 'black');
   const lPts = Array.from({ length: 10 }, (_, i) => {
    const a = i * 2 * PI / 10;
    return [cxS + Math.cos(a) * .068, cyS + Math.sin(a) * .068, bz - .034];
   });
   add(lPts, mat, [0, 0, -1]);
   box(cxS - .085, cxS + .085, cyS + .075, cyS + .095, bz - .080, bz - .026, 'engBoardBlack');
  }
 });

 // =========================================================================
 // 7. DEPLOYED TRAFFIX SCORPION II TMA (蠍子尾緩撞墊)
 // =========================================================================
 part('scorpion-ii-tma', () => {
  box(-.98, .98, .34, .92, -1.60, -1.40, 'engSteelDark');
  for (const s of [-1, 1]) {
   box(s * .66 - .05, s * .66 + .05, .36, .88, -1.72, -1.56, 'engSteelDark');
   rod([s * .48, .90, -1.36], [s * .48, .68, -1.88], .042, 'engSteelDark', 8);
   rod([s * .48, .78, -1.62], [s * .48, .58, -2.08], .022, 'chrome', 8);
  }

  // Stage 1 forward strut module
  box(-.62, .62, .34, .90, -2.94, -1.68, 'paint', 'paintHi');
  for (const sx of [-.42, 0, .42]) box(sx - .03, sx + .03, .90, .916, -2.94, -1.68, 'engSteelDark');
  box(-.74, .74, .32, .93, -3.06, -2.94, 'engSteelDark');
  for (const s of [-1, 1]) {
   box(s * .96 - .045, s * .96 + .045, .31, .94, -3.06, -2.94, 'engSteelDark');
   box(Math.min(s * .72, s * .98), Math.max(s * .72, s * .98), .40, .86, -3.04, -2.96, 'engSteelDark');
   box(s > 0 ? .618 : -.628, s > 0 ? .628 : -.618, .48, .78, -2.56, -2.06, 'engBoardBlack');
  }

  // Stage 2 rear crash cushion cartridge
  box(-.54, .54, .33, .89, -4.22, -3.06, 'paint', 'paintHi');
  for (const sx of [-.36, .36]) box(sx - .025, sx + .025, .89, .908, -4.22, -3.06, 'engSteelDark');
  for (const s of [-1, 1]) {
   rod([s * .48, .80, -4.20], [s * .84, .82, -4.34], .038, 'engSteelDark', 8);
   rod([s * .48, .42, -4.20], [s * .84, .42, -4.34], .038, 'engSteelDark', 8);
   box(s > 0 ? .538 : -.548, s > 0 ? .548 : -.538, .50, .74, -3.88, -3.40, 'engOrange');
   box(s > 0 ? .542 : -.552, s > 0 ? .552 : -.542, .56, .68, -3.76, -3.52, 'engWhite');
  }

  // Bowed double-tube aluminum side guard cages
  const arcPts = (s, y, z0, z1, xEnd, xPeak, steps = 10) =>
   Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [s * (xEnd + (xPeak - xEnd) * Math.sin(PI * t)), y, mix(z0, z1, t)];
   });
  for (const s of [-1, 1]) {
   for (const ty of [.81, .43]) {
    tube(arcPts(s, ty, -1.62, -2.98, .92, 1.185, hi ? 12 : 6), .048, 'engSteel', hi ? 12 : 6, true);
    tube(arcPts(s, ty, -3.02, -4.36, .95, 1.185, hi ? 12 : 6), .048, 'engSteel', hi ? 12 : 6, true);
   }
   rod([s * .94, .40, -1.64], [s * .94, .84, -1.64], .038, 'engSteelDark', 8);
   rod([s * 1.18, .43, -2.30], [s * 1.18, .81, -2.30], .028, 'engSteel', 8);
   rod([s * 1.18, .43, -3.69], [s * 1.18, .81, -3.69], .028, 'engSteel', 8);
   for (const [z0, z1] of [[-2.74, -2.42], [-2.22, -1.90], [-4.12, -3.80], [-3.58, -3.26]]) {
    const tMid = (z0 + z1) / 2, isS1 = tMid > -3.0;
    const tNorm = isS1 ? (tMid - (-1.62)) / (-2.98 - (-1.62)) : (tMid - (-3.02)) / (-4.36 - (-3.02));
    const xPos = s * (.94 + (1.185 - .94) * Math.sin(PI * clamp(tNorm, 0, 1)) + .049);
    const mat = (Math.round(Math.abs(z0 * 10)) % 2 === 0) ? 'engOrange' : 'engWhite';
    box(xPos - (s > 0 ? .008 : .004), xPos + (s > 0 ? .004 : .008), .78, .84, z0, z1, mat);
   }
  }

  // Rear impact tail plate & full-width Taiwan 高公局 orange-and-white chevron bumper
  box(-1.08, 1.08, .31, .95, -4.58, -4.30, 'engBoardBlack', 'paintHi');
  for (const s of [-1, 1]) {
   box(s * .84 - .08, s * .84 + .08, .305, .325, -4.56, -4.32, 'engSteel');
   box(s * 1.05 - .055, s * 1.05 + .055, .31, .95, -4.59, -4.32, 'engSteelDark');
  }
  chevronPanel(-1.02, 1.02, .34, .92, -4.592, .20, 'engOrange', 'engWhite');
  box(-.32, .32, .95, 1.00, -4.52, -4.38, 'engBoardBlack');
  box(-.28, .28, .96, 1.03, -4.51, -4.39, 'engAmberStrobe');

  // Integrated outboard rear LED Tail / Brake / Turn / Reverse light pods
  for (const s of [-1, 1]) {
   const lx = s * 1.02;
   box(lx - .11, lx + .11, .52, .74, -4.60, -4.52, 'lampHousing');
   add([[lx - .085, .56, -4.604], [lx - .005, .56, -4.604], [lx - .005, .70, -4.604], [lx - .085, .70, -4.604]], 'ledRed', [0, 0, -1]);
   add([[lx + .005, .56, -4.604], [lx + .085, .56, -4.604], [lx + .085, .70, -4.604], [lx + .005, .70, -4.604]], s > 0 ? 'engAmberStrobe' : 'engAmberStrobeB', [0, 0, -1]);
   box(lx - .05, lx + .05, .44, .50, -4.60, -4.54, 'lampHousing');
   add([[lx - .04, .45, -4.603], [lx + .04, .45, -4.603], [lx + .04, .49, -4.603], [lx - .04, .49, -4.603]], 'reverse', [0, 0, -1]);
  }
  // Centered Taiwan commercial rear license plate ("HED-508")
  box(-.24, .24, .37, .55, -4.60, -4.585, 'plateFrame');
  add([[-.22, .385, -4.603], [.22, .385, -4.603], [.22, .535, -4.603], [-.22, .535, -4.603]], 'engWhite', [0, 0, -1]);
  plateGlyphs(0, .46, -4.607, -1, .92);
 });

 return { faces: b.faces, precision: true, bt: 1.38, badgeFront: 1.24, plateFront: .61, plateRear: .46 };
}