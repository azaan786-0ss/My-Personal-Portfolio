import {BEACH_X,BEACH_Z,COAST_ROAD,getBeachHeight,getShorelineX} from './coast.js';
// Three.js environment adapted from tech_farmhouse_simulator_codebase.md.
// One renderer and camera are shared with the modular farmhouse viewer.
import * as THREE from 'three';

// 1. LIGHTING THEMES & ATMOSPHERIC PRESETS
// ============================================================================
export const THEME_ORDER = ['morning', 'sunset', 'noon'];

export const LIGHTING_THEMES = {
  morning: {
    label: 'Golden Morning',
    defaultElevation: 22,
    defaultAzimuth: 28,
    hazeStrength: 0.48,
    zenithColor: '#5c9fe0',
    midSkyColor: '#9bc9ef',
    horizonColor: '#f6ebd5',
    groundColor: '#d9d4b8',
    sunColor: '#fffdf2',
    sunHaloColor: '#ffe7b3',
    cloudLightColor: '#fffcf5',
    cloudShadowColor: '#c3cedb',
    cloudRimColor: '#fff2cc',
    fogColor: '#e8e7d6',
    terrainLowColor: '#5f7e3d',
    terrainHighColor: '#8aa852',
    terrainWarmColor: '#b7c268',
    grassBaseColor: '#3f5a26',
    grassTipColor: '#8fb14e',
    grassSunColor: '#d5df78',
    ambientColor: '#fff5e4',
    ambientIntensity: 0.48,
    hemiSkyColor: '#b7daf5',
    hemiGroundColor: '#6f7c42',
    hemiIntensity: 0.72,
    sunLightColor: '#fff1d0',
    sunLightIntensity: 1.65
  },
  sunset: {
    label: 'Warm Sunset',
    defaultElevation: 9,
    defaultAzimuth: 38,
    hazeStrength: 0.68,
    zenithColor: '#3d5a8a',
    midSkyColor: '#9c788e',
    horizonColor: '#f7b279',
    groundColor: '#9c7356',
    sunColor: '#fff2cc',
    sunHaloColor: '#ff9e57',
    cloudLightColor: '#ffd9b0',
    cloudShadowColor: '#7d6e85',
    cloudRimColor: '#ffab66',
    fogColor: '#e6b18a',
    terrainLowColor: '#4c5f2e',
    terrainHighColor: '#7e863f',
    terrainWarmColor: '#b88f4a',
    grassBaseColor: '#34421d',
    grassTipColor: '#8a8c3c',
    grassSunColor: '#e3ad59',
    ambientColor: '#ffd8b8',
    ambientIntensity: 0.42,
    hemiSkyColor: '#f2a57c',
    hemiGroundColor: '#524b2d',
    hemiIntensity: 0.65,
    sunLightColor: '#ffba7a',
    sunLightIntensity: 1.55
  },
  noon: {
    label: 'Clear Noon',
    defaultElevation: 56,
    defaultAzimuth: 14,
    hazeStrength: 0.3,
    zenithColor: '#3d85d6',
    midSkyColor: '#84beed',
    horizonColor: '#dff0fa',
    groundColor: '#c5d6b8',
    sunColor: '#ffffff',
    sunHaloColor: '#fff9e6',
    cloudLightColor: '#ffffff',
    cloudShadowColor: '#b5c5d8',
    cloudRimColor: '#ffffff',
    fogColor: '#d9ebf5',
    terrainLowColor: '#4e7d36',
    terrainHighColor: '#76a84c',
    terrainWarmColor: '#9ec05c',
    grassBaseColor: '#355c22',
    grassTipColor: '#7cb048',
    grassSunColor: '#b8db6e',
    ambientColor: '#eef6ff',
    ambientIntensity: 0.55,
    hemiSkyColor: '#c2e2ff',
    hemiGroundColor: '#5f7a3c',
    hemiIntensity: 0.78,
    sunLightColor: '#fffdf5',
    sunLightIntensity: 1.8
  }
};

function getSunDirection(elevationDeg, azimuthDeg) {
  const el = THREE.MathUtils.degToRad(elevationDeg);
  const az = THREE.MathUtils.degToRad(azimuthDeg);
  return new THREE.Vector3(
    Math.cos(el) * Math.sin(az),
    Math.sin(el),
    -Math.cos(el) * Math.cos(az)
  ).normalize();
}

// ============================================================================
// 2. REALISTIC ATMOSPHERIC SKY DOME SHADER (WITH CIRRUS WISPS & MIE GLOW)
// ============================================================================
const SKY_VERTEX_SHADER = `
  varying vec3 vWorldDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uZenithColor;
  uniform vec3 uMidSkyColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uGroundColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunHaloColor;
  uniform vec3 uSunDir;
  uniform float uHaze;
  uniform float uWindOffset;

  varying vec3 vWorldDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = rot * p * 2.02 + vec2(7.1, 3.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    vec3 sunDir = normalize(uSunDir);
    float h = dir.y;

    vec3 skyColor;
    if (h >= 0.0) {
      float tLow = pow(clamp(h * 2.4, 0.0, 1.0), 0.72);
      float tHigh = pow(clamp((h - 0.12) / 0.88, 0.0, 1.0), 0.85);
      skyColor = mix(uHorizonColor, uMidSkyColor, tLow);
      skyColor = mix(skyColor, uZenithColor, tHigh);
    } else {
      skyColor = mix(uHorizonColor, uGroundColor, smoothstep(0.0, -0.22, h));
    }

    float sunDot = max(dot(dir, sunDir), 0.0);
    float broadGlow = pow(sunDot, 4.0) * (0.28 + uHaze * 0.28);
    float innerHalo = pow(sunDot, 36.0) * 0.52;
    float sunDisc = smoothstep(0.9985, 0.99945, sunDot);
    float horizonBand = exp(-abs(h) * (7.5 - uHaze * 3.0)) * (0.25 + uHaze * 0.35);

    skyColor = mix(skyColor, uSunHaloColor, clamp(broadGlow + horizonBand * 0.45, 0.0, 0.78));
    skyColor += uSunHaloColor * innerHalo;
    skyColor = mix(skyColor, uSunColor * 1.18, sunDisc);

    if (h > 0.04) {
      vec2 cirrusUV = dir.xz / (h + 0.24) * 1.35 + vec2(uWindOffset * 0.025, uWindOffset * 0.008);
      float wisp = fbm(cirrusUV * vec2(1.0, 2.2));
      float streak = fbm(cirrusUV * 2.6 + vec2(wisp * 1.4, -wisp * 0.6));
      float cirrusMask = smoothstep(0.56, 0.84, wisp * 0.6 + streak * 0.4) * smoothstep(0.04, 0.26, h) * (1.0 - smoothstep(0.65, 0.95, h));
      vec3 cirrusCol = mix(vec3(1.0), uSunHaloColor, 0.32 + pow(sunDot, 3.0) * 0.35);
      skyColor = mix(skyColor, cirrusCol, cirrusMask * 0.34);
    }

    float dither = (hash21(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(skyColor + dither, 1.0);
  }
`;

// ============================================================================
// 3. ORGANIC VOLUMETRIC-LOOK CUMULUS CLOUDS
// ============================================================================
function createOrganicCloudPuffGeometry(radius = 1, detail = 3, flatBottomY = -0.34) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const billow =
      1.0 +
      0.11 * Math.sin(x * 3.1 + y * 2.4) * Math.cos(z * 2.8) +
      0.06 * Math.cos(x * 5.7 - z * 4.9 + y * 3.5);
    x *= billow;
    y *= billow;
    z *= billow;

    if (y < flatBottomY) {
      y = flatBottomY + (y - flatBottomY) * 0.22;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

const CLOUD_VERTEX_SHADER = `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CLOUD_FRAGMENT_SHADER = `
  uniform vec3 uSunDir;
  uniform vec3 uCloudLightColor;
  uniform vec3 uCloudShadowColor;
  uniform vec3 uCloudRimColor;
  uniform vec3 uFogColor;
  uniform float uHaze;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3D(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x),
        f.y
      ),
      f.z
    );
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float vapor = noise3D(vWorldPos * 0.28) * 0.65 + noise3D(vWorldPos * 0.62) * 0.35;
    float wrapDiffuse = clamp((dot(N, L) + 0.55) / 1.55, 0.0, 1.0);
    float topGrad = smoothstep(-0.35, 0.72, N.y);
    float litFactor = clamp(wrapDiffuse * 0.62 + topGrad * 0.38 + (vapor - 0.5) * 0.16, 0.0, 1.0);

    vec3 col = mix(uCloudShadowColor, uCloudLightColor, litFactor);

    float viewSun = pow(max(dot(-V, L), 0.0), 5.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    col += uCloudRimColor * (viewSun * 0.36 + rim * 0.14);

    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = smoothstep(55.0, 195.0 - uHaze * 40.0, dist);
    col = mix(col, uFogColor, clamp(fogFactor * (0.55 + uHaze * 0.35), 0.0, 0.9));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const INITIAL_CLOUDS = [
  {
    position: [-14, 24, -52],
    scale: 3.1,
    speedFactor: 0.75,
    bobOffset: 0.0,
    puffs: [
      { pos: [0, 0.45, 0], scale: [1.55, 1.25, 1.1] },
      { pos: [-1.45, -0.05, 0.15], scale: [1.15, 0.85, 0.95] },
      { pos: [1.4, -0.08, -0.1], scale: [1.25, 0.82, 0.95] },
      { pos: [0.55, 0.25, 0.4], scale: [0.95, 0.85, 0.85] },
      { pos: [-0.65, 0.15, -0.35], scale: [1.05, 0.9, 0.85] }
    ]
  },
  {
    position: [7, 17.5, -58],
    scale: 2.3,
    speedFactor: 0.62,
    bobOffset: 1.7,
    puffs: [
      { pos: [0, 0.2, 0], scale: [1.45, 0.95, 1.0] },
      { pos: [-1.2, -0.12, 0.1], scale: [1.05, 0.72, 0.85] },
      { pos: [1.25, -0.15, 0.0], scale: [1.1, 0.68, 0.85] }
    ]
  },
  {
    position: [34, 21, -55],
    scale: 3.6,
    speedFactor: 0.55,
    bobOffset: 3.1,
    puffs: [
      { pos: [0, 0.4, 0], scale: [1.75, 1.2, 1.15] },
      { pos: [-1.75, -0.12, 0.2], scale: [1.3, 0.82, 1.0] },
      { pos: [1.65, 0.02, -0.15], scale: [1.35, 0.92, 1.05] },
      { pos: [-0.7, 0.25, -0.3], scale: [1.15, 0.95, 0.9] }
    ]
  },
  {
    position: [-38, 16.5, -62],
    scale: 2.4,
    speedFactor: 0.68,
    bobOffset: 4.2,
    puffs: [
      { pos: [0, 0.15, 0], scale: [1.5, 0.88, 0.95] },
      { pos: [-1.3, -0.1, 0.1], scale: [1.05, 0.68, 0.85] },
      { pos: [1.2, -0.12, -0.1], scale: [1.1, 0.65, 0.8] }
    ]
  },
  {
    position: [-26, 26, 48],
    scale: 3.0,
    speedFactor: 0.72,
    bobOffset: 2.3,
    puffs: [
      { pos: [0, 0.35, 0], scale: [1.5, 1.1, 1.05] },
      { pos: [-1.35, -0.1, 0.1], scale: [1.15, 0.8, 0.9] },
      { pos: [1.35, -0.05, -0.15], scale: [1.2, 0.85, 0.9] }
    ]
  },
  {
    position: [28, 25, 44],
    scale: 2.8,
    speedFactor: 0.65,
    bobOffset: 5.0,
    puffs: [
      { pos: [0, 0.3, 0], scale: [1.45, 1.05, 1.0] },
      { pos: [-1.3, -0.12, 0.15], scale: [1.1, 0.78, 0.88] },
      { pos: [1.25, -0.1, -0.1], scale: [1.15, 0.76, 0.85] }
    ]
  },
  {
    position: [52, 22, -4],
    scale: 3.2,
    speedFactor: 0.58,
    bobOffset: 1.1,
    puffs: [
      { pos: [0, 0.35, 0], scale: [1.55, 1.1, 1.05] },
      { pos: [-1.4, -0.1, 0.15], scale: [1.2, 0.82, 0.92] },
      { pos: [1.4, -0.08, -0.1], scale: [1.18, 0.78, 0.9] }
    ]
  },
  {
    position: [-54, 23, 2],
    scale: 2.9,
    speedFactor: 0.7,
    bobOffset: 3.8,
    puffs: [
      { pos: [0, 0.3, 0], scale: [1.5, 1.0, 1.0] },
      { pos: [-1.35, -0.1, 0.1], scale: [1.1, 0.75, 0.85] },
      { pos: [1.3, -0.12, -0.12], scale: [1.15, 0.76, 0.88] }
    ]
  }
];

// ============================================================================
// 4A. PASTORAL ROLLING HILLS TERRAIN
// ============================================================================
export function getTerrainHeight(x, z) {
  const distFromYard = Math.hypot(x * 0.9, (z - 1.5) * 0.95);
  const yardFlatMask = THREE.MathUtils.smoothstep(distFromYard, 10.5, 29.0);

  const broadHills =
    Math.sin(x * 0.045 + 0.4) * Math.cos(z * 0.038 - 0.3) * 3.6 +
    Math.sin(x * 0.024 - z * 0.028 + 1.2) * 2.8 +
    Math.cos(x * 0.072 + z * 0.055) * 0.95;

  const backRightRise =
    THREE.MathUtils.smoothstep(x, 6, 52) * THREE.MathUtils.smoothstep(-z, -4, 48) * 5.8;

  const microUndulation = Math.sin(x * 0.18) * Math.cos(z * 0.16) * 0.12;

  const terrain=(broadHills + backRightRise + 1.1) * yardFlatMask + microUndulation * (0.35 + yardFlatMask * 0.65);
  // Keep the simulator's hills outside the house pad, including the rear EV bay.
  const inland=terrain * THREE.MathUtils.smoothstep(padDistance(x,z),.62,2.55);
  if(x<=21)return inland;
  const beach=getBeachHeight(x-BEACH_X,z-BEACH_Z);
  return THREE.MathUtils.lerp(inland,beach,THREE.MathUtils.smoothstep(x,21,32));
}

function createTerrainGeometry() {
  const geo = new THREE.PlaneGeometry(152, 240, 190, 300);
  geo.translate(-44,0,0);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, getTerrainHeight(x, z));
  }
  geo.computeVertexNormals();
  return geo;
}

