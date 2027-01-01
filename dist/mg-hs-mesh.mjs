// Dedicated original MG HS (Taiwan Trophy package) 3D geometry.
// Signature features: smoked "Digital Flames" vertical waterfall grille, octagonal MG emblem,
// sharp "Track-Eye" LED headlamps & dual-blade LED taillights, Trophy gloss-black trim,
// smoked roof rails, panoramic roof, red sport brake calipers, and dual chrome exhaust outlets.
const PI = Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function interp(rows, t) {
 let i = 0; while (i < rows.length - 2 && t > rows[i + 1][0]) i++;
 const a = rows[i], b = rows[i + 1], p = rows[Math.max(i - 1, 0)], q = rows[Math.min(i + 2, rows.length - 1)];
 const h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), s = (x, y) => (x * y > 0 ? (2 * x * y) / (x + y) : 0);
 return a.slice(1).map((v, k) => {
  k++;
  const d = (b[k] - v) / h, m = s((v - p[k]) / Math.max(1e-6, a[0] - p[0]), d), n = s(d, (q[k] - b[k]) / Math.max(1e-6, q[0] - b[0]));
  return clamp((2 * u ** 3 - 3 * u * u + 1) * v + (u ** 3 - 2 * u * u + u) * h * m + (-2 * u ** 3 + 3 * u * u) * b[k] + (u ** 3 - u * u) * h * n, Math.min(v, b[k]), Math.max(v, b[k]));
 });
}

