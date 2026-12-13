import * as THREE from 'three';

export function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2D(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise2D(x * freq, z * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return value;
}

interface LandLobe {
  x: number;
  z: number;
  rx: number;
  rz: number;
  rot: number;
  height: number;
}

/**
 * Vast unified Pelagos continent (~2.5x larger), absorbing the entire northeastern
 * headland into one sweeping trade empire from Reef Trade City to Solstice Harbor.
 */
const LAND_LOBES: LandLobe[] = [
  // South-Central Valenport Capital Bay & Heartlands
  { x: -52, z: 42, rx: 56, rz: 42, rot: -0.22, height: 2.8 },
  // Western Cape (Mistwatch Lighthouse)
  { x: -94, z: 40, rx: 28, rz: 20, rot: 0.28, height: 2.4 },
  // Southern Pearl Spit (Shellcove)
  { x: -48, z: 72, rx: 22, rz: 16, rot: 0.08, height: 1.9 },
  // Far Northwestern Reef Cove Peninsula (Reef Trade City)
  { x: -102, z: -16, rx: 36, rz: 28, rot: 0.22, height: 3.1 },
  // Northwestern Fjord Coast (Tidehollow)
  { x: -108, z: -44, rx: 28, rz: 22, rot: -0.25, height: 2.8 },
  // Northwestern Mirror Lake Basin (Glass-Tide Cathedral)
  { x: -68, z: -46, rx: 36, rz: 30, rot: 0.14, height: 4.5 },
  // North-Central Glacial Highlands (Frostcrown Spire base & Frostveil)
  { x: -16, z: -46, rx: 50, rz: 35, rot: 0.12, height: 5.5 },
  // Central Sweeping River Valley & Reedford Crossing
  { x: -12, z: 16, rx: 54, rz: 40, rot: -0.35, height: 2.9 },
  // East-Central Caravan Basin (Lumenbrook & Gloomwake Hills)
  { x: 28, z: 4, rx: 52, rz: 38, rot: 0.24, height: 3.3 },
  // Southeastern Peninsula (Amberfin Pier)
  { x: 46, z: 36, rx: 32, rz: 24, rot: -0.28, height: 2.4 },
  // Far Northeastern Sunlit Headlands (Solstice Harbor — formerly 2nd landmass)
  { x: 64, z: -26, rx: 56, rz: 44, rot: -0.22, height: 3.6 },
  { x: 26, z: -50, rx: 38, rz: 28, rot: 0.38, height: 4.2 },
  // Eastern Salt Cliffs (Saltwind Reach)
  { x: 82, z: -4, rx: 28, rz: 22, rot: -0.35, height: 2.8 },
  // Hidden Offshore Smuggler's Cove Island (far southwest off Mistwatch)
  { x: -124, z: 62, rx: 12.5, rz: 9.5, rot: -0.38, height: 2.1 },
  // Scenic Outer Sea Stacks & Islets
  { x: 108, z: -38, rx: 14, rz: 11, rot: -0.45, height: 2.5 },
  { x: -136, z: -30, rx: 15, rz: 12, rot: 0.2, height: 2.4 },
  { x: -10, z: 72, rx: 16, rz: 12, rot: 0.35, height: 2.1 },
];

function smoothEllipticalLobe(wx: number, wz: number, lobe: LandLobe): number {
  const dx = wx - lobe.x;
  const dz = wz - lobe.z;
  const cosR = Math.cos(lobe.rot);
  const sinR = Math.sin(lobe.rot);
  const lx = (dx * cosR - dz * sinR) / lobe.rx;
  const lz = (dx * sinR + dz * cosR) / lobe.rz;
  const normSq = lx * lx + lz * lz;
  if (normSq >= 1.35) return 0;
  const falloff = Math.max(0, 1 - normSq * 0.74);
  return falloff * falloff * (3 - 2 * falloff);
}

function flattenTerrace(
  h: number,
  x: number,
  z: number,
  tx: number,
  tz: number,
  radius: number,
  targetH: number,
  strength = 0.9
): number {
  const d = Math.hypot(x - tx, z - tz);
  if (d >= radius) return h;
  const blend = 1 - d / radius;
  return THREE.MathUtils.lerp(h, targetH, blend * blend * strength);
}

/**
 * Computes organic Teyvat-inspired elevation across the massive 540x440 Pelagos continent,
 * including Frostcrown Spire peak, Glass-Tide Cathedral mirror-lake crater, and all bays/camp terraces.
 */
export function getTerrainHeight(x: number, z: number, _chaosUnlocked = false): number {
  const warpX =
    (fbm2D(x * 0.01 + 3.1, z * 0.01 - 1.7, 3) - 0.5) * 28.0 +
    (fbm2D(x * 0.036 - 2.3, z * 0.036 + 4.1, 2) - 0.5) * 7.5;
  const warpZ =
    (fbm2D(x * 0.01 - 5.4, z * 0.01 + 2.8, 3) - 0.5) * 28.0 +
    (fbm2D(x * 0.036 + 6.2, z * 0.036 - 1.9, 2) - 0.5) * 7.5;

  const wx = x + warpX;
  const wz = z + warpZ;

  let landMask = 0;
  let elevSum = 0;
  let weightSum = 0.0001;

  for (let i = 0; i < LAND_LOBES.length; i++) {
    const lobe = LAND_LOBES[i];
    const m = smoothEllipticalLobe(wx, wz, lobe);
    if (m > 0) {
      landMask = Math.max(landMask, m);
      const w = m * m + 0.01;
      elevSum += lobe.height * (0.48 + 0.52 * m) * w;
      weightSum += w;
    }
  }

  const ridgeNoise = 1 - Math.abs(fbm2D(x * 0.019 + 11.2, z * 0.019 - 4.3, 4) * 2 - 1);
  const detailNoise = fbm2D(x * 0.045 - 7.1, z * 0.045 + 9.3, 3) - 0.5;

  let h = -3.9;
  if (landMask > 0.06) {
    const baseElev = elevSum / weightSum;
    const ridgeBoost = Math.pow(ridgeNoise, 2) * 3.4 * Math.max(0, landMask - 0.25);
    h = -2.2 + landMask * (2.3 + baseElev) + ridgeBoost + detailNoise * 1.25;
  } else {
    h = -3.9 + detailNoise * 0.65;
  }

  // --- 1. Sculpt Towering Frozen Mountain Dungeon: Frostcrown Spire at [-16, -54] ---
  const dFrost = Math.hypot(x + 16, z + 54);
  if (dFrost < 29.0) {
    const norm = 1 - dFrost / 29.0;
    const peakShape = Math.pow(norm, 1.32);
    const angle = Math.atan2(z + 54, x + 16);
    const crag =
      (Math.sin(angle * 5.0 + 0.9) * 0.65 + (fbm2D(x * 0.085, z * 0.085, 2) - 0.5) * 1.9) *
      (1 - norm * 0.45);
    h += peakShape * 14.2 + crag * norm * 2.5;

    if (dFrost < 5.6) {
      const flatBlend = 1 - dFrost / 5.6;
      h = THREE.MathUtils.lerp(h, 18.4, flatBlend * flatBlend * 0.94);
    }
  }

  // --- 2. Sculpt Water/Ice Lore Location: Glass-Tide Cathedral Mirror Basin at [-68, -46] ---
  const dCath = Math.hypot(x + 68, z + 46);
  if (dCath < 17.5) {
    if (dCath < 9.2) {
      // Shallow crystal mirror-lake depression holding the sunken cathedral
      const bowl = 1 - dCath / 9.2;
      h = THREE.MathUtils.lerp(h, -0.35, Math.min(1, bowl * 1.25));
    } else {
      // Ringing glacial stone amphitheater rim with an entrance gap to the south
      const rim = Math.sin(((dCath - 9.2) / 8.3) * Math.PI);
      const angle = Math.atan2(z + 46, x + 68);
      const southGap = angle > 1.0 && angle < 2.2 ? 0.15 : 1.0;
      h += rim * 3.8 * southGap;
    }
  }

  // --- 3. Sculpt Golden Horn Harbor Bay at Valenport + Bays for Cities ---
  // Deep curved Golden Horn inlet just SW of Valenport Citadel
  const valBayDist = Math.hypot(x + 65, z - 58);
  if (valBayDist < 12.2) {
    const cut = 1 - valBayDist / 12.2;
    h -= cut * cut * 6.8;
  }
  const valMouthDist = Math.hypot(x + 69, z - 66);
  if (valMouthDist < 13.0) {
    const cut = 1 - valMouthDist / 13.0;
    h -= cut * cut * 5.5;
  }
  // Twin Golden Horn Chain Promontories flanking the harbor mouth
  h = flattenTerrace(h, x, z, -75, 54, 4.4, 1.35, 0.9);
  h = flattenTerrace(h, x, z, -54, 61, 4.2, 1.35, 0.9);

  const solBayDist = Math.hypot(x - 75, z + 34);
  if (solBayDist < 12.5) {
    const cut = 1 - solBayDist / 12.5;
    h -= cut * cut * 5.6;
  }
  const reefLagoonDist = Math.hypot(x + 116, z + 10);
  if (reefLagoonDist < 10.5) {
    const cut = 1 - reefLagoonDist / 10.5;
    h -= cut * cut * 5.2;
  }
  const amberBayDist = Math.hypot(x - 56, z - 46);
  if (amberBayDist < 9.5) {
    const cut = 1 - amberBayDist / 9.5;
    h -= cut * cut * 4.8;
  }

  // --- 4. Flatten Settlement, City & Darkness Outpost Terraces ---
  h = flattenTerrace(h, x, z, -58, 46, 11.4, 1.85, 0.94); // Valenport Capital Citadel
  h = flattenTerrace(h, x, z, -106, -16, 9.2, 1.8, 0.92); // Reef Trade City
  h = flattenTerrace(h, x, z, 64, -26, 9.5, 1.8, 0.92); // Solstice Harbor

  // 8 Minor Settlements + Smuggler's Cove
  h = flattenTerrace(h, x, z, -96, 42, 5.2, 2.05, 0.9); // Mistwatch
  h = flattenTerrace(h, x, z, -114, -44, 5.2, 1.9, 0.9); // Tidehollow
  h = flattenTerrace(h, x, z, -26, -24, 5.4, 2.6, 0.9); // Frostveil Outpost
  h = flattenTerrace(h, x, z, -14, 18, 5.2, 1.6, 0.9); // Reedford
  h = flattenTerrace(h, x, z, 24, 6, 5.4, 1.85, 0.9); // Lumenbrook
  h = flattenTerrace(h, x, z, -48, 76, 5.0, 1.25, 0.88); // Shellcove
  h = flattenTerrace(h, x, z, 82, -6, 5.2, 1.95, 0.9); // Saltwind Reach
  h = flattenTerrace(h, x, z, 46, 38, 5.0, 1.5, 0.88); // Amberfin Pier
  h = flattenTerrace(h, x, z, -124, 62, 4.6, 1.4, 0.88); // Smuggler's Cove

  // 4 Enemy Darkness Outposts
  h = flattenTerrace(h, x, z, -34, 16, 5.5, 2.15, 0.92); // Ashen Fang Camp
  h = flattenTerrace(h, x, z, -84, -10, 5.5, 2.35, 0.92); // Dreadreef Encampment
  h = flattenTerrace(h, x, z, 12, -38, 5.6, 3.25, 0.92); // Rimeblight Outpost
  h = flattenTerrace(h, x, z, 38, 12, 5.6, 2.45, 0.92); // Gloomwake Bastion

  // --- 5. Carve Meltwater River running south from Frostcrown past Reedford to the southern sea ---
  if (z > -38 && z < 78 && x > -34 && x < 24) {
    const riverX = -11.5 + Math.sin(z * 0.08 + 0.4) * 8.5 + (z + 20) * 0.06;
    const dRiver = Math.abs(x - riverX);
    const dReed = Math.hypot(x + 14, z - 18);
    const dFrost = Math.hypot(x + 16, z + 54);
    const dAsh = Math.hypot(x + 34, z - 16);
    if (dRiver < 3.6 && dReed > 4.2 && dFrost > 16 && dAsh > 5.0) {
      const cut = 1 - dRiver / 3.6;
      h -= cut * cut * 3.5;
    }
  }

  return h;
}