const TERRAIN_VERTEX_SHADER = `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const TERRAIN_FRAGMENT_SHADER = `
  uniform vec3 uSunDir;
  uniform vec3 uTerrainLowColor;
  uniform vec3 uTerrainHighColor;
  uniform vec3 uTerrainWarmColor;
  uniform vec3 uFogColor;
  uniform float uHaze;
  uniform float uLushness;
  uniform float uWindOffset;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = rot * p * 2.03 + vec2(11.3, 5.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);

    float macroPatch = fbm(vWorldPos.xz * 0.032);
    float midPatch = fbm(vWorldPos.xz * 0.14 + vec2(4.2, 8.1));
    float thatch = noise2D(vWorldPos.xz * 3.8);
    float fineSoil = noise2D(vWorldPos.xz * 12.5);

    vec2 cloudUV = vWorldPos.xz * 0.013 - vec2(uWindOffset * 0.085, uWindOffset * 0.022);
    float cloudCover = fbm(cloudUV);
    float cloudShadow = 1.0 - smoothstep(0.47, 0.74, cloudCover) * 0.36;

    float heightBlend = smoothstep(-0.8, 5.8, vWorldPos.y);
    vec3 baseGreen = mix(uTerrainLowColor, uTerrainHighColor, clamp(heightBlend * 0.62 + macroPatch * 0.48, 0.0, 1.0));
    vec3 warmMeadow = mix(uTerrainWarmColor, baseGreen, clamp(uLushness * 0.75 + 0.15, 0.0, 1.0));
    vec3 albedo = mix(baseGreen, warmMeadow, smoothstep(0.36, 0.78, midPatch));

    vec3 soilTint = vec3(0.34, 0.30, 0.19);
    albedo = mix(albedo, soilTint, (1.0 - thatch) * 0.22 * (1.0 - uLushness * 0.4));
    albedo *= 0.92 + fineSoil * 0.16;

    float NdotL = dot(N, L);
    float directSun = clamp((NdotL + 0.28) / 1.28, 0.0, 1.0) * cloudShadow;
    vec3 ambientFill = albedo * vec3(0.44, 0.50, 0.52);
    vec3 litColor = ambientFill + albedo * (0.78 * directSun);

    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = smoothstep(32.0, 170.0 - uHaze * 45.0, dist);
    vec3 finalColor = mix(litColor, uFogColor, clamp(fogFactor * (0.74 + uHaze * 0.26), 0.0, 1.0));

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// ============================================================================
// 4B. REALISTIC GPU-INSTANCED 3-BLADE ARCHED GRASS CLUMPS
// ============================================================================
const MAX_GRASS_INSTANCES = 26000;

function createGrassTuftGeometry() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  const blades = [
    { angle: 0.0, offset: [0.0, 0.0], width: 0.055, height: 0.56, bend: 0.18 },
    { angle: 2.08, offset: [0.045, -0.025], width: 0.048, height: 0.48, bend: 0.22 },
    { angle: 4.18, offset: [-0.04, -0.03], width: 0.044, height: 0.42, bend: 0.16 }
  ];

  const segments = 3;
  let vertexOffset = 0;

  blades.forEach((b) => {
    const cosA = Math.cos(b.angle);
    const sinA = Math.sin(b.angle);

    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      const halfW = b.width * 0.5 * (1.0 - Math.pow(t, 1.35));
      const y = b.height * t;
      const arch = b.bend * t * t;

      const lxLeft = -halfW;
      const lxRight = halfW;
      const lz = arch;

      const wxLeft = b.offset[0] + lxLeft * cosA - lz * sinA;
      const wzLeft = b.offset[1] + lxLeft * sinA + lz * cosA;
      const wxRight = b.offset[0] + lxRight * cosA - lz * sinA;
      const wzRight = b.offset[1] + lxRight * sinA + lz * cosA;

      const nx = -sinA * 0.35;
      const ny = 0.88;
      const nz = cosA * 0.35;

      if (s < segments) {
        positions.push(wxLeft, y, wzLeft, wxRight, y, wzRight);
        normals.push(nx, ny, nz, nx, ny, nz);
        uvs.push(0, t, 1, t);
      } else {
        const wxTip = b.offset[0] - lz * sinA;
        const wzTip = b.offset[1] + lz * cosA;
        positions.push(wxTip, y, wzTip);
        normals.push(nx, ny, nz);
        uvs.push(0.5, 1.0);
      }
    }

    for (let s = 0; s < segments - 1; s++) {
      const i0 = vertexOffset + s * 2;
      const i1 = i0 + 1;
      const i2 = i0 + 2;
      const i3 = i0 + 3;
      indices.push(i0, i1, i2, i1, i3, i2);
    }

    const baseTip = vertexOffset + (segments - 1) * 2;
    indices.push(baseTip, baseTip + 1, baseTip + 2);
    vertexOffset += segments * 2 + 1;
  });

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

const GRASS_VERTEX_SHADER = `
  attribute float aPhase;
  attribute float aTint;

  uniform float uTime;
  uniform float uWindSpeed;
  uniform float uGrassHeight;

  varying float vHeightT;
  varying float vTint;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vHeightT = uv.y;
    vTint = aTint;

    vec3 localPos = position;
    localPos.y *= uGrassHeight;

    vec4 worldPos = modelMatrix * instanceMatrix * vec4(localPos, 1.0);

    float windAmp = (0.04 + uWindSpeed * 0.013) * pow(uv.y, 1.75);
    float gustWave = sin(uTime * (1.35 + uWindSpeed * 0.08) + worldPos.x * 0.22 + worldPos.z * 0.16 + aPhase);
    float microFlutter = cos(uTime * 3.8 + aPhase * 3.1 + worldPos.x * 0.9) * 0.24;
    float sway = (gustWave + microFlutter) * windAmp;

    worldPos.x += sway;
    worldPos.z += sway * 0.42;
    worldPos.y -= abs(sway) * 0.22 * uv.y;

    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const GRASS_FRAGMENT_SHADER = `
  uniform vec3 uSunDir;
  uniform vec3 uGrassBaseColor;
  uniform vec3 uGrassTipColor;
  uniform vec3 uGrassSunColor;
  uniform vec3 uFogColor;
  uniform float uHaze;
  uniform float uLushness;
  uniform float uWindOffset;

  varying float vHeightT;
  varying float vTint;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 3; i++) {
      v += a * noise2D(p);
      p = rot * p * 2.02 + vec2(9.1, 4.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    vec2 cloudUV = vWorldPos.xz * 0.013 - vec2(uWindOffset * 0.085, uWindOffset * 0.022);
    float cloudCover = fbm(cloudUV);
    float cloudShadow = 1.0 - smoothstep(0.47, 0.74, cloudCover) * 0.36;

    vec3 tipCol = mix(uGrassSunColor * 0.92, uGrassTipColor, clamp(uLushness * 0.82 + 0.12, 0.0, 1.0));
    vec3 dryStalk = vec3(0.74, 0.68, 0.36);
    tipCol = mix(tipCol, dryStalk, smoothstep(0.84, 0.99, vTint) * 0.55);

    vec3 bladeCol = mix(uGrassBaseColor, tipCol, smoothstep(0.05, 0.92, vHeightT));
    float rootAO = mix(0.42, 1.0, smoothstep(0.0, 0.55, vHeightT));

    float diffuse = clamp((dot(N, L) + 0.45) / 1.45, 0.0, 1.0) * cloudShadow;
    float backLight = pow(max(dot(-V, L), 0.0), 3.0) * vHeightT * 0.42 * cloudShadow;
    vec3 H = normalize(L + V);
    float sheen = pow(max(dot(N, H), 0.0), 18.0) * 0.14 * vHeightT * cloudShadow;

    vec3 lit = bladeCol * rootAO * (0.48 + 0.72 * diffuse)
      + uGrassSunColor * backLight
      + vec3(1.0, 0.98, 0.86) * sheen;

    float dist = length(cameraPosition - vWorldPos);
    float fogFactor = smoothstep(28.0, 125.0 - uHaze * 30.0, dist);
    vec3 finalCol = mix(lit, uFogColor, clamp(fogFactor * (0.72 + uHaze * 0.25), 0.0, 1.0));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

// ============================================================================
// 4C. ROAD, GARDEN & 3D HOUSE FOOTPRINT DEFINITIONS + GRASS CLEARING MASK
// ============================================================================
const DRIVEWAY_MAIN_PTS = [
  [-0.8, 17.5],
  [-0.2, 13.6],
  [-1.2, 10.2],
  [-4.4, 7.6],
  [-8.6, 5.2],
  [-11.8, 2.2]
];

const DRIVEWAY_PORCH_PTS = [
  [-0.6, 10.4],
  [2.6, 8.6],
  [5.4, 6.2],
  [7.0, 3.6]
];

const COUNTRY_ROAD_PTS = [
  [6.8, 3.6],
  [11.8, 0.8],
  [17.8, -3.2],
  [19.2, -8.2],
  [13.4, -13.4],
  [7.8, -18.8],
  [12.2, -25.6],
  [20.5, -33.5]
];

const BACK_MUD_LANE_PTS = [
  [-11.6, 2.2],
  [-15.2, -1.8],
  [-18.6, -7.8],
  [-21.2, -15.6],
  [-19.6, -24.8],
  [-22.4, -34.0]
];

// ============================================================================
// House coordinates in the simulator courtyard.
export const HOUSE_PLACEMENT = {
  x: -1.5,
  z: -0.5,
  rotY: 0.35,
  halfWidth: 5.5,
  halfDepth: 4.0
};

const cosHouse=Math.cos(HOUSE_PLACEMENT.rotY), sinHouse=Math.sin(HOUSE_PLACEMENT.rotY);
export function yardPoint(x,z){
  return [HOUSE_PLACEMENT.x+x*cosHouse+z*sinHouse,HOUSE_PLACEMENT.z-x*sinHouse+z*cosHouse];
}
function padDistance(x,z){
  // Invert the Y-axis rotation used by Three.js, including the two projecting roofs.
  const dx=x-HOUSE_PLACEMENT.x,dz=z-HOUSE_PLACEMENT.z;
  const u=dx*cosHouse-dz*sinHouse,v=dx*sinHouse+dz*cosHouse;
  const distance=(a,b,w,d)=>Math.hypot(Math.max(Math.abs(u-a)-w,0),Math.max(Math.abs(v-b)-d,0));
  return Math.min(distance(0,0,HOUSE_PLACEMENT.halfWidth+.14,HOUSE_PLACEMENT.halfDepth+.4),
                  distance(-2,-4.91,2.98,1.74),distance(.52,4.66,2.83,1.28));
}
export function getHouseMask(x,z){
  return THREE.MathUtils.smoothstep(padDistance(x,z),.1,.77);
}
const BAY_LINK=[yardPoint(-4.8,-4.9),yardPoint(-6.14,-4.9),[-10.68,-1.73],[-11.8,2.2]];
const ENTRY_LINK=[yardPoint(.139,5.43),yardPoint(.139,6.67),[1.33,7.69],[1.72,9.12]];
const coastalSamples=samplePolylinePoints(COAST_ROAD,96);
function beachRoadDistance(x,z){
  let d=Infinity;
  for(const p of coastalSamples)d=Math.min(d,(p.x-x)**2+(p.z-z)**2);
  return Math.sqrt(d);
}
const linkSamples=[...samplePolylinePoints(BAY_LINK,18).map(q=>({...q,r:1.58})),
                   ...samplePolylinePoints(ENTRY_LINK,16).map(q=>({...q,r:1.13}))];

function getDrivewayHalfWidth(t) {
  return 2.65 - Math.sin(t * Math.PI * 0.85) * 0.35 - t * 0.35;
}

function samplePolylinePoints(pts, samples = 48) {
  const curve = new THREE.CatmullRomCurve3(
    pts.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.45
  );
  const out = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = curve.getPointAt(t);
    out.push({ x: p.x, z: p.z, t });
  }
  return out;
}

const DRIVEWAY_MAIN_SAMPLES = samplePolylinePoints(DRIVEWAY_MAIN_PTS, 48);
const DRIVEWAY_PORCH_SAMPLES = samplePolylinePoints(DRIVEWAY_PORCH_PTS, 24);
const COUNTRY_ROAD_SAMPLES = samplePolylinePoints(COUNTRY_ROAD_PTS, 56);
const BACK_MUD_LANE_SAMPLES = samplePolylinePoints(BACK_MUD_LANE_PTS, 44);

const GARDEN_ZONE = { x: -6.7, z: 12.4, rotY: 0.42 };
const GARDEN_BED_OFFSETS = [
  { lx: 1.22, lz: 1.12, cropType: 'cabbage' },
  { lx: 1.22, lz: -1.12, cropType: 'leafy' },
  { lx: -1.22, lz: 1.12, cropType: 'tomato' },
  { lx: -1.22, lz: -1.12, cropType: 'herbs' }
];

function getGardenMask(x, z) {
  const dx = x - GARDEN_ZONE.x;
  const dz = z - GARDEN_ZONE.z;
  const cosR = Math.cos(GARDEN_ZONE.rotY);
  const sinR = Math.sin(GARDEN_ZONE.rotY);
  const lx = dx * cosR - dz * sinR;
  const lz = dx * sinR + dz * cosR;
  const qx = Math.max(Math.abs(lx) - 2.65, 0);
  const qz = Math.max(Math.abs(lz) - 2.45, 0);
  const d = Math.hypot(qx, qz);
  return THREE.MathUtils.smoothstep(d, 0.05, 0.85);
}

function minDistToRoadSamples(x, z, samples, widthFn) {
  let minMargin = 999;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    const d = Math.hypot(x - s.x, z - s.z);
    const margin = d - widthFn(s.t);
    if (margin < minMargin) minMargin = margin;
  }
  return minMargin;
}