export function mgHsMesh(v, d, detail, b) {
 const hi = !!detail, ultra = detail === 'ultra', R = d.tire, cy = R + .004, B = d.width / 2;
 const F = d.length / 2 - d.frontOverhang, axles = [F - d.wheelbase, F];
 const nx = ultra ? 60 : hi ? 17 : 7, ny = ultra ? 40 : hi ? 9 : 4, nt = ultra ? 120 : hi ? 23 : 9, ns = ultra ? 36 : hi ? 6 : 3;
 const cn = ultra ? 68 : hi ? 16 : 7, ch = ultra ? 46 : hi ? 10 : 5, ce = ultra ? 40 : hi ? 11 : 4, ccn = ultra ? 14 : hi ? 4 : 2;
 let part = '', fascia = null;
 const group = (name, fn, side = null) => { part = name; fascia = side; fn(); fascia = null; };
 const add = (p, m, dir = null) => {
  if (dir) {
   const a = p[0], x = p[1].map((n, i) => n - a[i]), y = p[2].map((n, i) => n - a[i]);
   if ((x[1] * y[2] - x[2] * y[1]) * dir[0] + (x[2] * y[0] - x[0] * y[2]) * dir[1] + (x[0] * y[1] - x[1] * y[0]) * dir[2] < 0) p.reverse();
  }
  const n = b.faces.length; b.add(p, m, true);
  if (b.faces.length > n) { const f = b.faces.at(-1); f.part = part; if (fascia) f.fascia = fascia; }
 };
 const grid = (fn, nu, nv, m, dir) => {
  let prev;
  for (let j = 0; j <= nv; j++) {
   const row = Array.from({ length: nu + 1 }, (_, i) => fn(i / nu, j / nv));
   if (prev) for (let i = 0; i < nu; i++) add([prev[i], prev[i + 1], row[i + 1], row[i]], m, dir);
   prev = row;
  }
 };
 const skin = (front, u, y, o = 0) => {
  const [w, z, round] = interp(front ? d.nose : d.rear, y), s = front ? 1 : -1;
  // Predatory forward-leaning upper nose & sculpted corner air-curtain cheeks.
  const prow = front ? .018 * Math.exp(-(((y - .74) / .20) ** 2)) * (1 - u * u) : 0;
  const cheek = front ? .022 * Math.exp(-(((y - .52) / .15) ** 2)) * Math.pow(Math.abs(u), 3.6) : 0;
  return [u * w, y, z + s * (prow - round * Math.pow(Math.abs(u), 3.0) - cheek + o)];
 };
 const fm = (u, y, o) => skin(true, u, y, o), rm = (u, y, o) => skin(false, u, y, o);
 const shoulder = t => interp(d.body, t), belt = t => shoulder(t)[0];
 const side = (s, t, y, o = 0) => {
  t = clamp(t, 0, 1);
  const a = clamp((y - .205) / (belt(t) - .205), 0, 1);
  const r = rm(1, mix(.205, 1.155, a)), f = fm(1, mix(.205, 1.075, a)), z = mix(r[2], f[2], t);
  const edge = mix(r[0], f[0], t), delta = shoulder(t)[1] - mix(.874, .860, t), fade = Math.sin(t * PI) ** .4;
  // Muscular MG HS double-shoulder haunch & sculpted lower door sweep.
  const doorDip = -.046 * Math.exp(-(((t - .48) / .27) ** 2)) * Math.exp(-(((a - .44) / .30) ** 2));
  const rearHaunch = .024 * Math.exp(-(((a - .74) / .18) ** 2)) * Math.exp(-(((t - .19) / .14) ** 2));
  const frontFlare = .016 * Math.exp(-(((a - .72) / .18) ** 2)) * Math.exp(-(((t - .81) / .12) ** 2));
  const lower = -.042 * Math.exp(-(((a - .10) / .15) ** 2));
  const crease = .011 * Math.exp(-(((a - .86) / .055) ** 2));
  return [s * (Math.min(B, edge + delta + fade * (doorDip + rearHaunch + frontFlare + lower + crease)) + o), y, z];
 };
 const hood = (t, u, o = 0) => {
  t = clamp(t, 0, 1); u = clamp(u, -1, 1);
  const y = belt(t), w = side(1, t, y)[0], a = rm(u, 1.155), f = fm(u, 1.075);
  const crown = (.030 + .018 * Math.exp(-(((t - .82) / .20) ** 2))) * (1 - u * u) * Math.sin(PI * t) ** .5;
  // Sporty twin hood power ridges converging forward toward the grille.
  const ridge = .016 * Math.exp(-(((Math.abs(u) - mix(.56, .34, Math.max(0, (t - .62) / .38))) / .12) ** 2)) * Math.max(0, (t - .60) / .40);
  return [u * w, y + crown + ridge + o, mix(a[2], f[2], t)];
 };
 const ar = R + .042;
 const arch = t => {
  const dist = y => Math.min(...axles.map(z => Math.hypot(side(1, t, y)[2] - z, y - cy)));
  if (dist(cy) >= ar) return .205;
  let l = cy, h = belt(t) - .025;
  for (let i = 0; i < 13; i++) { const m = (l + h) / 2; if (dist(m) < ar) l = m; else h = m; }
  return (l + h) / 2;
 };
 const coord = (t, y) => side(1, t, y)[2];
 const tsFor = (z, y) => clamp((z - coord(0, y)) / (coord(1, y) - coord(0, y)), 0, 1);
 const polygon = (map, pts, mat, o, sub = hi ? 2 : 1, dir = null) => {
  if (!hi) sub = 1;
  if (sub === 1) { add(pts.map(p => map(...p, o)), mat, dir); return; }
  const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
  for (let k = 0; k < pts.length; k++) {
   const a = pts[k], z = pts[(k + 1) % pts.length];
   const p = (i, j) => map(c[0] + (a[0] - c[0]) * i / sub + (z[0] - c[0]) * j / sub, c[1] + (a[1] - c[1]) * i / sub + (z[1] - c[1]) * j / sub, o);
   for (let i = 0; i < sub; i++) for (let j = 0; j < sub - i; j++) {
    add([p(i, j), p(i + 1, j), p(i, j + 1)], mat, dir);
    if (i + j < sub - 1) add([p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], mat, dir);
   }
  }
 };
 const strip = (map, pts, width, mat, o, dir = null) => {
  for (let i = 1; i < pts.length; i++) {
   const a = pts[i - 1], c = pts[i], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1;
   const n = [-dy / l * width / 2, dx / l * width / 2], steps = Math.max(1, Math.ceil(l * (hi ? 9 : 3)));
   let prev;
   for (let j = 0; j <= steps; j++) {
    const t = j / steps, x = mix(a[0], c[0], t), y = mix(a[1], c[1], t);
    const row = [map(x + n[0], y + n[1], o), map(x - n[0], y - n[1], o)];
    if (prev) add([prev[0], row[0], row[1], prev[1]], mat, dir);
    prev = row;
   }
  }
 };
 const inset = (p, k) => {
  const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]);
  return p.map(q => [mix(c[0], q[0], k), mix(c[1], q[1], k)]);
 };
 const ellipse = (x, y, rx, ry, n) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(i * 2 * PI / n), y + ry * Math.sin(i * 2 * PI / n)]);
 const octagon = (x, y, rx, ry) => Array.from({ length: 8 }, (_, i) => {
  const a = (i + 0.5) * PI / 4;
  return [x + rx * Math.cos(a), y + ry * Math.sin(a)];
 });

 // =========================================================================
 // 1. BODY SHELL, WHEEL ARCHES & TROPHY BLACK CLADDING
 // =========================================================================
 group('mghs-body-shell', () => {
  for (const front of [true, false]) grid((u, t) => skin(front, mix(-1, 1, u), mix(.205, front ? 1.075 : 1.155, t)), nx, ny, 'paint', [0, 0, front ? 1 : -1]);
  for (const s of [-1, 1]) {
   const ts = new Set(Array.from({ length: nt + 1 }, (_, i) => i / nt)), n = ultra ? 32 : hi ? 11 : 4;
   for (const z of axles) for (let i = 0; i <= n; i++) { const a = PI * i / n, y = cy + ar * Math.sin(a); ts.add(tsFor(z + ar * Math.cos(a), y)); }
   let prev;
   for (const t of [...ts].sort((a, b) => a - b)) {
    const y = arch(t), row = Array.from({ length: ns + 1 }, (_, i) => side(s, t, mix(y, belt(t), i / ns)));
    if (prev) for (let j = 0; j < ns; j++) add([prev[j], row[j], row[j + 1], prev[j + 1]], 'paint', [s, 0, 0]);
    prev = row;
   }
   // Black wheel-arch cladding & inner wells
   for (const z of axles) {
    grid((u, t) => { const a = u * PI, zz = z + ar * Math.cos(a), y = cy + ar * Math.sin(a), p = side(s, tsFor(zz, y), y); return [s * mix(Math.abs(p[0]) - .18, Math.abs(p[0]), t), y, zz]; }, hi ? 22 : 8, 1, 'underbody', [s, 0, 0]);
    grid((u, t) => { const a = u * PI, r = ar + mix(.005, .052, t), zz = z + r * Math.cos(a), y = cy + r * Math.sin(a); return side(s, tsFor(zz, y), y, .012 + .009 * Math.sin(PI * t)); }, hi ? 26 : 9, hi ? 2 : 1, 'mgGlossBlack', [s, 0, 0]);
   }
   // Trophy sport side skirt cladding + silver/dark lower accent strip
   const t0 = tsFor(axles[0] + ar + .03, .26), t1 = tsFor(axles[1] - ar - .03, .26);
   grid((u, t) => side(s, mix(t0, t1, u), mix(.205, .33, t), .015), hi ? 14 : 4, 2, 'mgGlossBlack', [s, 0, 0]);
   grid((u, t) => side(s, mix(t0 + .03, t1 - .03, u), mix(.245, .282, t), .022), hi ? 10 : 3, 1, 'crossSkid', [s, 0, 0]);
   // Door seams & flush body-colored handles
   const sm = (t, y, o) => side(s, t, y, o);
   for (const t of [.32, .56, .76]) strip(sm, [[t, .34], [t, belt(t) - .02]], .005, 'crvSeam', .006, [s, 0, 0]);
   for (const t of [.41, .64]) {
    const hy = belt(t) - .11;
    polygon(sm, [[t - .030, hy - .015], [t + .030, hy - .015], [t + .030, hy + .015], [t - .030, hy + .015]], 'paintHi', .018, 1, [s, 0, 0]);
   }
  }
  grid((u, t) => hood(t, mix(-1, 1, u)), nx, nt, 'paint', [0, 1, 0]);
  b.box(-B * .76, B * .76, .20, .23, -d.length / 2 + .24, d.length / 2 - .24, 'underbody');
 });

 // =========================================================================
 // 2. GREENHOUSE, TROPHY BLACK TRIM, PANORAMIC ROOF, SPOILER & ROOF RAILS
 // =========================================================================
 group('mghs-greenhouse', () => {
  const csec = y => interp(d.cabin, y), y0 = d.cabin[0][0], y1 = d.cabin.at(-1)[0];
  const cside = (s, u, y, o = 0) => { const [w, f, r, c] = csec(y); return [s * (w + o), y, mix(r + c, f - c, u)]; };
  const cend = (front, u, y, o = 0) => { const [w, f, r, c] = csec(y); return [u * (w - c), y, front ? f + .022 * (1 - u * u) + o : r - .022 * (1 - u * u) - o]; };
  const ccor = (s, front, a, y, o = 0) => { const [w, f, r, c] = csec(y), t = a * PI / 2; return [s * (w - c + (c + o) * Math.cos(t)), y, front ? f - c + (c + o) * Math.sin(t) : r + c - (c + o) * Math.sin(t)]; };

  for (const front of [true, false]) grid((u, t) => cend(front, mix(-1, 1, u), mix(y0, y1, t)), ce, ch, 'glass', [0, 0, front ? 1 : -1]);
  for (const s of [-1, 1]) {
   grid((u, t) => cside(s, u, mix(y0, y1, t)), cn, ch, 'glass', [s, 0, 0]);
   for (const front of [false, true]) grid((u, t) => ccor(s, front, u, mix(y0, y1, t)), ccn, ch, 'paint', [s, 0, front ? 1 : -1]);
   const cm = (u, y, o) => cside(s, u, y, o);
   // Gloss-black Trophy window surround (top arch + rising D-pillar kick + lower chrome/black belt trim)
   strip(cm, [[.04, y0 + .018], [.78, y0 + .014], [.96, y0 + .028]], .018, 'mgGlossBlack', .012, [s, 0, 0]);
   strip(cm, [[.05, y1 - .03], [.94, y1 - .03]], .024, 'mgGlossBlack', .012, [s, 0, 0]);
   // Sweeping painted D-pillar fin & blacked-out B/C pillars
   for (const [pu, pw] of d.pillars) {
    const pmat = pu < .15 || pu > .88 ? 'paint' : 'mgGlossBlack';
    polygon(cm, [[pu - pw, y0], [pu + pw, y0], [pu + pw * .85, y1 - .02], [pu - pw * .85, y1 - .02]], pmat, .013, 1, [s, 0, 0]);
   }
   // Gloss-black Trophy side mirrors with LED turn signal strip
   const mz = .72, my = 1.15, mx = s * (B - .03);
   b.box(Math.min(mx, mx + s * .17), Math.max(mx, mx + s * .17), my, my + .105, mz - .09, mz + .08, 'mgGlossBlack');
   b.box(Math.min(mx + s * .03, mx + s * .165), Math.max(mx + s * .03, mx + s * .165), my + .042, my + .060, mz + .075, mz + .088, 'ledWhite');
   b.box(Math.min(mx + s * .03, mx + s * .155), Math.max(mx + s * .03, mx + s * .155), my + .015, my + .090, mz - .095, mz - .088, 'mirror');
   // Integrated smoked Trophy roof rails
   for (let k = 0; k < (hi ? 10 : 4); k++) {
    const z0 = mix(-1.44, .14, k / (hi ? 10 : 4)), z1 = mix(-1.44, .14, (k + 1) / (hi ? 10 : 4));
    const x0 = s * .56, yR = y1 - .008;
    b.box(x0 - .024, x0 + .024, yR, yR + .034, z0, z1, 'mgGlossBlack', 'chromeDark');
   }
  }
  // Roof cap with large black panoramic glass sunroof + shark-fin antenna + sport rear spoiler
  const [rw, rf, rr] = csec(y1);
  grid((u, t) => [mix(-rw, rw, u), y1 + .012 * (1 - (2 * u - 1) ** 2), mix(rr, rf, t)], hi ? 12 : 4, hi ? 12 : 4, 'paint', [0, 1, 0]);
  grid((u, t) => [mix(-rw * .84, rw * .84, u), y1 + .016 * (1 - (2 * u - 1) ** 2) + .004, mix(rr + .26, rf - .10, t)], hi ? 10 : 4, hi ? 8 : 3, 'glassRoof', [0, 1, 0]);
  // Shark-fin antenna
  add([[0, y1 + .01, rr + .24], [0, y1 + .01, rr + .06], [0, y1 + .078, rr + .08]], 'mgGlossBlack', [1, 0, 0]);
  b.box(-.018, .018, y1 + .01, y1 + .055, rr + .06, rr + .22, 'mgGlossBlack');
  // Sport rear roof spoiler overhanging rear glass + LED 3rd brake light
  b.box(-rw * 1.12, rw * 1.12, y1 - .045, y1 + .015, rr - .22, rr + .06, 'paint', 'paintHi');
  b.box(-.18, .18, y1 - .042, y1 - .022, rr - .225, rr - .212, 'ledRed');
 });

 // =========================================================================
 // 3. FRONT FASCIA: DIGITAL FLAMES WATERFALL GRILLE, OCTAGON MG BADGE, TRACK-EYE LED
 // =========================================================================
 group('mghs-front-fascia', () => {
  const dir = [0, 0, 1];
  // Huge forward-leaning smoked hexagonal/inverted-trapezoid "Digital Flames" grille
  const grillePoly = [[-.56, .89], [.56, .89], [.66, .74], [.58, .44], [.44, .34], [-.44, .34], [-.58, .44], [-.66, .74]];
  polygon(fm, grillePoly, 'mgGlossBlack', .012, 2, dir);
  polygon(fm, inset(grillePoly, .93), 'mgGrille', .020, 2, dir);
  // 15 signature curved vertical waterfall slats ("直瀑式倒扣線條")
  const slats = hi ? 15 : 7;
  for (let i = 0; i < slats; i++) {
   const u = mix(-.52, .52, i / (slats - 1));
   const topY = .86 - .03 * u * u, botY = .37 + .05 * u * u;
   const uMid = u * 1.07; // slight outward/upward flame bow
   strip(fm, [[u * .94, botY], [uMid, mix(botY, topY, .55)], [u * .90, topY]], .012, 'chromeDark', .027, dir);
  }
  // Gloss-black lower splitter lip & central radar intake
  polygon(fm, [[-.78, .21], [.78, .21], [.84, .29], [-.84, .29]], 'mgGlossBlack', .016, 1, dir);
  polygon(fm, [[-.30, .23], [.30, .23], [.34, .30], [-.34, .30]], 'grille', .022, 1, dir);
  // Iconic Octagonal MG Emblem centered in upper grille
  polygon(fm, octagon(0, .74, .095, .078), 'chrome', .034, 1, dir);
  polygon(fm, octagon(0, .74, .074, .060), 'mgGlossBlack', .039, 1, dir);
  // Front license plate
  polygon(fm, [[-.26, .37], [.26, .37], [.26, .48], [-.26, .48]], 'plateFrame', .030, 1, dir);
  polygon(fm, [[-.24, .382], [.24, .382], [.24, .468], [-.24, .468]], 'plate', .035, 1, dir);

  // Left & Right "Track-Eye" LED Headlights + Vertical Fang Side Air Intakes
  for (const s of [-1, 1]) {
   const m = (u, y, o) => fm(s * u, y, o);
   // Sharp swept-back LED headlamp housing
   const lamp = [[.52, .85], [.88, .92], [.96, .97], [.93, 1.01], [.76, .97], [.49, .91]];
   polygon(m, lamp, 'crvLens', .016, 2, dir);
   // Dual LED DRL "Track-Eye" fang blades
   strip(m, [[.52, .875], [.74, .915], [.92, .965]], .015, 'ledWhite', .028, dir);
   strip(m, [[.55, .902], [.72, .938]], .011, 'ledWhite', .027, dir);
   // Dual projector LED modules inside housing
   polygon(m, ellipse(.68, .92, .042, .028, 10), 'head', .024, 1, dir);
   polygon(m, ellipse(.80, .945, .038, .025, 10), 'head', .024, 1, dir);
   // Aggressive vertical triangular/fang side air-curtain intake
   const duct = [[.66, .35], [.89, .39], [.92, .68], [.78, .66], [.71, .50]];
   polygon(m, duct, 'mgGlossBlack', .014, 1, dir);
   polygon(m, inset(duct, .74), 'grille', .022, 1, dir);
   // Subtle fog-lamp / accent blade inside side intake
   strip(m, [[.74, .42], [.86, .45]], .018, 'chromeDark', .028, dir);
  }
 }, 'front');

 // =========================================================================
 // 4. REAR FASCIA: 3D TRACK-EYE LED TAILLIGHTS, MG BADGE & DUAL CHROME EXHAUSTS
 // =========================================================================
 group('mghs-rear-fascia', () => {
  const dir = [0, 0, -1];
  // Gloss-black lower rear diffuser + satin-silver skid accent
  polygon(rm, [[-.86, .21], [.86, .21], [.90, .44], [-.90, .44]], 'mgGlossBlack', .014, 2, dir);
  polygon(rm, [[-.44, .23], [.44, .23], [.48, .35], [-.48, .35]], 'diffuser', .022, 1, dir);
  // License plate recess
  polygon(rm, [[-.26, .58], [.26, .58], [.26, .71], [-.26, .71]], 'plateFrame', .018, 1, dir);
  polygon(rm, [[-.24, .592], [.24, .592], [.24, .698], [-.24, .698]], 'plate', .024, 1, dir);
  // Centered octagonal MG badge on tailgate
  polygon(rm, octagon(0, .93, .078, .064), 'chrome', .024, 1, dir);
  polygon(rm, octagon(0, .93, .058, .048), 'mgGlossBlack', .028, 1, dir);

  for (const s of [-1, 1]) {
   const m = (u, y, o) => rm(s * u, y, o);
   // Wide sculpted 3D Track-Eye LED Taillights
   const tail = [[.32, .91], [.88, .92], [.95, .98], [.92, 1.06], [.64, 1.04], [.34, .98]];
   polygon(m, tail, 'tail', .018, 2, dir);
   // Dual boomerang/blade LED signatures inside taillight
   strip(m, [[.36, .955], [.66, .985], [.90, 1.015]], .018, 'ledRed', .028, dir);
   strip(m, [[.42, .925], [.72, .945], [.89, .965]], .014, 'ledRed', .027, dir);
   polygon(m, [[.36, .925], [.52, .930], [.52, .948], [.36, .945]], 'reverse', .025, 1, dir);
   // Vertical rear reflector / bumper vent garnish
   polygon(m, [[.72, .48], [.85, .50], [.87, .64], [.76, .62]], 'reflector', .018, 1, dir);
   // Dual Chrome Exhaust Outlets ("鍍鉻雙出尾管") integrated into rear diffuser
   const ex = [[.52, .265], [.74, .265], [.76, .345], [.54, .345]];
   polygon(m, ex, 'chrome', .026, 1, dir);
   polygon(m, inset(ex, .72), 'exhaust', .033, 1, dir);
  }
 }, 'rear');

 // =========================================================================
 // 5. 18" SMOKED 5-DOUBLE-SPOKE ALLOY WHEELS + RED SPORT BRAKE CALIPERS
 // =========================================================================
 group('mghs-wheels', () => {
  const nw = ultra ? 64 : hi ? 28 : 10, wh = d.tireWidth;
  for (const [i, z] of axles.entries()) for (const s of [-1, 1]) {
   const x = s * (i ? d.trackFront : d.trackRear) / 2;
   const pt = (a, r, o) => [x + s * o, cy + Math.cos(a) * r, z + Math.sin(a) * r];
   const rings = hi ? [[-wh * .52, .80], [-wh * .45, .94], [-wh * .30, 1], [wh * .30, 1], [wh * .45, .94], [wh * .52, .80]] : [[-wh * .50, .82], [-wh * .30, 1], [wh * .30, 1], [wh * .50, .82]];
   for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < nw; k++) {
    const [oa, ra] = rings[j], [ob, rb] = rings[j + 1], a = k * 2 * PI / nw, c = (k + 1) * 2 * PI / nw;
    add([pt(a, R * ra, oa), pt(c, R * ra, oa), pt(c, R * rb, ob), pt(a, R * rb, ob)], j === Math.floor((rings.length - 1) / 2) ? 'tread' : 'rubber');
   }
   const disc = (r, o, m) => add(Array.from({ length: nw }, (_, k) => pt(k * 2 * PI / nw, r, o)), m, [s, 0, 0]);
   disc(R * .80, -wh * .53, 'rubber');
   disc(R * .80, wh * .53, 'rubber');
   disc(R * .72, wh * .538, 'mgGlossBlack'); // smoked wheel barrel
   disc(R * .54, wh * .546, 'brakeDisc');    // steel brake rotor
   // Signature MG HS Red Sport Brake Caliper!
   const calA = i ? 0.55 : -0.55;
   add([pt(calA - .24, R * .38, wh * .552), pt(calA + .24, R * .38, wh * .552), pt(calA + .22, R * .57, wh * .552), pt(calA - .22, R * .57, wh * .552)], 'mgRedCaliper', [s, 0, 0]);
   // 5-Double-Spoke Smoked/Machined Trophy Alloy Spokes
   for (let k = 0; k < 5; k++) {
    const base = k * 2 * PI / 5;
    for (const off of [-.14, .14]) {
     const a = base + off;
     add([pt(a - .05, R * .16, wh * .562), pt(a + .05, R * .16, wh * .562), pt(a + .035, R * .70, wh * .562), pt(a - .035, R * .70, wh * .562)], 'chromeDark', [s, 0, 0]);
    }
   }
   // Outer machined rim lip & center cap
   for (let k = 0; k < nw; k++) {
    const a = k * 2 * PI / nw, c = (k + 1) * 2 * PI / nw;
    add([pt(a, R * .69, wh * .565), pt(c, R * .69, wh * .565), pt(c, R * .735, wh * .565), pt(a, R * .735, wh * .565)], 'rim', [s, 0, 0]);
   }
   disc(R * .17, wh * .572, 'mgGlossBlack');
   disc(R * .09, wh * .578, 'chrome');
  }
 });

 return { faces: b.faces, precision: 'MG HS', construction: d.construction, axles, bt: 1.11, R, plateFront: .425, plateRear: .645, badgeFront: .74, badgeRear: .93 };
}
