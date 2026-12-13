import * as THREE from 'three';
import { ContinentDef, HeroClassId } from '../types/game';
import { CONTINENTS } from '../data/worldMapData';
import { fbm2D, getTerrainHeight, hash2D } from './terrainMath';
import { buildFireDistrict, PatrolAgent } from './continents/fireDistrict';
import { buildWaterDistrict } from './continents/waterDistrict';

export { getTerrainHeight } from './terrainMath';

export interface BuiltLandmark {
  def: ContinentDef;
  group: THREE.Group;
  beaconMesh: THREE.Mesh;
  floatingParts: THREE.Object3D[];
  bobbingShips: Array<{ obj: THREE.Object3D; baseY: number; phase: number }>;
  rotatingParts: Array<{ obj: THREE.Object3D; speed: number }>;
  shrineBeacons: Record<string, THREE.Mesh>;
  outpostBeacons: Record<string, THREE.Mesh>;
  occupiedBorders: Record<string, THREE.Mesh[]>;
  occupiedEffects: Record<string, THREE.Object3D[]>;
  patrolAgents: PatrolAgent[];
  updateBattleEffects?: (
    elapsed: number,
    prologueDone: boolean,
    allZonesFree: boolean,
    isNodeFree: (nodeId: string) => boolean
  ) => void;
  hitProxy: THREE.Mesh;
  extraHitProxies: THREE.Mesh[];
  groundY: number;
}

const _tmpColor = new THREE.Color();
const _waterColor = new THREE.Color(0x235975);
const _valleyMeadow = new THREE.Color(0x2f5a47);
const _sunlitMeadow = new THREE.Color(0x3a6b54);
const _cliffColor = new THREE.Color(0x3a404f);
const _sandColor = new THREE.Color(0x746c59);
const _shallowAqua = new THREE.Color(0x1f647d);
const _snowColor = new THREE.Color(0xdbeafe);
const _glacialIce = new THREE.Color(0x7dd3fc);
const _corruptionTint = new THREE.Color(0x261733);
const _scarredEarth = new THREE.Color(0x33202d);
const _reclaimTint = new THREE.Color(0x527a56);

const OCCUPIED_HOTSPOTS: Array<[number, number, number]> = [
  [-106, -16, 14.5], // Reef Trade City
  [64, -26, 15.0], // Solstice Harbor
  [-34, 16, 10.5], // Ashen Fang
  [-84, -10, 10.5], // Dreadreef
  [12, -38, 10.5], // Rimeblight
  [38, 12, 10.5], // Gloomwake
  [-96, 42, 8.0],
  [-114, -44, 8.0],
  [-26, -24, 8.0],
  [-14, 18, 8.5],
  [24, 6, 8.5],
  [-48, 76, 8.0],
  [82, -6, 8.5],
  [46, 38, 8.0],
];

function getTerrainColor(
  x: number,
  z: number,
  h: number,
  slope: number,
  reclaimedIds: string[],
  out: THREE.Color
): void {
  const dWest = Math.hypot(x + 76, z - 18);
  const dCenter = Math.hypot(x + 12, z - 12);
  const dEast = Math.hypot(x - 56, z + 14);

  const wWest = 1 / (dWest * dWest + 1400);
  const wCenter = 1.25 / (dCenter * dCenter + 1600);
  const wEast = 1.15 / (dEast * dEast + 1400);
  const wSum = wWest + wCenter + wEast;

  const cW = _waterColor.clone();
  if (reclaimedIds.includes('water')) cW.lerp(_reclaimTint, 0.25);

  out.setRGB(
    (cW.r * wWest + _valleyMeadow.r * wCenter + _sunlitMeadow.r * wEast) / wSum,
    (cW.g * wWest + _valleyMeadow.g * wCenter + _sunlitMeadow.g * wEast) / wSum,
    (cW.b * wWest + _valleyMeadow.b * wCenter + _sunlitMeadow.b * wEast) / wSum
  );

  const n = (fbm2D(x * 0.055 + 2.4, z * 0.055 - 5.1, 2) - 0.5) * 0.14;
  out.offsetHSL(0, 0, n);

  if (h < 0.16) {
    out.lerp(_shallowAqua, 0.68);
  } else if (h < 0.56) {
    const t = THREE.MathUtils.clamp((0.56 - h) / 1.1, 0, 1);
    out.lerp(_sandColor, t * 0.8);
  }

  if (slope > 0.3) {
    const t = THREE.MathUtils.clamp((slope - 0.3) / 0.4, 0, 1);
    out.lerp(_cliffColor, t * 0.85);
  }

  // Subtle scarring near occupied hubs; primary crimson/friendly border is rendered live by the shader
  if (!reclaimedIds.includes('water')) {
    for (let i = 0; i < OCCUPIED_HOTSPOTS.length; i++) {
      const [ox, oz, rad] = OCCUPIED_HOTSPOTS[i];
      const dOp = Math.hypot(x - ox, z - oz);
      if (dOp < rad) {
        out.lerp(_scarredEarth, (1 - dOp / rad) * 0.34);
      }
    }
  }

  // Glacial Snow & Ice on Northern Frostcrown Spire & Glass-Tide Cathedral Rim
  if (z < -16 && h > 5.8) {
    const snowT = THREE.MathUtils.clamp((h - 5.8) / 4.2, 0, 1);
    out.lerp(_snowColor, snowT * 0.88);
    if (h > 11.5) {
      out.lerp(_glacialIce, 0.3);
    }
  }
  const dCath = Math.hypot(x + 68, z + 46);
  if (dCath < 14.5 && h > 3.6) {
    out.lerp(_glacialIce, 0.34);
  }
}