export function getRoadMask(x, z) {
  const m1 = minDistToRoadSamples(x, z, DRIVEWAY_MAIN_SAMPLES, (t) => getDrivewayHalfWidth(t) * 0.92);
  const m2 = minDistToRoadSamples(x, z, DRIVEWAY_PORCH_SAMPLES, (t) => (2.15 - t * 0.55) * 0.9);
  const m3 = minDistToRoadSamples(x, z, COUNTRY_ROAD_SAMPLES, (t) => (2.35 - t * 0.35) * 0.98);
  const m4 = minDistToRoadSamples(x, z, BACK_MUD_LANE_SAMPLES, (t) => (1.95 - t * 0.22) * 0.96);
  let bestMargin = Math.min(m1, m2, m3, m4);
  if(x>-15&&x<4&&z>-7&&z<12){
    for(const q of linkSamples)bestMargin=Math.min(bestMargin,Math.hypot(x-q.x,z-q.z)-q.r);
  }
  if(x>16&&z>-10&&z<16)bestMargin=Math.min(bestMargin,beachRoadDistance(x,z)-1.46);
  if(x>24)bestMargin=Math.min(bestMargin,BEACH_X+getShorelineX(z-BEACH_Z)-x-10.6);
  const roadMask = THREE.MathUtils.smoothstep(bestMargin, -0.15, 0.95);
  return Math.min(roadMask, getGardenMask(x, z), getHouseMask(x, z));
}

function buildOffsetFencePoints(controlPts, offsetDist, spacing = 3.6, startT = 0.0) {
  const curve = new THREE.CatmullRomCurve3(
    controlPts.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.45
  );
  const totalLen = curve.getLength() * (1.0 - startT);
  const steps = Math.max(2, Math.round(totalLen / spacing));
  const result = [];
  for (let i = 0; i <= steps; i++) {
    const t = startT + (i / steps) * (1.0 - startT);
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const rx = -tan.z;
    const rz = tan.x;
    result.push([p.x + rx * offsetDist, p.z + rz * offsetDist]);
  }
  return result;
}

