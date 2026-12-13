import * as THREE from 'three';
import { ContinentDef } from '../../types/game';
import { getTerrainHeight, hash2D } from '../terrainMath';
import { DistrictBuildResult, PatrolAgent } from './fireDistrict';

function createDarknessPatrolUnit(kind: 'raider' | 'brute' | 'wraith'): THREE.Group {
  const unit = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({
    color: kind === 'brute' ? 0x2b132b : kind === 'wraith' ? 0x1e1038 : 0x1e1829,
    roughness: 0.65,
    flatShading: true,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: kind === 'wraith' ? 0xc026d3 : 0xe11d48,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.7,
    roughness: 0.3,
  });

  if (kind === 'wraith') {
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.85, 5), armorMat);
    cloak.position.y = 1.25;
    cloak.castShadow = true;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), eyeMat);
    core.position.y = 2.25;
    unit.add(cloak, core);
    return unit;
  }

  const s = kind === 'brute' ? 1.28 : 1.0;
  unit.scale.setScalar(s);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.52), armorMat);
  body.position.y = 0.72;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.56), armorMat);
  head.position.y = 1.42;
  head.castShadow = true;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.1), eyeMat);
  visor.position.set(0, 1.44, 0.29);
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 4), eyeMat);
  hornL.position.set(-0.28, 1.82, 0);
  hornL.rotation.z = 0.25;
  const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 4), eyeMat);
  hornR.position.set(0.28, 1.82, 0);
  hornR.rotation.z = -0.25;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.2), steelMat);
  blade.position.set(0.54, 1.0, 0.2);
  blade.rotation.x = 0.45;
  unit.add(body, head, visor, hornL, hornR, blade);
  return unit;
}

function createAlliedGuardUnit(): THREE.Group {
  const unit = new THREE.Group();
  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.45,
    metalness: 0.35,
    flatShading: true,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.65,
    roughness: 0.3,
  });
  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.5,
    roughness: 0.35,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.8, 0.48), armorMat);
  body.position.y = 0.68;
  body.castShadow = true;
  const helm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.5, 0.5), shieldMat);
  helm.position.y = 1.32;
  const plume = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.45), goldMat);
  plume.position.set(0, 1.66, -0.05);
  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.56), goldMat);
  shield.position.set(-0.44, 0.78, 0.14);
  const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.65, 5), shieldMat);
  spear.position.set(0.46, 0.98, 0.12);
  spear.rotation.x = 0.25;
  unit.add(body, helm, plume, shield, spear);
  return unit;
}

function createOccupationBanner(
  darkMat: THREE.Material,
  crimsonMat: THREE.Material,
  emberMat: THREE.Material,
  scale = 1
): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.9, 5), darkMat);
  pole.position.y = 1.45;
  const flag = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.8, 0.08), crimsonMat);
  flag.position.set(0.5, 2.35, 0);
  const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), emberMat);
  shard.position.set(0, 3.1, 0);
  g.add(pole, flag, shard);
  return g;
}

function createSailingGalleon(
  hullMat: THREE.Material,
  trimMat: THREE.Material,
  sailMat: THREE.Material,
  accentMat: THREE.Material,
  lanternMat: THREE.Material,
  scale = 1,
  isWarship = false
): THREE.Group {
  const ship = new THREE.Group();
  ship.scale.setScalar(scale);

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.68, 3.35), hullMat);
  hull.position.y = 0.3;
  hull.castShadow = true;

  const stern = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.62, 1.05), trimMat);
  stern.position.set(0, 0.72, -1.05);
  stern.castShadow = true;

  const forecastle = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 0.78), trimMat);
  forecastle.position.set(0, 0.66, 1.15);

  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.25, 4), accentMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, 0.34, 2.05);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.25, 5), hullMat);
  mast.position.set(0, 1.78, 0.1);

  const sail = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.65, 0.09), sailMat);
  sail.position.set(0, 2.05, 0.22);
  sail.castShadow = true;

  const pennant = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.06), accentMat);
  pennant.position.set(0.32, 3.35, 0.1);

  const foreMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.2, 5), hullMat);
  foreMast.position.set(0, 1.32, 1.12);

  const foreSail = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.08, 0.08), sailMat);
  foreSail.position.set(0, 1.5, 1.22);

  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), lanternMat);
  lantern.position.set(0, 1.24, -1.62);

  ship.add(hull, stern, forecastle, bow, mast, sail, pennant, foreMast, foreSail, lantern);

  if (isWarship) {
    const mizzenMast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.1, 5), hullMat);
    mizzenMast.position.set(0, 1.48, -1.05);
    const mizzenSail = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.95, 0.08), accentMat);
    mizzenSail.position.set(0, 1.66, -0.96);
    ship.add(mizzenMast, mizzenSail);
  }

  return ship;
}

function createVenetianBuilding(opts: {
  width: number;
  depth: number;
  stories: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  windowMat: THREE.Material;
  tiltZ?: number;
  damaged?: boolean;
  hasTower?: boolean;
}): THREE.Group {
  const g = new THREE.Group();
  const h = opts.stories * 0.92;

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.18, 0.42, opts.depth + 0.18),
    opts.trimMat
  );
  plinth.position.y = 0.21;
  plinth.castShadow = true;
  plinth.receiveShadow = true;

  const body = new THREE.Mesh(new THREE.BoxGeometry(opts.width, h, opts.depth), opts.wallMat);
  body.position.y = 0.42 + h * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  if (opts.tiltZ) body.rotation.z = opts.tiltZ;

  // Venetian cornice trim below roof
  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(opts.width + 0.16, 0.14, opts.depth + 0.16),
    opts.trimMat
  );
  cornice.position.y = 0.42 + h;

  const roofH = Math.max(0.68, Math.min(1.25, opts.width * 0.48));
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.hypot(opts.width, opts.depth) * 0.52, roofH, 4),
    opts.roofMat
  );
  roof.position.y = 0.42 + h + roofH * 0.5;
  roof.rotation.y = Math.PI / 4;
  if (opts.damaged) {
    roof.rotation.x = 0.28;
    roof.rotation.z = opts.tiltZ ? opts.tiltZ * 1.8 : 0.24;
  }
  roof.castShadow = true;

  g.add(plinth, body, cornice, roof);

  // Story window bands on front & back
  for (let s = 0; s < opts.stories; s++) {
    const wy = 0.78 + s * 0.88;
    const winF = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width * 0.64, 0.24, opts.depth + 0.08),
      opts.windowMat
    );
    winF.position.y = wy;
    g.add(winF);
  }

  if (opts.hasTower) {
    const turH = 1.65;
    const turret = new THREE.Mesh(
      new THREE.BoxGeometry(opts.width * 0.42, turH, opts.depth * 0.42),
      opts.wallMat
    );
    turret.position.set(opts.width * 0.18, 0.42 + h + turH * 0.45, -opts.depth * 0.15);
    turret.castShadow = true;
    const turCap = new THREE.Mesh(
      new THREE.ConeGeometry(opts.width * 0.34, 0.9, 4),
      opts.roofMat
    );
    turCap.position.set(opts.width * 0.18, 0.42 + h + turH * 0.9 + 0.4, -opts.depth * 0.15);
    turCap.rotation.y = Math.PI / 4;
    g.add(turret, turCap);
  }

  return g;
}

function buildPolygonCityWalls(opts: {
  parent: THREE.Group;
  originWorldX: number;
  originWorldZ: number;
  originWorldY: number;
  pointsWorld: Array<[number, number]>;
  gateIndices: number[];
  breachIndices?: number[];
  wallHeight: number;
  wallThickness: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  gateMat: THREE.Material;
  chaosUnlocked: boolean;
}): void {
  const {
    parent,
    originWorldX,
    originWorldZ,
    originWorldY,
    pointsWorld,
    gateIndices,
    breachIndices = [],
    wallHeight,
    wallThickness,
    wallMat,
    trimMat,
    roofMat,
    gateMat,
    chaosUnlocked,
  } = opts;
  const n = pointsWorld.length;

  for (let i = 0; i < n; i++) {
    const [ax, az] = pointsWorld[i];
    const [bx, bz] = pointsWorld[(i + 1) % n];
    const ay = getTerrainHeight(ax, az, chaosUnlocked);
    const by = getTerrainHeight(bx, bz, chaosUnlocked);
    const baseY = Math.max(0.25, Math.min(ay, by));

    // Corner Bastion Tower
    const bastion = new THREE.Mesh(
      new THREE.CylinderGeometry(wallThickness * 0.85, wallThickness * 1.05, wallHeight + 1.15, 6),
      wallMat
    );
    bastion.position.set(ax - originWorldX, Math.max(0.35, ay) - originWorldY + (wallHeight + 1.15) * 0.46, az - originWorldZ);
    bastion.castShadow = true;
    bastion.receiveShadow = true;
    const bastionCap = new THREE.Mesh(
      new THREE.ConeGeometry(wallThickness * 1.0, 0.95, 6),
      roofMat
    );
    bastionCap.position.set(
      ax - originWorldX,
      Math.max(0.35, ay) - originWorldY + wallHeight + 1.55,
      az - originWorldZ
    );
    parent.add(bastion, bastionCap);

    const dx = bx - ax;
    const dz = bz - az;
    const segLen = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const mx = (ax + bx) * 0.5;
    const mz = (az + bz) * 0.5;
    const my = Math.max(0.25, getTerrainHeight(mx, mz, chaosUnlocked), baseY);

    if (breachIndices.includes(i)) {
      // Partial shattered wall stubs showing siege damage
      [-0.3, 0.3].forEach((offsetRatio) => {
        const stubLen = segLen * 0.28;
        const stub = new THREE.Mesh(
          new THREE.BoxGeometry(wallThickness, wallHeight * 0.65, stubLen),
          wallMat
        );
        stub.position.set(
          mx + dx * offsetRatio - originWorldX,
          my - originWorldY + wallHeight * 0.28,
          mz + dz * offsetRatio - originWorldZ
        );
        stub.rotation.y = yaw;
        stub.castShadow = true;
        parent.add(stub);
      });
      continue;
    }

    if (gateIndices.includes(i)) {
      // Twin-Towered Venetian Gatehouse
      const wingLen = Math.max(1.0, (segLen - 2.6) * 0.5);
      [-1, 1].forEach((dir) => {
        const off = dir * (segLen * 0.5 - wingLen * 0.5);
        const ux = dx / segLen;
        const uz = dz / segLen;
        const wing = new THREE.Mesh(
          new THREE.BoxGeometry(wallThickness, wallHeight, wingLen),
          wallMat
        );
        wing.position.set(
          mx + ux * off - originWorldX,
          my - originWorldY + wallHeight * 0.45,
          mz + uz * off - originWorldZ
        );
        wing.rotation.y = yaw;
        wing.castShadow = true;
        parent.add(wing);

        const gTower = new THREE.Mesh(
          new THREE.BoxGeometry(wallThickness * 1.45, wallHeight + 1.65, wallThickness * 1.45),
          trimMat
        );
        const tOff = dir * 1.45;
        gTower.position.set(
          mx + ux * tOff - originWorldX,
          my - originWorldY + (wallHeight + 1.65) * 0.48,
          mz + uz * tOff - originWorldZ
        );
        gTower.rotation.y = yaw;
        gTower.castShadow = true;

        const gRoof = new THREE.Mesh(
          new THREE.ConeGeometry(wallThickness * 1.15, 1.05, 4),
          roofMat
        );
        gRoof.position.set(
          gTower.position.x,
          my - originWorldY + wallHeight + 2.1,
          gTower.position.z
        );
        gRoof.rotation.y = yaw + Math.PI / 4;
        parent.add(gTower, gRoof);
      });

      const archLintel = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness * 1.35, 0.72, 2.8),
        gateMat
      );
      archLintel.position.set(
        mx - originWorldX,
        my - originWorldY + wallHeight + 0.25,
        mz - originWorldZ
      );
      archLintel.rotation.y = yaw;
      parent.add(archLintel);
      continue;
    }

    // Solid Curtain Wall + Battlement Parapet
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness, wallHeight, segLen + 0.15),
      wallMat
    );
    wall.position.set(
      mx - originWorldX,
      my - originWorldY + wallHeight * 0.45,
      mz - originWorldZ
    );
    wall.rotation.y = yaw;
    wall.castShadow = true;
    wall.receiveShadow = true;

    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness * 1.15, 0.34, segLen + 0.15),
      trimMat
    );
    parapet.position.set(
      mx - originWorldX,
      my - originWorldY + wallHeight + 0.08,
      mz - originWorldZ
    );
    parapet.rotation.y = yaw;
    parent.add(wall, parapet);
  }
}