export function createSeaTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0e1b30';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const v = ((x * 29 + y * 17) % 23) / 23;
      if (v > 0.79) {
        ctx.fillStyle = '#1b3559';
        ctx.fillRect(x, y, 3, 1);
      } else if (v < 0.14) {
        ctx.fillStyle = '#091221';
        ctx.fillRect(x, y, 2, 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(78, 64);
  return tex;
}

const PELAGOS_TERRITORY_NODES: Array<{ id: string; x: number; z: number; r: number }> = [
  { id: 'reef_trade_city', x: -106, z: -16, r: 24 },
  { id: 'solstice_harbor', x: 64, z: -26, r: 25 },
  { id: 'frostcrown_spire', x: -16, z: -54, r: 26 },
  { id: 'mistwatch', x: -96, z: 42, r: 17 },
  { id: 'tidehollow', x: -114, z: -44, r: 18 },
  { id: 'frostveil_outpost', x: -26, z: -24, r: 17 },
  { id: 'reedford', x: -14, z: 18, r: 18 },
  { id: 'lumenbrook', x: 24, z: 6, r: 18 },
  { id: 'shellcove', x: -48, z: 76, r: 15 },
  { id: 'saltwind_reach', x: 82, z: -6, r: 18 },
  { id: 'amberfin_pier', x: 46, z: 38, r: 18 },
  { id: 'outpost_ashen_fang', x: -34, z: 16, r: 17 },
  { id: 'outpost_dreadreef', x: -84, z: -10, r: 17 },
  { id: 'outpost_rimeblight', x: 12, z: -38, r: 18 },
  { id: 'outpost_gloomwake', x: 38, z: 12, r: 18 },
];

export interface DynamicTerrainHandle {
  mesh: THREE.Mesh;
  updateTerritory: (
    liberatedIds: string[],
    clearedOutposts: string[],
    reclaimedIds: string[],
    elapsed: number
  ) => void;
}

export function buildContinuousTerrainMesh(
  reclaimedIds: string[],
  chaosUnlocked: boolean
): DynamicTerrainHandle {
  const width = 540;
  const depth = 440;
  const segX = 240;
  const segZ = 196;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const count = pos.count;
  const heights = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = getTerrainHeight(x, z, chaosUnlocked);
    heights[i] = h;
    pos.setY(i, h);
  }

  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = heights[i];
    const ny = normals.getY(i);
    const slope = 1 - Math.max(0, ny);
    getTerrainColor(x, z, h, slope, reclaimedIds, _tmpColor);
    colors[i * 3] = _tmpColor.r;
    colors[i * 3 + 1] = _tmpColor.g;
    colors[i * 3 + 2] = _tmpColor.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const uniforms = {
    uTime: { value: 0 },
    uAllClear: { value: 0 },
    uFriendly: { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 10, 0)) },
    uEnemy: { value: Array.from({ length: 16 }, () => new THREE.Vector4(0, 0, 10, 0)) },
  };

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.06,
    flatShading: true,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uAllClear = uniforms.uAllClear;
    shader.uniforms.uFriendly = uniforms.uFriendly;
    shader.uniforms.uEnemy = uniforms.uEnemy;

    shader.vertexShader =
      'varying vec3 vWorldPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader =
      `varying vec3 vWorldPos;
      uniform float uTime;
      uniform float uAllClear;
      uniform vec4 uFriendly[16];
      uniform vec4 uEnemy[16];

      float sminPoly(float a, float b, float k) {
        float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
        return mix(b, a, h) - k * h * (1.0 - h);
      }

      void computeFrontline(vec2 p, out float diff, out float hasEnemy) {
        float fDist = 999.0;
        float eDist = 999.0;
        hasEnemy = 0.0;
        for (int i = 0; i < 16; i++) {
          if (uFriendly[i].w > 0.5) {
            fDist = sminPoly(fDist, length(p - uFriendly[i].xy) - uFriendly[i].z, 8.5);
          }
          if (uEnemy[i].w > 0.5) {
            hasEnemy = 1.0;
            eDist = sminPoly(eDist, length(p - uEnemy[i].xy) - uEnemy[i].z, 8.5);
          }
        }
        float wobble = sin(p.x * 0.075 + p.y * 0.04) * 2.1 + cos(p.y * 0.085 - p.x * 0.05) * 1.6;
        diff = (fDist - eDist) + wobble;
      }
      \n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float tDiff;
          float tHasEnemy;
          computeFrontline(vWorldPos.xz, tDiff, tHasEnemy);
          float onLand = smoothstep(0.05, 0.55, vWorldPos.y);
          float enemyZone = tHasEnemy * (1.0 - uAllClear) * smoothstep(-1.5, 1.5, tDiff) * onLand;
          float friendlyZone = (1.0 - enemyZone) * onLand;
          float contour = smoothstep(0.84, 0.98, abs(sin(vWorldPos.y * 4.2))) * 0.14;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.36, 0.44), friendlyZone * 0.22);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.54, 0.11, 0.20) + vec3(contour * 0.22, 0.0, contour * 0.08), enemyZone * 0.56);
          `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float eDiff;
          float eHasEnemy;
          computeFrontline(vWorldPos.xz, eDiff, eHasEnemy);
          float eOnLand = smoothstep(0.05, 0.55, vWorldPos.y);
          float activeFront = eHasEnemy * (1.0 - uAllClear) * eOnLand;
          float seamCore = smoothstep(2.1, 0.0, abs(eDiff)) * activeFront;
          float seamHalo = smoothstep(5.4, 0.0, abs(eDiff)) * activeFront;
          float pulse = 0.85 + 0.25 * sin(uTime * 3.0 + vWorldPos.x * 0.12 - vWorldPos.z * 0.12);
          float coastRim = smoothstep(0.02, 0.35, vWorldPos.y) * smoothstep(1.15, 0.35, vWorldPos.y);
          float isEnemyCoast = smoothstep(-0.8, 0.8, eDiff) * eHasEnemy * (1.0 - uAllClear);
          vec3 coastColor = mix(vec3(0.16, 0.56, 0.74), vec3(0.90, 0.18, 0.32), isEnemyCoast);
          totalEmissiveRadiance += coastColor * coastRim * 0.26;
          totalEmissiveRadiance += vec3(0.98, 0.32, 0.40) * seamHalo * 0.42;
          totalEmissiveRadiance += vec3(1.0, 0.94, 0.80) * seamCore * pulse * 1.15;
          `
        );
  };

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;

  const updateTerritory = (
    liberatedIds: string[],
    clearedOutposts: string[],
    reclaimedList: string[],
    elapsed: number
  ) => {
    uniforms.uTime.value = elapsed;
    const allReclaimed = reclaimedList.includes('water');
    const prologueDone = allReclaimed || liberatedIds.includes('valenport_prologue');

    // Valenport Standing Capital Sanctuary expands slightly once the Prologue defense succeeds
    uniforms.uFriendly.value[0].set(-58, 48, prologueDone ? 24.5 : 20.5, 1);

    let enemyCount = 0;
    for (let i = 0; i < PELAGOS_TERRITORY_NODES.length; i++) {
      const node = PELAGOS_TERRITORY_NODES[i];
      const isFree =
        allReclaimed ||
        liberatedIds.includes(node.id) ||
        clearedOutposts.includes(node.id);
      if (isFree) {
        uniforms.uFriendly.value[i + 1].set(node.x, node.z, node.r, 1);
        uniforms.uEnemy.value[i].set(0, 0, 0, 0);
      } else {
        uniforms.uFriendly.value[i + 1].set(0, 0, 0, 0);
        uniforms.uEnemy.value[i].set(node.x, node.z, node.r, 1);
        enemyCount++;
      }
    }
    uniforms.uEnemy.value[15].set(0, 0, 0, 0);
    uniforms.uAllClear.value = enemyCount === 0 ? 1 : 0;
  };

  updateTerritory([], [], reclaimedIds, 0);

  return { mesh, updateTerritory };
}

export interface StoryAdvanceHandle {
  group: THREE.Group;
  setRoute: (waypoints: Array<[number, number]>, isPrologue: boolean, isComplete: boolean) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildStoryAdvanceLine(chaosUnlocked: boolean): StoryAdvanceHandle {
  const group = new THREE.Group();

  const uniforms = {
    uTime: { value: 0 },
    uColorBase: { value: new THREE.Color(0x38bdf8) },
    uColorCore: { value: new THREE.Color(0xfef9c3) },
  };

  const ribbonMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorBase;
      uniform vec3 uColorCore;
      varying vec2 vUv;

      void main() {
        float edge = sin(vUv.y * 3.14159265);
        edge = pow(max(0.0, edge), 0.72);

        float chevCoord = vUv.x * 16.0 - uTime * 1.85 - abs(vUv.y - 0.5) * 1.35;
        float chev = fract(chevCoord);
        float dash = smoothstep(0.12, 0.42, chev) * smoothstep(0.95, 0.62, chev);

        float head = fract(uTime * 0.44);
        float dHead = abs(vUv.x - head);
        float comet = smoothstep(0.13, 0.0, dHead);

        float tipGlow = smoothstep(0.84, 1.0, vUv.x) * (0.5 + 0.3 * sin(uTime * 4.0));
        float intensity = (0.24 + 0.68 * dash + 0.95 * comet + tipGlow) * edge;

        vec3 col = mix(uColorBase, uColorCore, clamp(0.32 + 0.45 * dash + 0.75 * comet, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(intensity, 0.0, 0.96));
      }
    `,
  });

  const ribbonGeo = new THREE.BufferGeometry();
  const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbonMesh.renderOrder = 4;
  group.add(ribbonMesh);

  // Target spearhead beacon at the end of the moving story line
  const targetMarker = new THREE.Group();
  const diamondMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.95,
  });
  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), diamondMat);
  diamond.position.y = 4.2;

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  const targetRing = new THREE.Mesh(new THREE.RingGeometry(2.5, 3.15, 4), ringMat);
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.rotation.z = Math.PI / 4;
  targetRing.position.y = 0.65;

  targetMarker.add(diamond, targetRing);
  group.add(targetMarker);

  const setRoute = (
    waypoints: Array<[number, number]>,
    isPrologue: boolean,
    isComplete: boolean
  ) => {
    if (waypoints.length < 2) {
      group.visible = false;
      return;
    }
    group.visible = true;

    if (isPrologue) {
      uniforms.uColorBase.value.setHex(0xf43f5e);
      uniforms.uColorCore.value.setHex(0xfef08a);
      diamondMat.color.setHex(0xfef08a);
      ringMat.color.setHex(0xf43f5e);
    } else if (isComplete) {
      uniforms.uColorBase.value.setHex(0x34d399);
      uniforms.uColorCore.value.setHex(0xfef9c3);
      diamondMat.color.setHex(0x34d399);
      ringMat.color.setHex(0x34d399);
    } else {
      uniforms.uColorBase.value.setHex(0x38bdf8);
      uniforms.uColorCore.value.setHex(0xffffff);
      diamondMat.color.setHex(0xfef08a);
      ringMat.color.setHex(0x38bdf8);
    }

    const ctrlPts = waypoints.map(([wx, wz]) => {
      const ty = getTerrainHeight(wx, wz, chaosUnlocked);
      return new THREE.Vector3(wx, Math.max(0.5, ty) + 0.9, wz);
    });

    const curve = new THREE.CatmullRomCurve3(ctrlPts, false, 'catmullrom', 0.45);
    const segments = 96;
    const halfWidth = 1.05;
    const positions = new Float32Array((segments + 1) * 2 * 3);
    const uvs = new Float32Array((segments + 1) * 2 * 2);
    const indices: number[] = [];

    const pt = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const side = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      curve.getPointAt(t, pt);
      curve.getTangentAt(t, tan).normalize();
      side.crossVectors(tan, up).normalize();

      const ty = getTerrainHeight(pt.x, pt.z, chaosUnlocked);
      const yPos = Math.max(0.75, ty + 0.72, pt.y * 0.35 + (ty + 0.72) * 0.65);

      const leftIdx = i * 2;
      const rightIdx = i * 2 + 1;

      positions[leftIdx * 3] = pt.x - side.x * halfWidth;
      positions[leftIdx * 3 + 1] = yPos;
      positions[leftIdx * 3 + 2] = pt.z - side.z * halfWidth;

      positions[rightIdx * 3] = pt.x + side.x * halfWidth;
      positions[rightIdx * 3 + 1] = yPos;
      positions[rightIdx * 3 + 2] = pt.z + side.z * halfWidth;

      uvs[leftIdx * 2] = t;
      uvs[leftIdx * 2 + 1] = 0;
      uvs[rightIdx * 2] = t;
      uvs[rightIdx * 2 + 1] = 1;

      if (i < segments) {
        const a = leftIdx;
        const b = rightIdx;
        const c = leftIdx + 2;
        const d = rightIdx + 2;
        indices.push(a, b, c, b, d, c);
      }
    }

    ribbonGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ribbonGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    ribbonGeo.setIndex(indices);
    ribbonGeo.computeBoundingSphere();

    const lastWp = waypoints[waypoints.length - 1];
    const endY = Math.max(0.5, getTerrainHeight(lastWp[0], lastWp[1], chaosUnlocked));
    targetMarker.position.set(lastWp[0], endY, lastWp[1]);
  };

  const update = (elapsed: number) => {
    uniforms.uTime.value = elapsed;
    diamond.rotation.y = elapsed * 2.2;
    diamond.position.y = 4.5 + Math.sin(elapsed * 3.2) * 0.45;
    const s = 1 + Math.sin(elapsed * 3.6) * 0.14;
    targetRing.scale.set(s, s, 1);
  };

  const dispose = () => {
    ribbonGeo.dispose();
    ribbonMat.dispose();
    diamond.geometry.dispose();
    diamondMat.dispose();
    targetRing.geometry.dispose();
    ringMat.dispose();
  };

  return { group, setRoute, update, dispose };
}