// ============================================================================
// 4D. PROCEDURAL WOOD, BARK & ROPE TEXTURES + REALISTIC FENCE SYSTEM
// ============================================================================
function createWoodTextures() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0, '#8d643f');
  grad.addColorStop(0.28, '#9e724a');
  grad.addColorStop(0.55, '#865e3b');
  grad.addColorStop(0.82, '#996d46');
  grad.addColorStop(1, '#8c633e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let s = 9182;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rnd() * size;
    const w = 0.8 + rnd() * 2.6;
    const dark = rnd() < 0.56;
    ctx.strokeStyle = dark
      ? `rgba(48, 28, 13, ${0.08 + rnd() * 0.16})`
      : `rgba(218, 186, 146, ${0.06 + rnd() * 0.11})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const waveAmp = 2 + rnd() * 5;
    const phase = rnd() * Math.PI * 2;
    for (let y = 0; y <= size; y += 32) {
      ctx.lineTo(x + Math.sin(y * 0.018 + phase) * waveAmp, y);
    }
    ctx.stroke();

    bCtx.strokeStyle = dark ? 'rgba(28,28,28,0.28)' : 'rgba(220,220,220,0.22)';
    bCtx.lineWidth = w;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    for (let y = 0; y <= size; y += 32) {
      bCtx.lineTo(x + Math.sin(y * 0.018 + phase) * waveAmp, y);
    }
    bCtx.stroke();
  }

  for (let c = 0; c < 14; c++) {
    const cx = rnd() * size;
    const cy = rnd() * size;
    const len = 40 + rnd() * 140;
    ctx.strokeStyle = 'rgba(34, 20, 10, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + (rnd() - 0.5) * 3, cy + len);
    ctx.stroke();

    bCtx.strokeStyle = 'rgba(8, 8, 8, 0.72)';
    bCtx.lineWidth = 1.4;
    bCtx.beginPath();
    bCtx.moveTo(cx, cy);
    bCtx.lineTo(cx + (rnd() - 0.5) * 3, cy + len);
    bCtx.stroke();
  }

  for (let k = 0; k < 7; k++) {
    const kx = 40 + rnd() * (size - 80);
    const ky = 40 + rnd() * (size - 80);
    const rx = 5 + rnd() * 6;
    const ry = 14 + rnd() * 14;
    for (let ring = 3; ring >= 1; ring--) {
      ctx.beginPath();
      ctx.ellipse(kx, ky, rx * ring * 0.55, ry * ring * 0.55, 0.06, 0, Math.PI * 2);
      ctx.fillStyle = ring === 1 ? 'rgba(36, 20, 9, 0.58)' : 'rgba(66, 39, 19, 0.22)';
      ctx.fill();
    }
    bCtx.beginPath();
    bCtx.ellipse(kx, ky, rx * 0.9, ry * 0.9, 0.06, 0, Math.PI * 2);
    bCtx.fillStyle = 'rgba(35,35,35,0.5)';
    bCtx.fill();
  }

  const mossGrad = ctx.createLinearGradient(0, size * 0.78, 0, size);
  mossGrad.addColorStop(0, 'rgba(38, 44, 24, 0)');
  mossGrad.addColorStop(1, 'rgba(38, 44, 24, 0.34)');
  ctx.fillStyle = mossGrad;
  ctx.fillRect(0, size * 0.78, size, size * 0.22);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createBarkTextures() {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#9c8f7e';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let s = 3371;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const len = 28 + rnd() * 90;
    const isCrevice = rnd() < 0.5;
    ctx.strokeStyle = isCrevice
      ? `rgba(54, 44, 34, ${0.22 + rnd() * 0.28})`
      : `rgba(218, 208, 192, ${0.18 + rnd() * 0.22})`;
    ctx.lineWidth = 1.2 + rnd() * 3.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rnd() - 0.5) * 8);
    ctx.stroke();

    bCtx.strokeStyle = isCrevice ? 'rgba(20,20,20,0.58)' : 'rgba(235,235,235,0.45)';
    bCtx.lineWidth = 1.5 + rnd() * 3.0;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + len, y + (rnd() - 0.5) * 8);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  return { map, bumpMap };
}

function createRopeTextures() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 128;
  bumpCanvas.height = 128;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#bfa074';
  ctx.fillRect(0, 0, 128, 128);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, 128, 128);

  for (let i = -128; i < 256; i += 12) {
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = 'rgba(84, 62, 36, 0.56)';
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();

    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(242, 224, 190, 0.45)';
    ctx.beginPath();
    ctx.moveTo(i + 5, 0);
    ctx.lineTo(i + 133, 128);
    ctx.stroke();

    bCtx.lineWidth = 5;
    bCtx.strokeStyle = 'rgba(20, 20, 20, 0.8)';
    bCtx.beginPath();
    bCtx.moveTo(i, 0);
    bCtx.lineTo(i + 128, 128);
    bCtx.stroke();

    bCtx.lineWidth = 4;
    bCtx.strokeStyle = 'rgba(235, 235, 235, 0.8)';
    bCtx.beginPath();
    bCtx.moveTo(i + 5, 0);
    bCtx.lineTo(i + 133, 128);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(10, 1);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(10, 1);

  return { map, bumpMap };
}

function buildFenceSystem(woodMats, capWoodMat, ropeMat, ironMat, soilCollarMat) {
  const fenceGroup = new THREE.Group();
  const geometriesToDispose = [];

  const postBaseGeo = new THREE.BoxGeometry(1, 1, 1);
  const postCapGeo = new THREE.ConeGeometry(0.72, 0.24, 4);
  postCapGeo.rotateY(Math.PI / 4);
  const collarGeo = new THREE.CylinderGeometry(0.68, 0.92, 0.16, 8);
  const railGeo = new THREE.BoxGeometry(1, 1, 1);
  const boltGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.025, 6);
  boltGeo.rotateZ(Math.PI / 2);
  const ringGeo = new THREE.TorusGeometry(0.036, 0.011, 8, 14);
  geometriesToDispose.push(postBaseGeo, postCapGeo, collarGeo, railGeo, boltGeo, ringGeo);

  let rngSeed = 4242;
  const fRand = () => {
    rngSeed = (rngSeed * 16807) % 2147483647;
    return (rngSeed - 1) / 2147483646;
  };
  const pickWood = () => woodMats[Math.floor(fRand() * woodMats.length)];

  function addFenceRun(points, opts = {}) {
    const {
      postHeight = 1.08,
      postWidth = 0.14,
      railHeights = [0.36, 0.78],
      railThickness = 0.048,
      railHeight = 0.11,
      withRope = false,
      ropeHeight = 0.58,
      ropeSag = 0.22,
      detailed = false
    } = opts;

    const worldPosts = points.map(([x, z]) => {
      const y = getTerrainHeight(x, z);
      return new THREE.Vector3(x, y, z);
    });

    worldPosts.forEach((p, idx) => {
      const next = worldPosts[Math.min(idx + 1, worldPosts.length - 1)];
      const prev = worldPosts[Math.max(idx - 1, 0)];
      const yaw = Math.atan2(next.x - prev.x, next.z - prev.z);

      const postH = postHeight * (0.95 + fRand() * 0.09);
      const post = new THREE.Mesh(postBaseGeo, pickWood());
      post.scale.set(postWidth, postH + 0.18, postWidth);
      post.position.set(p.x, p.y + postH * 0.5 - 0.09, p.z);
      post.rotation.set((fRand() - 0.5) * 0.04, yaw, (fRand() - 0.5) * 0.04);
      post.castShadow = true;
      post.receiveShadow = true;
      fenceGroup.add(post);

      const cap = new THREE.Mesh(postCapGeo, capWoodMat);
      cap.scale.set(postWidth * 1.08, postWidth * 0.82, postWidth * 1.08);
      cap.position.set(p.x, p.y + postH + 0.012, p.z);
      cap.rotation.y = yaw;
      cap.castShadow = true;
      fenceGroup.add(cap);

      const collar = new THREE.Mesh(collarGeo, soilCollarMat);
      collar.scale.set(postWidth * 1.15, 0.9, postWidth * 1.15);
      collar.position.set(p.x, p.y + 0.03, p.z);
      collar.rotation.y = fRand() * Math.PI;
      collar.receiveShadow = true;
      fenceGroup.add(collar);
    });

    for (let i = 0; i < worldPosts.length - 1; i++) {
      const a = worldPosts[i];
      const b = worldPosts[i + 1];
      const spanVec = new THREE.Vector3().subVectors(b, a);
      const spanLen = spanVec.length();
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const dir = spanVec.clone().normalize();
      const right = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);

      railHeights.forEach((rh, rIdx) => {
        const rail = new THREE.Mesh(railGeo, pickWood());
        const faceOffset = detailed ? postWidth * 0.34 : 0;
        rail.scale.set(railThickness, railHeight, spanLen + postWidth * 0.24);
        rail.position.set(
          mid.x + right.x * faceOffset,
          mid.y + rh + (fRand() - 0.5) * 0.012,
          mid.z + right.z * faceOffset
        );
        rail.quaternion.copy(quat);
        rail.castShadow = true;
        rail.receiveShadow = true;
        fenceGroup.add(rail);

        if (detailed) {
          const boltOffset = faceOffset + railThickness * 0.52;
          [a, b].forEach((endPt) => {
            const bolt = new THREE.Mesh(boltGeo, ironMat);
            bolt.position.set(
              endPt.x + right.x * boltOffset,
              endPt.y + rh,
              endPt.z + right.z * boltOffset
            );
            bolt.quaternion.copy(quat);
            fenceGroup.add(bolt);
          });
        }
        if (rIdx < 0) fenceGroup.add(rail);
      });

      if (withRope) {
        const p0 = new THREE.Vector3(a.x, a.y + ropeHeight, a.z);
        const p2 = new THREE.Vector3(b.x, b.y + ropeHeight, b.z);
        const p1 = new THREE.Vector3(mid.x, mid.y + ropeHeight - ropeSag, mid.z);
        const ropeCurve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
        const ropeGeo = new THREE.TubeGeometry(ropeCurve, 18, 0.029, 8, false);
        geometriesToDispose.push(ropeGeo);
        const ropeMesh = new THREE.Mesh(ropeGeo, ropeMat);
        ropeMesh.castShadow = true;
        ropeMesh.receiveShadow = true;
        fenceGroup.add(ropeMesh);

        const ringA = new THREE.Mesh(ringGeo, ironMat);
        ringA.position.copy(p0).addScaledVector(dir, postWidth * 0.52);
        ringA.quaternion.copy(quat);
        fenceGroup.add(ringA);

        const ringB = new THREE.Mesh(ringGeo, ironMat);
        ringB.position.copy(p2).addScaledVector(dir, -postWidth * 0.52);
        ringB.quaternion.copy(quat);
        fenceGroup.add(ringB);
      }
    }
  }

  addFenceRun(
    [
      [3.6, 15.8],
      [6.2, 13.8],
      [8.9, 11.9],
      [11.7, 10.2],
      [14.6, 8.7],
      [17.6, 7.6]
    ],
    {
      postHeight: 1.22,
      postWidth: 0.18,
      railHeights: [0.42, 0.98],
      railThickness: 0.056,
      railHeight: 0.13,
      withRope: true,
      ropeHeight: 0.72,
      ropeSag: 0.28,
      detailed: true
    }
  );

  addFenceRun(
    [
      [11.8, 3.6],
      [14.8, 3.1],
      [17.8, 2.5],
      [20.8, 1.8],
      [23.8, 1.0]
    ],
    {
      postHeight: 1.06,
      postWidth: 0.145,
      railHeights: [0.32, 0.64, 0.94],
      railThickness: 0.046,
      railHeight: 0.1
    }
  );

  addFenceRun(
    [
      [-28.0, -3.0],
      [-24.2, -3.5],
      [-20.4, -4.0],
      [-16.6, -4.6],
      [-12.8, -5.2],
      [-9.0, -5.8]
    ],
    {
      postHeight: 1.02,
      postWidth: 0.135,
      railHeights: [0.28, 0.58, 0.86],
      railThickness: 0.044,
      railHeight: 0.095
    }
  );

  // Short rope barriers guide visitors and leave the end of the lane open.
  for(const offset of [-1.68,1.68]){
    const points=buildOffsetFencePoints(COAST_ROAD,offset,2.15,.53);
    addFenceRun(points.slice(0,offset<0?-3:-1),{
      postHeight:.76,postWidth:.14,railHeights:[],withRope:true,ropeHeight:.62,ropeSag:.34
    });
  }
  const countryLeftFence = buildOffsetFencePoints(COUNTRY_ROAD_PTS, -2.85, 2.45, 0.08);
  const countryRightFence = buildOffsetFencePoints(COUNTRY_ROAD_PTS, 2.85, 2.45, 0.16);

  addFenceRun(countryLeftFence, {
    postHeight: 0.96,
    postWidth: 0.13,
    railHeights: [0.34, 0.72],
    railThickness: 0.044,
    railHeight: 0.095
  });

  // Break the east fence at the junction, keeping both runs clear of the gravel.
  const runs=[[]];
  for(const point of countryRightFence){
    if(beachRoadDistance(...point)<2.1){
      if(runs.at(-1).length)runs.push([]);
    }else runs.at(-1).push(point);
  }
  for(const run of runs)if(run.length>=2)addFenceRun(run, {
    postHeight: 0.96,
    postWidth: 0.13,
    railHeights: [0.34, 0.72],
    railThickness: 0.044,
    railHeight: 0.095
  });

  return {
    group: fenceGroup,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
    }
  };
}

// ============================================================================
// 4E. GRAVEL DRIVEWAY, LOG EDGING & REALISTIC WINDING MUD ROAD
// ============================================================================
function createRoadRibbonGeometry(
  controlPts,
  widthFn,
  lengthSegments = 90,
  widthSegments = 10,
  liftY = 0.045,
  isMudRoad = false
) {
  const vecs = controlPts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.45);
  const totalLen = curve.getLength();

  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= lengthSegments; i++) {
    const t = i / lengthSegments;
    const center = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const rx = -tangent.z;
    const rz = tangent.x;
    const halfW = widthFn(t);

    for (let j = 0; j <= widthSegments; j++) {
      const u = j / widthSegments;
      const lateral = (u - 0.5) * 2.0 * halfW;
      const wx = center.x + rx * lateral;
      const wz = center.z + rz * lateral;

      const edgeTaper = 1.0 - Math.pow(Math.abs(u - 0.5) * 2.0, 2.2) * 0.55;
      let rutProfile = 0.0;
      if (isMudRoad) {
        const rutL = Math.exp(-Math.pow((u - 0.29) * 8.5, 2.0));
        const rutR = Math.exp(-Math.pow((u - 0.71) * 8.5, 2.0));
        const centerRidge = Math.exp(-Math.pow((u - 0.5) * 7.0, 2.0));
        rutProfile = centerRidge * 0.022 - (rutL + rutR) * 0.024;
      }
      const wy = getTerrainHeight(wx, wz) + liftY * edgeTaper + rutProfile;

      positions.push(wx, wy, wz);

      const eps = 0.35;
      const hx = (getTerrainHeight(wx - eps, wz) - getTerrainHeight(wx + eps, wz)) / (2 * eps);
      const hz = (getTerrainHeight(wx, wz - eps) - getTerrainHeight(wx, wz + eps)) / (2 * eps);
      const n = new THREE.Vector3(hx, 1.0, hz).normalize();
      normals.push(n.x, n.y, n.z);
      uvs.push(u, t * totalLen);
    }
  }

  const stride = widthSegments + 1;
  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < widthSegments; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  if (isMudRoad) {
    geo.computeVertexNormals();
  }
  return geo;
}

const ROAD_VERTEX_SHADER = `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const ROAD_FRAGMENT_SHADER = `
  uniform vec3 uSunDir;
  uniform vec3 uFogColor;
  uniform vec3 uSkyReflectColor;
  uniform float uHaze;
  uniform float uWindOffset;
  uniform float uMudWetness;
  uniform float uRoadType;

  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.5);
    return fract(p.x * p.y);
  }

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise2D(p);
      p = rot * p * 2.03 + vec2(11.3, 5.7);
      a *= 0.5;
    }
    return v;
  }

  vec3 voronoiPebbles(vec2 x) {
    vec2 n = floor(x);
    vec2 f = fract(x);
    float md1 = 8.0;
    float md2 = 8.0;
    float id = 0.0;

    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash22(n + g);
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < md1) {
          md2 = md1;
          md1 = d;
          id = hash21(n + g);
        } else if (d < md2) {
          md2 = d;
        }
      }
    }
    float d1 = sqrt(md1);
    float d2 = sqrt(md2);
    return vec3(d1, id, d2 - d1);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float dist = length(cameraPosition - vWorldPos);

    float edgeNoise = (fbm(vWorldPos.xz * 1.25) - 0.5) * 0.18;
    float edgeDist = abs(vUv.x - 0.5) * 2.0 + edgeNoise;
    float alpha = 1.0 - smoothstep(0.74, 1.0, edgeDist);
    // Sand steadily covers the last few metres of gravel.
    if(vWorldPos.x>41.0){
      float sandEdge=vWorldPos.x + 0.92*edgeDist*edgeDist + (fbm(vWorldPos.xz*3.)-.5)*1.25;
      alpha *= 1.0-smoothstep(43.1,45.65,sandEdge);
    }
    if (alpha < 0.02) discard;

    vec2 cloudUV = vWorldPos.xz * 0.013 - vec2(uWindOffset * 0.085, uWindOffset * 0.022);
    float cloudCover = fbm(cloudUV);
    float cloudShadow = 1.0 - smoothstep(0.47, 0.74, cloudCover) * 0.36;

    vec3 surfaceColor;
    float roughnessSpec = 0.07;
    float specPower = 22.0;
    float microAO = 1.0;
    float puddleReflect = 0.0;

    if (uRoadType < 0.5) {
      float detailFade = 1.0 - smoothstep(14.0, 46.0, dist);
      vec3 coarsePeb = voronoiPebbles(vWorldPos.xz * 9.5);
      vec3 finePeb = voronoiPebbles(vWorldPos.xz * 22.0 + vec2(3.1, 7.4));
      float broadWear = fbm(vWorldPos.xz * 0.48);

      float trackL = exp(-pow((vUv.x - 0.33) * 7.0, 2.0));
      float trackR = exp(-pow((vUv.x - 0.67) * 7.0, 2.0));
      float tracks = clamp(trackL + trackR, 0.0, 1.0);

      vec3 creamLimestone = vec3(0.78, 0.74, 0.66);
      vec3 warmGranite = vec3(0.58, 0.54, 0.49);
      vec3 slateStone = vec3(0.40, 0.40, 0.38);
      vec3 ochreFlint = vec3(0.69, 0.59, 0.45);

      float id = coarsePeb.y;
      vec3 stoneCol = mix(slateStone, warmGranite, smoothstep(0.0, 0.55, id));
      stoneCol = mix(stoneCol, creamLimestone, smoothstep(0.50, 0.85, id));
      stoneCol = mix(stoneCol, ochreFlint, smoothstep(0.82, 0.98, id) * 0.65);

      vec3 fineCol = mix(slateStone * 0.95, creamLimestone * 0.92, finePeb.y);
      float creviceMask = smoothstep(0.03, 0.19, coarsePeb.z);
      surfaceColor = mix(fineCol * 0.76, stoneCol, mix(0.45, creviceMask, detailFade));

      surfaceColor = mix(surfaceColor, vec3(0.56, 0.51, 0.44), broadWear * 0.22 + tracks * 0.18);
      float dune=smoothstep(28.0,43.0,vWorldPos.x);
      surfaceColor=mix(surfaceColor,vec3(.77,.62,.45),dune*.6);
      surfaceColor*=1.+dune*.12;
      float vergeDarken = smoothstep(0.58, 0.92, edgeDist);
      surfaceColor *= (1.0 - vergeDarken * 0.22);

      float dome = clamp(1.0 - coarsePeb.x * 1.15, 0.0, 1.0);
      microAO = mix(1.0, 0.62 + creviceMask * 0.28 + dome * 0.18, detailFade);

      vec2 tilt = (hash22(floor(vWorldPos.xz * 9.5)) - 0.5) * 0.38 * detailFade;
      N = normalize(N + vec3(tilt.x, 0.0, tilt.y));
      roughnessSpec = 0.08 + smoothstep(0.55, 0.95, id) * 0.14 * detailFade;
    } else {
      float mudBroad = fbm(vWorldPos.xz * 0.38);
      float mudMid = fbm(vWorldPos.xz * 1.8 + vec2(5.2, 1.9));
      float mudFine = fbm(vWorldPos.xz * 6.5 + vec2(1.7, 9.3));
      float fineSilt = noise2D(vWorldPos.xz * 16.0);

      float rutLeft = exp(-pow((vUv.x - 0.29) * 7.4, 2.0));
      float rutRight = exp(-pow((vUv.x - 0.71) * 7.4, 2.0));
      float ruts = clamp(rutLeft + rutRight, 0.0, 1.0);

      float centerCrown = exp(-pow((vUv.x - 0.5) * 6.2, 2.0));

      vec3 sandyDirt = vec3(0.84, 0.71, 0.50);
      vec3 wornTrackTan = vec3(0.91, 0.80, 0.60);
      vec3 softOchre = vec3(0.76, 0.61, 0.41);
      vec3 centerGrass = vec3(0.66, 0.70, 0.37);
      vec3 vergeGrass = vec3(0.55, 0.64, 0.31);

      vec3 moistMud = vec3(0.45, 0.31, 0.19);
      vec3 deepWetMud = vec3(0.22, 0.14, 0.085);

      surfaceColor = mix(softOchre, sandyDirt, mudBroad * 0.55 + mudMid * 0.45);
      surfaceColor = mix(surfaceColor, wornTrackTan, ruts * (0.62 * (1.0 - uMudWetness * 0.85)));
      surfaceColor *= 0.96 + fineSilt * 0.08;

      float centerGrassMask = centerCrown * (0.58 + mudMid * 0.35) * (1.0 - uMudWetness * 0.5);
      surfaceColor = mix(surfaceColor, centerGrass, clamp(centerGrassMask * 0.68, 0.0, 0.72));
      surfaceColor = mix(surfaceColor, vergeGrass, smoothstep(0.74, 0.98, edgeDist) * 0.65);

      float wetFactor = smoothstep(0.18, 1.0, uMudWetness);
      surfaceColor = mix(surfaceColor, moistMud, wetFactor * (0.48 + mudFine * 0.25));
      surfaceColor = mix(surfaceColor, deepWetMud, wetFactor * ruts * 0.62);

      float puddleNoise = fbm(vWorldPos.xz * 0.52 + vec2(3.4, 8.1));
      float puddleThresh = mix(0.95, 0.42, wetFactor);
      float puddleMask = smoothstep(puddleThresh, puddleThresh + 0.12, puddleNoise) * smoothstep(0.28, 0.70, ruts) * wetFactor;

      vec3 clodNormal = normalize(N + vec3((mudFine - 0.5) * 0.12, 0.0, (fineSilt - 0.5) * 0.12));
      N = normalize(mix(clodNormal, vec3(0.0, 1.0, 0.0), puddleMask));

      microAO = mix(0.94 + mudFine * 0.08, 1.0, puddleMask);
      roughnessSpec = mix(0.04 + wetFactor * 0.24 + ruts * 0.16 * wetFactor, 0.92, puddleMask);
      specPower = mix(18.0 + wetFactor * 30.0, 130.0, puddleMask);
      puddleReflect = puddleMask;
    }

    float NdotL = dot(N, L);
    float directSun = clamp((NdotL + 0.26) / 1.26, 0.0, 1.0) * cloudShadow;
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), specPower) * roughnessSpec * cloudShadow;

    vec3 ambientFill = surfaceColor * vec3(0.46, 0.51, 0.56);
    vec3 litColor = (ambientFill + surfaceColor * (0.78 * directSun)) * microAO;

    if (puddleReflect > 0.01) {
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
      vec3 waterCol = mix(surfaceColor * 0.55, uSkyReflectColor * 1.05, clamp(0.32 + fresnel * 0.65, 0.0, 0.92));
      litColor = mix(litColor, waterCol, puddleReflect * 0.85);
    }

    litColor += vec3(1.0, 0.96, 0.88) * spec;

    float fogFactor = smoothstep(30.0, 168.0 - uHaze * 44.0, dist);
    vec3 finalColor = mix(litColor, uFogColor, clamp(fogFactor * (0.72 + uHaze * 0.28), 0.0, 1.0));

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function buildRoadAndDrivewaySystem(gravelMat, mudRoadMat, logMat, stoneMat, mudClodMat, roadShadowMat) {
  const roadGroup = new THREE.Group();
  const gravelGroup = new THREE.Group();
  const mudRoadGroup = new THREE.Group();
  roadGroup.add(gravelGroup, mudRoadGroup);
  const geometriesToDispose = [];

  const mainDriveGeo = createRoadRibbonGeometry(
    DRIVEWAY_MAIN_PTS,
    getDrivewayHalfWidth,
    96,
    14,
    0.048,
    false
  );
  geometriesToDispose.push(mainDriveGeo);
  gravelGroup.add(new THREE.Mesh(mainDriveGeo, gravelMat));
  const mainDriveShadow = new THREE.Mesh(mainDriveGeo, roadShadowMat);
  mainDriveShadow.position.y = 0.004;
  mainDriveShadow.receiveShadow = true;
  gravelGroup.add(mainDriveShadow);

  const porchDriveGeo = createRoadRibbonGeometry(
    DRIVEWAY_PORCH_PTS,
    (t) => 2.15 - t * 0.55,
    46,
    10,
    0.052,
    false
  );
  geometriesToDispose.push(porchDriveGeo);
  gravelGroup.add(new THREE.Mesh(porchDriveGeo, gravelMat));
  const porchDriveShadow = new THREE.Mesh(porchDriveGeo, roadShadowMat);
  porchDriveShadow.position.y = 0.004;
  porchDriveShadow.receiveShadow = true;
  gravelGroup.add(porchDriveShadow);

  const countryRoadGeo = createRoadRibbonGeometry(
    COUNTRY_ROAD_PTS,
    (t) => 2.35 - t * 0.35,
    144,
    18,
    0.075,
    true
  );
  geometriesToDispose.push(countryRoadGeo);
  const countryRoadMesh = new THREE.Mesh(countryRoadGeo, mudRoadMat);
  countryRoadMesh.renderOrder = 2;
  mudRoadGroup.add(countryRoadMesh);
  const countryRoadShadow = new THREE.Mesh(countryRoadGeo, roadShadowMat);
  countryRoadShadow.position.y = 0.005;
  countryRoadShadow.receiveShadow = true;
  countryRoadShadow.renderOrder = 3;
  mudRoadGroup.add(countryRoadShadow);

  const backMudLaneGeo = createRoadRibbonGeometry(
    BACK_MUD_LANE_PTS,
    (t) => 1.95 - t * 0.22,
    84,
    14,
    0.075,
    true
  );
  geometriesToDispose.push(backMudLaneGeo);
  const backMudLaneMesh = new THREE.Mesh(backMudLaneGeo, mudRoadMat);
  backMudLaneMesh.renderOrder = 2;
  mudRoadGroup.add(backMudLaneMesh);
  const backMudLaneShadow = new THREE.Mesh(backMudLaneGeo, roadShadowMat);
  backMudLaneShadow.position.y = 0.005;
  backMudLaneShadow.receiveShadow = true;
  backMudLaneShadow.renderOrder = 3;
  mudRoadGroup.add(backMudLaneShadow);

  // Reuse the supplied gravel shader for short connections to the actual openings.
  for(const [points,radius,lift] of [[BAY_LINK,1.59,.028],[ENTRY_LINK,1.14,.031],[COAST_ROAD,1.45,.055]]){
    const link=createRoadRibbonGeometry(points,()=>radius,points===COAST_ROAD?120:40,12,lift,false);
    geometriesToDispose.push(link);
    gravelGroup.add(new THREE.Mesh(link,gravelMat));
    const receiver=new THREE.Mesh(link,roadShadowMat);
    receiver.renderOrder=3;receiver.position.y=.003;receiver.receiveShadow=true;gravelGroup.add(receiver);
  }

  const logRuns = [
    [
      [-3.8, 15.6],
      [-2.8, 13.0],
      [-3.4, 10.6],
      [-5.6, 8.9],
      [-8.4, 7.6]
    ],
    [
      [2.1, 15.2],
      [2.6, 13.4],
      [3.5, 11.9]
    ]
  ];

  const capGeo = new THREE.SphereGeometry(0.132, 8, 6);
  geometriesToDispose.push(capGeo);

  logRuns.forEach((pts) => {
    const curvePts = pts.map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z) + 0.095, z));
    const logCurve = new THREE.CatmullRomCurve3(curvePts);
    const logGeo = new THREE.TubeGeometry(logCurve, 32, 0.135, 10, false);
    const pos = logGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const bump = Math.sin(vx * 4.5 + vz * 3.9) * 0.02 + Math.cos(vx * 9.2 - vz * 7.4) * 0.008;
      pos.setXYZ(i, vx + bump, vy + bump * 0.55, vz - bump);
    }
    logGeo.computeVertexNormals();
    geometriesToDispose.push(logGeo);
    const logMesh = new THREE.Mesh(logGeo, logMat);
    logMesh.castShadow = true;
    logMesh.receiveShadow = true;
    gravelGroup.add(logMesh);

    [curvePts[0], curvePts[curvePts.length - 1]].forEach((endPt) => {
      const cap = new THREE.Mesh(capGeo, logMat);
      cap.position.copy(endPt);
      cap.scale.set(1.0, 0.85, 1.0);
      cap.castShadow = true;
      gravelGroup.add(cap);
    });
  });

  const pebbleGeo = new THREE.DodecahedronGeometry(0.085, 1);
  const pPos = pebbleGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    pPos.setY(i, pPos.getY(i) * 0.58);
  }
  pebbleGeo.computeVertexNormals();
  geometriesToDispose.push(pebbleGeo);

  const stoneCount = 180;
  const stoneInst = new THREE.InstancedMesh(pebbleGeo, stoneMat, stoneCount);
  stoneInst.castShadow = true;
  stoneInst.receiveShadow = true;

  const mainCurve = new THREE.CatmullRomCurve3(
    DRIVEWAY_MAIN_PTS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.45
  );
  let pSeed = 7731;
  const pRand = () => {
    pSeed = (pSeed * 16807) % 2147483647;
    return (pSeed - 1) / 2147483646;
  };
  const dummy = new THREE.Object3D();
  const stoneColor = new THREE.Color();

  for (let i = 0; i < stoneCount; i++) {
    const t = pRand();
    const center = mainCurve.getPointAt(t);
    const tangent = mainCurve.getTangentAt(t).normalize();
    const rx = -tangent.z;
    const rz = tangent.x;
    const side = pRand() < 0.5 ? -1 : 1;
    const halfW = getDrivewayHalfWidth(t);
    const lateral = side * (halfW * (0.78 + pRand() * 0.34));
    const sx = center.x + rx * lateral;
    const sz = center.z + rz * lateral;
    const sy = getTerrainHeight(sx, sz) + 0.035;

    dummy.position.set(sx, sy, sz);
    dummy.rotation.set(pRand() * 0.6, pRand() * Math.PI * 2, pRand() * 0.6);
    const sc = 0.55 + pRand() * 1.35;
    dummy.scale.set(sc * (0.85 + pRand() * 0.35), sc * 0.72, sc * (0.85 + pRand() * 0.35));
    dummy.updateMatrix();
    stoneInst.setMatrixAt(i, dummy.matrix);

    const tone = 0.48 + pRand() * 0.34;
    stoneColor.setRGB(tone * 1.04, tone * 1.0, tone * 0.92);
    stoneInst.setColorAt(i, stoneColor);
  }
  stoneInst.instanceMatrix.needsUpdate = true;
  if (stoneInst.instanceColor) stoneInst.instanceColor.needsUpdate = true;
  gravelGroup.add(stoneInst);

  return {
    group: roadGroup,
    gravelGroup,
    mudRoadGroup,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
    }
  };
}

// ============================================================================
// 4F. 4 SQUARE WOODEN GARDEN ENCLOSURES (RAISED BEDS, MULCH & CROPS)
// ============================================================================
function createSoilTextures() {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#4a3525';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7a7a7a';
  bCtx.fillRect(0, 0, size, size);

  let s = 6151;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < 1600; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const rx = 1.2 + rnd() * 3.6;
    const ry = 0.8 + rnd() * 2.4;
    const ang = rnd() * Math.PI;
    const tone = rnd();
    ctx.fillStyle =
      tone < 0.45
        ? `rgba(42, 27, 16, ${0.4 + rnd() * 0.45})`
        : tone < 0.82
        ? `rgba(98, 70, 46, ${0.32 + rnd() * 0.4})`
        : `rgba(138, 106, 74, ${0.28 + rnd() * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    ctx.fill();

    const bVal = Math.floor(40 + tone * 185);
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.beginPath();
    bCtx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

function buildGardenBedsSystem(
  woodMats,
  capWoodMat,
  ironMat,
  soilMat,
  mulchMat,
  leafMats,
  tomatoMat,
  stakeMat
) {
  const gardenGroup = new THREE.Group();
  const geometriesToDispose = [];

  const bedW = 1.92;
  const bedD = 1.82;
  const bedH = 0.48;
  const plankH = 0.135;
  const plankThick = 0.055;
  const postSize = 0.115;

  const postGeo = new THREE.BoxGeometry(postSize, bedH + 0.12, postSize);
  const postCapGeo = new THREE.ConeGeometry(postSize * 0.72, 0.04, 4);
  postCapGeo.rotateY(Math.PI / 4);
  const plankXGeo = new THREE.BoxGeometry(bedW - postSize * 0.4, plankH, plankThick);
  const plankZGeo = new THREE.BoxGeometry(plankThick, plankH, bedD - postSize * 0.4);
  const trimXGeo = new THREE.BoxGeometry(bedW + 0.05, 0.042, 0.095);
  const trimZGeo = new THREE.BoxGeometry(0.095, 0.042, bedD + 0.05);
  const bracketGeo = new THREE.BoxGeometry(0.07, 0.036, 0.07);
  const soilGeo = new THREE.BoxGeometry(bedW - 0.12, 0.16, bedD - 0.12, 6, 1, 6);

  const sPos = soilGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    if (sPos.getY(i) > 0) {
      const nx = sPos.getX(i) / (bedW * 0.5);
      const nz = sPos.getZ(i) / (bedD * 0.5);
      const crown = Math.max(0, 1.0 - (nx * nx + nz * nz) * 0.55) * 0.065;
      sPos.setY(i, sPos.getY(i) + crown);
    }
  }
  soilGeo.computeVertexNormals();

  const leafClumpGeo = new THREE.IcosahedronGeometry(0.14, 1);
  const flatLeafGeo = new THREE.DodecahedronGeometry(0.12, 0);
  const tomatoGeo = new THREE.SphereGeometry(0.036, 8, 6);
  const stakeGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.78, 6);
  const bollardBodyGeo = new THREE.CylinderGeometry(0.042, 0.048, 0.44, 10);
  const bollardLensGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.075, 10);
  const bollardCapGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.03, 10);

  geometriesToDispose.push(
    postGeo,
    postCapGeo,
    plankXGeo,
    plankZGeo,
    trimXGeo,
    trimZGeo,
    bracketGeo,
    soilGeo,
    leafClumpGeo,
    flatLeafGeo,
    tomatoGeo,
    stakeGeo,
    bollardBodyGeo,
    bollardLensGeo,
    bollardCapGeo
  );

  const padGeo = new THREE.PlaneGeometry(5.9, 5.5, 18, 18);
  padGeo.rotateX(-Math.PI / 2);
  const pPos = padGeo.attributes.position;
  const cosR = Math.cos(GARDEN_ZONE.rotY);
  const sinR = Math.sin(GARDEN_ZONE.rotY);

  for (let i = 0; i < pPos.count; i++) {
    const lx = pPos.getX(i);
    const lz = pPos.getZ(i);
    const edgeX = Math.abs(lx) / 2.95;
    const edgeZ = Math.abs(lz) / 2.75;
    const cornerTaper = Math.max(0, edgeX * edgeX + edgeZ * edgeZ - 1.0);
    const wx = GARDEN_ZONE.x + lx * cosR + lz * sinR;
    const wz = GARDEN_ZONE.z - lx * sinR + lz * cosR;
    const lift = Math.max(-0.02, 0.042 - cornerTaper * 0.08);
    pPos.setXYZ(i, wx, getTerrainHeight(wx, wz) + lift, wz);
  }
  padGeo.computeVertexNormals();
  geometriesToDispose.push(padGeo);

  const mulchPad = new THREE.Mesh(padGeo, mulchMat);
  mulchPad.receiveShadow = true;
  gardenGroup.add(mulchPad);

  let gSeed = 8841;
  const gRand = () => {
    gSeed = (gSeed * 16807) % 2147483647;
    return (gSeed - 1) / 2147483646;
  };
  const pickWood = () => woodMats[Math.floor(gRand() * woodMats.length)];
  const pickLeaf = () => leafMats[Math.floor(gRand() * leafMats.length)];

  GARDEN_BED_OFFSETS.forEach(({ lx, lz, cropType }) => {
    const wx = GARDEN_ZONE.x + lx * cosR + lz * sinR;
    const wz = GARDEN_ZONE.z - lx * sinR + lz * cosR;
    const wy = getTerrainHeight(wx, wz);

    const bedGroup = new THREE.Group();
    bedGroup.position.set(wx, wy, wz);
    bedGroup.rotation.y = GARDEN_ZONE.rotY;

    const halfW = bedW * 0.5 - postSize * 0.5;
    const halfD = bedD * 0.5 - postSize * 0.5;
    const corners = [
      [-halfW, -halfD],
      [halfW, -halfD],
      [-halfW, halfD],
      [halfW, halfD]
    ];

    corners.forEach(([cx, cz]) => {
      const post = new THREE.Mesh(postGeo, pickWood());
      post.position.set(cx, bedH * 0.5 - 0.02, cz);
      post.castShadow = true;
      post.receiveShadow = true;
      bedGroup.add(post);

      const cap = new THREE.Mesh(postCapGeo, capWoodMat);
      cap.position.set(cx, bedH + 0.06, cz);
      cap.castShadow = true;
      bedGroup.add(cap);

      [0.14, 0.38].forEach((by) => {
        const bracket = new THREE.Mesh(bracketGeo, ironMat);
        bracket.position.set(cx * 1.03, by, cz * 1.03);
        bedGroup.add(bracket);
      });
    });

    const tierHeights = [0.09, 0.24, 0.39];
    tierHeights.forEach((ty) => {
      [-bedD * 0.5 + plankThick * 0.5, bedD * 0.5 - plankThick * 0.5].forEach((pz) => {
        const plank = new THREE.Mesh(plankXGeo, pickWood());
        plank.position.set(0, ty, pz);
        plank.castShadow = true;
        plank.receiveShadow = true;
        bedGroup.add(plank);
      });
      [-bedW * 0.5 + plankThick * 0.5, bedW * 0.5 - plankThick * 0.5].forEach((px) => {
        const plank = new THREE.Mesh(plankZGeo, pickWood());
        plank.position.set(px, ty, 0);
        plank.castShadow = true;
        plank.receiveShadow = true;
        bedGroup.add(plank);
      });
    });

    [-bedD * 0.5 + 0.045, bedD * 0.5 - 0.045].forEach((pz) => {
      const trim = new THREE.Mesh(trimXGeo, capWoodMat);
      trim.position.set(0, bedH + 0.005, pz);
      trim.castShadow = true;
      trim.receiveShadow = true;
      bedGroup.add(trim);
    });
    [-bedW * 0.5 + 0.045, bedW * 0.5 - 0.045].forEach((px) => {
      const trim = new THREE.Mesh(trimZGeo, capWoodMat);
      trim.position.set(px, bedH + 0.005, 0);
      trim.castShadow = true;
      trim.receiveShadow = true;
      bedGroup.add(trim);
    });

    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.y = bedH - 0.13;
    soil.receiveShadow = true;
    bedGroup.add(soil);

    const soilTopY = bedH - 0.03;
    if (cropType === 'cabbage') {
      for (let rx = -0.58; rx <= 0.58; rx += 0.38) {
        for (let rz = -0.52; rz <= 0.52; rz += 0.5) {
          const px = rx + (gRand() - 0.5) * 0.08;
          const pz = rz + (gRand() - 0.5) * 0.08;
          const head = new THREE.Mesh(leafClumpGeo, pickLeaf());
          const s = 0.85 + gRand() * 0.35;
          head.scale.set(s * 1.15, s * 0.72, s * 1.15);
          head.position.set(px, soilTopY + 0.08, pz);
          head.rotation.y = gRand() * Math.PI * 2;
          head.castShadow = true;
          head.receiveShadow = true;
          bedGroup.add(head);

          for (let l = 0; l < 4; l++) {
            const ang = (l / 4) * Math.PI * 2 + gRand() * 0.4;
            const leaf = new THREE.Mesh(flatLeafGeo, leafMats[1]);
            leaf.scale.set(0.9, 0.32, 1.15);
            leaf.position.set(px + Math.cos(ang) * 0.11, soilTopY + 0.05, pz + Math.sin(ang) * 0.11);
            leaf.rotation.set(0.25, ang, 0.18);
            leaf.castShadow = true;
            bedGroup.add(leaf);
          }
        }
      }
    } else if (cropType === 'tomato') {
      for (let rx = -0.52; rx <= 0.52; rx += 0.52) {
        for (let rz = -0.45; rz <= 0.45; rz += 0.45) {
          const px = rx + (gRand() - 0.5) * 0.08;
          const pz = rz + (gRand() - 0.5) * 0.08;

          const stake = new THREE.Mesh(stakeGeo, stakeMat);
          stake.position.set(px, soilTopY + 0.36, pz);
          stake.rotation.set((gRand() - 0.5) * 0.08, 0, (gRand() - 0.5) * 0.08);
          stake.castShadow = true;
          bedGroup.add(stake);

          for (let c = 0; c < 3; c++) {
            const foliage = new THREE.Mesh(leafClumpGeo, pickLeaf());
            const sc = 0.75 + gRand() * 0.45;
            foliage.scale.set(sc, sc * 0.95, sc);
            foliage.position.set(
              px + (gRand() - 0.5) * 0.16,
              soilTopY + 0.15 + c * 0.16,
              pz + (gRand() - 0.5) * 0.16
            );
            foliage.castShadow = true;
            bedGroup.add(foliage);
          }

          for (let t = 0; t < 2; t++) {
            const tom = new THREE.Mesh(tomatoGeo, tomatoMat);
            tom.position.set(
              px + (gRand() - 0.5) * 0.2,
              soilTopY + 0.22 + gRand() * 0.26,
              pz + (gRand() - 0.5) * 0.2
            );
            bedGroup.add(tom);
          }
        }
      }
    } else {
      for (let rx = -0.6; rx <= 0.6; rx += 0.3) {
        for (let rz = -0.54; rz <= 0.54; rz += 0.36) {
          const px = rx + (gRand() - 0.5) * 0.07;
          const pz = rz + (gRand() - 0.5) * 0.07;
          const clump = new THREE.Mesh(leafClumpGeo, pickLeaf());
          const sc = 0.62 + gRand() * 0.48;
          clump.scale.set(sc * 1.1, sc * (0.85 + gRand() * 0.45), sc * 1.1);
          clump.position.set(px, soilTopY + 0.09 + gRand() * 0.06, pz);
          clump.rotation.set((gRand() - 0.5) * 0.3, gRand() * Math.PI * 2, (gRand() - 0.5) * 0.3);
          clump.castShadow = true;
          clump.receiveShadow = true;
          bedGroup.add(clump);
        }
      }
    }

    gardenGroup.add(bedGroup);
  });

  const bx = -4.25;
  const bz = 14.85;
  const by = getTerrainHeight(bx, bz);
  const bollardGroup = new THREE.Group();
  bollardGroup.position.set(bx, by, bz);

  const bBody = new THREE.Mesh(bollardBodyGeo, ironMat);
  bBody.position.y = 0.22;
  bBody.castShadow = true;
  bollardGroup.add(bBody);

  const lensMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff1c4'),
    emissive: new THREE.Color('#ffb84d'),
    emissiveIntensity: 1.25,
    roughness: 0.25
  });
  const bLens = new THREE.Mesh(bollardLensGeo, lensMat);
  bLens.position.y = 0.46;
  bollardGroup.add(bLens);

  const bCap = new THREE.Mesh(bollardCapGeo, ironMat);
  bCap.position.y = 0.51;
  bCap.castShadow = true;
  bollardGroup.add(bCap);

  gardenGroup.add(bollardGroup);

  return {
    group: gardenGroup,
    lensMat,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
      lensMat.dispose();
    }
  };
}

