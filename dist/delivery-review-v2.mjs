// Original light/medium box delivery truck candidates (R2/R3), authored from Taiwan's
// ubiquitous 5-ton / 6.5-ton logistics truck (FUSO Canter 8th-gen facelift,
// Black Belt cab + roof wind deflector + corrugated insulated cargo box + hydraulic liftgate).
// R3 adds heavy highway weathering, mud splash, rain streaks, tunnel soot, and rust while preserving R2.
// Coordinates in metres; Y-up, +Z forward. Overall envelope: 6.80 x 2.13 x 2.71 m.
const PI = Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Canter cab horizontal sections: [y, halfWidth, zFront, zRear, cornerFillet].
// Cab spans z = +1.58 .. +3.40, width 1.98 m (narrower than the 2.13 m cargo box).
const CAB = [
 [.44, .965, 3.385, 1.600, .120],
 [.64, .982, 3.400, 1.592, .128],
 [.92, .990, 3.395, 1.585, .135],
 [1.22, .990, 3.375, 1.582, .138],
 [1.50, .978, 3.320, 1.582, .135],
 [1.80, .948, 3.225, 1.588, .128],
 [2.04, .912, 3.135, 1.600, .118],
 [2.16, .872, 3.075, 1.622, .106],
 [2.22, .805, 3.015, 1.665, .092]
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

export function deliveryReviewV2(v, detail, b) {
 const hi = !!detail, ultra = detail === 'ultra', r3 = v.reviewRevision === 'r3';
 const L = 6.80, B = 1.065, H = 2.71, r = -L / 2, f = L / 2;
 const R = .365, cy = R + .003; // 195/75 R16 commercial tire
 const frontAxle = f - 1.22;    // +2.18 m
 const rearAxle = frontAxle - 3.80; // -1.62 m (3,800 mm long-wheelbase Canter)
 const axles = [rearAxle, frontAxle];

 const seg = ultra ? 40 : hi ? 16 : 6, rows = ultra ? 44 : hi ? 18 : 8, around = ultra ? 14 : hi ? 5 : 3;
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
 const cylX = (x0, x1, y, z, rad, mat, n = hi ? 18 : 9) => {
  grid((u, t) => [mix(x0, x1, t), y + rad * Math.cos(u * 2 * PI), z + rad * Math.sin(u * 2 * PI)], n, 1, mat);
  add(Array.from({ length: n }, (_, i) => [x0, y + rad * Math.cos(i * 2 * PI / n), z + rad * Math.sin(i * 2 * PI / n)]), mat, [-1, 0, 0]);
  add(Array.from({ length: n }, (_, i) => [x1, y + rad * Math.cos(i * 2 * PI / n), z + rad * Math.sin(i * 2 * PI / n)]), mat, [1, 0, 0]);
 };
 const cylZ = (x, y, z0, z1, rad, mat, n = hi ? 16 : 8) => {
  grid((u, t) => [x + rad * Math.cos(u * 2 * PI), y + rad * Math.sin(u * 2 * PI), mix(z0, z1, t)], n, 1, mat);
  add(Array.from({ length: n }, (_, i) => [x + rad * Math.cos(i * 2 * PI / n), y + rad * Math.sin(i * 2 * PI / n), z0]), mat, [0, 0, -1]);
  add(Array.from({ length: n }, (_, i) => [x + rad * Math.cos(i * 2 * PI / n), y + rad * Math.sin(i * 2 * PI / n), z1]), mat, [0, 0, 1]);
 };

 // Parametric cab surface helpers
 const face = (front, u, y, o = 0) => {
  const [w, zf, zr, c] = cabSection(y);
  return [u * (w - c), y, front ? zf + .022 * (1 - u * u) + o : zr - .010 * (1 - u * u) - o];
 };
 const fm = (u, y, o = 0) => face(true, u, y, o);
 const side = (s, t, y, o = 0) => {
  const [w, zf, zr, c] = cabSection(y);
  return [s * (w + .005 * Math.sin(PI * t) + o), y, mix(zr + c, zf - c, t)];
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
  grid((u, t) => fn(mix(a[0], c[0], t) + mix(-X, X, u), mix(a[1], c[1], t) + mix(-Y, Y, u), o), 1, Math.max(1, Math.ceil(l * (hi ? 10 : 4))), mat, dir);
 };

 // Wheel-arch cutout solver for the Canter cab sides
 const ar = R + .055;
 const sz = (t, y) => side(1, t, y)[2];
 const tf = (z, y) => clamp((z - sz(0, y)) / (sz(1, y) - sz(0, y)), 0, 1);
 const arch = t => {
  const dist = y => Math.hypot(sz(t, y) - frontAxle, y - cy);
  if (dist(cy) >= ar) return .44;
  let lo = cy, hiY = .92;
  for (let i = 0; i < 14; i++) { const m = (lo + hiY) / 2; if (dist(m) < ar) lo = m; else hiY = m; }
  return Math.max(.44, (lo + hiY) / 2);
 };

 // =========================================================================
 // 1. FUSO CANTER CAB SHELL & AERODYNAMIC ROOF WIND DEFLECTOR
 // =========================================================================
 part('canter-cab-shell', () => {
  for (const front of [true, false]) grid((u, t) => face(front, mix(-1, 1, u), mix(.44, 2.22, t)), seg, rows, 'paint', [0, 0, front ? 1 : -1]);
  for (const s of [-1, 1]) {
   const ts = new Set(Array.from({ length: seg + 1 }, (_, i) => i / seg));
   for (let k = 0; k <= (hi ? 18 : 6); k++) { const a = k * PI / (hi ? 18 : 6), y = cy + ar * Math.sin(a); ts.add(tf(frontAxle + ar * Math.cos(a), y)); }
   let prev;
   for (const t of [...ts].sort((a, b) => a - b)) {
    const y = arch(t), row = Array.from({ length: Math.max(3, Math.round(rows * .28)) + 1 }, (_, j) => side(s, t, mix(y, .94, j / Math.max(3, Math.round(rows * .28)))));
    if (prev) for (let k = 0; k < row.length - 1; k++) add([prev[k], row[k], row[k + 1], prev[k + 1]], 'paint', [s, 0, 0]);
    prev = row;
   }
   grid((u, t) => side(s, u, mix(.94, 2.22, t)), seg, Math.round(rows * .72), 'paint', [s, 0, 0]);
   for (const front of [false, true]) grid((u, t) => corner(s, front, u, mix(.44, 2.22, t)), around, rows, 'paint', [s, 0, front ? 1 : -1]);
   // Inner wheel well & black fender arch lip
   grid((u, t) => { const a = u * PI, z = frontAxle + ar * Math.cos(a), y = cy + ar * Math.sin(a), p = side(s, tf(z, y), y); return [s * mix(Math.abs(p[0]) - .18, Math.abs(p[0]), t), y, z]; }, hi ? 22 : 8, 1, 'underbody', [s, 0, 0]);
   grid((u, t) => { const a = u * PI, rA = ar + mix(.004, .048, t), z = frontAxle + rA * Math.cos(a), y = cy + rA * Math.sin(a); return side(s, tf(z, y), y, .012 + .008 * Math.sin(PI * t)); }, hi ? 24 : 8, hi ? 2 : 1, 'black', [s, 0, 0]);
  }
  // Cab roof cap
  const [rw, rf, rr] = cabSection(2.22);
  grid((u, t) => [mix(-rw + .09, rw - .09, u), 2.225 + .012 * (1 - (2 * u - 1) ** 2), mix(rr + .09, rf - .09, t)], hi ? 10 : 4, hi ? 8 : 3, 'paint', [0, 1, 0]);

  // Sculpted fiberglass aerodynamic roof wind deflector (導流板) bridging cab (2.22m) to box (2.71m)
  const dNu = hi ? 12 : 4, dNv = hi ? 8 : 3;
  const deflPt = (u, t) => {
   const sgn = mix(-1, 1, u), w = mix(.82, 1.03, t ** .75);
   const y = mix(2.22, H - .015, Math.sin(t * PI / 2)) + .02 * (1 - sgn * sgn);
   const z = mix(2.86, 1.44, t);
   return [sgn * w, y, z];
  };
  grid(deflPt, dNu, dNv, 'paintHi', [0, 1, 1]);
  for (const s of [-1, 1]) {
   const sidePts = Array.from({ length: dNv + 1 }, (_, j) => deflPt(s > 0 ? 1 : 0, j / dNv));
   for (let j = 0; j < dNv; j++) {
    const a = sidePts[j], c = sidePts[j + 1];
    add([[a[0], 2.22, a[2]], [c[0], 2.22, c[2]], c, a], 'paint', [s, 0, 0]);
   }
  }
 });

 // =========================================================================
 // 2. CANTER BLACK BELT FRONT FASCIA, WINDSHIELD, LED LAMPS & MIRRORS
 // =========================================================================
 part('canter-front-fascia', () => {
  const dir = [0, 0, 1];
  // Large wrap-around windshield with rubber gasket & dual wipers
  patch(fm, 1.38, 2.08, -.97, .97, -.92, .92, 'black', .012, hi ? 12 : 4, hi ? 8 : 3, dir);
  patch(fm, 1.41, 2.04, -.93, .93, -.88, .88, 'glass', .022, hi ? 12 : 4, hi ? 8 : 3, dir);
  patch(fm, 1.94, 2.03, -.86, .86, -.86, .86, 'glassReflect', .026, 6, 1, dir);
  for (const s of [-1, 1]) {
   strip(fm, [s * .14, 1.41], [s * .56, 1.46], .016, 'black', .032, dir);
   strip(fm, [s * .56, 1.46], [s * .84, 1.44], .018, 'black', .036, dir);
  }
  // Signature FUSO Canter 2021-2026 "Black Belt" V-shape mask across front grille
  poly(fm, [[-.96, .92], [.96, .92], [.92, 1.24], [-.92, 1.24]], 'mgGlossBlack', .016, dir);
  // Recessed dark honeycomb air grille inside Black Belt
  poly(fm, [[-.64, .95], [.64, .95], [.68, 1.18], [-.68, 1.18]], 'grille', .022, dir);
  for (let k = 0; k < 4; k++) {
   const yy = .99 + k * .048;
   strip(fm, [-.62, yy], [.62, yy], .012, 'chromeDark', .027, dir);
  }
  // Iconic V-wing chrome accent bars flanking the grille
  for (const s of [-1, 1]) {
   strip(fm, [s * .68, .94], [s * .73, 1.22], .024, 'chrome', .029, dir);
   strip(fm, [s * .73, 1.22], [s * .94, 1.22], .018, 'chrome', .029, dir);
   // Swept LED headlamps + amber corner turn signals
   const m = (u, y, o) => fm(s * u, y, o);
   poly(m, [[.72, .94], [.96, .94], [.96, 1.18], [.74, 1.18]], 'lampHousing', .022, dir);
   poly(m, [[.74, .97], [.90, .97], [.90, 1.13], [.76, 1.13]], 'head', .028, dir);
   strip(m, [.74, 1.14], [.94, 1.15], .016, 'ledWhite', .033, dir);
   poly(m, [[.90, .97], [.96, .97], [.96, 1.13], [.90, 1.13]], 'amberLamp', .030, dir);
  }
  // Center FUSO 3-Diamond chrome emblem
  for (const [dx, dy] of [[0, .042], [-.042, -.026], [.042, -.026]]) {
   poly(fm, [[dx, 1.10 + dy + .030], [dx + .028, 1.10 + dy], [dx, 1.10 + dy - .030], [dx - .028, 1.10 + dy]], 'chrome', .033, dir);
  }
  // Lower heavy commercial bumper with recessed fog lamps, step cutout & Taiwan front license plate
  poly(fm, [[-.98, .48], [.98, .48], [.98, .86], [-.98, .86]], 'bumper', .024, dir);
  poly(fm, [[-.52, .56], [.52, .56], [.52, .74], [-.52, .74]], 'grille', .030, dir);
  for (const s of [-1, 1]) {
   poly(fm, [[s * .72 - .09, .58], [s * .72 + .09, .58], [s * .72 + .09, .68], [s * .72 - .09, .68]], 'head', .032, dir);
  }
  poly(fm, [[-.26, .52], [.26, .52], [.26, .66], [-.26, .66]], 'plateFrame', .035, dir);
  poly(fm, [[-.24, .535], [.24, .535], [.24, .645], [-.24, .645]], 'plate', .040, dir);
 });

 // =========================================================================
 // 3. CAB DOORS, CURB-VIEW WINDOWS, STEPS & COMMERCIAL TUBULAR MIRRORS
 // =========================================================================
 part('canter-doors-mirrors', () => {
  for (const s of [-1, 1]) {
   const m = (t, y, o = 0) => side(s, t, y, o), dir = [s, 0, 0];
   // Characteristic Canter dipped front door window for curb visibility!
   poly(m, [[.08, 1.38], [.62, 1.38], [.86, 1.24], [.93, 1.38], [.88, 2.02], [.10, 2.02]], 'black', .010, dir);
   poly(m, [[.11, 1.41], [.61, 1.41], [.84, 1.28], [.90, 1.40], [.85, 1.98], [.13, 1.98]], 'glass', .018, dir);
   // Door panel seam, vertical commercial pull handle, & side turn indicator
   strip(m, [.07, .52], [.07, 2.04], .008, 'panelGap', .010, dir);
   strip(m, [.94, 1.15], [.94, 2.04], .008, 'panelGap', .010, dir);
   poly(m, [[.14, 1.12], [.20, 1.12], [.20, 1.28], [.14, 1.28]], 'black', .020, dir);
   poly(m, [[.62, .96], [.72, .96], [.72, 1.03], [.62, 1.03]], 'amberLamp', .018, dir);
   // Recessed boarding step below door
   box(s > 0 ? .84 : -.99, s > 0 ? .99 : -.84, .44, .56, 2.38, 2.74, 'deltaDarkSteel');
   // Commercial tubular mirror arms + tall rectangular main mirror + lower convex spotter mirror
   const mx = s * 1.14, mz = 3.28;
   box(Math.min(s * .95, mx), Math.max(s * .95, mx), 1.94, 1.975, mz - .015, mz + .015, 'black');
   box(Math.min(s * .96, mx), Math.max(s * .96, mx), 1.44, 1.475, mz - .015, mz + .015, 'black');
   box(mx - .018, mx + .018, 1.44, 1.975, mz - .018, mz + .018, 'black');
   box(mx - .065, mx + .065, 1.56, 1.92, mz - .04, mz + .04, 'black');
   add([[mx - .052, 1.58, mz - .044], [mx + .052, 1.58, mz - .044], [mx + .052, 1.90, mz - .044], [mx - .052, 1.90, mz - .044]], 'mirror', [0, 0, -1]);
   // Passenger-side front-left curb blind-spot under-mirror (Taiwan commercial truck signature!)
   if (s > 0) {
    box(.94, 1.08, 2.02, 2.05, 3.24, 3.44, 'black');
    cylZ(1.08, 2.00, 3.40, 3.46, .085, 'black', 12);
   }
  }
 });

 // =========================================================================
 // 4. CORRUGATED ALUMINUM CARGO BOX, REEFER UNIT, SIDE DOOR & REAR LIFTGATE
 // =========================================================================
 part('canter-cargo-box', () => {
  const zR = r + .02, zF = 1.42, yBot = .88, yTop = H;
  // Insulated white/light-silver cargo box shell (weathered in R3)
  box(-B, B, yBot, yTop, zR, zF, r3 ? 'cargo' : 'coachWhite', r3 ? 'cargoGrime' : 'coachWhite');
  // Brushed aluminum extruded corner rails & lower rub rail
  for (const s of [-1, 1]) {
   const ex = s * B;
   box(ex - .04, ex + .04, yTop - .065, yTop + .012, zR - .01, zF + .01, r3 ? 'chromeDark' : 'rim');
   box(ex - .04, ex + .04, yBot - .02, yBot + .065, zR - .01, zF + .01, r3 ? 'truckDust' : 'rim');
   box(ex - .035, ex + .035, yBot, yTop, zF - .05, zF + .015, 'rim');
   box(ex - .035, ex + .035, yBot, yTop, zR - .015, zR + .05, r3 ? 'truckDust' : 'rim');
   // Corrugated vertical aluminum stiffening ribs along cargo box sides
   const ribs = hi ? 22 : 9;
   for (let k = 1; k < ribs; k++) {
    const rz = mix(zR + .12, zF - .12, k / ribs);
    // Leave clean opening for right-side (+X) sliding/hinged cargo access door
    if (s > 0 && rz > -.15 && rz < .95) continue;
    box(ex - .008, ex + s * .018, yBot + .08, yTop - .08, rz - .022, rz + .022, 'cargoLine');
   }
   // Top corner marker lights (amber front, red rear)
   box(ex - .03, ex + .03, yTop - .055, yTop - .01, zF + .01, zF + .032, 'amberLamp');
   box(ex - .03, ex + .03, yTop - .055, yTop - .01, zR - .032, zR - .01, 'ledRed');
   // Subtle blue/navy logistics fleet accent stripe along box side
   box(ex - .002, ex + s * .009, yBot + .28, yBot + .40, zR + .08, zF - .08, 'coachBlue');
   box(ex - .002, ex + s * .010, yBot + .22, yBot + .26, zR + .08, zF - .08, 'coachSky');
  }
  // Right-side (+X) logistics side access door with recessed latch & folding step
  box(B - .005, B + .016, yBot + .08, yTop - .14, -.12, .92, r3 ? 'cargo' : 'coachWhite');
  for (const dz of [-.12, .92]) box(B, B + .022, yBot + .08, yTop - .14, dz - .015, dz + .015, 'panelGap');
  box(B, B + .032, yBot + .52, yBot + .66, -.04, .06, 'chromeDark');
  box(B - .04, B + .03, yBot - .22, yBot - .16, .18, .66, 'deltaDarkSteel');

  // Front-top Cold-Chain Refrigeration Unit (冷凍機組) mounted on front wall behind wind deflector
  box(-.54, .54, 2.26, 2.62, zF, zF + .28, r3 ? 'cargo' : 'coachWhite', r3 ? 'cargoGrime' : 'rim');
  box(-.46, .46, 2.32, 2.54, zF + .27, zF + .30, 'grille');
  // Rear double cargo doors: center seam, 4 vertical stainless locking rods, cam latches, hinges
  box(-.018, .018, yBot + .05, yTop - .05, zR - .022, zR, 'panelGap');
  for (const rx of [-.66, -.28, .28, .66]) {
   box(rx - .014, rx + .014, yBot + .10, yTop - .10, zR - .048, zR - .015, r3 ? 'chromeDark' : 'chrome');
   box(rx - .038, rx + .038, yBot + .56, yBot + .64, zR - .062, zR - .02, r3 ? 'truckRust' : 'chromeDark');
  }
  for (const s of [-1, 1]) {
   for (const hy of [1.18, 1.80, 2.38]) box(s * (B - .04) - .04, s * (B - .04) + .04, hy - .03, hy + .03, zR - .042, zR, r3 ? 'truckRust' : 'chromeDark');
  }
  // Folded hydraulic rear liftgate (油壓升降尾門) + red/white reflective warning strip
  box(-B + .04, B - .04, .54, 1.32, zR - .095, zR - .035, r3 ? 'truckDust' : 'deltaSteel', r3 ? 'truckGrime' : 'rim');
  for (let k = 0; k < 10; k++) {
   const x0 = mix(-B + .08, B - .08, k / 10), x1 = mix(-B + .08, B - .08, (k + 1) / 10);
   box(x0, x1, .56, .62, zR - .105, zR - .092, k % 2 ? 'rescueRed' : 'coachWhite');
  }
  // Rear taillight bar, license plate & rubber dock bumpers
  box(-B + .06, B - .06, .34, .52, zR - .06, zR + .04, r3 ? 'truckSoot' : 'deltaDarkSteel');
  for (const s of [-1, 1]) {
   const tx = s * .76;
   box(tx - .22, tx + .22, .37, .49, zR - .08, zR - .04, 'lampHousing');
   box(tx - .20, tx - .04, .39, .47, zR - .092, zR - .078, 'ledRed');
   box(tx - .02, tx + .10, .39, .47, zR - .092, zR - .078, 'amberLamp');
   box(tx + .12, tx + .20, .39, .47, zR - .092, zR - .078, 'reverse');
  }
  box(-.26, .26, .37, .50, zR - .082, zR - .055, 'plateFrame');
  box(-.24, .24, .385, .485, zR - .092, zR - .078, 'plate');
 });

 // =========================================================================
 // 5. LADDER CHASSIS, FUEL/ADBLUE TANKS, SIDE UNDERRUN GUARDS & MUDFLAPS
 // =========================================================================
 part('canter-chassis-guards', () => {
  // Twin C-channel ladder frame rails & crossmembers
  for (const s of [-1, 1]) box(s * .42 - .06, s * .42 + .06, .52, .84, r + .14, f - .18, 'underbody');
  for (const z of [-2.85, -1.62, -.45, .75, 2.18]) box(-.48, .48, .58, .76, z - .06, z + .06, 'underbody');
  // Rear axle housing + differential pumpkin + driveshaft
  cylX(-.86, .86, cy, rearAxle, .068, 'deltaDarkSteel', 12);
  cylX(-.15, .15, cy, rearAxle, .145, 'underbody', 12);
  cylZ(0, cy + .08, rearAxle, 1.55, .048, 'deltaDarkSteel', 10);
  // Left-side (-X) diesel fuel tank & Right-side (+X) battery box + AdBlue DEF tank + spare tire
  box(-.92, -.48, .48, .80, -.75, .35, r3 ? 'truckSoot' : 'deltaDarkSteel', r3 ? 'truckRust' : 'deltaSteel');
  box(.48, .92, .50, .78, .15, .78, r3 ? 'deltaMudDark' : 'deltaDarkSteel');
  box(.54, .88, .52, .74, -.38, .06, 'coachBlue'); // AdBlue tank
  // Mandatory Taiwan aluminum side underrun guards (兩側防捲入護欄)
  for (const s of [-1, 1]) {
   const gx = s * (B - .05);
   for (const gy of [.44, .62]) box(gx - .02, gx + .02, gy, gy + .055, rearAxle + .52, 1.38, r3 ? 'truckDust' : 'rim', r3 ? 'truckGrime' : 'rim');
   for (const gz of [-.90, .05, 1.05]) box(gx - .025, gx + .025, .44, .86, gz - .022, gz + .022, r3 ? 'deltaRustDark' : 'deltaDarkSteel');
   // Rear mudflaps (lightly mud-dusted; caked lower mud strip in R3) & amber side marker lights
   box(s > 0 ? .58 : -1.00, s > 0 ? 1.00 : -.58, .16, .82, rearAxle - .52, rearAxle - .48, 'deltaMudDark');
   box(s > 0 ? .58 : -1.00, s > 0 ? 1.00 : -.58, .22, .82, rearAxle + .48, rearAxle + .52, 'deltaMudDark');
   if (r3) {
    box(s > 0 ? .59 : -.99, s > 0 ? .99 : -.59, .16, .42, rearAxle - .526, rearAxle - .518, 'deltaMud');
    box(s > 0 ? .59 : -.99, s > 0 ? .99 : -.59, .22, .42, rearAxle + .518, rearAxle + .526, 'deltaMud');
   }
   for (const mz of [-2.65, -.55, .85]) box(gx - .015, gx + .015, .74, .80, mz - .04, mz + .04, 'amberLamp');
  }
 });

 // =========================================================================
 // 6. COMMERCIAL STEEL WHEELS (FRONT SINGLE CONVEX + REAR DUAL DEEP-DISH!)
 // =========================================================================
 part('canter-commercial-wheels', () => {
  const nw = ultra ? 56 : hi ? 24 : 10, tw = .205;
  const drawTire = (cx, cz, s, isOuterRear, isFront) => {
   const pt = (a, rW, o) => [cx + s * o, cy + Math.cos(a) * rW, cz + Math.sin(a) * rW];
   const rings = hi ? [[-tw * .52, .76], [-tw * .44, .95], [-tw * .30, 1], [tw * .30, 1], [tw * .44, .95], [tw * .52, .76]] : [[-tw * .50, .80], [-tw * .30, 1], [tw * .30, 1], [tw * .50, .80]];
   for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < nw; k++) {
    const [oa, ra] = rings[j], [ob, rb] = rings[j + 1], a = k * 2 * PI / nw, c = (k + 1) * 2 * PI / nw;
    const isTread = j === Math.floor((rings.length - 1) / 2);
    const mat = r3
     ? (isTread ? (k % 3 === 0 ? 'deltaMudDark' : 'tread') : j >= rings.length - 2 ? (k % 3 === 0 ? 'deltaMud' : k % 3 === 1 ? 'deltaMudDark' : 'tireDust') : 'rubber')
     : (isTread ? 'tread' : (j === rings.length - 2 && k % 4 === 0) ? 'deltaMudDark' : 'rubber');
    add([pt(a, R * ra, oa), pt(c, R * ra, oa), pt(c, R * rb, ob), pt(a, R * rb, ob)], mat);
   }
   const disc = (rad, off, m) => add(Array.from({ length: nw }, (_, i) => pt(i * 2 * PI / nw, rad, off)), m, [s, 0, 0]);
   disc(R * .76, -tw * .52, 'rubber');
   disc(R * .76, tw * .52, r3 ? 'tireDust' : 'rubber');
   if (isFront || isOuterRear) {
    // 6-lug commercial steel rim (convex front, deep-dish rear)
    const rimOff = isFront ? tw * .53 : tw * .40;
    disc(R * .62, rimOff, r3 ? 'truckDust' : 'deltaDarkSteel');
    disc(R * .57, rimOff + .014, r3 ? 'truckGrime' : 'deltaSteel');
    disc(R * .24, isFront ? rimOff + .045 : rimOff - .03, r3 ? (isFront ? 'truckRust' : 'deltaRustDark') : 'deltaDarkSteel');
    for (let k = 0; k < 6; k++) {
     const a = k * PI / 3;
     add(Array.from({ length: 8 }, (_, j) => {
      const t = j * 2 * PI / 8;
      return [cx + s * (rimOff + .022), cy + R * .40 * Math.cos(a) + .026 * Math.cos(t), cz + R * .40 * Math.sin(a) + .026 * Math.sin(t)];
     }), 'black', [s, 0, 0]);
    }
   }
  };
  for (const s of [-1, 1]) {
   // Front single steer wheel
   drawTire(s * .85, frontAxle, s, false, true);
   // Rear DUAL tires (inner + outer per side!)
   drawTire(s * .65, rearAxle, s, false, false);
   drawTire(s * .89, rearAxle, s, true, false);
  }
 });

 // =========================================================================
 // 7. R3 HEAVY HIGHWAY WEATHERING, MUD SPLASH, RAIN STREAKS, SOOT & RUST
 // =========================================================================
 if (r3) part('canter-weathering', () => {
  const splat = (fn, cx, cy, rx, ry, seed, mat, o, dir, pts = hi ? 12 : 7) => {
   const c = fn(cx, cy, o);
   const ring = Array.from({ length: pts }, (_, i) => {
    const a = i * 2 * PI / pts;
    const w = .74 + .20 * Math.sin(a * 3 + seed) + .12 * Math.cos(a * 5 - seed * 1.7);
    return fn(cx + rx * w * Math.cos(a), cy + ry * w * Math.sin(a), o);
   });
   for (let i = 0; i < pts; i++) add([c, ring[i], ring[(i + 1) % pts]], mat, dir);
  };
  const zR = r + .02, zF = 1.42, yBot = .88, yTop = H, fdir = [0, 0, 1], rdir = [0, 0, -1];

  // --- Cab Front: bumper grime/splatters, fascia dust, forehead streaks, windshield & lamp dust ---
  // Split bumper lower grime around front plate frame (|u| < .26, y .52.. .66)
  patch(fm, .485, .66, -.97, -.28, -.96, -.28, 'truckGrime', .029, hi ? 4 : 2, 2, fdir);
  patch(fm, .485, .66, .28, .97, .28, .96, 'truckGrime', .029, hi ? 4 : 2, 2, fdir);
  patch(fm, .485, .515, -.28, .28, -.28, .28, 'truckGrime', .029, 3, 1, fdir);
  patch(fm, .75, .855, -.96, .96, -.96, .96, 'truckDust', .028, hi ? 6 : 3, 1, fdir);
  // Bumper corner mud & rust splatters (fog lamps at |u| .63.. .81, y .58.. .68 stay legible)
  for (const [cx, cy2, rx, ry, sd, mat, o] of [
   [-.88, .55, .10, .052, 1.1, 'deltaMud', .034], [.87, .54, .11, .055, 2.3, 'deltaMud', .034],
   [-.90, .74, .08, .052, 3.4, 'deltaMudDark', .037], [.89, .73, .085, .048, 4.2, 'deltaMudDark', .037],
   [-.58, .53, .075, .036, 5.1, 'deltaMudDark', .034], [.57, .53, .080, .035, 6.4, 'deltaMudDark', .034],
   [-.42, .81, .09, .034, 7.2, 'truckGrime', .034], [.44, .80, .095, .036, 8.1, 'truckGrime', .034],
   [-.93, .51, .052, .028, 9.3, 'truckRust', .037], [.92, .64, .048, .026, 10.2, 'deltaRust', .037],
   [-.40, .52, .055, .024, 11.1, 'deltaRust', .036], [.37, .52, .050, .022, 12.0, 'truckRust', .036]
  ]) splat(fm, cx, cy2, rx, ry, sd, mat, o, fdir);
  // Between bumper & Black Belt (y .85.. .93) and between Black Belt & windshield (y 1.24..1.38)
  patch(fm, .85, .93, -.96, .96, -.96, .96, 'truckDust', .010, hi ? 6 : 3, 1, fdir);
  patch(fm, 1.24, 1.38, -.95, .95, -.95, .95, 'truckDust', .010, hi ? 6 : 3, 1, fdir);
  patch(fm, 1.24, 1.32, -.92, .92, -.92, .92, 'truckGrime', .014, hi ? 6 : 3, 1, fdir);
  for (const [cx, cy2, rx, ry, sd, mat, o] of [
   [-.76, 1.31, .09, .042, 2.1, 'truckRust', .016], [.72, 1.30, .08, .038, 3.7, 'deltaRust', .016],
   [-.22, 1.36, .10, .032, 4.9, 'truckGrime', .016], [.31, 1.35, .09, .030, 6.2, 'truckRust', .016]
  ]) splat(fm, cx, cy2, rx, ry, sd, mat, o, fdir);
  // Forehead above windshield (y 2.08..2.21) + drip streaks to gasket
  patch(fm, 2.08, 2.21, -.90, .90, -.82, .82, 'cargoGrime', .010, hi ? 6 : 3, 1, fdir);
  patch(fm, 2.08, 2.16, -.88, .88, -.84, .84, 'truckGrime', .014, hi ? 6 : 3, 1, fdir);
  for (const [u, len, sd] of [[-.72, .11, 1], [-.38, .09, 2], [.06, .10, 3], [.44, .11, 4], [.70, .095, 5]]) {
   strip(fm, [u, 2.205], [u + (sd % 2 ? .012 : -.012), 2.205 - len], .028, 'cargoStreak', .015, fdir);
  }
  // Windshield dust outside wiper sweep (stay strictly inside glass edges at o = .028)
  poly(fm, [[-.875, 2.035], [-.38, 2.035], [-.66, 1.88], [-.895, 1.76]], 'deltaGlassDust', .028, fdir);
  poly(fm, [[.875, 2.035], [.38, 2.035], [.66, 1.88], [.895, 1.76]], 'deltaGlassDust', .028, fdir);
  patch(fm, 1.41, 1.455, -.92, .92, -.915, .915, 'deltaGlassDust', .028, hi ? 6 : 3, 1, fdir);
  // Subtle dust smudge on outer lower corners of headlamps (clear of LED white DRL strip)
  for (const s of [-1, 1]) {
   poly(fm, [[s * .84, .965], [s * .955, .965], [s * .955, 1.035], [s * .88, 1.005]], 'truckDust', .034, fdir);
  }

  // --- Cab Sides: wheel-arch-safe splash waves, splats, rust seams, rusted arch lip, rain streaks ---
  for (const s of [-1, 1]) {
   const sdir = [s, 0, 0];
   const sm = (t, y, o) => { const tc = clamp(t, .01, .99); return side(s, tc, Math.max(y, arch(tc) + .012), o); };
   const nt = hi ? 16 : 6;
   for (let i = 0; i < nt; i++) {
    const ta = mix(.01, .99, i / nt), tb = mix(.01, .99, (i + 1) / nt), tm = (ta + tb) / 2;
    const behindArch = Math.exp(-(((tm - .08) / .16) ** 2)) * .28;
    const wave = .05 * Math.sin(tm * 13 + s * 1.4) + .03 * Math.cos(tm * 23);
    const yDust = 1.02 + behindArch + wave;
    const yGrime = .88 + behindArch * .80 + wave * .7;
    const yMud = .72 + behindArch * .65 + wave * .5;
    add([sm(ta, .45, .007), sm(tb, .45, .007), sm(tb, yDust, .007), sm(ta, yDust, .007)], 'truckDust', sdir);
    add([sm(ta, .45, .011), sm(tb, .45, .011), sm(tb, yGrime, .011), sm(ta, yGrime, .011)], 'truckGrime', sdir);
    add([sm(ta, .45, .014), sm(tb, .45, .014), sm(tb, yMud, .014), sm(ta, yMud, .014)], 'deltaMud', sdir);
   }
   // Organic mud & dark-mud splats placed clear of wheel-well opening (arch spans roughly t = .03.. .57)
   for (const [tc, yc, rx, ry, sd, mat, o] of [
    [.06, .88, .055, .095, 1.3 + s, 'deltaMud', .015], [.08, .72, .050, .078, 2.5 + s, 'deltaMudDark', .017],
    [.05, 1.08, .048, .075, 3.1 + s, 'deltaMud', .015], [.12, .96, .062, .062, 4.4 + s, 'deltaMudDark', .017],
    [.24, .92, .075, .052, 5.2 + s, 'deltaMud', .015], [.38, .94, .080, .048, 6.0 + s, 'deltaMud', .015],
    [.50, .90, .068, .048, 7.1 + s, 'deltaMudDark', .017], [.68, .58, .095, .072, 8.3 + s, 'deltaMud', .015],
    [.82, .64, .105, .082, 9.2 + s, 'deltaMudDark', .017], [.75, .82, .088, .055, 10.4 + s, 'deltaMud', .015],
    [.90, .74, .072, .068, 11.1 + s, 'deltaMud', .015], [.94, .56, .055, .058, 12.2 + s, 'deltaMudDark', .017],
    [.07, 1.24, .042, .068, 13.0 + s, 'truckRust', .016], [.07, .82, .036, .082, 14.1 + s, 'deltaRust', .016],
    [.93, 1.05, .036, .072, 15.2 + s, 'truckRust', .016], [.64, .50, .072, .034, 16.0 + s, 'deltaRust', .016]
   ]) splat(sm, tc, yc, rx, ry, sd, mat, o, sdir);
   // Rusted fender arch lip arcs on top of black lip (black lip max offset is .020)
   for (const [a0, a1] of [[.08, .36], [.64, .90]]) {
    grid((u, t) => {
     const a = mix(a0, a1, u) * PI, rA = ar + mix(.006, .042, t);
     const z = frontAxle + rA * Math.cos(a), y = cy + rA * Math.sin(a);
     return side(s, tf(z, y), y, .023);
    }, hi ? 7 : 3, 1, 'truckRust', sdir);
   }
   // Vertical rain-drip streaks from upper drip rail, mirror mounts & dipped window corner
   for (const [t0, y0, len] of [[.18, 2.18, .22], [.42, 2.18, .20], [.68, 2.18, .24], [.86, 2.18, .18]]) {
    strip(sm, [t0, y0], [t0, y0 - len], .024, 'cargoStreak', .009, sdir);
   }
   strip(sm, [.91, 1.44], [.91, 1.06], .026, 'cargoStreak', .009, sdir);
   strip(sm, [.85, 1.24], [.85, .86], .026, 'cargoStreak', .009, sdir);

   // --- Cab Front & Rear Corners: wrap dust, grime, mud & soot seamlessly ---
   const cf = (u, y, o) => corner(s, true, u, y, o);
   const cr = (u, y, o) => corner(s, false, u, y, o);
   patch(cf, .46, 1.22, .0, 1.0, .0, 1.0, 'truckDust', .008, hi ? 5 : 2, 2, [s, 0, 1]);
   patch(cf, .46, .92, .0, 1.0, .0, 1.0, 'truckGrime', .013, hi ? 5 : 2, 2, [s, 0, 1]);
   splat(cf, .45, .62, .32, .095, 1.7 + s, 'deltaMud', .016, [s, 0, 1]);
   splat(cf, .62, .76, .24, .068, 2.9 + s, 'deltaMudDark', .016, [s, 0, 1]);
   splat(cf, .32, 1.04, .18, .052, 4.1 + s, 'truckRust', .016, [s, 0, 1]);
   patch(cr, .46, 1.48, .0, 1.0, .0, 1.0, 'cargoGrime', .008, hi ? 4 : 2, 2, [s, 0, -1]);
   patch(cr, .46, 1.02, .0, 1.0, .0, 1.0, 'truckGrime', .012, hi ? 4 : 2, 2, [s, 0, -1]);
   splat(cr, .50, .64, .30, .092, 5.3 + s, 'deltaMud', .015, [s, 0, -1]);
  }

  // --- Roof Wind Deflector: tunnel soot band, bug grime, broad wash & wind-swept streaks ---
  const deflPt = (u, t) => {
   const sgn = mix(-1, 1, u), w = mix(.82, 1.03, t ** .75);
   const y = mix(2.22, H - .015, Math.sin(t * PI / 2)) + .02 * (1 - sgn * sgn);
   const z = mix(2.86, 1.44, t);
   return [sgn * w, y, z];
  };
  const dNu = hi ? 12 : 4;
  grid((u, t) => { const p = deflPt(u, mix(0, .88, t)); return [p[0], p[1] + .004, p[2] + .004]; }, dNu, 3, 'cargoGrime', [0, 1, 1]);
  grid((u, t) => { const p = deflPt(u, mix(0, .42, t)); return [p[0], p[1] + .007, p[2] + .007]; }, dNu, 2, 'truckGrime', [0, 1, 1]);
  grid((u, t) => { const p = deflPt(u, mix(0, .22, t)); return [p[0], p[1] + .011, p[2] + .011]; }, dNu, 1, 'truckSoot', [0, 1, 1]);
  for (const us of [.14, .32, .50, .68, .86]) {
   grid((u, t) => {
    const p = deflPt(clamp(us + mix(-.028, .028, u), 0, 1), mix(.04, .92, t));
    return [p[0], p[1] + .013, p[2] + .013];
   }, 1, hi ? 5 : 2, 'cargoStreak', [0, 1, 1]);
  }
  for (const s of [-1, 1]) {
   const dNv = hi ? 6 : 3;
   const sidePts = Array.from({ length: dNv + 1 }, (_, j) => deflPt(s > 0 ? 1 : 0, j / dNv));
   for (let j = 0; j < dNv; j++) {
    const a = sidePts[j], c = sidePts[j + 1];
    add([[a[0] + s * .006, 2.22, a[2]], [c[0] + s * .006, 2.22, c[2]], [c[0] + s * .006, mix(2.22, c[1], .85), c[2]], [a[0] + s * .006, mix(2.22, a[1], .85), a[2]]], j < 2 ? 'truckSoot' : 'truckGrime', [s, 0, 0]);
   }
  }

  // --- Cargo Box Sides: 4-tier wheel-kick spray, organic mud splats, rain drips & rail grime ---
  const onDoor = (s, z) => s > 0 && z > -.13 && z < .93;
  const xBase = (s, z) => s * (B + (onDoor(s, z) ? .019 : .012));
  const yLo = yBot + .066, yHi = yTop - .066;
  const nz = hi ? 28 : 12;
  for (const s of [-1, 1]) {
   const sdir = [s, 0, 0];
   for (let i = 0; i < nz; i++) {
    const za = mix(zR + .06, zF - .06, i / nz), zb = mix(zR + .06, zF - .06, (i + 1) / nz), zm = (za + zb) / 2;
    const wheelKick = Math.exp(-(((zm + 2.35) / 1.05) ** 2)) * .36 + Math.exp(-(((zm + 1.65) / .85) ** 2)) * .22 + Math.exp(-(((zm - 1.15) / .65) ** 2)) * .16;
    const wave = .055 * Math.sin(zm * 3.1 + s * 1.2) + .035 * Math.cos(zm * 6.4 - s);
    const h1 = Math.min(yHi - .18, yLo + .48 + wheelKick * 1.15 + wave);
    const h2 = yLo + .34 + wheelKick * .90 + wave * .8;
    const h3 = yLo + .20 + wheelKick * .68 + wave * .6;
    const h4 = yLo + .10 + wheelKick * .46 + wave * .4;
    const mx1 = s * (B + ((onDoor(s, za) || onDoor(s, zb) || onDoor(s, zm)) ? .019 : .012));
    add([[mx1, yLo, za], [mx1, yLo, zb], [mx1, h1, zb], [mx1, h1, za]], 'cargoGrime', sdir);
    add([[mx1 + s * .003, yLo, za], [mx1 + s * .003, yLo, zb], [mx1 + s * .003, h2, zb], [mx1 + s * .003, h2, za]], 'truckDust', sdir);
    add([[mx1 + s * .006, yLo, za], [mx1 + s * .006, yLo, zb], [mx1 + s * .006, h3, zb], [mx1 + s * .006, h3, za]], 'truckGrime', sdir);
    const xMud = s * (B + .022 + (i % 2 ? .002 : 0));
    add([[xMud, yLo, za], [xMud, yLo, zb], [xMud, h4, zb], [xMud, h4, za]], i % 3 === 0 ? 'deltaMudDark' : 'deltaMud', sdir);
   }
   // Organic mud, dark-mud, grime & rust splats sprayed onto box sides (sits cleanly over ribs & side door)
   const sideSplats = [
    [-3.18, 1.16, .18, .12, 1.1, 'deltaMudDark', .027], [-2.85, 1.42, .22, .16, 2.3, 'deltaMud', .025],
    [-2.52, 1.62, .17, .12, 3.5, 'truckGrime', .025], [-2.42, 1.24, .21, .14, 4.1, 'deltaMudDark', .027],
    [-2.05, 1.48, .19, .15, 5.4, 'deltaMud', .025], [-1.72, 1.28, .20, .12, 6.2, 'deltaMudDark', .027],
    [-1.42, 1.56, .14, .11, 7.0, 'truckGrime', .025], [-1.15, 1.18, .18, .10, 8.3, 'deltaMud', .025],
    [-.68, 1.14, .15, .09, 9.1, 'truckGrime', .025], [-.28, 1.20, .13, .08, 10.4, 'deltaMud', .025],
    [.22, 1.18, .18, .11, 11.2, 'deltaMud', .025], [.64, 1.26, .15, .10, 12.1, 'truckGrime', .025],
    [1.08, 1.32, .19, .14, 13.3, 'deltaMud', .025], [1.24, 1.08, .15, .09, 14.2, 'deltaMudDark', .027],
    [-3.22, 1.02, .11, .06, 15.0, 'truckRust', .027], [-.02, 1.48, .09, .08, 16.1, 'truckRust', .027]
   ];
   for (const [zc, yc, rz, ry, sd, mat, off] of sideSplats) {
    const px = s * (B + off);
    splat((z, y) => [px, y, z], zc, yc, rz, ry, sd + s, mat, 0, sdir, hi ? 10 : 6);
   }
   // Upper soot band right below top aluminum rail + 15 tapered vertical rain-drip streaks
   const nuTop = hi ? 10 : 4;
   for (let i = 0; i < nuTop; i++) {
    const za = mix(zR + .06, zF - .06, i / nuTop), zb = mix(zR + .06, zF - .06, (i + 1) / nuTop);
    const xm = s * (B + ((onDoor(s, za) || onDoor(s, zb) || onDoor(s, (za + zb) / 2)) ? .019 : .012)) + s * .003;
    add([[xm, yHi - .14, za], [xm, yHi - .14, zb], [xm, yHi, zb], [xm, yHi, za]], i % 2 ? 'truckGrime' : 'cargoGrime', sdir);
   }
   for (let k = 0; k < 15; k++) {
    const z = mix(zR + .22, zF - .22, k / 14);
    const len = .40 + ((k * 43 + (s > 0 ? 7 : 3)) % 10) * .083;
    const w = .055 + ((k * 17) % 5) * .018;
    const xs = xBase(s, z) + s * .004;
    add([[xs, yHi, z - w], [xs, yHi, z + w], [xs, yHi - len, z + w * .38], [xs, yHi - len, z - w * .38]], k % 3 === 0 ? 'truckGrime' : 'cargoStreak', sdir);
   }
   // Bottom rub rail & rear vertical corner post mud/rust patches
   const xRail = s * (B + .043);
   for (const [z0, z1, mat] of [[-3.25, -2.55, 'deltaMudDark'], [-2.20, -1.35, 'truckGrime'], [-.95, -.25, 'truckRust'], [.18, .92, 'deltaMudDark'], [1.05, 1.38, 'truckGrime']]) {
    add([[xRail, yBot - .015, z0], [xRail, yBot - .015, z1], [xRail, yBot + .062, z1], [xRail, yBot + .062, z0]], mat, sdir);
   }
   const xPost = s * (B + .038);
   add([[xPost, yBot, zR - .01], [xPost, yBot, zR + .048], [xPost, yBot + .82, zR + .048], [xPost, yBot + .82, zR - .01]], 'deltaMudDark', sdir);
   add([[xPost, yBot + 1.25, zR - .01], [xPost, yBot + 1.25, zR + .048], [xPost, yBot + 1.65, zR + .048], [xPost, yBot + 1.65, zR - .01]], 'truckRust', sdir);
  }

  // --- Cargo Box Front Wall & Roof ---
  add([[-B + .06, .95, zF + .005], [B - .06, .95, zF + .005], [B - .06, 2.25, zF + .005], [-B + .06, 2.25, zF + .005]], 'cargoGrime', fdir);
  add([[-B + .06, .95, zF + .008], [B - .06, .95, zF + .008], [B - .06, 1.48, zF + .008], [-B + .06, 1.48, zF + .008]], 'truckGrime', fdir);
  // Soot halo around front-top reefer unit
  add([[-.60, 2.26, zF + .285], [.60, 2.26, zF + .285], [.60, 2.61, zF + .285], [-.60, 2.61, zF + .285]], 'truckGrime', fdir);
  add([[-.48, 2.28, zF + .288], [.48, 2.28, zF + .288], [.48, 2.34, zF + .288], [-.48, 2.34, zF + .288]], 'truckSoot', fdir);
  // Roof pooled grime bands, tunnel soot edges & organic dust/grime patches
  const yRoof = yTop + .005, udir = [0, 1, 0];
  add([[-B + .08, yRoof, zR + .08], [-B + .34, yRoof, zR + .08], [-B + .34, yRoof, zF - .08], [-B + .08, yRoof, zF - .08]], 'truckSoot', udir);
  add([[B - .34, yRoof, zR + .08], [B - .08, yRoof, zR + .08], [B - .08, yRoof, zF - .08], [B - .34, yRoof, zF - .08]], 'truckSoot', udir);
  add([[-B + .10, yRoof + .001, zR + .08], [B - .10, yRoof + .001, zR + .08], [B - .10, yRoof + .001, zR + .72], [-B + .10, yRoof + .001, zR + .72]], 'truckSoot', udir);
  add([[-.42, yRoof + .001, zR + .55], [.38, yRoof + .001, zR + .55], [.38, yRoof + .001, zF - .25], [-.42, yRoof + .001, zF - .25]], 'truckGrime', udir);
  for (const [xc, zc, rx, rz, sd, mat] of [
   [-.36, -1.95, .42, .65, 1.2, 'deltaDust'], [.32, -1.10, .38, .55, 2.4, 'truckGrime'],
   [-.22, .35, .46, .52, 3.8, 'truckGrime'], [.40, .82, .32, .40, 4.9, 'deltaDust'],
   [.05, -2.55, .48, .38, 6.1, 'cargoStreak']
  ]) splat((x, z) => [x, yRoof + .003, z], xc, zc, rx, rz, sd, mat, 0, udir, hi ? 10 : 6);

  // --- Rear Double Cargo Doors (keep zR - .005 .. zR - .013 so rods at zR - .015.. -.048 stay crisp) ---
  add([[-B + .05, 1.32, zR - .005], [B - .05, 1.32, zR - .005], [B - .05, 2.38, zR - .005], [-B + .05, 2.38, zR - .005]], 'cargoGrime', rdir);
  add([[-B + .05, 1.32, zR - .008], [B - .05, 1.32, zR - .008], [B - .05, 1.98, zR - .008], [-B + .05, 1.98, zR - .008]], 'truckGrime', rdir);
  add([[-B + .06, 1.32, zR - .011], [B - .06, 1.32, zR - .011], [B - .06, 1.62, zR - .011], [-B + .06, 1.62, zR - .011]], 'truckSoot', rdir);
  // Top roof-edge soot & 9 vertical rain-drip streaks
  add([[-B + .05, yTop - .22, zR - .008], [B - .05, yTop - .22, zR - .008], [B - .05, yTop - .06, zR - .008], [-B + .05, yTop - .06, zR - .008]], 'truckSoot', rdir);
  for (let k = 0; k < 9; k++) {
   const x = mix(-B + .18, B - .18, k / 8);
   const len = .45 + ((k * 29) % 7) * .083;
   const w = .045 + (k % 3) * .014;
   add([[x - w, yTop - .06, zR - .010], [x + w, yTop - .06, zR - .010], [x + w * .38, yTop - .06 - len, zR - .010], [x - w * .38, yTop - .06 - len, zR - .010]], k % 2 ? 'cargoStreak' : 'truckGrime', rdir);
  }
  // Organic mud/soot splats across rear doors
  for (const [xc, yc, rx, ry, sd, mat] of [
   [-.78, 1.56, .18, .16, 1.3, 'deltaMud'], [-.44, 1.78, .15, .14, 2.7, 'truckSoot'],
   [-.12, 1.48, .16, .13, 3.9, 'deltaMud'], [.42, 1.64, .18, .15, 5.1, 'deltaMud'],
   [.80, 1.88, .14, .14, 6.2, 'truckSoot'], [.16, 2.12, .20, .14, 7.4, 'truckGrime'],
   [-.56, 2.18, .16, .12, 8.6, 'truckGrime']
  ]) splat((x, y) => [x, y, zR - .012], xc, yc, rx, ry, sd, mat, 0, rdir, hi ? 10 : 6);
  // Vertical rust bleed streaks beneath all 6 rear door hinges
  for (const s of [-1, 1]) {
   const hx = s * (B - .07);
   for (const hy of [1.18, 1.80, 2.38]) {
    if (hy > 1.34) add([[hx - .022, hy - .03, zR - .012], [hx + .022, hy - .03, zR - .012], [hx + .009, hy - .26, zR - .012], [hx - .009, hy - .26, zR - .012]], 'truckRust', rdir);
   }
  }

  // --- Folded Hydraulic Liftgate (outer face z = zR - .095, warning strip y .56.. .62 at -.105) ---
  add([[-B + .05, .63, zR - .099], [B - .05, .63, zR - .099], [B - .05, 1.30, zR - .099], [-B + .05, 1.30, zR - .099]], 'truckGrime', rdir);
  add([[-B + .05, .63, zR - .101], [B - .05, .63, zR - .101], [B - .05, 1.04, zR - .101], [-B + .05, 1.04, zR - .101]], 'deltaMud', rdir);
  add([[-B + .06, .63, zR - .103], [B - .06, .63, zR - .103], [B - .06, .86, zR - .103], [-B + .06, .86, zR - .103]], 'deltaMudDark', rdir);
  for (const [xc, yc, rx, ry, sd, mat] of [
   [-.76, .92, .16, .14, 1.4, 'deltaMudDark'], [-.34, .78, .18, .12, 2.8, 'truckRust'],
   [.18, .96, .20, .14, 3.6, 'deltaMudDark'], [.66, .84, .18, .15, 4.9, 'deltaRust'],
   [-.54, 1.18, .15, .10, 5.7, 'deltaMud'], [.48, 1.20, .14, .09, 6.5, 'truckRust']
  ]) splat((x, y) => [x, y, zR - .104], xc, yc, rx, ry, sd, mat, 0, rdir, hi ? 10 : 6);
  // Light mud flecks dirtying the outer ends of the red/white reflective warning strip
  for (const s of [-1, 1]) {
   splat((x, y) => [x, y, zR - .108], s * .84, .59, .14, .036, 7.1 + s, 'deltaMudDark', 0, rdir, 8);
  }

  // --- Rear Taillight Bar: mud & rust smears clear of lamps (|x| .54.. .98) & plate (|x| <= .26) ---
  for (const [x0, x1, y0, y1, mat] of [
   [-.52, -.28, .35, .51, 'deltaMud'], [.28, .52, .35, .51, 'deltaMud'],
   [-B + .065, -.985, .35, .51, 'truckRust'], [.985, B - .065, .35, .51, 'truckRust'],
   [-B + .07, B - .07, .342, .368, 'deltaMudDark']
  ]) add([[x0, y0, zR - .064], [x1, y0, zR - .064], [x1, y1, zR - .064], [x0, y1, zR - .064]], mat, rdir);
 });

 return { faces: b.faces, precision: 'FUSO CANTER 5T', construction: 'canter-5t-box', axles, bt: 1.25, R, plateFront: .59, plateRear: .44 };
}