export function createRouteCurve(
  a: ContinentDef,
  b: ContinentDef,
  chaosUnlocked: boolean
): THREE.CatmullRomCurve3 {
  const baseWaypoints: Array<[number, number]> = [
    [a.position[0], a.position[1]],
    [-14, 18],
    [24, 6],
    [b.position[0], b.position[1]],
  ];

  const pts = baseWaypoints.map(([wx, wz]) => {
    const ty = getTerrainHeight(wx, wz, chaosUnlocked);
    const py = ty < 0.35 ? 0.85 : ty + 0.16;
    return new THREE.Vector3(wx, py, wz);
  });

  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
}

/**
 * Builds Pelagos's Grand East-West Caravan Highway linking Reef Trade City (NW) ->
 * Valenport (Capital) -> Reedford (Bridge) -> Lumenbrook -> Solstice Harbor (NE).
 */
export function buildRoadAndBridgeNetwork(chaosUnlocked: boolean): THREE.Group {
  const group = new THREE.Group();

  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x7d7668,
    roughness: 0.92,
    metalness: 0.05,
    flatShading: true,
  });
  const bridgeStoneMat = new THREE.MeshStandardMaterial({
    color: 0x4b5568,
    roughness: 0.78,
    metalness: 0.12,
    flatShading: true,
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.95,
    roughness: 0.3,
  });

  const slabGeo = new THREE.BoxGeometry(1.1, 0.18, 1.35);
  const bridgePlankGeo = new THREE.BoxGeometry(1.5, 0.3, 1.5);
  const pierGeo = new THREE.CylinderGeometry(0.32, 0.44, 3.0, 6);
  const postGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
  const lanternGeo = new THREE.OctahedronGeometry(0.2, 0);

  const highways: Array<Array<[number, number]>> = [
    // Grand Southern Caravan Highway: Valenport -> Reedford -> Lumenbrook -> Solstice Harbor
    [
      [-58, 48],
      [-46, 32],
      [-34, 24],
      [-22, 20],
      [-14, 18],
      [2, 13],
      [24, 6],
      [44, -6],
      [56, -18],
      [64, -26],
    ],
    // Western Trade Highway: Valenport -> Coral Shrine -> Reef Trade City
    [
      [-58, 48],
      [-70, 32],
      [-80, 14],
      [-92, -4],
      [-106, -16],
    ],
  ];

  highways.forEach((waypoints) => {
    const pts = waypoints.map(([wx, wz]) => {
      const ty = getTerrainHeight(wx, wz, chaosUnlocked);
      return new THREE.Vector3(wx, ty < 0.35 ? 0.85 : ty + 0.14, wz);
    });
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    const len = curve.getLength();
    const count = Math.max(55, Math.floor(len * 0.82));

    for (let i = 7; i <= count - 7; i++) {
      const t = i / count;
      const pt = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const yaw = Math.atan2(tangent.x, tangent.z);
      const groundY = getTerrainHeight(pt.x, pt.z, chaosUnlocked);

      if (groundY < 0.32) {
        const deck = new THREE.Mesh(bridgePlankGeo, bridgeStoneMat);
        deck.position.set(pt.x, Math.max(0.85, pt.y), pt.z);
        deck.rotation.y = yaw;
        deck.castShadow = true;
        deck.receiveShadow = true;
        group.add(deck);

        if (i % 3 === 0) {
          const pier = new THREE.Mesh(pierGeo, bridgeStoneMat);
          pier.position.set(pt.x, deck.position.y - 1.5, pt.z);
          group.add(pier);

          const sideX = Math.cos(yaw) * 0.72;
          const sideZ = -Math.sin(yaw) * 0.72;
          const post = new THREE.Mesh(postGeo, bridgeStoneMat);
          post.position.set(pt.x + sideX, deck.position.y + 0.45, pt.z + sideZ);
          const gem = new THREE.Mesh(lanternGeo, lanternMat);
          gem.position.set(pt.x + sideX, deck.position.y + 0.92, pt.z + sideZ);
          group.add(post, gem);
        }
      } else {
        const slab = new THREE.Mesh(slabGeo, roadMat);
        const tiltX = Math.atan2(-tangent.y, Math.hypot(tangent.x, tangent.z));
        slab.position.set(pt.x, groundY + 0.09, pt.z);
        slab.rotation.set(tiltX * 0.6, yaw, 0);
        slab.receiveShadow = true;
        group.add(slab);
      }
    }
  });

  // Roadside Merchant Waystation Camps
  [
    [4, 13],
    [-74, 24],
    [45, -7],
  ].forEach(([campX, campZ]) => {
    const campY = getTerrainHeight(campX, campZ, chaosUnlocked);
    if (campY > 0.7) {
      const camp = new THREE.Group();
      camp.position.set(campX, campY, campZ);
      const stoneFloor = new THREE.Mesh(
        new THREE.CylinderGeometry(2.5, 2.9, 0.28, 7),
        bridgeStoneMat
      );
      stoneFloor.position.y = 0.1;
      const tent = new THREE.Mesh(
        new THREE.ConeGeometry(1.25, 1.55, 4),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8, flatShading: true })
      );
      tent.position.set(-0.8, 0.8, -0.5);
      tent.rotation.y = 0.4;
      const campfire = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), lanternMat);
      campfire.position.set(0.9, 0.42, 0.6);
      camp.add(stoneFloor, tent, campfire);
      group.add(camp);
    }
  });

  return group;
}