function buildCoastalTradeRoad(
  group: THREE.Group,
  hubX: number,
  hubZ: number,
  hubY: number,
  points: Array<[number, number]>,
  roadMat: THREE.Material,
  lanternMat: THREE.Material,
  postMat: THREE.Material,
  chaosUnlocked: boolean
): void {
  if (points.length < 2) return;
  const curvePts = points.map(([x, z]) => {
    const y = getTerrainHeight(x, z, chaosUnlocked);
    return new THREE.Vector3(x - hubX, Math.max(0.32, y) - hubY + 0.08, z - hubZ);
  });
  const curve = new THREE.CatmullRomCurve3(curvePts);
  const steps = Math.max(10, points.length * 6);
  const sampled = curve.getPoints(steps);
  const slabGeo = new THREE.BoxGeometry(0.95, 0.12, 1.35);
  const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.72, 5);
  const gemGeo = new THREE.OctahedronGeometry(0.16, 0);

  for (let i = 0; i < sampled.length - 1; i++) {
    const p1 = sampled[i];
    const p2 = sampled[i + 1];
    const mx = (p1.x + p2.x) * 0.5;
    const mz = (p1.z + p2.z) * 0.5;
    const wy = getTerrainHeight(hubX + mx, hubZ + mz, chaosUnlocked);
    if (wy < 0.28) continue;

    const slab = new THREE.Mesh(slabGeo, roadMat);
    slab.position.set(mx, wy - hubY + 0.07, mz);
    slab.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    slab.receiveShadow = true;
    group.add(slab);

    if (i % 5 === 2) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(mx + 0.65, wy - hubY + 0.38, mz);
      const gem = new THREE.Mesh(gemGeo, lanternMat);
      gem.position.set(mx + 0.65, wy - hubY + 0.82, mz);
      group.add(post, gem);
    }
  }
}