// ============================================================================

export function createEnvironment(scene,renderer){
  const site=new THREE.Group();
  site.name='SimulatorEnvironment';
  scene.add(site);
  const initialTheme=LIGHTING_THEMES.morning;
  const settings={
    themeConfig:initialTheme,sunElevation:initialTheme.defaultElevation,
    sunAzimuth:initialTheme.defaultAzimuth,haze:initialTheme.hazeStrength,
    windSpeed:12,cloudScale:1,grassLushness:.68,grassDensity:.85,grassHeight:1,
    mudWetness:.12,gardenMoisture:.62,showFences:true,showRoads:true,
    showMudRoad:true,showGarden:true,wireframe:false,isPlaying:true,showHorizonGrid:false
  };
  scene.fog=new THREE.Fog(initialTheme.fogColor,34,175);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.17;
    const ambLight = new THREE.AmbientLight(initialTheme.ambientColor, initialTheme.ambientIntensity);
    const hemiLight = new THREE.HemisphereLight(
      initialTheme.hemiSkyColor,
      initialTheme.hemiGroundColor,
      initialTheme.hemiIntensity
    );
    const dirLight = new THREE.DirectionalLight(
      initialTheme.sunLightColor,
      initialTheme.sunLightIntensity
    );
    const initSunDir = getSunDirection(
      settings.sunElevation,
      settings.sunAzimuth
    );
    dirLight.position.copy(initSunDir).multiplyScalar(80);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 180;
    dirLight.shadow.camera.left = -19;
    dirLight.shadow.camera.right = 19;
    dirLight.shadow.camera.top = 19;
    dirLight.shadow.camera.bottom = -19;
    dirLight.shadow.bias = -0.00014;
    dirLight.shadow.camera.updateProjectionMatrix();
    // Only the sun and structural layers change the shadow casters.
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
    const shadowDirection=initSunDir.clone();
    scene.add(ambLight, hemiLight, dirLight,dirLight.target);
    dirLight.shadow.normalBias=.014;

    const skyGeo = new THREE.SphereGeometry(1, 64, 40);
    const skyUniforms = {
      uZenithColor: { value: new THREE.Color(initialTheme.zenithColor) },
      uMidSkyColor: { value: new THREE.Color(initialTheme.midSkyColor) },
      uHorizonColor: { value: new THREE.Color(initialTheme.horizonColor) },
      uGroundColor: { value: new THREE.Color(initialTheme.groundColor) },
      uSunColor: { value: new THREE.Color(initialTheme.sunColor) },
      uSunHaloColor: { value: new THREE.Color(initialTheme.sunHaloColor) },
      uSunDir: { value: initSunDir.clone() },
      uHaze: { value: settings.haze },
      uWindOffset: { value: 0.0 }
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      uniforms: skyUniforms,
      side: THREE.BackSide,
      depthWrite: false
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    skyMesh.scale.set(260, 260, 260);
    skyMesh.name='SimulatorSky';
    site.add(skyMesh);

    const puffGeo = createOrganicCloudPuffGeometry(1, 3, -0.34);
    const cloudUniforms = {
      uSunDir: { value: initSunDir.clone() },
      uCloudLightColor: { value: new THREE.Color(initialTheme.cloudLightColor) },
      uCloudShadowColor: { value: new THREE.Color(initialTheme.cloudShadowColor) },
      uCloudRimColor: { value: new THREE.Color(initialTheme.cloudRimColor) },
      uFogColor: { value: new THREE.Color(initialTheme.fogColor) },
      uHaze: { value: settings.haze }
    };
    const cloudMat = new THREE.ShaderMaterial({
      vertexShader: CLOUD_VERTEX_SHADER,
      fragmentShader: CLOUD_FRAGMENT_SHADER,
      uniforms: cloudUniforms
    });

    const cloudGroups = INITIAL_CLOUDS.map((cloudDef) => {
      const group = new THREE.Group();
      group.position.set(...cloudDef.position);
      group.scale.setScalar(cloudDef.scale);

      cloudDef.puffs.forEach((puff) => {
        const mesh = new THREE.Mesh(puffGeo, cloudMat);
        mesh.position.set(...puff.pos);
        mesh.scale.set(...puff.scale);
        group.add(mesh);
      });

      site.add(group);
      return { group, def: cloudDef };
    });

    const terrainGeo = createTerrainGeometry();
    const terrainUniforms = {
      uSunDir: { value: initSunDir.clone() },
      uTerrainLowColor: { value: new THREE.Color(initialTheme.terrainLowColor) },
      uTerrainHighColor: { value: new THREE.Color(initialTheme.terrainHighColor) },
      uTerrainWarmColor: { value: new THREE.Color(initialTheme.terrainWarmColor) },
      uFogColor: { value: new THREE.Color(initialTheme.fogColor) },
      uHaze: { value: settings.haze },
      uLushness: { value: settings.grassLushness },
      uWindOffset: { value: 0.0 }
    };
    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX_SHADER,
      fragmentShader: TERRAIN_FRAGMENT_SHADER,
      uniforms: terrainUniforms
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    site.add(terrainMesh);

    const terrainShadowMat = new THREE.ShadowMaterial({
      depthWrite:false,
      color: new THREE.Color('#1f2c16'),
      opacity: 0.34
    });
    const terrainShadowMesh = new THREE.Mesh(terrainGeo, terrainShadowMat);
    terrainShadowMesh.position.y = 0.018;
    terrainShadowMesh.receiveShadow = true;
    site.add(terrainShadowMesh);

    const grassGeo = createGrassTuftGeometry();
    const phaseArray = new Float32Array(MAX_GRASS_INSTANCES);
    const tintArray = new Float32Array(MAX_GRASS_INSTANCES);
    const grassUniforms = {
      uTime: { value: 0 },
      uWindSpeed: { value: settings.windSpeed },
      uGrassHeight: { value: settings.grassHeight },
      uSunDir: { value: initSunDir.clone() },
      uGrassBaseColor: { value: new THREE.Color(initialTheme.grassBaseColor) },
      uGrassTipColor: { value: new THREE.Color(initialTheme.grassTipColor) },
      uGrassSunColor: { value: new THREE.Color(initialTheme.grassSunColor) },
      uFogColor: { value: new THREE.Color(initialTheme.fogColor) },
      uHaze: { value: settings.haze },
      uLushness: { value: settings.grassLushness },
      uWindOffset: { value: 0.0 }
    };
    const grassMat = new THREE.ShaderMaterial({
      vertexShader: GRASS_VERTEX_SHADER,
      fragmentShader: GRASS_FRAGMENT_SHADER,
      uniforms: grassUniforms,
      side: THREE.DoubleSide
    });

    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, MAX_GRASS_INSTANCES);
    grassMesh.frustumCulled = false;

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const dummy = new THREE.Object3D();
    let clusterX = 0;
    let clusterZ = 0;
    let placedCount = 0;
    let attempts = 0;
    const maxAttempts = MAX_GRASS_INSTANCES * 3;

    while (placedCount < MAX_GRASS_INSTANCES && attempts < maxAttempts) {
      attempts++;
      let x;
      let z;
      let radius;

      if (placedCount % 5 === 0) {
        const angle = rand() * Math.PI * 2;
        radius = Math.pow(rand(), 0.62) * 54.0;
        clusterX = Math.cos(angle) * radius;
        clusterZ = Math.sin(angle) * radius - 3.5;
        x = clusterX;
        z = clusterZ;
      } else if (rand() < 0.65) {
        const spread = 0.25 + rand() * 1.45;
        const a = rand() * Math.PI * 2;
        x = clusterX + Math.cos(a) * spread;
        z = clusterZ + Math.sin(a) * spread;
        radius = Math.hypot(x, z + 3.5);
      } else {
        const angle = rand() * Math.PI * 2;
        radius = Math.pow(rand(), 0.65) * 56.0;
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius - 3.5;
      }

      const roadClear = getRoadMask(x, z);
      if (roadClear < 0.12) continue;

      const y = getTerrainHeight(x, z);

      const eps = 0.4;
      const slopeX = (getTerrainHeight(x - eps, z) - getTerrainHeight(x + eps, z)) / (2 * eps);
      const slopeZ = (getTerrainHeight(x, z - eps) - getTerrainHeight(x, z + eps)) / (2 * eps);

      dummy.position.set(x, y - 0.035, z);
      dummy.rotation.set(
        slopeZ * 0.35 + (rand() - 0.5) * 0.18,
        rand() * Math.PI * 2,
        -slopeX * 0.35 + (rand() - 0.5) * 0.18
      );
      const distFade = 1.0 - THREE.MathUtils.smoothstep(radius, 40, 56) * 0.52;
      const vergeScale = 0.52 + roadClear * 0.48;
      const s = (0.62 + rand() * 0.88) * distFade * vergeScale;
      dummy.scale.set(s, s * (0.76 + rand() * 0.68), s);
      dummy.updateMatrix();

      grassMesh.setMatrixAt(placedCount, dummy.matrix);
      phaseArray[placedCount] = rand() * Math.PI * 2;
      tintArray[placedCount] = rand();
      placedCount++;
    }

    grassGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phaseArray, 1));
    grassGeo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tintArray, 1));
    grassMesh.instanceMatrix.needsUpdate = true;
    grassMesh.count = Math.floor(placedCount * settings.grassDensity);
    site.add(grassMesh);

    const woodTextures = createWoodTextures();
    const barkTextures = createBarkTextures();
    const ropeTextures = createRopeTextures();

    const fenceWoodMats = [
      new THREE.MeshStandardMaterial({
        map: woodTextures.map,
        bumpMap: woodTextures.bumpMap,
        bumpScale: 0.048,
        color: new THREE.Color('#ffffff'),
        roughness: 0.88,
        metalness: 0.02
      }),
      new THREE.MeshStandardMaterial({
        map: woodTextures.map,
        bumpMap: woodTextures.bumpMap,
        bumpScale: 0.048,
        color: new THREE.Color('#e6d7c5'),
        roughness: 0.91,
        metalness: 0.02
      }),
      new THREE.MeshStandardMaterial({
        map: woodTextures.map,
        bumpMap: woodTextures.bumpMap,
        bumpScale: 0.048,
        color: new THREE.Color('#d2c0ac'),
        roughness: 0.92,
        metalness: 0.02
      })
    ];
    const fenceCapWoodMat = new THREE.MeshStandardMaterial({
      map: woodTextures.map,
      bumpMap: woodTextures.bumpMap,
      bumpScale: 0.03,
      color: new THREE.Color('#cbb69b'),
      roughness: 0.92,
      metalness: 0.02
    });
    const fenceRopeMat = new THREE.MeshStandardMaterial({
      map: ropeTextures.map,
      bumpMap: ropeTextures.bumpMap,
      bumpScale: 0.05,
      roughness: 0.95,
      metalness: 0.0
    });
    const fenceIronMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#323438'),
      roughness: 0.58,
      metalness: 0.68
    });
    const soilCollarMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#47422e'),
      roughness: 0.98,
      metalness: 0.0
    });

    const fenceSystem = buildFenceSystem(
      fenceWoodMats,
      fenceCapWoodMat,
      fenceRopeMat,
      fenceIronMat,
      soilCollarMat
    );
    fenceSystem.group.visible = settings.showFences;
    site.add(fenceSystem.group);

    const gravelUniforms = {
      uSunDir: { value: initSunDir.clone() },
      uFogColor: { value: new THREE.Color(initialTheme.fogColor) },
      uSkyReflectColor: { value: new THREE.Color(initialTheme.midSkyColor) },
      uHaze: { value: settings.haze },
      uWindOffset: { value: 0.0 },
      uMudWetness: { value: settings.mudWetness },
      uRoadType: { value: 0.0 }
    };
    const gravelMat = new THREE.ShaderMaterial({
      vertexShader: ROAD_VERTEX_SHADER,
      fragmentShader: ROAD_FRAGMENT_SHADER,
      uniforms: gravelUniforms,
      transparent: true,
      depthWrite: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });

    const mudRoadUniforms = {
      uSunDir: { value: initSunDir.clone() },
      uFogColor: { value: new THREE.Color(initialTheme.fogColor) },
      uSkyReflectColor: { value: new THREE.Color(initialTheme.midSkyColor) },
      uHaze: { value: settings.haze },
      uWindOffset: { value: 0.0 },
      uMudWetness: { value: settings.mudWetness },
      uRoadType: { value: 1.0 }
    };
    const mudRoadMat = new THREE.ShaderMaterial({
      vertexShader: ROAD_VERTEX_SHADER,
      fragmentShader: ROAD_FRAGMENT_SHADER,
      uniforms: mudRoadUniforms,
      transparent: true,
      depthWrite: true,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    });

    const logBorderMat = new THREE.MeshStandardMaterial({
      map: barkTextures.map,
      bumpMap: barkTextures.bumpMap,
      bumpScale: 0.075,
      color: new THREE.Color('#d2c5b4'),
      roughness: 0.95,
      metalness: 0.0
    });

    const edgeStoneMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      roughness: 0.88,
      metalness: 0.04
    });

    const mudClodMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      roughness: 0.92,
      metalness: 0.02
    });

    const roadShadowMat = new THREE.ShadowMaterial({
      depthWrite:false,
      color: new THREE.Color('#1c1b18'),
      opacity: 0.34,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });

    const roadSystem = buildRoadAndDrivewaySystem(
      gravelMat,
      mudRoadMat,
      logBorderMat,
      edgeStoneMat,
      mudClodMat,
      roadShadowMat
    );
    roadSystem.gravelGroup.visible = settings.showRoads;
    roadSystem.mudRoadGroup.visible = settings.showMudRoad;
    site.add(roadSystem.group);

    const soilTextures = createSoilTextures();
    const gardenSoilMat = new THREE.MeshStandardMaterial({
      map: soilTextures.map,
      bumpMap: soilTextures.bumpMap,
      bumpScale: 0.06,
      color: new THREE.Color('#7a5b42'),
      roughness: 0.85,
      metalness: 0.02
    });
    const gardenMulchMat = new THREE.MeshStandardMaterial({
      map: soilTextures.map,
      bumpMap: soilTextures.bumpMap,
      bumpScale: 0.045,
      color: new THREE.Color('#9e7c5a'),
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const gardenLeafMats = [
      new THREE.MeshStandardMaterial({ color: '#4c7c32', roughness: 0.72, metalness: 0.02 }),
      new THREE.MeshStandardMaterial({ color: '#6b9c3e', roughness: 0.68, metalness: 0.02 }),
      new THREE.MeshStandardMaterial({ color: '#396627', roughness: 0.76, metalness: 0.02 })
    ];
    const gardenTomatoMat = new THREE.MeshStandardMaterial({
      color: '#d9482b',
      roughness: 0.32,
      metalness: 0.04
    });
    const gardenStakeMat = new THREE.MeshStandardMaterial({
      color: '#9c7c56',
      roughness: 0.9,
      metalness: 0.0
    });

    const gardenSystem = buildGardenBedsSystem(
      fenceWoodMats,
      fenceCapWoodMat,
      fenceIronMat,
      gardenSoilMat,
      gardenMulchMat,
      gardenLeafMats,
      gardenTomatoMat,
      gardenStakeMat
    );
    gardenSystem.group.visible = settings.showGarden;
    site.add(gardenSystem.group);

    const gridHelper = new THREE.GridHelper(60, 24, 0xffffff, 0xffffff);
    gridHelper.position.y = 0.25;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.2;
    gridHelper.visible = settings.showHorizonGrid;
    site.add(gridHelper);

    const tmpColors = {
      zenith: new THREE.Color(),
      mid: new THREE.Color(),
      horizon: new THREE.Color(),
      ground: new THREE.Color(),
      sun: new THREE.Color(),
      halo: new THREE.Color(),
      cloudLight: new THREE.Color(),
      cloudShadow: new THREE.Color(),
      cloudRim: new THREE.Color(),
      terrainLow: new THREE.Color(),
      terrainHigh: new THREE.Color(),
      terrainWarm: new THREE.Color(),
      grassBase: new THREE.Color(),
      grassTip: new THREE.Color(),
      grassSun: new THREE.Color(),
      sunLight: new THREE.Color(),
      hemiSky: new THREE.Color(),
      hemiGround: new THREE.Color(),
      amb: new THREE.Color(),
      fog: new THREE.Color()
    };


    let elapsedTotal=0,windOffset=0;
    const drySoil=new THREE.Color('#9e7b59'), wetSoil=new THREE.Color('#3b281a');
    const soilTarget=new THREE.Color();
    let lastWireframe;
    function update(dt){
      const p=settings;
      const tCfg = p.themeConfig;
      const k = Math.min(1, dt * 4.5);

      const targetSunDir = getSunDirection(p.sunElevation, p.sunAzimuth);
      skyUniforms.uSunDir.value.lerp(targetSunDir, k).normalize();
      skyUniforms.uHaze.value = THREE.MathUtils.lerp(skyUniforms.uHaze.value, p.haze, k);
      if (p.isPlaying) {
        windOffset += dt * (0.2 + p.windSpeed * 0.06);
        skyUniforms.uWindOffset.value = windOffset;
        terrainUniforms.uWindOffset.value = windOffset;
        grassUniforms.uWindOffset.value = windOffset;
        gravelUniforms.uWindOffset.value = windOffset;
        mudRoadUniforms.uWindOffset.value = windOffset;
      }

      tmpColors.zenith.set(tCfg.zenithColor);
      tmpColors.mid.set(tCfg.midSkyColor);
      tmpColors.horizon.set(tCfg.horizonColor);
      tmpColors.ground.set(tCfg.groundColor);
      tmpColors.sun.set(tCfg.sunColor);
      tmpColors.halo.set(tCfg.sunHaloColor);

      skyUniforms.uZenithColor.value.lerp(tmpColors.zenith, k);
      skyUniforms.uMidSkyColor.value.lerp(tmpColors.mid, k);
      skyUniforms.uHorizonColor.value.lerp(tmpColors.horizon, k);
      skyUniforms.uGroundColor.value.lerp(tmpColors.ground, k);
      skyUniforms.uSunColor.value.lerp(tmpColors.sun, k);
      skyUniforms.uSunHaloColor.value.lerp(tmpColors.halo, k);

      tmpColors.cloudLight.set(tCfg.cloudLightColor);
      tmpColors.cloudShadow.set(tCfg.cloudShadowColor);
      tmpColors.cloudRim.set(tCfg.cloudRimColor);
      tmpColors.fog.set(tCfg.fogColor);

      cloudUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      cloudUniforms.uCloudLightColor.value.lerp(tmpColors.cloudLight, k);
      cloudUniforms.uCloudShadowColor.value.lerp(tmpColors.cloudShadow, k);
      cloudUniforms.uCloudRimColor.value.lerp(tmpColors.cloudRim, k);
      cloudUniforms.uFogColor.value.lerp(tmpColors.fog, k);
      cloudUniforms.uHaze.value = skyUniforms.uHaze.value;

      tmpColors.terrainLow.set(tCfg.terrainLowColor);
      tmpColors.terrainHigh.set(tCfg.terrainHighColor);
      tmpColors.terrainWarm.set(tCfg.terrainWarmColor);
      tmpColors.grassBase.set(tCfg.grassBaseColor);
      tmpColors.grassTip.set(tCfg.grassTipColor);
      tmpColors.grassSun.set(tCfg.grassSunColor);

      terrainUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      terrainUniforms.uTerrainLowColor.value.lerp(tmpColors.terrainLow, k);
      terrainUniforms.uTerrainHighColor.value.lerp(tmpColors.terrainHigh, k);
      terrainUniforms.uTerrainWarmColor.value.lerp(tmpColors.terrainWarm, k);
      terrainUniforms.uFogColor.value.lerp(tmpColors.fog, k);
      terrainUniforms.uHaze.value = skyUniforms.uHaze.value;
      terrainUniforms.uLushness.value = THREE.MathUtils.lerp(
        terrainUniforms.uLushness.value,
        p.grassLushness,
        k
      );

      grassUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      grassUniforms.uGrassBaseColor.value.lerp(tmpColors.grassBase, k);
      grassUniforms.uGrassTipColor.value.lerp(tmpColors.grassTip, k);
      grassUniforms.uGrassSunColor.value.lerp(tmpColors.grassSun, k);
      grassUniforms.uFogColor.value.lerp(tmpColors.fog, k);
      grassUniforms.uHaze.value = skyUniforms.uHaze.value;
      grassUniforms.uLushness.value = terrainUniforms.uLushness.value;
      grassUniforms.uWindSpeed.value = THREE.MathUtils.lerp(
        grassUniforms.uWindSpeed.value,
        p.windSpeed,
        k
      );
      grassUniforms.uGrassHeight.value = THREE.MathUtils.lerp(
        grassUniforms.uGrassHeight.value,
        p.grassHeight,
        k
      );
      grassMesh.count = Math.floor(placedCount * p.grassDensity);

      gravelUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      gravelUniforms.uFogColor.value.lerp(tmpColors.fog, k);
      gravelUniforms.uHaze.value = skyUniforms.uHaze.value;

      mudRoadUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
      mudRoadUniforms.uFogColor.value.lerp(tmpColors.fog, k);
      mudRoadUniforms.uSkyReflectColor.value.lerp(tmpColors.mid, k);
      mudRoadUniforms.uHaze.value = skyUniforms.uHaze.value;
      mudRoadUniforms.uMudWetness.value = THREE.MathUtils.lerp(
        mudRoadUniforms.uMudWetness.value,
        p.mudWetness,
        k
      );

      fenceSystem.group.visible = p.showFences;
      roadSystem.gravelGroup.visible = p.showRoads;
      roadSystem.mudRoadGroup.visible = p.showMudRoad;
      gardenSystem.group.visible = p.showGarden;

      const moisture = p.gardenMoisture;
      gardenSoilMat.color.lerp(soilTarget.copy(drySoil).lerp(wetSoil, moisture), k);
      gardenSoilMat.roughness = THREE.MathUtils.lerp(gardenSoilMat.roughness, 0.96 - moisture * 0.48, k);

      if(lastWireframe!==p.wireframe){
        lastWireframe=p.wireframe;
        site.traverse(o=>{if(o.isMesh)o.material.wireframe=p.wireframe});
      }
      gridHelper.visible = p.showHorizonGrid;

      if(shadowDirection.distanceToSquared(skyUniforms.uSunDir.value)>0.0000001){
        shadowDirection.copy(skyUniforms.uSunDir.value);
        renderer.shadowMap.needsUpdate=true;
      }
      dirLight.position.copy(skyUniforms.uSunDir.value).multiplyScalar(80).add(dirLight.target.position);
      tmpColors.sunLight.set(tCfg.sunLightColor);
      dirLight.color.lerp(tmpColors.sunLight, k);
      dirLight.intensity = THREE.MathUtils.lerp(dirLight.intensity, tCfg.sunLightIntensity, k);

      tmpColors.hemiSky.set(tCfg.hemiSkyColor);
      tmpColors.hemiGround.set(tCfg.hemiGroundColor);
      hemiLight.color.lerp(tmpColors.hemiSky, k);
      hemiLight.groundColor.lerp(tmpColors.hemiGround, k);
      hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, tCfg.hemiIntensity, k);

      tmpColors.amb.set(tCfg.ambientColor);
      ambLight.color.lerp(tmpColors.amb, k);
      ambLight.intensity = THREE.MathUtils.lerp(ambLight.intensity, tCfg.ambientIntensity, k);

      scene.fog.color.lerp(tmpColors.fog, k);

      if (p.isPlaying) {
        elapsedTotal += dt;
        grassUniforms.uTime.value = elapsedTotal;
      }
      const baseVelocity = p.windSpeed * 0.085;
      for (let i = 0; i < cloudGroups.length; i++) {
        const { group, def } = cloudGroups[i];
        const targetScale = def.scale * p.cloudScale;
        const nextScale = THREE.MathUtils.lerp(group.scale.x, targetScale, Math.min(1, dt * 6));
        group.scale.setScalar(nextScale);

        if (p.isPlaying) {
          group.position.x += baseVelocity * def.speedFactor * dt;
          if (group.position.x > 68) group.position.x = -68;
          group.position.y = def.position[1] + Math.sin(elapsedTotal * 0.45 + def.bobOffset) * 0.18;
        }
      }


    }
    function setTheme(id){
      const theme=LIGHTING_THEMES[id];
      if(!theme)throw new Error('Unknown sky theme');
      Object.assign(settings,{themeConfig:theme,sunElevation:theme.defaultElevation,
        sunAzimuth:theme.defaultAzimuth,haze:theme.hazeStrength});
    }
    function dispose(){
      scene.remove(site,ambLight,hemiLight,dirLight,dirLight.target);
      dirLight.shadow.dispose();
      site.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
      skyGeo.dispose();
      skyMat.dispose();
      puffGeo.dispose();
      cloudMat.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      terrainShadowMat.dispose();
      grassGeo.dispose();
      grassMat.dispose();
      fenceSystem.dispose();
      roadSystem.dispose();
      gardenSystem.dispose();
      woodTextures.map.dispose();
      woodTextures.bumpMap.dispose();
      barkTextures.map.dispose();
      barkTextures.bumpMap.dispose();
      ropeTextures.map.dispose();
      ropeTextures.bumpMap.dispose();
      soilTextures.map.dispose();
      soilTextures.bumpMap.dispose();
      fenceWoodMats.forEach((m) => m.dispose());
      fenceCapWoodMat.dispose();
      fenceRopeMat.dispose();
      fenceIronMat.dispose();
      soilCollarMat.dispose();
      gravelMat.dispose();
      mudRoadMat.dispose();
      logBorderMat.dispose();
      edgeStoneMat.dispose();
      mudClodMat.dispose();
      roadShadowMat.dispose();
      gardenSoilMat.dispose();
      gardenMulchMat.dispose();
      gardenLeafMats.forEach((m) => m.dispose());
      gardenTomatoMat.dispose();
      gardenStakeMat.dispose();
      gridHelper.geometry.dispose();
      gridHelper.material.dispose();

    }
    function focusLight(x,z){
      dirLight.target.position.set(x,0,z);
      renderer.shadowMap.needsUpdate=true;
    }
    return {site,settings,setTheme,update,dispose,skyUniforms,focusLight};
}