export function buildBiomeProps(chaosUnlocked: boolean): THREE.Group {
  const group = new THREE.Group();
  const treeTransforms: Array<{ pos: THREE.Vector3; scale: number; col: number }> = [];
  const rockTransforms: Array<{ pos: THREE.Vector3; scale: number; rot: number; col: number }> = [];

  const pelagos = CONTINENTS.find((c) => c.id === 'water');
  const protectedSites =
    pelagos?.settlements?.map((s) => ({
      x: s.position[0],
      z: s.position[1],
      r: s.tier === 'dungeon' ? 16 : s.tier === 'lore' ? 14 : s.tier === 'capital' || s.tier === 'city' ? 12 : 7,
    })) ?? [];

  for (let i = 0; i < 1850; i++) {
    const rx = (hash2D(i * 1.37, 4.1) - 0.5) * 380;
    const rz = (hash2D(9.2, i * 2.13) - 0.5) * 280;
    const h = getTerrainHeight(rx, rz, chaosUnlocked);
    if (h < 0.7 || h > 8.2) continue;

    let blocked = false;
    for (let k = 0; k < protectedSites.length; k++) {
      const site = protectedSites[k];
      if (Math.hypot(rx - site.x, rz - site.z) < site.r) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    const kindHash = hash2D(i * 3.1, i * 0.7);
    if (kindHash < 0.68) {
      const col = rz < -22 ? 0x265c50 : rx < -20 ? 0x2d6a4f : 0x347452;
      treeTransforms.push({
        pos: new THREE.Vector3(rx, h, rz),
        scale: 0.95 + hash2D(i, 7) * 0.95,
        col,
      });
    } else {
      rockTransforms.push({
        pos: new THREE.Vector3(rx, h, rz),
        scale: 0.7 + hash2D(i, 13) * 1.1,
        rot: hash2D(i, 19) * Math.PI * 2,
        col: 0x485263,
      });
    }
  }

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();

  if (treeTransforms.length > 0) {
    const trunkGeo = new THREE.CylinderGeometry(0.15, 0.22, 0.95, 5);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.9 });
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeTransforms.length);

    const canopyGeo = new THREE.ConeGeometry(0.85, 2.1, 6);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      flatShading: true,
    });
    const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeTransforms.length);
    canopyInst.castShadow = true;

    treeTransforms.forEach((t, idx) => {
      dummy.position.set(t.pos.x, t.pos.y + 0.45 * t.scale, t.pos.z);
      dummy.scale.setScalar(t.scale);
      dummy.rotation.set(0, idx * 0.7, 0);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(t.pos.x, t.pos.y + 1.55 * t.scale, t.pos.z);
      dummy.updateMatrix();
      canopyInst.setMatrixAt(idx, dummy.matrix);
      cTmp.setHex(t.col);
      canopyInst.setColorAt(idx, cTmp);
    });

    trunkInst.computeBoundingSphere();
    canopyInst.computeBoundingSphere();
    group.add(trunkInst, canopyInst);
  }

  if (rockTransforms.length > 0) {
    const rockGeo = new THREE.DodecahedronGeometry(0.65, 0);
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      flatShading: true,
    });
    const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockTransforms.length);
    rockInst.castShadow = true;

    rockTransforms.forEach((r, idx) => {
      dummy.position.set(r.pos.x, r.pos.y + 0.2 * r.scale, r.pos.z);
      dummy.scale.set(r.scale * 1.25, r.scale * 0.78, r.scale);
      dummy.rotation.set(0.2, r.rot, 0.1);
      dummy.updateMatrix();
      rockInst.setMatrixAt(idx, dummy.matrix);
      cTmp.setHex(r.col);
      rockInst.setColorAt(idx, cTmp);
    });

    rockInst.computeBoundingSphere();
    group.add(rockInst);
  }

  return group;
}

