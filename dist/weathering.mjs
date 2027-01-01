// Deterministic 3D world-space weathering (mud, road grime, cargo wear/rust,
// dusty tires, and windshield wiper arcs) shared by the rasterizer and GLB export.
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

function hash3(ix, iy, iz) {
  let h = (ix * 374761393 + iy * 668265263 + iz * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
}

function noise3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3(ix, iy, iz), n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz), n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1), n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1), n111 = hash3(ix + 1, iy + 1, iz + 1);
  const nx00 = n000 + (n100 - n000) * ux, nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux, nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy, nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x, y, z) {
  return noise3(x, y, z) * 0.62 + noise3(x * 2.3 + 11.7, y * 2.3 + 5.1, z * 2.3 + 3.4) * 0.38;
}

// Suzuki Carry axle positions (metres, +Z forward)
const FRONT_AXLE = 1.4425;
const REAR_AXLE = -0.7625;

export function applyWeathering(r, g, b, wx, wy, wz, mat, part, dirtAmt) {
  if (!dirtAmt || dirtAmt <= 0.001) return [r, g, b];

  const nMacro = fbm3(wx * 2.6 + 1.3, wy * 3.1 + 0.7, wz * 2.4 + 2.1);
  const nFine = noise3(wx * 14.5 + 4.2, wy * 16.0 + 1.9, wz * 14.5 + 7.7);

  if (mat === 'glass') {
    let dust = (0.14 + 0.24 * nMacro) * dirtAmt;
    if (part === 'windshield') {
      const dL = Math.hypot(wx + 0.28, (wy - 1.22) * 1.05);
      const dR = Math.hypot(wx - 0.30, (wy - 1.22) * 1.05);
      const sweptL = (dL < 0.49 && wy > 1.24 && wx < 0.16) ? 1 : 0;
      const sweptR = (dR < 0.49 && wy > 1.24 && wx > -0.18) ? 1 : 0;
      const swept = Math.max(sweptL, sweptR);
      const edgeGrime = smoothstep(0.45, 0.78, Math.abs(wx)) + smoothstep(1.62, 1.76, wy) * 0.6;
      dust = (swept ? 0.04 : 0.26 + 0.22 * edgeGrime + 0.14 * nMacro) * dirtAmt;
    } else if (part === 'rear-window') {
      dust = (0.28 + 0.25 * nMacro) * dirtAmt;
    }
    const a = clamp(dust, 0, 0.62);
    return [mix(r, 128, a), mix(g, 120, a), mix(b, 106, a)];
  }

  if (mat === 'rubber' || mat === 'tread' || mat === 'treadGroove') {
    const treadDust = (0.28 + 0.42 * nMacro + 0.18 * nFine) * dirtAmt;
    const a = clamp(treadDust, 0, 0.68);
    return [mix(r, 102, a), mix(g, 92, a), mix(b, 76, a)];
  }
  if (mat === 'rim' || mat === 'rimDark' || mat === 'chrome') {
    const brakeDust = (0.25 + 0.38 * nMacro) * dirtAmt;
    const a = clamp(brakeDust, 0, 0.62);
    return [mix(r, 74, a), mix(g, 66, a), mix(b, 56, a)];
  }

  if (mat === 'traySteel' || mat === 'trayRib' || mat === 'bed' || mat === 'cargoLine') {
    const wear = smoothstep(0.28, 0.78, nMacro) * dirtAmt;
    const rustSpot = smoothstep(0.66, 0.88, fbm3(wx * 5.2 + 9.1, wy * 4.0, wz * 4.8 - 2.3)) * dirtAmt;
    const scuff = (0.22 + 0.45 * wear + 0.15 * nFine) * dirtAmt;
    let nr = mix(r, 86, clamp(scuff, 0, 0.72));
    let ng = mix(g, 76, clamp(scuff, 0, 0.72));
    let nb = mix(b, 64, clamp(scuff, 0, 0.72));
    if (rustSpot > 0.05) {
      const ra = clamp(rustSpot * 0.75, 0, 0.65);
      nr = mix(nr, 122, ra);
      ng = mix(ng, 70, ra);
      nb = mix(nb, 44, ra);
    }
    return [nr, ng, nb];
  }

  const lowBand = 1 - smoothstep(0.42, 1.04, wy);
  const frontSpray = smoothstep(0.65, 0.0, Math.abs(wz - (FRONT_AXLE - 0.32))) * (1 - smoothstep(0.40, 1.02, wy));
  const rearSpray = smoothstep(0.85, 0.0, Math.abs(wz - (REAR_AXLE - 0.42))) * (1 - smoothstep(0.45, 1.08, wy));
  const rearWake = smoothstep(-1.82, -2.06, wz) * (1 - smoothstep(0.55, 1.15, wy));
  const frontLow = smoothstep(1.92, 2.09, wz) * (1 - smoothstep(0.48, 0.92, wy));

  const splatThreshold = 0.74 - lowBand * 0.24 - (frontSpray + rearSpray) * 0.14;
  const splatter = smoothstep(splatThreshold, splatThreshold + 0.10, nFine) * (lowBand * 0.85 + 0.15);
  const streakN = noise3(wx * 18.0 + 3.1, wy * 2.2, wz * 18.0 + 5.7);
  const streaks = smoothstep(0.60, 0.88, streakN) * smoothstep(1.75, 0.95, wy) * 0.22;
  const topDust = smoothstep(1.65, 1.91, wy) * (0.14 + 0.18 * nMacro);

  let grime = (
    lowBand * (0.34 + 0.44 * nMacro) +
    (frontSpray * 0.36 + rearSpray * 0.38 + rearWake * 0.40 + frontLow * 0.24) * (0.45 + 0.55 * nMacro) +
    splatter * 0.52 +
    streaks +
    topDust
  ) * dirtAmt;

  if (mat === 'head' || mat === 'ledWhite' || mat === 'tail' || mat === 'ledRed' || mat === 'amberLamp') {
    grime *= 0.42;
  }

  const a = clamp(grime, 0, 0.84);
  const wetMud = clamp(splatter * 0.8 + lowBand * 0.35, 0, 1);
  const dr = mix(116, 68, wetMud);
  const dg = mix(104, 57, wetMud);
  const db = mix(86, 44, wetMud);

  const dull = dirtAmt * 0.08;
  const rr = r * (1 - dull) + 130 * dull;
  const gg = g * (1 - dull) + 122 * dull;
  const bb = b * (1 - dull) + 108 * dull;

  return [mix(rr, dr, a), mix(gg, dg, a), mix(bb, db, a)];
}