export function buildWaterDistrict(
  group: THREE.Group,
  def: ContinentDef,
  isReclaimed: boolean,
  chaosUnlocked: boolean
): DistrictBuildResult {
  const floatingParts: THREE.Object3D[] = [];
  const bobbingShips: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  const rotatingParts: Array<{ obj: THREE.Object3D; speed: number }> = [];
  const extraHitProxies: THREE.Mesh[] = [];
  const shrineBeacons: Record<string, THREE.Mesh> = {};
  const outpostBeacons: Record<string, THREE.Mesh> = {};
  const occupiedBorders: Record<string, THREE.Mesh[]> = {};
  const occupiedEffects: Record<string, THREE.Object3D[]> = {};
  const patrolAgents: PatrolAgent[] = [];

  const hubX = def.position[0]; // -58
  const hubZ = def.position[1]; // 48
  const hubY = getTerrainHeight(hubX, hubZ, chaosUnlocked);
  const seaLevelLocal = -hubY;

  // Venetian & Maritime Italian Architectural Palette
  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xe8e0d2,
    roughness: 0.55,
    metalness: 0.08,
    flatShading: true,
  });
  const ochreWallMat = new THREE.MeshStandardMaterial({
    color: 0xdab37f,
    roughness: 0.65,
    flatShading: true,
  });
  const peachWallMat = new THREE.MeshStandardMaterial({
    color: 0xc97b5d,
    roughness: 0.68,
    flatShading: true,
  });
  const terracottaMat = new THREE.MeshStandardMaterial({
    color: 0xb54b32,
    roughness: 0.62,
    metalness: 0.08,
    flatShading: true,
  });
  const seaStoneMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.82,
    metalness: 0.12,
    flatShading: true,
  });
  const azureRoofMat = new THREE.MeshStandardMaterial({
    color: 0x1d6a96,
    roughness: 0.42,
    metalness: 0.3,
    flatShading: true,
  });
  const tealRoofMat = new THREE.MeshStandardMaterial({
    color: 0x157a7e,
    roughness: 0.48,
    metalness: 0.24,
    flatShading: true,
  });
  const slateRoofMat = new THREE.MeshStandardMaterial({
    color: 0x3b4454,
    roughness: 0.72,
    metalness: 0.15,
    flatShading: true,
  });
  const blackSailMat = new THREE.MeshStandardMaterial({
    color: 0x1e1829,
    roughness: 0.8,
  });
  const crimsonSailMat = new THREE.MeshStandardMaterial({
    color: 0x881337,
    roughness: 0.72,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4a94e,
    roughness: 0.32,
    metalness: 0.75,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x5c3c24,
    roughness: 0.85,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3b,
    roughness: 0.48,
    metalness: 0.75,
  });
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
  });
  const azureSailMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.65,
  });
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x878073,
    roughness: 0.9,
    flatShading: true,
  });
  const waterGlowMat = new THREE.MeshStandardMaterial({
    color: isReclaimed ? 0x6ee7b7 : 0x38bdf8,
    emissive: isReclaimed ? 0x34d399 : 0x0284c7,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.35,
  });
  const frostGlowMat = new THREE.MeshStandardMaterial({
    color: 0xa5f3fc,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.05,
    roughness: 0.18,
    metalness: 0.4,
  });
  const iceMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    roughness: 0.25,
    metalness: 0.15,
    flatShading: true,
  });
  const mirrorLakeMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0369a1,
    emissiveIntensity: 0.48,
    roughness: 0.12,
    metalness: 0.55,
    transparent: true,
    opacity: 0.84,
  });
  const warmLanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.05,
    roughness: 0.25,
  });
  const windowLitMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });
  const windowDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.75,
  });
  const coralPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.48,
    roughness: 0.5,
  });
  const darkObsidianMat = new THREE.MeshStandardMaterial({
    color: 0x1c1726,
    roughness: 0.78,
    metalness: 0.22,
    flatShading: true,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x31283f,
    roughness: 0.6,
    metalness: 0.45,
    flatShading: true,
  });
  const darkBannerMat = new THREE.MeshStandardMaterial({
    color: 0x4c1d4b,
    roughness: 0.75,
  });
  const crimsonGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const flameGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    emissive: 0xea580c,
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  const charredMat = new THREE.MeshStandardMaterial({
    color: 0x302b36,
    roughness: 0.92,
    flatShading: true,
  });
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0x1f2430,
    roughness: 0.95,
    transparent: true,
    opacity: 0.68,
    flatShading: true,
  });

  // Pooled animated smoke plumes & flame cones
  interface SmokePlume {
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
    rise: number;
    maxScale: number;
    nodeId?: string;
    onlyWhilePrologue?: boolean;
  }
  interface FireFlicker {
    mesh: THREE.Mesh;
    baseScale: number;
    phase: number;
    nodeId?: string;
  }
  const smokePlumes: SmokePlume[] = [];
  const fireFlickers: FireFlicker[] = [];
  const sharedSmokeGeo = new THREE.DodecahedronGeometry(0.58, 0);
  const sharedFlameGeo = new THREE.ConeGeometry(0.45, 1.35, 5);

  const addSmokeCluster = (
    parent: THREE.Group,
    lx: number,
    ly: number,
    lz: number,
    count: number,
    rise: number,
    maxScale: number,
    nodeId?: string,
    onlyWhilePrologue = false
  ) => {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(sharedSmokeGeo, smokeMat);
      m.position.set(lx, ly, lz);
      parent.add(m);
      smokePlumes.push({
        mesh: m,
        baseX: lx,
        baseY: ly,
        baseZ: lz,
        phase: i / count + hash2D(lx + i, lz) * 0.4,
        speed: 0.34 + (i % 3) * 0.06,
        rise,
        maxScale,
        nodeId,
        onlyWhilePrologue,
      });
    }
  };

  const addFireCluster = (
    parent: THREE.Group,
    lx: number,
    ly: number,
    lz: number,
    scale: number,
    nodeId?: string
  ) => {
    const f = new THREE.Mesh(sharedFlameGeo, flameGlowMat);
    f.position.set(lx, ly + 0.48 * scale, lz);
    f.scale.setScalar(scale);
    parent.add(f);
    fireFlickers.push({
      mesh: f,
      baseScale: scale,
      phase: hash2D(lx, lz) * 6.28,
      nodeId,
    });
  };

  const registerProxy = (
    worldX: number,
    worldZ: number,
    worldY: number,
    radius: number,
    settlementId: string
  ) => {
    const proxy = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 12, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    proxy.position.set(worldX - hubX, worldY - hubY + 3.0, worldZ - hubZ);
    proxy.layers.set(1);
    proxy.userData.continentId = def.id;
    proxy.userData.settlementId = settlementId;
    group.add(proxy);
    extraHitProxies.push(proxy);
  };

  // =========================================================
  // 1. CAPITAL: VALENPORT (Venetian Citadel & Golden Horn at [-58, 48])
  // =========================================================
  const valenGroup = new THREE.Group();
  valenGroup.position.set(0, 0, 0);
  group.add(valenGroup);
  registerProxy(-58, 48, hubY, 12.5, 'valenport');

  // Grand Venetian Paved Piazza Slab
  const piazzaBase = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.36, 11.0), marbleMat);
  piazzaBase.position.set(0, 0.14, -1.5);
  piazzaBase.receiveShadow = true;
  valenGroup.add(piazzaBase);

  // St. Mark's Campanile (Towering Venetian Bell Tower — Capital Landmark!)
  const campGroup = new THREE.Group();
  campGroup.position.set(0.6, 0.25, -2.0);
  const campPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 2.0), marbleMat);
  campPlinth.position.y = 0.6;
  const campShaft = new THREE.Mesh(new THREE.BoxGeometry(1.55, 6.2, 1.55), peachWallMat);
  campShaft.position.y = 4.2;
  campShaft.castShadow = true;
  const campBelfry = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.25, 1.75), marbleMat);
  campBelfry.position.y = 7.9;
  campBelfry.castShadow = true;
  const campSpire = new THREE.Mesh(new THREE.ConeGeometry(1.35, 2.6, 4), goldTrimMat);
  campSpire.position.y = 9.8;
  campSpire.rotation.y = Math.PI / 4;
  campSpire.castShadow = true;
  campGroup.add(campPlinth, campShaft, campBelfry, campSpire);
  valenGroup.add(campGroup);

  // Grand Exchange Basilica (5-Domed Venetian/Byzantine Cathedral-Palace)
  const basGroup = new THREE.Group();
  basGroup.position.set(-2.9, 0.28, -2.6);
  const basLower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.9, 3.6), marbleMat);
  basLower.position.y = 0.95;
  basLower.castShadow = true;
  const basUpper = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 3.0), ochreWallMat);
  basUpper.position.y = 2.3;
  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.32, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    azureRoofMat
  );
  mainDome.position.y = 2.7;
  mainDome.castShadow = true;
  const mainFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), goldTrimMat);
  mainFinial.position.y = 4.25;
  basGroup.add(basLower, basUpper, mainDome, mainFinial);

  [
    [-1.4, 2.72, -1.05],
    [1.4, 2.72, -1.05],
    [-1.4, 2.72, 1.05],
    [1.4, 2.72, 1.05],
  ].forEach(([dx, dy, dz]) => {
    const miniDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.56),
      goldTrimMat
    );
    miniDome.position.set(dx, dy, dz);
    basGroup.add(miniDome);
  });
  valenGroup.add(basGroup);

  // Grand Arched Aqueduct feeding Valenport from Northern Foothills
  const aqueductCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.8, 0.4, -3.5),
    new THREE.Vector3(4.5, 1.6, -9.2),
    new THREE.Vector3(6.2, 2.5, -14.8),
    new THREE.Vector3(7.6, 3.4, -20.5),
  ]);
  const channelPts = aqueductCurve.getPoints(16);
  for (let i = 0; i < channelPts.length - 1; i++) {
    const p1 = channelPts[i];
    const p2 = channelPts[i + 1];
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const segLen = p1.distanceTo(p2);
    const yaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, segLen + 0.25), marbleMat);
    deck.position.copy(mid);
    deck.position.y += 1.95;
    deck.rotation.y = yaw;
    deck.castShadow = true;

    const waterStream = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.16, segLen + 0.2),
      waterGlowMat
    );
    waterStream.position.copy(mid);
    waterStream.position.y += 2.22;
    waterStream.rotation.y = yaw;
    valenGroup.add(deck, waterStream);

    if (i % 2 === 0) {
      const groundAtPillar = getTerrainHeight(hubX + mid.x, hubZ + mid.z, chaosUnlocked) - hubY;
      const pillarH = Math.max(1.8, mid.y + 1.85 - groundAtPillar);
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.9, pillarH, 0.9), marbleMat);
      pier.position.set(mid.x, groundAtPillar + pillarH * 0.5, mid.z);
      pier.castShadow = true;
      valenGroup.add(pier);
    }
  }

  // Valenport Citadel Curtain Walls & Bastion Towers (8-sided Venetian Fortress)
  buildPolygonCityWalls({
    parent: valenGroup,
    originWorldX: hubX,
    originWorldZ: hubZ,
    originWorldY: hubY,
    pointsWorld: [
      [-67.5, 42.0],
      [-63.0, 36.5],
      [-53.5, 36.5],
      [-48.0, 42.5],
      [-48.0, 50.5],
      [-52.0, 56.5],
      [-61.5, 55.2],
      [-67.5, 50.0],
    ],
    gateIndices: [2, 6], // North-East Caravan Gate & South-West Golden Horn Sea-Gate
    wallHeight: 2.85,
    wallThickness: 1.05,
    wallMat: marbleMat,
    trimMat: seaStoneMat,
    roofMat: terracottaMat,
    gateMat: goldTrimMat,
    chaosUnlocked,
  });

  // 16 Tall Venetian Palazzos, Guild Towers & Merchant Warehouses inside Valenport
  const valenSkyline: Array<{
    x: number;
    z: number;
    rot: number;
    w: number;
    d: number;
    stories: number;
    wall: THREE.Material;
    roof: THREE.Material;
    tower?: boolean;
  }> = [
    { x: -6.8, z: -4.2, rot: 0.25, w: 1.9, d: 1.7, stories: 4, wall: ochreWallMat, roof: terracottaMat, tower: true },
    { x: -6.6, z: -0.6, rot: 0.1, w: 1.8, d: 1.6, stories: 3, wall: marbleMat, roof: azureRoofMat },
    { x: -3.2, z: -7.2, rot: 0.05, w: 2.1, d: 1.7, stories: 4, wall: peachWallMat, roof: terracottaMat },
    { x: 0.2, z: -7.4, rot: -0.1, w: 2.0, d: 1.8, stories: 3, wall: ochreWallMat, roof: terracottaMat },
    { x: 3.6, z: -6.8, rot: -0.25, w: 1.9, d: 1.7, stories: 4, wall: marbleMat, roof: azureRoofMat, tower: true },
    { x: 6.4, z: -3.6, rot: -0.45, w: 2.1, d: 1.7, stories: 3, wall: peachWallMat, roof: terracottaMat },
    { x: 6.8, z: 0.4, rot: -0.2, w: 2.0, d: 1.8, stories: 4, wall: ochreWallMat, roof: terracottaMat },
    { x: 6.2, z: 4.2, rot: -0.6, w: 1.9, d: 1.6, stories: 3, wall: marbleMat, roof: tealRoofMat },
    { x: 3.2, z: 4.6, rot: -0.25, w: 2.1, d: 1.7, stories: 4, wall: peachWallMat, roof: terracottaMat },
    { x: 3.6, z: 0.6, rot: -0.1, w: 1.8, d: 1.6, stories: 3, wall: marbleMat, roof: terracottaMat },
    { x: -0.2, z: 3.4, rot: 0.15, w: 2.0, d: 1.7, stories: 3, wall: ochreWallMat, roof: azureRoofMat },
    { x: -3.6, z: 2.4, rot: 0.3, w: 1.8, d: 1.6, stories: 4, wall: peachWallMat, roof: terracottaMat, tower: true },
    { x: -6.2, z: 2.2, rot: 0.45, w: 1.7, d: 1.5, stories: 3, wall: marbleMat, roof: terracottaMat },
    { x: 2.6, z: -3.4, rot: -0.2, w: 1.7, d: 1.5, stories: 3, wall: ochreWallMat, roof: terracottaMat },
    { x: -1.4, z: -5.4, rot: 0.0, w: 1.8, d: 1.5, stories: 3, wall: marbleMat, roof: tealRoofMat },
    { x: 5.0, z: -0.8, rot: -0.4, w: 1.6, d: 1.5, stories: 3, wall: peachWallMat, roof: terracottaMat },
  ];

  valenSkyline.forEach((b) => {
    const wy = getTerrainHeight(hubX + b.x, hubZ + b.z, chaosUnlocked);
    if (wy < 0.4) return;
    const bldg = createVenetianBuilding({
      width: b.w,
      depth: b.d,
      stories: b.stories,
      wallMat: b.wall,
      trimMat: marbleMat,
      roofMat: b.roof,
      windowMat: windowLitMat,
      hasTower: b.tower,
    });
    bldg.position.set(b.x, wy - hubY, b.z);
    bldg.rotation.y = b.rot;
    valenGroup.add(bldg);
  });

  // =========================================================
  // 1b. GOLDEN HORN OF CONSTANTINOPLE HARBOR & SEA CHAIN
  // =========================================================
  // Harbor stone quays & piers inside the Golden Horn bay
  [
    { x: -5.6, z: 6.2, rot: -0.75, len: 5.2 },
    { x: -8.6, z: 4.0, rot: -0.35, len: 5.4 },
    { x: -3.0, z: 7.4, rot: -1.05, len: 4.8 },
  ].forEach((p) => {
    const pier = new THREE.Group();
    pier.position.set(p.x, seaLevelLocal + 0.44, p.z);
    pier.rotation.y = p.rot;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, p.len), seaStoneMat);
    deck.position.set(0, 0, p.len * 0.45);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), warmLanternMat);
    lantern.position.set(0.48, 0.55, p.len * 0.85);
    pier.add(deck, lantern);
    valenGroup.add(pier);
  });

  // Sheltered Merchant Ships inside the Golden Horn Lagoon
  [
    { x: -7.5, z: 9.2, rot: 0.72, scale: 1.05 },
    { x: -11.2, z: 7.6, rot: 1.15, scale: 0.92 },
    { x: -4.2, z: 10.6, rot: 0.35, scale: 0.98 },
  ].forEach((sp, idx) => {
    const ship = createSailingGalleon(timberMat, marbleMat, sailMat, goldTrimMat, warmLanternMat, sp.scale);
    const baseY = seaLevelLocal + 0.04;
    ship.position.set(sp.x, baseY, sp.z);
    ship.rotation.y = sp.rot;
    valenGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY, phase: idx * 2.1 });
  });

  // Twin Flanking Harbor Chain Towers (Galata & Eugenius-style Keeps at Golden Horn Mouth)
  const chainWestWorld: [number, number] = [-75, 54];
  const chainEastWorld: [number, number] = [-54, 61];
  [chainWestWorld, chainEastWorld].forEach(([cx, cz], idx) => {
    const cy = getTerrainHeight(cx, cz, chaosUnlocked);
    const towerG = new THREE.Group();
    towerG.position.set(cx - hubX, Math.max(0.45, cy) - hubY, cz - hubZ);

    const bastionBase = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.05, 1.4, 8), seaStoneMat);
    bastionBase.position.y = 0.65;
    bastionBase.castShadow = true;
    const keepBody = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 3.6, 8), marbleMat);
    keepBody.position.y = 3.0;
    keepBody.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.2, 0.55, 8), seaStoneMat);
    crown.position.y = 4.95;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.65, 8), idx === 0 ? terracottaMat : azureRoofMat);
    roof.position.y = 6.0;
    roof.castShadow = true;
    const brazier = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), warmLanternMat);
    brazier.position.set(0, 7.05, 0);
    towerG.add(bastionBase, keepBody, crown, roof, brazier);
    valenGroup.add(towerG);
  });

  // Great Iron Harbor Chain spanning across the Golden Horn mouth on Floating Pontoons
  const chainStart = new THREE.Vector3(chainWestWorld[0] - hubX + 0.8, seaLevelLocal + 1.25, chainWestWorld[1] - hubZ + 0.4);
  const chainEnd = new THREE.Vector3(chainEastWorld[0] - hubX - 0.8, seaLevelLocal + 1.25, chainEastWorld[1] - hubZ - 0.4);
  const chainLinkCount = 13;
  const linkGeo = new THREE.BoxGeometry(0.34, 0.34, 1.65);
  const pontoonGeo = new THREE.BoxGeometry(1.35, 0.38, 0.95);
  const chainYaw = Math.atan2(chainEnd.x - chainStart.x, chainEnd.z - chainStart.z);

  for (let i = 0; i <= chainLinkCount; i++) {
    const t = i / chainLinkCount;
    const lx = THREE.MathUtils.lerp(chainStart.x, chainEnd.x, t);
    const lz = THREE.MathUtils.lerp(chainStart.z, chainEnd.z, t);
    const sag = Math.sin(t * Math.PI) * 0.95;
    const ly = seaLevelLocal + 1.28 - sag;

    const link = new THREE.Mesh(linkGeo, i % 2 === 0 ? ironMat : goldTrimMat);
    link.position.set(lx, ly, lz);
    link.rotation.y = chainYaw;
    link.castShadow = true;
    valenGroup.add(link);

    if (i === 2 || i === 5 || i === 8 || i === 11) {
      const pontoon = new THREE.Mesh(pontoonGeo, timberMat);
      pontoon.position.set(lx, seaLevelLocal + 0.12, lz);
      pontoon.rotation.y = chainYaw;
      const buoyGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), warmLanternMat);
      buoyGem.position.set(0, 0.42, 0);
      pontoon.add(buoyGem);
      valenGroup.add(pontoon);
      bobbingShips.push({ obj: pontoon, baseY: seaLevelLocal + 0.12, phase: i * 0.9 });
    }
  }

  // =========================================================
  // 1c. LAST STANDING ALLIED DEFENSE FLEET OUTSIDE THE CAPITAL
  // =========================================================
  const alliedFleetSpecs: Array<{
    x: number;
    z: number;
    rot: number;
    scale: number;
    flagship?: boolean;
  }> = [
    { x: -69, z: 72, rot: -2.65, scale: 1.55, flagship: true }, // Grand Admiral Flagship
    { x: -78, z: 68, rot: -2.55, scale: 1.18 },
    { x: -73, z: 76, rot: -2.75, scale: 1.22 },
    { x: -62, z: 74, rot: -2.85, scale: 1.2 },
    { x: -56, z: 69, rot: -2.95, scale: 1.15 },
    { x: -83, z: 73, rot: -2.42, scale: 1.12 },
    { x: -64, z: 80, rot: -2.72, scale: 1.16 },
  ];

  alliedFleetSpecs.forEach((sp, idx) => {
    const ship = createSailingGalleon(
      timberMat,
      goldTrimMat,
      sp.flagship ? azureSailMat : sailMat,
      sp.flagship ? goldTrimMat : azureSailMat,
      warmLanternMat,
      sp.scale,
      true
    );
    const baseY = seaLevelLocal + 0.05;
    ship.position.set(sp.x - hubX, baseY, sp.z - hubZ);
    ship.rotation.y = sp.rot;
    valenGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY, phase: idx * 1.15 });
  });

  // Valenport Allied Land Sentinels holding the gates & shore
  [
    { x: -50, z: 37, rot: 0.7 },
    { x: -66, z: 40, rot: -0.6 },
    { x: -49, z: 54, rot: 1.2 },
    { x: -72, z: 51, rot: -1.1 },
  ].forEach((gs) => {
    const gy = getTerrainHeight(gs.x, gs.z, chaosUnlocked);
    const guard = createAlliedGuardUnit();
    guard.position.set(gs.x - hubX, Math.max(0.35, gy) - hubY, gs.z - hubZ);
    guard.rotation.y = gs.rot;
    valenGroup.add(guard);
  });

  // =========================================================
  // 2. WALLED VENETIAN CITY 1: REEF TRADE CITY ([-106, -16])
  // =========================================================
  const reefX = -106;
  const reefZ = -16;
  const reefWorldY = getTerrainHeight(reefX, reefZ, chaosUnlocked);
  const reefGroup = new THREE.Group();
  reefGroup.position.set(reefX - hubX, reefWorldY - hubY, reefZ - hubZ);
  group.add(reefGroup);
  registerProxy(reefX, reefZ, reefWorldY, 10.5, 'reef_trade_city');

  // Reef City Hexagonal Defensive Stone Walls (breached on 1 face while occupied)
  buildPolygonCityWalls({
    parent: reefGroup,
    originWorldX: reefX,
    originWorldZ: reefZ,
    originWorldY: reefWorldY,
    pointsWorld: [
      [reefX - 7.8, reefZ - 4.2],
      [reefX - 1.5, reefZ - 8.2],
      [reefX + 6.4, reefZ - 6.6],
      [reefX + 8.4, reefZ + 0.8],
      [reefX + 4.4, reefZ + 7.2],
      [reefX - 4.8, reefZ + 6.8],
    ],
    gateIndices: [2, 5],
    breachIndices: [0],
    wallHeight: 2.25,
    wallThickness: 0.9,
    wallMat: marbleMat,
    trimMat: seaStoneMat,
    roofMat: tealRoofMat,
    gateMat: terracottaMat,
    chaosUnlocked,
  });

  // Pearl Exchange Clocktower (Tall Civic Anchor)
  const reefTower = new THREE.Group();
  const rShaft = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 1.5), ochreWallMat);
  rShaft.position.y = 2.2;
  rShaft.castShadow = true;
  const rBelfry = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.95, 1.7), marbleMat);
  rBelfry.position.y = 4.75;
  const rSpire = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.9, 4), tealRoofMat);
  rSpire.position.y = 6.1;
  rSpire.rotation.y = Math.PI / 4;
  reefTower.add(rShaft, rBelfry, rSpire);
  reefGroup.add(reefTower);

  // 12 Tall Multi-Story Venetian Houses inside Reef Trade City
  [
    { x: -3.2, z: -2.8, rot: 0.4, w: 1.7, d: 1.4, stories: 3, wall: marbleMat, roof: tealRoofMat, dmg: true },
    { x: 1.8, z: -4.2, rot: -0.3, w: 1.9, d: 1.5, stories: 4, wall: ochreWallMat, roof: terracottaMat, dmg: false },
    { x: 4.6, z: -1.2, rot: -0.9, w: 1.7, d: 1.5, stories: 3, wall: peachWallMat, roof: terracottaMat, dmg: true },
    { x: 2.6, z: 3.6, rot: -1.4, w: 1.6, d: 1.4, stories: 3, wall: marbleMat, roof: tealRoofMat, dmg: false },
    { x: -2.2, z: 3.8, rot: 1.1, w: 1.6, d: 1.4, stories: 2, wall: ochreWallMat, roof: terracottaMat, dmg: true },
    { x: 5.2, z: -4.0, rot: -0.5, w: 1.7, d: 1.4, stories: 3, wall: marbleMat, roof: tealRoofMat, dmg: false },
    { x: -4.6, z: 1.2, rot: 0.7, w: 1.8, d: 1.5, stories: 3, wall: peachWallMat, roof: terracottaMat, dmg: true },
    { x: -0.2, z: 4.5, rot: 0.1, w: 1.6, d: 1.3, stories: 2, wall: ochreWallMat, roof: tealRoofMat, dmg: false },
    { x: 2.8, z: -0.8, rot: -0.2, w: 1.5, d: 1.4, stories: 3, wall: marbleMat, roof: terracottaMat, dmg: false },
    { x: -2.2, z: -0.4, rot: 0.2, w: 1.5, d: 1.4, stories: 4, wall: ochreWallMat, roof: tealRoofMat, dmg: false, tower: true },
    { x: 4.8, z: 2.0, rot: -0.8, w: 1.5, d: 1.3, stories: 2, wall: peachWallMat, roof: terracottaMat, dmg: false },
    { x: -0.8, z: -4.6, rot: 0.15, w: 1.6, d: 1.4, stories: 3, wall: marbleMat, roof: tealRoofMat, dmg: true },
  ].forEach((rv) => {
    const wy = getTerrainHeight(reefX + rv.x, reefZ + rv.z, chaosUnlocked);
    if (wy < 0.3) return;
    const bldg = createVenetianBuilding({
      width: rv.w,
      depth: rv.d,
      stories: rv.stories,
      wallMat: rv.dmg ? charredMat : rv.wall,
      trimMat: marbleMat,
      roofMat: rv.dmg ? darkObsidianMat : rv.roof,
      windowMat: rv.dmg ? windowDarkMat : windowLitMat,
      tiltZ: rv.dmg ? 0.08 : 0,
      damaged: rv.dmg,
      hasTower: rv.tower,
    });
    bldg.position.set(rv.x, wy - reefWorldY, rv.z);
    bldg.rotation.y = rv.rot;
    reefGroup.add(bldg);
  });

  // Darkness Occupation Banner, Battle Fires & Smoke in Reef Trade City (hidden when liberated)
  const reefDarkRift = new THREE.Group();
  const reefBanner = createOccupationBanner(darkObsidianMat, crimsonGlowMat, crimsonGlowMat, 1.25);
  reefBanner.position.set(1.8, 0.25, 1.5);
  reefDarkRift.add(reefBanner);
  reefGroup.add(reefDarkRift);
  addSmokeCluster(reefDarkRift, -2.8, 2.2, -1.6, 3, 4.6, 1.15, 'reef_trade_city');
  addSmokeCluster(reefDarkRift, 3.8, 2.0, -0.8, 3, 4.2, 1.05, 'reef_trade_city');
  addFireCluster(reefDarkRift, -3.2, 1.6, -2.2, 0.95, 'reef_trade_city');
  addFireCluster(reefDarkRift, 4.2, 1.5, -1.0, 0.85, 'reef_trade_city');
  occupiedEffects['reef_trade_city'] = [reefDarkRift];

  const reefSeaLocal = -reefWorldY;
  const reefPier = new THREE.Group();
  reefPier.position.set(-7.6, reefSeaLocal + 0.4, 3.2);
  reefPier.rotation.set(0.05, -1.25, 0.04);
  const reefDeck = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 4.8), timberMat);
  reefDeck.position.set(0, 0, 2.1);
  reefPier.add(reefDeck);
  reefGroup.add(reefPier);

  const reefShip = createSailingGalleon(charredMat, darkObsidianMat, blackSailMat, darkIronMat, crimsonGlowMat, 0.98, true);
  reefShip.position.set(-12.5, reefSeaLocal + 0.04, 5.4);
  reefShip.rotation.set(0.04, 0.4, 0.08);
  reefGroup.add(reefShip);
  bobbingShips.push({ obj: reefShip, baseY: reefSeaLocal + 0.04, phase: 2.8 });

  // =========================================================
  // 3. WALLED VENETIAN CITY 2: SOLSTICE HARBOR ([64, -26])
  // =========================================================
  const solX = 64;
  const solZ = -26;
  const solWorldY = getTerrainHeight(solX, solZ, chaosUnlocked);
  const solGroup = new THREE.Group();
  solGroup.position.set(solX - hubX, solWorldY - hubY, solZ - hubZ);
  group.add(solGroup);
  registerProxy(solX, solZ, solWorldY, 11.0, 'solstice_harbor');

  // Solstice Harbor Polygonal Arsenal Walls (breached on eastern seaward flank while occupied)
  buildPolygonCityWalls({
    parent: solGroup,
    originWorldX: solX,
    originWorldZ: solZ,
    originWorldY: solWorldY,
    pointsWorld: [
      [solX - 8.2, solZ - 2.0],
      [solX - 4.8, solZ - 7.8],
      [solX + 3.6, solZ - 7.6],
      [solX + 8.6, solZ - 2.4],
      [solX + 6.8, solZ + 5.8],
      [solX - 1.8, solZ + 7.4],
      [solX - 7.4, solZ + 4.4],
    ],
    gateIndices: [2, 6],
    breachIndices: [3],
    wallHeight: 2.35,
    wallThickness: 0.95,
    wallMat: marbleMat,
    trimMat: seaStoneMat,
    roofMat: terracottaMat,
    gateMat: goldTrimMat,
    chaosUnlocked,
  });

  // Great Solstice Maritime Lighthouse & Arsenal Bell-Tower
  const solTower = new THREE.Group();
  const sBase = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.5, 1.4, 8), seaStoneMat);
  sBase.position.y = 0.7;
  const sShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.15, 3.8, 8), marbleMat);
  sShaft.position.y = 3.2;
  sShaft.castShadow = true;
  const sLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.75, 8), warmLanternMat);
  sLantern.position.y = 5.4;
  const sCap = new THREE.Mesh(new THREE.ConeGeometry(1.25, 1.45, 8), terracottaMat);
  sCap.position.y = 6.45;
  solTower.add(sBase, sShaft, sLantern, sCap);
  solGroup.add(solTower);

  // 14 Tall Multi-Story Arsenal & Merchant Palazzos inside Solstice Harbor
  [
    { x: -4.4, z: -2.4, rot: 0.4, w: 1.9, d: 1.5, stories: 4, wall: ochreWallMat, roof: terracottaMat, dmg: true },
    { x: 0.6, z: -4.8, rot: -0.2, w: 2.1, d: 1.6, stories: 4, wall: marbleMat, roof: terracottaMat, dmg: false, tower: true },
    { x: 4.6, z: -2.0, rot: -0.7, w: 1.8, d: 1.5, stories: 3, wall: peachWallMat, roof: azureRoofMat, dmg: true },
    { x: -5.2, z: 2.0, rot: 0.9, w: 1.7, d: 1.5, stories: 3, wall: marbleMat, roof: terracottaMat, dmg: false },
    { x: 3.6, z: 2.8, rot: -1.1, w: 1.8, d: 1.5, stories: 3, wall: ochreWallMat, roof: terracottaMat, dmg: true },
    { x: -2.4, z: -5.4, rot: 0.15, w: 1.7, d: 1.4, stories: 3, wall: peachWallMat, roof: terracottaMat, dmg: false },
    { x: -5.8, z: -0.2, rot: 0.6, w: 1.6, d: 1.4, stories: 2, wall: ochreWallMat, roof: azureRoofMat, dmg: false },
    { x: -1.6, z: 4.2, rot: 0.25, w: 1.8, d: 1.5, stories: 3, wall: marbleMat, roof: terracottaMat, dmg: false },
    { x: 1.6, z: 4.4, rot: -0.35, w: 1.7, d: 1.4, stories: 3, wall: peachWallMat, roof: terracottaMat, dmg: true },
    { x: 5.2, z: 0.6, rot: -0.85, w: 1.7, d: 1.4, stories: 4, wall: ochreWallMat, roof: azureRoofMat, dmg: false },
    { x: -2.4, z: 1.4, rot: 0.3, w: 1.6, d: 1.4, stories: 3, wall: marbleMat, roof: terracottaMat, dmg: false },
    { x: 2.4, z: -2.2, rot: -0.4, w: 1.6, d: 1.4, stories: 3, wall: ochreWallMat, roof: terracottaMat, dmg: false },
    { x: 0.2, z: 2.2, rot: 0.1, w: 1.5, d: 1.3, stories: 2, wall: peachWallMat, roof: terracottaMat, dmg: false },
    { x: -3.2, z: -0.4, rot: 0.5, w: 1.5, d: 1.4, stories: 3, wall: marbleMat, roof: azureRoofMat, dmg: false },
  ].forEach((b) => {
    const wy = getTerrainHeight(solX + b.x, solZ + b.z, chaosUnlocked);
    if (wy < 0.3) return;
    const bldg = createVenetianBuilding({
      width: b.w,
      depth: b.d,
      stories: b.stories,
      wallMat: b.dmg ? charredMat : b.wall,
      trimMat: marbleMat,
      roofMat: b.dmg ? darkObsidianMat : b.roof,
      windowMat: b.dmg ? windowDarkMat : windowLitMat,
      tiltZ: b.dmg ? -0.08 : 0,
      damaged: b.dmg,
      hasTower: b.tower,
    });
    bldg.position.set(b.x, wy - solWorldY, b.z);
    bldg.rotation.y = b.rot;
    solGroup.add(bldg);
  });

  // Void Occupation Banners, Fires & Smoke inside Solstice Harbor (hidden when liberated)
  const solDarkRift = new THREE.Group();
  const solBanner = createOccupationBanner(darkObsidianMat, crimsonGlowMat, crimsonGlowMat, 1.25);
  solBanner.position.set(-2.2, 0.25, 1.8);
  solDarkRift.add(solBanner);
  solGroup.add(solDarkRift);
  addSmokeCluster(solDarkRift, -3.5, 2.2, -1.8, 3, 4.8, 1.2, 'solstice_harbor');
  addSmokeCluster(solDarkRift, 3.8, 2.0, 2.2, 3, 4.5, 1.1, 'solstice_harbor');
  addFireCluster(solDarkRift, 4.2, 1.6, -1.8, 0.95, 'solstice_harbor');
  addFireCluster(solDarkRift, -4.0, 1.6, -2.0, 0.9, 'solstice_harbor');
  occupiedEffects['solstice_harbor'] = [solDarkRift];

  const solSeaLocal = -solWorldY;
  const solPier = new THREE.Group();
  solPier.position.set(7.4, solSeaLocal + 0.42, -5.6);
  solPier.rotation.set(-0.04, 2.35, 0.03);
  const solDeck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 5.4), timberMat);
  solDeck.position.set(0, 0, 2.4);
  solPier.add(solDeck);
  solGroup.add(solPier);

  [
    { x: 12.6, z: -8.8, rot: -2.2, scale: 1.15 },
    { x: 15.8, z: -4.2, rot: -1.6, scale: 0.98 },
  ].forEach((sp, idx) => {
    const ship = createSailingGalleon(charredMat, darkObsidianMat, blackSailMat, darkIronMat, crimsonGlowMat, sp.scale, true);
    ship.position.set(sp.x, solSeaLocal + 0.04, sp.z);
    ship.rotation.y = sp.rot;
    solGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY: solSeaLocal + 0.04, phase: 4.3 + idx * 1.4 });
  });

  // =========================================================
  // 4. FROSTCROWN SPIRE — FROZEN MOUNTAIN DUNGEON ([-16, -54])
  // =========================================================
  const frX = -16;
  const frZ = -54;
  const frostWorldY = getTerrainHeight(frX, frZ, chaosUnlocked);
  const frostGroup = new THREE.Group();
  frostGroup.position.set(frX - hubX, frostWorldY - hubY, frZ - hubZ);
  group.add(frostGroup);
  registerProxy(frX, frZ, frostWorldY, 14.0, 'frostcrown_spire');

  const dungeonPlaza = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.0, 0.45, 8), seaStoneMat);
  dungeonPlaza.position.y = 0.15;
  dungeonPlaza.receiveShadow = true;
  frostGroup.add(dungeonPlaza);

  const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.4, 0.95), seaStoneMat);
  gatePillarL.position.set(-2.2, 2.2, -0.5);
  gatePillarL.castShadow = true;
  const gatePillarR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 4.4, 0.95), seaStoneMat);
  gatePillarR.position.set(2.2, 2.2, -0.5);
  gatePillarR.castShadow = true;
  const gateArch = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.95, 1.15), iceMat);
  gateArch.position.set(0, 4.55, -0.5);
  gateArch.castShadow = true;
  const portalCore = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.24, 8, 20), frostGlowMat);
  portalCore.position.set(0, 2.35, -0.5);
  frostGroup.add(gatePillarL, gatePillarR, gateArch, portalCore);
  rotatingParts.push({ obj: portalCore, speed: 0.75 });

  [
    [-3.8, -2.5, 0.95, 6.0],
    [3.9, -2.2, 0.9, 5.6],
    [-4.9, 1.8, 0.78, 4.4],
    [4.7, 2.1, 0.74, 4.1],
    [0, -4.6, 1.15, 7.2],
    [-2.4, -4.4, 0.7, 4.8],
  ].forEach(([ix, iz, rad, ht]) => {
    const wy = getTerrainHeight(frX + ix, frZ + iz, chaosUnlocked);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(rad, ht, 5), iceMat);
    spire.position.set(ix, wy - frostWorldY + ht * 0.42, iz);
    spire.castShadow = true;
    frostGroup.add(spire);
  });

  const waterfallCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, 0.2, 3.6),
    new THREE.Vector3(2.2, getTerrainHeight(frX + 2.2, frZ + 8.5, chaosUnlocked) - frostWorldY + 0.25, 8.5),
    new THREE.Vector3(4.0, getTerrainHeight(frX + 4.0, frZ + 15.0, chaosUnlocked) - frostWorldY + 0.25, 15.0),
    new THREE.Vector3(5.6, getTerrainHeight(frX + 5.6, frZ + 22.0, chaosUnlocked) - frostWorldY + 0.2, 22.0),
  ]);
  const wfGeo = new THREE.TubeGeometry(waterfallCurve, 22, 0.95, 6, false);
  wfGeo.scale(1, 0.24, 1);
  const wfMesh = new THREE.Mesh(wfGeo, frostGlowMat);
  frostGroup.add(wfMesh);

  // =========================================================
  // 5. WATER/ICE LORE LOCATION: GLASS-TIDE CATHEDRAL ([-68, -46])
  // =========================================================
  const catX = -68;
  const catZ = -46;
  const catRimY = getTerrainHeight(catX, catZ + 11, chaosUnlocked);
  const catCenterY = getTerrainHeight(catX, catZ, chaosUnlocked);
  const catGroup = new THREE.Group();
  catGroup.position.set(catX - hubX, -hubY, catZ - hubZ);
  group.add(catGroup);
  registerProxy(catX, catZ, Math.max(2.2, catRimY), 11.0, 'glass_tide_cathedral');

  const mirrorLake = new THREE.Mesh(new THREE.CircleGeometry(8.8, 24), mirrorLakeMat);
  mirrorLake.rotation.x = -Math.PI / 2;
  mirrorLake.position.y = Math.max(0.22, catCenterY + 0.55);
  mirrorLake.receiveShadow = true;
  catGroup.add(mirrorLake);

  const sunkenCath = new THREE.Group();
  sunkenCath.position.set(0, Math.max(0.15, catCenterY + 0.45), 0);
  sunkenCath.rotation.z = 0.09;
  sunkenCath.rotation.x = -0.05;

  const naveBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.4, 7.2), marbleMat);
  naveBase.position.y = 0.35;
  naveBase.receiveShadow = true;

  [
    [-2.0, -2.4],
    [2.0, -2.4],
    [-2.0, 0.2],
    [2.0, 0.2],
    [-2.0, 2.6],
    [2.0, 2.6],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 2.8, 6), marbleMat);
    col.position.set(px, 1.85, pz);
    col.castShadow = true;
    sunkenCath.add(col);
  });

  const bellTower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.6, 2.2), marbleMat);
  bellTower.position.set(0, 2.7, -2.0);
  bellTower.castShadow = true;
  const spireRoof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 3.2, 4), iceMat);
  spireRoof.position.set(0, 6.4, -2.0);
  spireRoof.rotation.y = Math.PI / 4;
  spireRoof.castShadow = true;

  const chimeOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), frostGlowMat);
  chimeOrb.position.set(0, 8.5, -2.0);
  floatingParts.push(chimeOrb);

  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 6, 16), frostGlowMat);
  roseRing.position.set(0, 3.1, -0.8);

  sunkenCath.add(naveBase, bellTower, spireRoof, chimeOrb, roseRing);
  catGroup.add(sunkenCath);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const sx = Math.cos(a) * 9.8;
    const sz = Math.sin(a) * 9.8;
    const sy = getTerrainHeight(catX + sx, catZ + sz, chaosUnlocked);
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.8 + (i % 2) * 1.1, 5), iceMat);
    shard.position.set(sx, sy + 1.15, sz);
    shard.rotation.z = -Math.cos(a) * 0.25;
    shard.rotation.x = Math.sin(a) * 0.25;
    catGroup.add(shard);
  }

  // =========================================================
  // 6. 8 WALLED ITALIAN-VENETIAN MINOR TOWNS (NO CIRCLES!)
  // =========================================================
  const attachTownOccupation = (
    townGroup: THREE.Group,
    id: string,
    wx: number,
    wz: number,
    wy: number
  ) => {
    const occG = new THREE.Group();
    const banner = createOccupationBanner(darkObsidianMat, crimsonGlowMat, crimsonGlowMat, 0.95);
    banner.position.set(-1.35, 0.15, 1.35);
    const debris = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), charredMat);
    debris.position.set(1.2, 0.25, -1.1);
    occG.add(banner, debris);
    addSmokeCluster(occG, 0.4, 1.5, -0.3, 2, 3.4, 0.95, id);
    addFireCluster(occG, 0.8, 0.9, -0.8, 0.72, id);
    townGroup.add(occG);
    occupiedEffects[id] = [occG];

    // Low stone perimeter wall around each town (hexagonal)
    buildPolygonCityWalls({
      parent: townGroup,
      originWorldX: wx,
      originWorldZ: wz,
      originWorldY: wy,
      pointsWorld: [
        [wx - 4.0, wz - 2.2],
        [wx + 0.5, wz - 4.2],
        [wx + 4.1, wz - 1.6],
        [wx + 3.4, wz + 3.2],
        [wx - 2.6, wz + 3.6],
      ],
      gateIndices: [4],
      wallHeight: 1.25,
      wallThickness: 0.55,
      wallMat: seaStoneMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      gateMat: timberMat,
      chaosUnlocked,
    });
  };

  // 6a. Mistwatch (Western Cape Lighthouse Town at [-96, 42])
  {
    const x = -96;
    const z = 42;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, Math.max(seaLevelLocal + 0.4, wy - hubY), z - hubZ);
    const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, 1.5, 8), seaStoneMat);
    lhBase.position.y = 0.7;
    const lhShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.9, 3.6, 8), marbleMat);
    lhShaft.position.y = 3.1;
    lhShaft.castShadow = true;
    const lhBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), crimsonGlowMat);
    lhBeacon.position.y = 5.3;
    const h1 = createVenetianBuilding({
      width: 1.55,
      depth: 1.3,
      stories: 2,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    h1.position.set(1.8, 0, 0.6);
    g.add(lhBase, lhShaft, lhBeacon, h1);
    attachTownOccupation(g, 'mistwatch', x, z, wy);
    group.add(g);
    rotatingParts.push({ obj: lhBeacon, speed: 1.5 });
    registerProxy(x, z, wy, 5.4, 'mistwatch');
  }

  // 6b. Tidehollow (NW Fjord Town at [-114, -44])
  {
    const x = -114;
    const z = -44;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const b1 = createVenetianBuilding({
      width: 1.5,
      depth: 1.3,
      stories: 3,
      wallMat: marbleMat,
      trimMat: seaStoneMat,
      roofMat: slateRoofMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    b1.position.set(-1.1, 0, -0.5);
    const b2 = createVenetianBuilding({
      width: 1.4,
      depth: 1.2,
      stories: 2,
      wallMat: charredMat,
      trimMat: seaStoneMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    b2.position.set(1.4, 0, 0.6);
    b2.rotation.y = -0.5;
    const dock = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 3.0), timberMat);
    dock.position.set(-2.4, -wy + 0.36, 1.6);
    dock.rotation.set(0.05, -0.8, 0.05);
    g.add(b1, b2, dock);
    attachTownOccupation(g, 'tidehollow', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'tidehollow');
  }

  // 6c. Frostveil Outpost (Alpine Stone Town at [-26, -24])
  {
    const x = -26;
    const z = -24;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const lodge = createVenetianBuilding({
      width: 1.9,
      depth: 1.5,
      stories: 3,
      wallMat: marbleMat,
      trimMat: seaStoneMat,
      roofMat: slateRoofMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    lodge.position.set(0, 0, -0.4);
    const h2 = createVenetianBuilding({
      width: 1.4,
      depth: 1.2,
      stories: 2,
      wallMat: charredMat,
      trimMat: seaStoneMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    h2.position.set(-1.8, 0, 0.9);
    g.add(lodge, h2);
    attachTownOccupation(g, 'frostveil_outpost', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'frostveil_outpost');
  }

  // 6d. Reedford (Central River Bridgehead at [-14, 18])
  {
    const x = -14;
    const z = 18;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const mill = createVenetianBuilding({
      width: 1.75,
      depth: 1.45,
      stories: 3,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    const waterWheel = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.14, 5, 10), timberMat);
    waterWheel.position.set(1.12, 0.85, 0);
    waterWheel.rotation.y = Math.PI / 2;
    const cot = createVenetianBuilding({
      width: 1.35,
      depth: 1.2,
      stories: 2,
      wallMat: peachWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    cot.position.set(-1.9, 0, 1.0);
    g.add(mill, waterWheel, cot);
    attachTownOccupation(g, 'reedford', x, z, wy);
    group.add(g);
    rotatingParts.push({ obj: waterWheel, speed: 1.1 });
    registerProxy(x, z, wy, 5.4, 'reedford');
  }

  // 6e. Lumenbrook (East-Central Caravan Granary Town at [24, 6])
  {
    const x = 24;
    const z = 6;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const hall = createVenetianBuilding({
      width: 2.0,
      depth: 1.6,
      stories: 3,
      wallMat: marbleMat,
      trimMat: seaStoneMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    const barn = createVenetianBuilding({
      width: 1.5,
      depth: 1.3,
      stories: 2,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    barn.position.set(1.8, 0, 0.8);
    g.add(hall, barn);
    attachTownOccupation(g, 'lumenbrook', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'lumenbrook');
  }

  // 6f. Shellcove (Southern Pearl Spit at [-48, 76])
  {
    const x = -48;
    const z = 76;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const b1 = createVenetianBuilding({
      width: 1.45,
      depth: 1.2,
      stories: 2,
      wallMat: marbleMat,
      trimMat: seaStoneMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
    });
    b1.position.set(-1.1, 0, -0.5);
    const b2 = createVenetianBuilding({
      width: 1.35,
      depth: 1.15,
      stories: 2,
      wallMat: peachWallMat,
      trimMat: marbleMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    b2.position.set(1.3, 0, 0.4);
    const jetty = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 3.0), timberMat);
    jetty.position.set(0.2, -wy + 0.35, 2.4);
    g.add(b1, b2, jetty);
    attachTownOccupation(g, 'shellcove', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.2, 'shellcove');
  }

  // 6g. Saltwind Reach (Eastern Salt-Terrace & Shipyard at [82, -6])
  {
    const x = 82;
    const z = -6;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const b1 = createVenetianBuilding({
      width: 1.6,
      depth: 1.35,
      stories: 3,
      wallMat: ochreWallMat,
      trimMat: marbleMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    b1.position.set(-1.3, 0, -0.5);
    const b2 = createVenetianBuilding({
      width: 1.5,
      depth: 1.25,
      stories: 2,
      wallMat: charredMat,
      trimMat: seaStoneMat,
      roofMat: darkObsidianMat,
      windowMat: windowDarkMat,
      damaged: true,
    });
    b2.position.set(1.4, 0, -0.8);
    g.add(b1, b2);
    attachTownOccupation(g, 'saltwind_reach', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'saltwind_reach');
  }

  // 6h. Amberfin Pier (Southeastern Customs Fort at [46, 38])
  {
    const x = 46;
    const z = 38;
    const wy = getTerrainHeight(x, z, chaosUnlocked);
    const g = new THREE.Group();
    g.position.set(x - hubX, wy - hubY, z - hubZ);
    const gatehouse = createVenetianBuilding({
      width: 1.7,
      depth: 1.45,
      stories: 3,
      wallMat: marbleMat,
      trimMat: seaStoneMat,
      roofMat: terracottaMat,
      windowMat: windowDarkMat,
      hasTower: true,
    });
    gatehouse.position.set(-0.4, 0, -0.3);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 4.2), timberMat);
    pier.position.set(1.6, -wy + 0.36, 2.2);
    pier.rotation.set(0.05, 0.55, 0.05);
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), crimsonGlowMat);
    beacon.position.set(2.5, -wy + 0.85, 3.6);
    g.add(gatehouse, pier, beacon);
    attachTownOccupation(g, 'amberfin_pier', x, z, wy);
    group.add(g);
    registerProxy(x, z, wy, 5.4, 'amberfin_pier');
  }

  // =========================================================
  // 7. 4 ENEMY DARKNESS OUTPOSTS / CAMPS (NO CIRCLES!)
  // =========================================================
  const outpostSpecs: Array<{ id: string; x: number; z: number; scale: number }> = [
    { id: 'outpost_ashen_fang', x: -34, z: 16, scale: 0.95 },
    { id: 'outpost_dreadreef', x: -84, z: -10, scale: 1.0 },
    { id: 'outpost_rimeblight', x: 12, z: -38, scale: 1.1 },
    { id: 'outpost_gloomwake', x: 38, z: 12, scale: 1.15 },
  ];

  outpostSpecs.forEach((op, idx) => {
    const oy = getTerrainHeight(op.x, op.z, chaosUnlocked);
    const og = new THREE.Group();
    og.position.set(op.x - hubX, oy - hubY, op.z - hubZ);
    og.scale.setScalar(op.scale);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.32, 6), darkObsidianMat);
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    og.add(pad);

    const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 3.0, 6), darkObsidianMat);
    towerBase.position.set(0, 1.55, -0.6);
    towerBase.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 0.45, 6), darkIronMat);
    crown.position.set(0, 3.1, -0.6);
    const darkCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshStandardMaterial({
        color: 0xc026d3,
        emissive: 0x9333ea,
        emissiveIntensity: 1.35,
        roughness: 0.25,
      })
    );
    darkCrystal.position.set(0, 4.15, -0.6);
    og.add(towerBase, crown, darkCrystal);
    outpostBeacons[op.id] = darkCrystal;
    floatingParts.push(darkCrystal);

    [
      { x: -1.7, z: 0.8, rot: 0.5 },
      { x: 1.8, z: 0.7, rot: -0.6 },
    ].forEach((wt) => {
      const tent = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.45, 4), darkBannerMat);
      tent.position.set(wt.x, 0.75, wt.z);
      tent.rotation.y = wt.rot;
      tent.castShadow = true;
      og.add(tent);
    });

    for (let p = 0; p < 8; p++) {
      const ang = (p / 8) * Math.PI * 2 + idx * 0.4;
      if (Math.abs(ang - Math.PI * 0.5) < 0.45) continue;
      const sx = Math.cos(ang) * 3.1;
      const sz = Math.sin(ang) * 3.1;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.65, 4), darkObsidianMat);
      spike.position.set(sx, 0.8, sz);
      spike.rotation.z = -Math.cos(ang) * 0.22;
      spike.rotation.x = Math.sin(ang) * 0.22;
      spike.castShadow = true;
      og.add(spike);
    }

    const smokeHolder = new THREE.Group();
    addSmokeCluster(smokeHolder, 0.2, 2.5, -0.6, 2, 3.5, 0.9, op.id);
    og.add(smokeHolder);
    occupiedEffects[op.id] = [smokeHolder];

    group.add(og);
    registerProxy(op.x, op.z, oy, 6.0, op.id);
  });

  // =========================================================
  // 7b. CHAOS & FIGHTING: ENEMY ARMADA, SIEGE BATTERIES & ANIMATED VOLLEYS
  // =========================================================
  const battleGroup = new THREE.Group();
  group.add(battleGroup);

  // Besieging Darkness Corsair Armada steaming toward Valenport's Standing Fleet
  const enemyFleetSpecs: Array<{ x: number; z: number; rot: number; scale: number }> = [
    { x: -91, z: 79, rot: 0.55, scale: 1.25 },
    { x: -83, z: 87, rot: 0.35, scale: 1.38 },
    { x: -72, z: 90, rot: 0.15, scale: 1.28 },
    { x: -61, z: 89, rot: -0.25, scale: 1.22 },
    { x: -53, z: 84, rot: -0.55, scale: 1.15 },
  ];
  enemyFleetSpecs.forEach((es, idx) => {
    const ship = createSailingGalleon(
      charredMat,
      darkObsidianMat,
      blackSailMat,
      crimsonSailMat,
      crimsonGlowMat,
      es.scale,
      true
    );
    const baseY = seaLevelLocal + 0.05;
    ship.position.set(es.x - hubX, baseY, es.z - hubZ);
    ship.rotation.y = es.rot;
    battleGroup.add(ship);
    bobbingShips.push({ obj: ship, baseY, phase: idx * 1.5 + 0.4 });
  });

  // 3 Darkness Land Siege Trebuchets / Bombard Batteries outside Valenport's walls
  [
    { x: -43, z: 33, rot: -2.2 },
    { x: -74, z: 34, rot: 2.3 },
    { x: -39, z: 54, rot: -1.7 },
  ].forEach((sb) => {
    const sy = getTerrainHeight(sb.x, sb.z, chaosUnlocked);
    const sg = new THREE.Group();
    sg.position.set(sb.x - hubX, Math.max(0.35, sy) - hubY, sb.z - hubZ);
    sg.rotation.y = sb.rot;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 2.0), darkObsidianMat);
    frame.position.y = 0.4;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 0.28), darkIronMat);
    arm.position.set(0, 1.35, 0.15);
    arm.rotation.x = 0.42;
    const brazier = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), flameGlowMat);
    brazier.position.set(0.95, 0.65, 0.75);
    sg.add(frame, arm, brazier);
    battleGroup.add(sg);
  });

  // Naval Battle Smoke & Fires along the Fleet Engagement Line
  addSmokeCluster(battleGroup, -75 - hubX, seaLevelLocal + 1.2, 78 - hubZ, 3, 5.2, 1.35, undefined, true);
  addSmokeCluster(battleGroup, -63 - hubX, seaLevelLocal + 1.2, 81 - hubZ, 3, 4.8, 1.25, undefined, true);
  addSmokeCluster(battleGroup, -44 - hubX, 1.4, 38 - hubZ, 2, 4.2, 1.1, undefined, true);

  // Pooled Animated Projectile Arcs + Impact Bursts (Zero GC inside tick!)
  interface VolleyArc {
    proj: THREE.Mesh;
    burst: THREE.Mesh;
    sx: number;
    sy: number;
    sz: number;
    ex: number;
    ey: number;
    ez: number;
    arcH: number;
    speed: number;
    phase: number;
  }

  const volleyPairs: Array<{
    from: [number, number];
    to: [number, number];
    allied: boolean;
    sea?: boolean;
    arcH: number;
    speed: number;
  }> = [
    // Allied Fleet & Chain Towers firing broadsides into Enemy Armada
    { from: [-69, 72], to: [-83, 87], allied: true, sea: true, arcH: 5.5, speed: 0.44 },
    { from: [-78, 68], to: [-91, 79], allied: true, sea: true, arcH: 5.0, speed: 0.48 },
    { from: [-62, 74], to: [-61, 89], allied: true, sea: true, arcH: 4.8, speed: 0.42 },
    { from: [-75, 54], to: [-83, 73], allied: true, sea: true, arcH: 6.2, speed: 0.39 },
    { from: [-56, 69], to: [-53, 84], allied: true, sea: true, arcH: 4.6, speed: 0.46 },
    // Darkness Armada firing back at Allied Fleet & Golden Horn
    { from: [-83, 87], to: [-73, 76], allied: false, sea: true, arcH: 5.2, speed: 0.45 },
    { from: [-91, 79], to: [-78, 68], allied: false, sea: true, arcH: 4.9, speed: 0.43 },
    { from: [-72, 90], to: [-64, 80], allied: false, sea: true, arcH: 5.4, speed: 0.41 },
    { from: [-61, 89], to: [-56, 69], allied: false, sea: true, arcH: 5.8, speed: 0.40 },
    // Darkness Land Siege Engines bombarding Valenport's Outer Curtain Walls
    { from: [-43, 33], to: [-51, 41], allied: false, arcH: 6.8, speed: 0.34 },
    { from: [-74, 34], to: [-65, 42], allied: false, arcH: 6.4, speed: 0.37 },
    { from: [-39, 54], to: [-49, 51], allied: false, arcH: 6.2, speed: 0.35 },
    // Valenport Wall Bastions firing defensive counter-volleys
    { from: [-53, 38], to: [-43, 33], allied: true, arcH: 6.4, speed: 0.36 },
    { from: [-66, 41], to: [-74, 34], allied: true, arcH: 6.0, speed: 0.38 },
  ];

  const projGeo = new THREE.SphereGeometry(0.32, 6, 6);
  const burstGeo = new THREE.SphereGeometry(0.95, 8, 6);
  const alliedShotMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const enemyShotMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  const volleyArcs: VolleyArc[] = volleyPairs.map((vp, idx) => {
    const syRaw = vp.sea ? 1.2 : Math.max(1.2, getTerrainHeight(vp.from[0], vp.from[1], chaosUnlocked) + 1.2);
    const eyRaw = vp.sea ? 0.5 : Math.max(1.0, getTerrainHeight(vp.to[0], vp.to[1], chaosUnlocked) + 1.0);
    const proj = new THREE.Mesh(projGeo, vp.allied ? alliedShotMat : enemyShotMat);
    const burst = new THREE.Mesh(
      burstGeo,
      new THREE.MeshBasicMaterial({
        color: vp.allied ? 0x38bdf8 : 0xf97316,
        transparent: true,
        opacity: 0.85,
      })
    );
    battleGroup.add(proj, burst);
    return {
      proj,
      burst,
      sx: vp.from[0] - hubX,
      sy: syRaw - hubY,
      sz: vp.from[1] - hubZ,
      ex: vp.to[0] - hubX,
      ey: eyRaw - hubY,
      ez: vp.to[1] - hubZ,
      arcH: vp.arcH,
      speed: vp.speed,
      phase: (idx * 0.27) % 1,
    };
  });

  // =========================================================
  // 7c. ANIMATED ROAMING DARKNESS PATROLS & SIEGE FORCES
  // =========================================================
  const patrolSpecs: Array<{
    cx: number;
    cz: number;
    r: number;
    phase: number;
    speed: number;
    kind: 'raider' | 'brute' | 'wraith';
    nodeId?: string;
  }> = [
    // Besieging Valenport's outer approach (active during Siege / until Pelagos is freed)
    { cx: -58, cz: 48, r: 17.5, phase: 0.2, speed: 0.34, kind: 'raider' },
    { cx: -58, cz: 48, r: 18.8, phase: 1.9, speed: -0.28, kind: 'brute' },
    { cx: -58, cz: 48, r: 19.6, phase: 3.6, speed: 0.26, kind: 'wraith' },
    { cx: -58, cz: 48, r: 18.2, phase: 5.0, speed: -0.31, kind: 'raider' },
    // Reef Trade City Occupation Patrols
    { cx: -106, cz: -16, r: 9.8, phase: 0.5, speed: 0.42, kind: 'raider', nodeId: 'reef_trade_city' },
    { cx: -106, cz: -16, r: 11.2, phase: 2.6, speed: -0.34, kind: 'brute', nodeId: 'reef_trade_city' },
    { cx: -106, cz: -16, r: 6.8, phase: 4.1, speed: 0.55, kind: 'wraith', nodeId: 'reef_trade_city' },
    // Solstice Harbor Occupation Patrols
    { cx: 64, cz: -26, r: 10.2, phase: 0.8, speed: 0.4, kind: 'brute', nodeId: 'solstice_harbor' },
    { cx: 64, cz: -26, r: 11.5, phase: 3.1, speed: -0.36, kind: 'raider', nodeId: 'solstice_harbor' },
    { cx: 64, cz: -26, r: 7.0, phase: 5.2, speed: 0.5, kind: 'wraith', nodeId: 'solstice_harbor' },
    // Highway & Town Patrols
    { cx: -14, cz: 18, r: 5.8, phase: 1.0, speed: 0.48, kind: 'brute', nodeId: 'reedford' },
    { cx: 24, cz: 6, r: 5.8, phase: 2.4, speed: -0.44, kind: 'raider', nodeId: 'lumenbrook' },
    { cx: -26, cz: -24, r: 5.6, phase: 3.8, speed: 0.46, kind: 'wraith', nodeId: 'frostveil_outpost' },
    { cx: -96, cz: 42, r: 5.5, phase: 0.4, speed: -0.45, kind: 'raider', nodeId: 'mistwatch' },
    // Outpost Guards
    { cx: -34, cz: 16, r: 5.6, phase: 1.4, speed: 0.52, kind: 'raider', nodeId: 'outpost_ashen_fang' },
    { cx: 38, cz: 12, r: 5.8, phase: 4.5, speed: -0.46, kind: 'brute', nodeId: 'outpost_gloomwake' },
  ];

  patrolSpecs.forEach((ps) => {
    const unit = createDarknessPatrolUnit(ps.kind);
    const px = ps.cx + Math.cos(ps.phase) * ps.r;
    const pz = ps.cz + Math.sin(ps.phase) * ps.r;
    const py = getTerrainHeight(px, pz, chaosUnlocked);
    unit.position.set(px - hubX, Math.max(0.25, py) - hubY + 0.1, pz - hubZ);
    group.add(unit);
    patrolAgents.push({
      obj: unit,
      centerX: ps.cx,
      centerZ: ps.cz,
      radius: ps.r,
      phase: ps.phase,
      speed: ps.speed,
      nodeId: ps.nodeId,
    });
  });

  // =========================================================
  // 8. HIDDEN OFFSHORE SMUGGLER'S COVE ISLAND ([-124, 62])
  // =========================================================
  const smX = -124;
  const smZ = 62;
  const smugWorldY = getTerrainHeight(smX, smZ, chaosUnlocked);
  const smugGroup = new THREE.Group();
  smugGroup.position.set(smX - hubX, smugWorldY - hubY, smZ - hubZ);
  group.add(smugGroup);
  registerProxy(smX, smZ, smugWorldY, 6.5, 'smugglers_cove');

  const smugTent = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.65, 4), coralPinkMat);
  smugTent.position.set(-0.6, 0.85, -0.4);
  smugTent.rotation.y = 0.5;
  const smugCrates = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.9), timberMat);
  smugCrates.position.set(1.2, 0.4, 0.5);
  const smugLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), warmLanternMat);
  smugLantern.position.set(1.2, 1.1, 0.5);
  const smugDock = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 3.6), timberMat);
  smugDock.position.set(1.8, -smugWorldY + 0.38, 2.4);
  smugGroup.add(smugTent, smugCrates, smugLantern, smugDock);

  const corsairShip = createSailingGalleon(
    timberMat,
    seaStoneMat,
    blackSailMat,
    goldTrimMat,
    coralPinkMat,
    0.92
  );
  corsairShip.position.set(4.5, -smugWorldY + 0.04, 4.5);
  corsairShip.rotation.y = 0.8;
  smugGroup.add(corsairShip);
  bobbingShips.push({ obj: corsairShip, baseY: -smugWorldY + 0.04, phase: 1.7 });

  // =========================================================
  // 9. 3 ANCIENT TIDE SHRINES (OBELISKS)
  // =========================================================
  [
    { id: 'tide_shrine_north', x: -42, z: -16 },
    { id: 'tide_shrine_west', x: -84, z: 14 },
    { id: 'tide_shrine_east', x: 44, z: -8 },
  ].forEach((sc) => {
    const sy = getTerrainHeight(sc.x, sc.z, chaosUnlocked);
    const sg = new THREE.Group();
    sg.position.set(sc.x - hubX, sy - hubY, sc.z - hubZ);
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.65, 0.35, 6), seaStoneMat);
    dais.position.y = 0.15;
    const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 2.2, 4), marbleMat);
    obelisk.position.y = 1.3;
    obelisk.castShadow = true;
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.4, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    );
    orb.position.y = 2.85;
    sg.add(dais, obelisk, orb);
    group.add(sg);
    floatingParts.push(orb);
    shrineBeacons[sc.id] = orb;
    registerProxy(sc.x, sc.z, sy, 4.6, sc.id);
  });

  // =========================================================
  // 10. 3 SUNKEN SHIPWRECKS (SALVAGEABLE IN BAYS)
  // =========================================================
  [
    { id: 'wreck_galleon', x: -88, z: 62, rot: 0.4 },
    { id: 'wreck_schooner', x: 84, z: 24, rot: -0.7 },
    { id: 'wreck_barge', x: -126, z: 6, rot: 1.1 },
  ].forEach((wc, idx) => {
    const wg = new THREE.Group();
    wg.position.set(wc.x - hubX, seaLevelLocal + 0.05, wc.z - hubZ);
    wg.rotation.y = wc.rot;
    const brokenHull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 2.6), timberMat);
    brokenHull.rotation.z = 0.42;
    brokenHull.rotation.x = -0.25;
    const snappedMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.0, 5), timberMat);
    snappedMast.position.set(0.2, 0.7, 0.2);
    snappedMast.rotation.z = -0.45;
    const buoy = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), warmLanternMat);
    buoy.position.set(-0.6, 1.35, 0.5);
    wg.add(brokenHull, snappedMast, buoy);
    group.add(wg);
    bobbingShips.push({ obj: wg, baseY: seaLevelLocal + 0.05, phase: idx * 1.9 + 0.7 });
    registerProxy(wc.x, wc.z, 0.5, 4.8, wc.id);
  });

  // =========================================================
  // 11. PELAGOS SPUR ROADS & FROSTCROWN / CATHEDRAL TRAILS
  // =========================================================
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-58, 48],
      [-74, 43],
      [-86, 40],
      [-96, 42],
    ],
    roadMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-58, 48],
      [-53, 62],
      [-48, 76],
    ],
    roadMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-106, -16],
      [-112, -30],
      [-114, -44],
    ],
    roadMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-106, -16],
      [-92, -26],
      [-78, -33],
      [-68, -36],
    ],
    roadMat,
    frostGlowMat,
    seaStoneMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [-14, 18],
      [-21, -2],
      [-26, -24],
      [-21, -38],
      [-16, -48],
    ],
    roadMat,
    frostGlowMat,
    seaStoneMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [24, 6],
      [35, 22],
      [46, 38],
    ],
    roadMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );
  buildCoastalTradeRoad(
    group,
    hubX,
    hubZ,
    hubY,
    [
      [64, -26],
      [75, -16],
      [82, -6],
    ],
    roadMat,
    warmLanternMat,
    timberMat,
    chaosUnlocked
  );

  // =========================================================
  // 12. CORAL REEFS & COASTAL PINES
  // =========================================================
  const palmMat = new THREE.MeshStandardMaterial({
    color: 0x2d6a4f,
    roughness: 0.8,
    flatShading: true,
  });

  for (let i = 0; i < 90; i++) {
    const angle = hash2D(i * 1.9, 7.3) * Math.PI * 2;
    const dist = 14.0 + hash2D(i * 3.7, 2.9) * 85.0;
    const px = Math.cos(angle) * dist + 22;
    const pz = Math.sin(angle) * dist - 14;
    const wx = hubX + px;
    const wz = hubZ + pz;
    const py = getTerrainHeight(wx, wz, chaosUnlocked);

    if (
      Math.hypot(wx + 58, wz - 48) < 15 ||
      Math.hypot(wx + 106, wz + 16) < 12 ||
      Math.hypot(wx - 64, wz + 26) < 13 ||
      Math.hypot(wx + 16, wz + 54) < 18 ||
      Math.hypot(wx + 68, wz + 46) < 14
    ) {
      continue;
    }

    if (py < 0.15 && py > -1.8) {
      const coral = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42 + hash2D(i, 4) * 0.34, 0),
        i % 2 === 0 ? coralPinkMat : waterGlowMat
      );
      coral.position.set(px, seaLevelLocal + 0.08, pz);
      coral.scale.set(1.2, 0.85, 1.0);
      group.add(coral);
    } else if (py >= 0.6 && py < 7.2) {
      const s = 0.85 + hash2D(i, 12) * 0.65;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11 * s, 0.17 * s, 1.35 * s, 5),
        timberMat
      );
      trunk.position.set(px, py - hubY + 0.65 * s, pz);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.75 * s, 1.75 * s, 6), palmMat);
      canopy.position.set(px, py - hubY + 1.75 * s, pz);
      canopy.castShadow = true;
      group.add(trunk, canopy);
    }
  }

  // Zero-GC per-frame Chaos, Naval Broadside, Explosion & Smoke Animation Callback
  const updateBattleEffects = (
    elapsed: number,
    _prologueDone: boolean,
    allZonesFree: boolean,
    isNodeFree: (nodeId: string) => boolean
  ) => {
    const showNavalSiege = !allZonesFree;
    battleGroup.visible = showNavalSiege;

    if (showNavalSiege) {
      for (let i = 0; i < volleyArcs.length; i++) {
        const v = volleyArcs[i];
        const t = (elapsed * v.speed + v.phase) % 1;
        if (t < 0.84) {
          const u = t / 0.84;
          v.proj.visible = true;
          v.proj.position.set(
            v.sx + (v.ex - v.sx) * u,
            v.sy + (v.ey - v.sy) * u + Math.sin(u * Math.PI) * v.arcH,
            v.sz + (v.ez - v.sz) * u
          );
          v.burst.visible = false;
        } else {
          const bu = (t - 0.84) / 0.16;
          v.proj.visible = false;
          v.burst.visible = true;
          v.burst.position.set(v.ex, v.ey + 0.25, v.ez);
          const bs = 0.4 + Math.sin(bu * Math.PI) * 1.45;
          v.burst.scale.setScalar(bs);
        }
      }
    }

    for (let i = 0; i < smokePlumes.length; i++) {
      const sp = smokePlumes[i];
      const active = sp.nodeId
        ? !isNodeFree(sp.nodeId)
        : sp.onlyWhilePrologue
        ? showNavalSiege
        : true;
      sp.mesh.visible = active;
      if (!active) continue;

      const t = (elapsed * sp.speed + sp.phase) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(elapsed * 1.2 + sp.phase * 6) * 0.45,
        sp.baseY + t * sp.rise,
        sp.baseZ + Math.cos(elapsed * 0.9 + sp.phase * 5) * 0.35
      );
      const s = 0.45 + Math.sin(t * Math.PI) * sp.maxScale;
      sp.mesh.scale.setScalar(s);
    }

    for (let i = 0; i < fireFlickers.length; i++) {
      const ff = fireFlickers[i];
      const active = ff.nodeId ? !isNodeFree(ff.nodeId) : true;
      ff.mesh.visible = active;
      if (!active) continue;
      const pulse = 0.82 + Math.sin(elapsed * 9.5 + ff.phase) * 0.26;
      ff.mesh.scale.set(ff.baseScale, ff.baseScale * pulse, ff.baseScale);
    }
  };

  return {
    floatingParts,
    bobbingShips,
    rotatingParts,
    extraHitProxies,
    shrineBeacons,
    outpostBeacons,
    occupiedBorders,
    occupiedEffects,
    patrolAgents,
    updateBattleEffects,
  };
}