export function buildContinentLandmark(
  def: ContinentDef,
  isReclaimed: boolean,
  chaosUnlocked: boolean
): BuiltLandmark {
  const groundY = getTerrainHeight(def.position[0], def.position[1], chaosUnlocked);
  const group = new THREE.Group();
  group.position.set(def.position[0], groundY, def.position[1]);

  let floatingParts: THREE.Object3D[] = [];
  let bobbingShips: Array<{ obj: THREE.Object3D; baseY: number; phase: number }> = [];
  let rotatingParts: Array<{ obj: THREE.Object3D; speed: number }> = [];
  let extraHitProxies: THREE.Mesh[] = [];
  let shrineBeacons: Record<string, THREE.Mesh> = {};
  let outpostBeacons: Record<string, THREE.Mesh> = {};
  let occupiedBorders: Record<string, THREE.Mesh[]> = {};
  let occupiedEffects: Record<string, THREE.Object3D[]> = {};
  let patrolAgents: PatrolAgent[] = [];
  let updateBattleEffects:
    | ((
        elapsed: number,
        prologueDone: boolean,
        allZonesFree: boolean,
        isNodeFree: (nodeId: string) => boolean
      ) => void)
    | undefined;

  const stoneMat = new THREE.MeshStandardMaterial({
    color: def.secondaryColor,
    roughness: 0.85,
    metalness: 0.12,
    flatShading: true,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1c2231,
    roughness: 0.45,
    metalness: 0.75,
  });

  if (def.id === 'fire') {
    const res = buildFireDistrict(group, def, isReclaimed, chaosUnlocked);
    floatingParts = res.floatingParts;
    rotatingParts = res.rotatingParts ?? [];
  } else if (def.id === 'water') {
    const res = buildWaterDistrict(group, def, isReclaimed, chaosUnlocked);
    floatingParts = res.floatingParts;
    bobbingShips = res.bobbingShips ?? [];
    rotatingParts = res.rotatingParts ?? [];
    extraHitProxies = res.extraHitProxies ?? [];
    shrineBeacons = res.shrineBeacons ?? {};
    outpostBeacons = res.outpostBeacons ?? {};
    occupiedBorders = res.occupiedBorders ?? {};
    occupiedEffects = res.occupiedEffects ?? {};
    patrolAgents = res.patrolAgents ?? [];
    updateBattleEffects = res.updateBattleEffects;
  }

  const beaconHeight = def.id === 'fire' ? 6.2 : 10.6;
  const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.62, 0.68, 6), darkMetalMat);
  basePedestal.position.set(0, 0.45, 0);
  const spireTip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.45, 4), stoneMat);
  spireTip.position.set(0, 1.5, 0);
  if (def.id !== 'water') {
    group.add(basePedestal, spireTip);
  }

  const beaconMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.56, 0),
    new THREE.MeshStandardMaterial({
      color: isReclaimed ? 0xb9d86a : def.glowColor,
      emissive: isReclaimed ? 0xb9d86a : def.glowColor,
      emissiveIntensity: isReclaimed ? 1.45 : 0.9,
      roughness: 0.2,
      metalness: 0.5,
    })
  );
  beaconMesh.position.set(0, beaconHeight, 0);
  group.add(beaconMesh);
  floatingParts.push(beaconMesh);

  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(12.5, 12.5, 11, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 3.2;
  hitProxy.layers.set(1);
  hitProxy.userData.continentId = def.id;
  group.add(hitProxy);

  return {
    def,
    group,
    beaconMesh,
    floatingParts,
    bobbingShips,
    rotatingParts,
    shrineBeacons,
    outpostBeacons,
    occupiedBorders,
    occupiedEffects,
    patrolAgents,
    updateBattleEffects,
    hitProxy,
    extraHitProxies,
    groundY,
  };
}

export function buildHeroPawn(heroClass: HeroClassId): THREE.Group {
  const pawn = new THREE.Group();
  pawn.scale.setScalar(1.38);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 16),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  pawn.add(shadow);

  const bootMat = new THREE.MeshStandardMaterial({ color: 0x4b2e2b, roughness: 0.75 });
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.32), bootMat);
  bootL.position.set(-0.2, 0.18, 0);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.32), bootMat);
  bootR.position.set(0.2, 0.18, 0);
  pawn.add(bootL, bootR);

  const tunic = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.72, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
  );
  tunic.position.y = 0.68;
  tunic.castShadow = true;
  pawn.add(tunic);

  const cloak = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.78, 0.2),
    new THREE.MeshStandardMaterial({
      color: heroClass === 'sorcerer' ? 0xb91c1c : heroClass === 'bladewarden' ? 0x991b1b : 0x6d28d9,
      roughness: 0.65,
    })
  );
  cloak.position.set(0, 0.66, -0.32);
  cloak.castShadow = true;
  pawn.add(cloak);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.7, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xffe8dc, roughness: 0.6 })
  );
  head.position.y = 1.4;
  head.castShadow = true;
  pawn.add(head);

  const hairMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.28, 0.76), hairMat);
  hairTop.position.y = 1.7;
  pawn.add(hairTop);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 4), hairMat);
  earL.position.set(-0.28, 1.98, 0);
  const earR = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 4), hairMat);
  earR.position.set(0.28, 1.98, 0);
  pawn.add(earL, earR);

  const weaponColor =
    heroClass === 'bladewarden' ? 0xf87171 : heroClass === 'spellblade' ? 0xa855f7 : 0x38bdf8;
  const weapon = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.32, 0.14),
    new THREE.MeshStandardMaterial({
      color: weaponColor,
      emissive: weaponColor,
      emissiveIntensity: 0.65,
      metalness: 0.75,
      roughness: 0.25,
    })
  );
  weapon.position.set(0.58, 1.05, 0.14);
  weapon.rotation.z = -0.25;
  pawn.add(weapon);

  const pet = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.38, 0.4),
    new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.4,
      roughness: 0.45,
    })
  );
  pet.position.set(-0.78, 0.52, 0.22);
  pawn.add(pet);

  return pawn;
}
