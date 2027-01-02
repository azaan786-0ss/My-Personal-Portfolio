// Ocean, sand, palms and pier adapted from the supplied beach_wave_simulator.tsx.
// Shader coordinates stay in bay space while the camera and lighting belong to the village.
import * as THREE from 'three';
import {BEACH_X, BEACH_Z, getShorelineX, getBeachHeight as getTerrainHeight} from './coast.js';
import {createVillageSign} from './sign.js';

const DEFAULT_PARAMS = {
  waveHeight: 0.4,
  waveFrequency: 1.2,
  waveSpeed: 0.8,
  foamIntensity: 0.55,
  waterColorId: 'turquoise',
};

export const WATER_PALETTES = [
  {
    id: 'turquoise',
    name: 'Tropical Turquoise',
    swatch: '#1cc5c9',
    shallow: '#45cbb8',
    mid: '#1b7f9e',
    deep: '#124f78',
  },
  {
    id: 'ocean',
    name: 'Deep Ocean Blue',
    swatch: '#2d7fb8',
    shallow: '#3ea3c7',
    mid: '#1a6094',
    deep: '#0e365c',
  },
  {
    id: 'emerald',
    name: 'Emerald Lagoon',
    swatch: '#1f9d78',
    shallow: '#3cc295',
    mid: '#177c60',
    deep: '#0d473b',
  },
];
const OCEAN_VERTEX_SHADER = `
  uniform float uTime;
  uniform float uWaveHeight;
  uniform float uWaveFrequency;
  uniform float uWaveSpeed;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vElevation;
  varying float vShoreDist;
  varying float vFrontFace;
  varying float vTroughShade;
  varying float vCrestLip;
  varying float vBreakStrength;
  varying float vBackTrail;
  varying float vSwashPhase;

  float vHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float vNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = vHash(i);
    float b = vHash(i + vec2(1.0, 0.0));
    float c = vHash(i + vec2(0.0, 1.0));
    float d = vHash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float getShorelineX(float z) {
    return -0.8 + sin(z * 0.09 + 0.55) * 3.1 + cos(z * 0.045) * 1.4 - z * 0.17;
  }

  // Evaluates asymmetrical bay-curving shoaling waves with localized breaking crests
  vec3 evalWaveDisp(
    vec2 xz,
    float t,
    out float outFront,
    out float outTrough,
    out float outCrest,
    out float outBreakStr,
    out float outBackTrail,
    out float outSwash
  ) {
    float d = xz.x - getShorelineX(xz.y);

    // Bay refraction arc so crests sweep gracefully from foreground-right into the cove near the pier
    float coveHook = smoothstep(-2.0, -18.0, xz.y) * 1.35;
    float bayArc = sin(xz.y * 0.11 + 0.52) * 1.05 + cos(xz.y * 0.21 - 0.3) * 0.24 + xz.y * 0.095 - coveHook;
    float waveCoord = d + bayArc;

    float k = 0.66 * uWaveFrequency;
    float spd = 1.72 * uWaveSpeed;
    float p1 = k * waveCoord + spd * t;

    // Shoaling envelopes: calm crystal shallows, bold curling rollers in mid-surf, gentle swells offshore
    float shoreRise = smoothstep(0.6, 4.2, d);
    float surfBand = shoreRise * (1.0 - smoothstep(15.5, 32.0, d));
    float openSea = smoothstep(12.0, 30.0, d);

    // Organic along-crest wave height & breaking modulation (creates distinct breaking patches vs smooth swells)
    float crestWaveMod = 0.62 + 0.55 * vNoise(vec2(xz.y * 0.17 + p1 * 0.09, d * 0.11 - t * 0.12));
    float amp = uWaveHeight * (1.18 * surfBand * (0.76 + 0.34 * crestWaveMod) + 0.32 * openSea);
    float skew = surfBand;

    // Asymmetrical cnoidal/shoaling profile: concave steep shoreward face, sharp lip, silky broad back
    float w1 = sin(p1) + 0.44 * skew * sin(2.0 * p1) + 0.18 * skew * sin(3.0 * p1);
    float peakAlign = cos(p1 - 0.78);
    float crestPinch = pow(max(0.0, peakAlign), 3.2) * 0.32 * skew;

    // Forward horizontal shoreward curl (-X) along the breaking ridge
    float curlX = -pow(max(0.0, peakAlign), 2.3) * min(0.68, 0.64 * amp) * skew;

    // Localized 3D pillowy whitecap bulge right on the breaking lip so silhouettes look sculpted
    float breakZone = smoothstep(2.6, 5.2, d) * (1.0 - smoothstep(13.5, 22.0, d));
    float crestMask = pow(max(0.0, cos(p1 - 0.76)), 6.2) * breakZone * smoothstep(0.06, 0.30, uWaveHeight);
    float breakPatch = smoothstep(0.42, 0.92, crestWaveMod);
    float puffBump = (0.45 + 0.55 * vNoise(vec2(xz.y * 1.15, xz.x * 1.05 + t * 0.6))) * crestMask * breakPatch;
    float puffLift = puffBump * min(0.18, 0.24 * uWaveHeight);

    // Subtle secondary long swell for natural wave-set rhythm
    float p2 = (k * 0.52) * (waveCoord + xz.y * 0.18) + (spd * 0.74) * t + 1.4;
    float w2 = sin(p2) * 0.15 * uWaveHeight * (shoreRise * 0.68 + openSea * 0.42);

    // Gentle cross-swell ripple
    float p3 = (k * 1.28) * (d * 0.74 - xz.y * 0.58) + (spd * 1.22) * t + 2.3;
    float w3 = sin(p3) * 0.032 * uWaveHeight * shoreRise;

    // Gentle swash surge hugging the golden shoreline
    float swashPhase = spd * t + bayArc * k;
    float swashY = sin(swashPhase) * 0.036 * uWaveHeight * (1.0 - shoreRise);

    float dispY = (w1 * 0.54 + crestPinch) * amp + w2 + w3 + swashY + puffLift;

    // Fragment masks for translucent front face, trough AO shadow, localized whitecaps, and trailing foam
    outFront = smoothstep(-0.20, 0.74, cos(p1 + 0.14)) * surfBand;
    outTrough = pow(max(0.0, -sin(p1 + 0.22)), 1.9) * surfBand;
    outCrest = crestMask;
    outBreakStr = breakPatch;
    outBackTrail = pow(max(0.0, cos(p1 - 1.42)), 2.6) * breakZone * (0.35 + 0.65 * breakPatch);
    outSwash = swashPhase;

    return vec3(curlX, dispY, 0.0);
  }

  void main() {
    vec4 worldPos = vec4(position, 1.0);
    float d = worldPos.x - getShorelineX(worldPos.z);
    vShoreDist = d;

    float frontFace, troughShade, crestLip, breakStr, backTrail, swashPhase;
    vec3 disp = evalWaveDisp(
      worldPos.xz,
      uTime,
      frontFace,
      troughShade,
      crestLip,
      breakStr,
      backTrail,
      swashPhase
    );

    // Exact finite-difference surface normal for crisp concave faces and silky wave backs
    float eps = 0.14;
    float fD, tD, cD, brD, btD, sD;
    vec3 dispX = evalWaveDisp(worldPos.xz + vec2(eps, 0.0), uTime, fD, tD, cD, brD, btD, sD);
    vec3 dispZ = evalWaveDisp(worldPos.xz + vec2(0.0, eps), uTime, fD, tD, cD, brD, btD, sD);

    vec3 pCenter = vec3(worldPos.x + disp.x, disp.y, worldPos.z + disp.z);
    vec3 pRight  = vec3(worldPos.x + eps + dispX.x, dispX.y, worldPos.z + dispX.z);
    vec3 pFwd    = vec3(worldPos.x + dispZ.x, dispZ.y, worldPos.z + eps + dispZ.z);

    vec3 normal = normalize(cross(pFwd - pCenter, pRight - pCenter));

    worldPos.xyz = pCenter;
    vWorldPos = worldPos.xyz;
    vNormal = normal;
    vElevation = disp.y;
    vFrontFace = frontFace;
    vTroughShade = troughShade;
    vCrestLip = crestLip;
    vBreakStrength = breakStr;
    vBackTrail = backTrail;
    vSwashPhase = swashPhase;

    gl_Position = projectionMatrix * modelViewMatrix * worldPos;
  }
`;

const OCEAN_FRAGMENT_SHADER = `
  uniform vec3 uBeachOrigin;
  uniform float uTime;
  uniform float uWaveSpeed;
  uniform float uFoamIntensity;
  uniform vec3 uShallowColor;
  uniform vec3 uMidColor;
  uniform vec3 uDeepColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHorizon;
  uniform vec3 uFogColor;
  uniform vec2 uPierOrigin;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vElevation;
  varying float vShoreDist;
  varying float vFrontFace;
  varying float vTroughShade;
  varying float vCrestLip;
  varying float vBreakStrength;
  varying float vBackTrail;
  varying float vSwashPhase;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  vec2 hash2(vec2 p) {
    return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.04;
      a *= 0.5;
    }
    return v;
  }

  // Cellular Voronoi distance-to-edge for organic stretched foam webs & sunlit caustics
  float voronoiEdge(vec2 x, float phase) {
    vec2 n = floor(x);
    vec2 f = fract(x);
    float d1 = 8.0;
    float d2 = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash2(n + g);
        o = 0.5 + 0.40 * sin(phase + 6.2831 * o);
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < d1) {
          d2 = d1;
          d1 = d;
        } else if (d < d2) {
          d2 = d;
        }
      }
    }
    return sqrt(d2) - sqrt(d1);
  }

  // Silky elongated wind-ripples aligned with the coastal breeze & wave troughs
  float sampleRipple(vec2 p, float t) {
    vec2 uv1 = vec2(p.x * 0.92 + t * 0.40, p.y * 0.28 - t * 0.11);
    vec2 uv2 = vec2(p.x * 1.95 - t * 0.26, p.y * 0.56 + t * 0.17);
    vec2 uv3 = vec2(p.x * 3.80 + t * 0.44, p.y * 1.15 - t * 0.14);
    return noise(uv1) * 0.58 + noise(uv2) * 0.29 + noise(uv3) * 0.13;
  }

  void main() {
    float t = uTime * uWaveSpeed;
    vec3 V = normalize(cameraPosition - uBeachOrigin - vWorldPos);
    vec3 L = normalize(uSunDir);
    float camDist = length(cameraPosition - uBeachOrigin - vWorldPos);

    // 1. Sleek Silky Ripples (ultra-smooth on luminous translucent front faces, gently rippled on backs/open sea)
    float eps = 0.11;
    float rC = sampleRipple(vWorldPos.xz, t);
    float rX = sampleRipple(vWorldPos.xz + vec2(eps, 0.0), t);
    float rZ = sampleRipple(vWorldPos.xz + vec2(0.0, eps), t);
    float distFade = 1.0 - smoothstep(26.0, 96.0, camDist);
    float faceSmooth = mix(1.0, 0.30, vFrontFace);
    float rippleAmp = 0.20 * (0.38 + 0.62 * distFade) * faceSmooth;
    vec3 rippleN = normalize(vec3((rC - rX) / eps * rippleAmp, 1.0, (rC - rZ) / eps * rippleAmp));
    vec3 N = normalize(vec3(vNormal.x + rippleN.x * 0.48, vNormal.y, vNormal.z + rippleN.z * 0.48));

    // 2. Crystal-Clear Golden-Sand Shallows + Beer-Lambert Coastal Absorption (Linear RGB)
    float waterDepth = max(0.015, vShoreDist * 0.145 + max(0.0, vElevation) * 0.42);
    vec3 beerLambert = exp(-waterDepth * vec3(0.54, 0.18, 0.085));

    float depthT = clamp(1.0 - exp(-waterDepth * 0.38), 0.0, 1.0);
    vec3 waterBody = mix(uShallowColor, uMidColor, smoothstep(0.0, 0.40, depthT));
    waterBody = mix(waterBody, uDeepColor, smoothstep(0.30, 0.90, depthT));

    // Warm sunlit golden sand in linear space gleaming clearly through the shallow swash water
    vec2 refractedXZ = vWorldPos.xz + N.xz * clamp(waterDepth * 0.28, 0.0, 0.50);
    vec3 sandBase = vec3(0.70, 0.49, 0.22) + (noise(refractedXZ * 2.8) - 0.5) * 0.03;
    float caustic = 1.0 - smoothstep(0.0, 0.20, voronoiEdge(refractedXZ * 0.95 + vec2(t * 0.15, -t * 0.08), t * 0.95));
    float causticMask = exp(-waterDepth * 0.88) * smoothstep(0.06, 0.36, waterDepth);
    vec3 sunlitSand = sandBase + uSunColor * caustic * 0.18 * causticMask;

    vec3 waterCol = mix(waterBody, sunlitSand * mix(vec3(1.0), uShallowColor * 1.15, 0.24), beerLambert * mix(.79,.18,smoothstep(.0,.57,waterDepth)));

    // Luminous translucent aquamarine-emerald glow on the upper concave wave face + deep cool trough shadow
    float upperGlow = smoothstep(-0.02, 0.40, vElevation) * vFrontFace;
    vec3 translucentAqua = mix(uShallowColor, vec3(0.11, 0.56, 0.46), 0.45);
    waterCol = mix(waterCol, translucentAqua, upperGlow * 0.60);

    // Crisp self-shadowing tucked inside the wave trough right under the curling face
    float troughAO = clamp(vTroughShade * 0.40 + (1.0 - smoothstep(-0.18, 0.10, vElevation)) * vFrontFace * 0.22, 0.0, 0.46);
    waterCol *= mix(vec3(1.0), vec3(0.42, 0.64, 0.78), troughAO);

    // Subsurface sunlight glow through thin wave lips
    float sss = pow(max(0.0, dot(V, -L + N * 0.42)), 2.8) * 0.34 + upperGlow * 0.36;
    waterCol += uShallowColor * uSunColor * sss * 0.26;

    // 3. Silky Painterly Sky & Luminous Sun-Path Reflections (Strong on wave backs & open horizon)
    float NdotL = max(dot(N, L), 0.0);
    waterCol *= (0.57 + 0.27 * NdotL);

    float cosTheta = max(dot(N, V), 0.0);
    float fresnel = 0.028 + 0.972 * pow(1.0 - cosTheta, 3.6);
    // Keep steep turquoise faces rich & luminous while glossy backs & troughs catch creamy sky reflections
    float reflBoost = mix(0.95, 0.24, vFrontFace);
    vec3 reflDir = reflect(-V, N);
    vec3 skyRefl = mix(uSkyHorizon * 0.94, uSkyMid * 0.96, clamp(reflDir.y * 1.6, 0.0, 1.0));
    waterCol = mix(waterCol, skyRefl, clamp(fresnel * 0.44 * reflBoost, 0.0, 0.74));

    // Broad creamy-golden sun-path ribbon + crisp horizontal sunlight glints
    vec3 H = normalize(L + V);
    float NdotH = max(dot(N, H), 0.0);
    float broadSunPath = pow(NdotH, 20.0) * 0.085 * reflBoost;
    float tightGlint = pow(NdotH, 210.0) * .47 * reflBoost;
    waterCol += uSunColor * (broadSunPath + tightGlint);

    // Soft water darkening & reflection directly beneath the wooden pier deck + tiny piling foam rings
    vec2 pierLocal = vWorldPos.xz - uPierOrigin;
    float underPierX = smoothstep(-0.2, 0.5, pierLocal.x) * (1.0 - smoothstep(8.9, 9.7, pierLocal.x));
    float underPierZ = 1.0 - smoothstep(0.65, 1.35, abs(pierLocal.y));
    float pierShadow = underPierX * underPierZ;
    waterCol *= (1.0 - pierShadow * 0.20);

    float pilingFoam = 0.0;
    if (pierLocal.x > 0.5 && pierLocal.x < 9.8 && abs(pierLocal.y) < 1.55) {
      float postIdx = clamp(floor((pierLocal.x - 1.1) / 1.62 + 0.5), 0.0, 5.0);
      float postX = 1.1 + postIdx * 1.62;
      float dPostA = length(pierLocal - vec2(postX, -0.76));
      float dPostB = length(pierLocal - vec2(postX, 0.76));
      float dPost = min(dPostA, dPostB);
      pilingFoam = (1.0 - smoothstep(0.11, 0.36, dPost)) * 0.55;
    }

    // 4. Sculpted 3D Pillowy Breaking Whitecaps (Localized Cloud-Like Puffs on Wave Ridges)
    vec2 foamFlow = vec2(vWorldPos.x * 0.65 + t * 0.30, vWorldPos.z * 0.52 - t * 0.05);
    float puffMacro = fbm(foamFlow);
    float puffDetail = fbm(vWorldPos.xz * 2.25 + vec2(t * 0.38, -t * 0.08));
    float puffFine = noise(vWorldPos.xz * 7.8 + vec2(t * 0.28, 0.0));

    // Pillowy breaking puffs localized to strong breaking crest patches (matches reference!)
    float crestBreakField = vCrestLip * (0.28 + 1.25 * vBreakStrength) * (0.58 + 0.85 * puffMacro + 0.42 * puffDetail);
    float crestPuff = smoothstep(0.18, 0.62, crestBreakField);
    // Wispy whitecap spray ribbons washing back over the wave shoulder
    float backRibbons = vBackTrail * smoothstep(0.46, 0.80, puffDetail * 0.74 + puffFine * 0.26) * 0.54;
    float waveFoam = clamp(crestPuff + backRibbons, 0.0, 1.0);

    // 5. Crisp Pillowy Scalloped Shoreline Swash Rim + Authentic Multi-Scale Lacy Foam Spiderweb
    float scallop = (fbm(vec2(vWorldPos.z * 0.28, t * 0.22)) - 0.5) * 1.05
                  + sin(vSwashPhase) * 0.32;
    float shoreAdj = vShoreDist + scallop;

    // Thick creamy rounded white foam lip hugging the sand curve
    float lipHalfW = 0.22 + 0.11 * puffDetail;
    float swashLip = (1.0 - smoothstep(0.03, lipHalfW, abs(shoreAdj - 0.17))) * smoothstep(-0.07, 0.06, shoreAdj);
    // Soft warm-sand drop shadow just outside the white foam rim for 3D pillowy lift
    float contactShadow = (1.0 - smoothstep(0.0, 0.26, abs(shoreAdj + 0.04))) * (1.0 - swashLip);

    // Domain-warped 2-scale cellular lacy foam web floating across the clear golden shallows
    vec2 webWarp = vec2(
      fbm(vWorldPos.xz * 0.48 + vec2(1.7, 3.2)) - 0.5,
      fbm(vWorldPos.xz * 0.48 + vec2(6.3, 2.1)) - 0.5
    ) * 0.85;
    vec2 webUv = vec2(vWorldPos.x * 0.78 + t * 0.08, vWorldPos.z * 0.62) + webWarp;

    // Large organic open foam loops (1.2m-2.2m across, letting clear golden sand shine through!)
    float largeWebDist = voronoiEdge(webUv * 1.05, t * 0.38);
    float largeVeins = 1.0 - smoothstep(0.015, 0.095 + 0.045 * puffDetail, largeWebDist);
    // Secondary finer foam cells clustered closer to the swash rim
    float fineWebDist = voronoiEdge(webUv * 2.15 + vec2(4.2, 1.9), t * 0.52);
    float fineVeins = 1.0 - smoothstep(0.015, 0.085, fineWebDist);

    float webFadeOuter = smoothstep(0.10, 0.38, shoreAdj) * (1.0 - smoothstep(1.3, 4.9, shoreAdj));
    float webFadeInner = smoothstep(0.12, 0.35, shoreAdj) * (1.0 - smoothstep(0.75, 2.4, shoreAdj));
    float veinBreakup = smoothstep(0.26, 0.62, puffMacro * 0.55 + puffDetail * 0.45);
    float shallowWeb = clamp(
      largeVeins * webFadeOuter * (0.55 + 0.45 * veinBreakup) * 0.88 +
      fineVeins * webFadeInner * veinBreakup * 0.58,
      0.0,
      1.0
    );

    float shoreFoam = clamp(swashLip * 1.08 + shallowWeb + pilingFoam, 0.0, 1.0);

    // Combine foams with Foam Intensity slider
    float foamGain = 0.25 + uFoamIntensity * 1.35;
    float totalFoam = clamp((waveFoam + shoreFoam) * foamGain, 0.0, 1.0);

    // 3D Sculpted Volume Shading on Whitecaps & Swash Lip (Linear RGB: warm sunlit cream top, cool aqua underside)
    float puffHeightGrad = clamp(0.42 + 0.44 * NdotL + 0.28 * (puffDetail - 0.38) + 0.14 * puffFine, 0.0, 1.0);
    // Shade the lower belly of curling whitecaps gently cool aqua-blue for sculptural volume
    float crestUnderShade = crestPuff * (1.0 - smoothstep(0.32, 0.78, puffDetail)) * 0.46;
    float foamLit = clamp(puffHeightGrad - crestUnderShade - vFrontFace * (1.0 - crestPuff) * 0.20, 0.0, 1.0);

    vec3 foamShadowCol = mix(vec3(0.28, 0.50, 0.62), uSkyMid * 0.68, 0.32);
    vec3 foamLitCol = vec3(0.92, 0.90, 0.85);
    vec3 foamColor = mix(foamShadowCol, foamLitCol, foamLit);

    // Apply soft warm contact shadow beneath the shoreline foam rim, then layer sculpted foam
    waterCol *= mix(vec3(1.0), vec3(0.62, 0.54, 0.44), contactShadow * 0.44 * clamp(foamGain, 0.0, 1.0));
    waterCol = mix(waterCol, foamColor, clamp(totalFoam * 0.96, 0.0, 0.98));

    // Soft atmospheric horizon mist (pushed back so waves & pier stay crisp and vibrant)
    float fogFactor = smoothstep(48.0, 145.0, camDist);
    waterCol = mix(waterCol, uFogColor, fogFactor);

    // Crisp scalloped shoreline alpha edge
    float waterAlpha = smoothstep(-0.07, 0.30, shoreAdj);
    float edgeAlpha = max(waterAlpha, max(swashLip * 0.99, contactShadow * 0.48));

    gl_FragColor = vec4(waterCol, clamp(edgeAlpha, 0.0, 0.988));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
function createSandBumpTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      // Seamless periodic wind ripples + fine sand grain
      const ripple =
        Math.sin((u * 6.0 + Math.sin(v * Math.PI * 2.0) * 0.25) * Math.PI * 2.0) * 0.5 +
        Math.sin((u * 12.0 - v * 2.0) * Math.PI * 2.0) * 0.2;
      const grain = (Math.random() - 0.5) * 0.95;
      const val = Math.max(0, Math.min(255, Math.floor(128 + ripple * 28 + grain * 42)));
      const idx = (y * size + x) * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 30);
  return tex;
}

/**
 * Generates color and roughness textures for wooden pier pilings with a
 * darkened, glossy wet splash zone and subtle marine waterline tint.
 */
function createPierPilingTextures() {
  const w = 64;
  const h = 256;

  // Color map (v=1 top dry wood -> v=0 bottom submerged wood)
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d');

  // Roughness map (white=rough dry wood, dark=glossy wet wood)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  for (let x = 0; x < w; x++) {
    const u = x / w;
    // Organic wavy tide line around the cylinder circumference
    const tideWave = Math.sin(u * Math.PI * 4.0) * 6 + Math.cos(u * Math.PI * 2.0) * 4;
    const grain = (Math.sin(x * 1.9) * 0.5 + 0.5) * 14 - 7;

    for (let y = 0; y < h; y++) {
      // Waterline sits near canvas y = 110..140 (middle of piling)
      const wetT = THREE.MathUtils.clamp((y - (94 + tideWave)) / 36, 0, 1);
      const algaeBand = Math.exp(-Math.pow((y - (124 + tideWave * 0.8)) / 18, 2));

      // Dry weathered timber -> dark soaked timber with subtle coastal moss
      let r = THREE.MathUtils.lerp(132, 46, wetT) + grain * (1 - wetT * 0.5);
      let g = THREE.MathUtils.lerp(96, 33, wetT) + grain * 0.7 * (1 - wetT * 0.5);
      let b = THREE.MathUtils.lerp(68, 22, wetT) + grain * 0.5 * (1 - wetT * 0.5);

      r = THREE.MathUtils.lerp(r, 44, algaeBand * 0.45);
      g = THREE.MathUtils.lerp(g, 56, algaeBand * 0.45);
      b = THREE.MathUtils.lerp(b, 32, algaeBand * 0.45);

      cCtx.fillStyle = `rgb(${Math.max(0, Math.min(255, Math.round(r)))}, ${Math.max(0, Math.min(255, Math.round(g)))}, ${Math.max(0, Math.min(255, Math.round(b)))})`;
      cCtx.fillRect(x, y, 1, 1);

      // High roughness (0.93) on dry wood -> glossy (0.20) on wet splash zone
      const roughVal = Math.round(THREE.MathUtils.lerp(238, 52, wetT));
      rCtx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`;
      rCtx.fillRect(x, y, 1, 1);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, roughnessMap };
}

function buildBeachTerrainMesh(terrainUniforms) {
  const geo = new THREE.PlaneGeometry(75, 240, 150, 300);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = [];

  const wetSand = new THREE.Color('#ba8a52');
  const drySand = new THREE.Color('#e6bd78');
  const brightSand = new THREE.Color('#f0ce8c');
  const grassLight = new THREE.Color('#74a842');
  const grassRich = new THREE.Color('#558730');
  const tempColor = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + 22.5;
    const z = pos.getZ(i) - BEACH_Z;
    const y = getTerrainHeight(x, z);
    pos.setXYZ(i, x, y, z);

    const shoreX = getShorelineX(z);
    const inlandDist = shoreX - x;

    if (inlandDist < 1.55) {
      const t = THREE.MathUtils.clamp((inlandDist + 0.5) / 2.05, 0, 1);
      tempColor.copy(wetSand).lerp(drySand, t);
    } else if (inlandDist < 10.6 + Math.sin(z * 0.16) * 1.8) {
      const variation = Math.sin(x * 0.24 + z * 0.19) * 0.5 + 0.5;
      tempColor.copy(drySand).lerp(brightSand, variation * 0.65);
    } else {
      const grassBlend = THREE.MathUtils.clamp(
        (inlandDist - (10.6 + Math.sin(z * 0.16) * 1.8)) / 2.8,
        0,
        1
      );
      const grassVar = Math.sin(x * 0.28 + z * 0.22) * 0.5 + 0.5;
      const gCol = grassLight.clone().lerp(grassRich, grassVar * 0.55);
      tempColor.copy(drySand).lerp(gCol, grassBlend);
    }

    colors.push(tempColor.r, tempColor.g, tempColor.b);
  }

  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const sandBumpTex = createSandBumpTexture();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.93,
    metalness: 0.01,
    bumpMap: sandBumpTex,
    bumpScale: 0.028,
    envMapIntensity: 0.36,
  });

  // Inject clean warm layered sand contours, luminous golden damp-sand band, and gentle swash sky reflections
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, terrainUniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vTerrainWorldPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vTerrainWorldPos = transformed;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec3 uBeachOrigin;
        uniform float uWaveSpeed;
        uniform float uWaveHeight;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSkyTop;
        varying vec3 vTerrainWorldPos;

        float terrainShorelineX(float z) {
          return -0.8 + sin(z * 0.09 + 0.55) * 3.1 + cos(z * 0.045) * 1.4 - z * 0.17;
        }

        float terrainHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float terrainNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(terrainHash(i), terrainHash(i + vec2(1.0, 0.0)), f.x),
            mix(terrainHash(i + vec2(0.0, 1.0)), terrainHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float tsShoreX = terrainShorelineX(vTerrainWorldPos.z);
        float tsInland = tsShoreX - vTerrainWorldPos.x;
        float tsNoise = terrainNoise(vTerrainWorldPos.xz * 0.45);
        float tsSwash = sin(uTime * uWaveSpeed * 1.72 + vTerrainWorldPos.z * 0.16 + tsNoise * 1.4) * (0.24 + uWaveHeight * 0.36);
        float tsWetEdge = 1.95 + tsSwash + (tsNoise - 0.5) * 0.55;
        float tsWetMask = 1.0 - smoothstep(tsWetEdge - 0.95, tsWetEdge + 0.45, tsInland);

        // Soft, painterly layered beach sand contours parallel to the curved bay
        float tsDrySandZone = (1.0 - tsWetMask) * (1.0 - smoothstep(8.6, 11.4, tsInland));
        float tsContourCoord = tsInland + sin(vTerrainWorldPos.z * 0.24) * 0.72 + (tsNoise - 0.5) * 0.55;
        float tsSandBand = smoothstep(2.6, 3.8, tsContourCoord) * (1.0 - smoothstep(5.0, 6.2, tsContourCoord));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.90, 0.86, 0.78), tsSandBand * tsDrySandZone * 0.60);

        // Subtle fine warm sand micro-grain without muddy noise
        float tsGrain = (terrainNoise(vTerrainWorldPos.xz * 12.0) - 0.5) * 0.064;
        diffuseColor.rgb += tsGrain * tsDrySandZone;

        // Warm golden-caramel damp sand near the foam lip (stays rich & sunlit, never muddy brown)
        vec3 tsWarmWet = diffuseColor.rgb * vec3(0.76, 0.68, 0.58);
        diffuseColor.rgb = mix(diffuseColor.rgb, tsWarmWet, tsWetMask * 0.84);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.16, tsWetMask);`
      )
      .replace(
        '#include <tonemapping_fragment>',
        `if (tsWetMask > 0.005) {
          vec3 tsV = normalize(cameraPosition - uBeachOrigin - vTerrainWorldPos);
          vec3 tsL = normalize(uSunDir);
          float tsMicro = (terrainNoise(vTerrainWorldPos.xz * 4.5 + vec2(uTime * 0.05, 0.0)) - 0.5) * 0.024;
          vec3 tsN = normalize(vec3(tsMicro + 0.04, 1.0, tsMicro));
          float tsFresnel = 0.04 + 0.96 * pow(1.0 - max(dot(tsN, tsV), 0.0), 4.0);
          vec3 tsReflDir = reflect(-tsV, tsN);
          vec3 tsSkyRefl = mix(uSkyHorizon, uSkyTop, clamp(tsReflDir.y * 1.35, 0.0, 1.0));
          vec3 tsH = normalize(tsL + tsV);
          float tsSunGlint = pow(max(dot(tsN, tsH), 0.0), 90.0) * 0.45 + pow(max(dot(tsN, tsH), 0.0), 18.0) * 0.10;
          float tsDistFade = 1.0 - smoothstep(26.0, 84.0, length(cameraPosition - uBeachOrigin - vTerrainWorldPos));
          float tsSheen = tsWetMask * tsFresnel * 0.42 * tsDistFade;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, tsSkyRefl, clamp(tsSheen, 0.0, 0.40));
          gl_FragColor.rgb += uSunColor * tsSunGlint * tsWetMask * tsDistFade;
        }
        #include <tonemapping_fragment>`
      )
      .replace('#include <fog_fragment>', `
        #include <fog_fragment>
        // Shade the inland grass verge into the neighbouring meadow.
        float verge=1.0-smoothstep(-15.,-10.,vTerrainWorldPos.x);
        gl_FragColor.rgb*=mix(vec3(1.),vec3(.50,.58,.50),verge*smoothstep(9.,13.,tsInland));
      `);
  };

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return { mesh, material: mat };
}

/**
 * Generates a subtle horizontal-ringed palm bark texture procedurally on an offscreen canvas.
 */
function createPalmBarkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#784f32';
  ctx.fillRect(0, 0, 64, 256);

  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = '#5c3a23';
    ctx.fillRect(0, y, 64, 4);
    ctx.fillStyle = '#8c5e3d';
    ctx.fillRect(0, y + 4, 64, 5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates a stylized feathered/pinnate palm frond texture with alpha cutouts.
 */
function createPalmFrondTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 256);

  // Central stem
  ctx.strokeStyle = '#6ba338';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 254);
  ctx.lineTo(64, 10);
  ctx.stroke();

  // Feathered leaflets on left & right sides
  const leafletPairs = 13;
  for (let i = 0; i < leafletPairs; i++) {
    const t = i / (leafletPairs - 1);
    const y = 238 - t * 215;
    const span = Math.sin(t * Math.PI * 0.92 + 0.15) * 58;
    const sweep = 18 + t * 14;

    ctx.fillStyle = i % 2 === 0 ? '#42802b' : '#539434';

    // Left leaflet
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.quadraticCurveTo(64 - span * 0.55, y - sweep * 0.65, 64 - span, y - sweep);
    ctx.quadraticCurveTo(64 - span * 0.5, y - sweep * 0.1, 64, y + 9);
    ctx.closePath();
    ctx.fill();

    // Right leaflet
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.quadraticCurveTo(64 + span * 0.55, y - sweep * 0.65, 64 + span, y - sweep);
    ctx.quadraticCurveTo(64 + span * 0.5, y - sweep * 0.1, 64, y + 9);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a gracefully arching and drooping palm frond geometry extending along +Z.
 */
function createPalmFrondGeometry() {
  const geo = new THREE.PlaneGeometry(1.55, 3.3, 2, 10);
  geo.rotateX(-Math.PI / 2); // Now lies in XZ plane: width along X, length along -Z..+Z
  geo.translate(0, 0, 1.65); // Base at Z=0, tip at Z=3.3

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(z / 3.3, 0, 1);

    // Graceful parabolic arch: rises gently near crown, then droops downward toward tip
    const archY = Math.sin(t * Math.PI * 0.78) * 0.72 - Math.pow(t, 2.2) * 1.35;
    // Slight V-fold along the spine
    const vFold = -Math.abs(x) * 0.16;

    pos.setXYZ(i, x, archY + vFold, z * 0.92);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a stylized tropical palm tree with a smooth curved tapered trunk and arching feathered crown.
 */
function buildPalmTree(position, scale, lean, rotationY, frondGeo, barkMat, leafMatA, leafMatB) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);
  group.rotation.y = rotationY;
  group.scale.setScalar(scale);

  // Smooth curved trunk via CatmullRomCurve3
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lean * 0.55, 1.4, 0),
    new THREE.Vector3(lean * 1.55, 2.9, 0),
    new THREE.Vector3(lean * 2.55, 4.35, 0),
    new THREE.Vector3(lean * 3.1, 5.35, 0),
  ]);

  const trunkGeo = new THREE.TubeGeometry(curve, 14, 0.22, 8, false);
  // Taper trunk smoothly from thicker base to slender top
  const tPos = trunkGeo.attributes.position;
  const centerPt = new THREE.Vector3();
  const vert = new THREE.Vector3();
  for (let i = 0; i < tPos.count; i++) {
    const ringIdx = Math.floor(i / 9);
    const t = THREE.MathUtils.clamp(ringIdx / 14, 0, 1);
    curve.getPointAt(t, centerPt);
    vert.fromBufferAttribute(tPos, i);
    const taper = THREE.MathUtils.lerp(1.18, 0.52, t);
    vert.sub(centerPt).multiplyScalar(taper).add(centerPt);
    tPos.setXYZ(i, vert.x, vert.y, vert.z);
  }
  trunkGeo.computeVertexNormals();

  const trunkMesh = new THREE.Mesh(trunkGeo, barkMat);
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  group.add(trunkMesh);

  // Crown positioned at tip of curved trunk
  const crownTip = curve.getPointAt(1);
  const crownGroup = new THREE.Group();
  crownGroup.position.copy(crownTip);

  // Coconuts tucked under the crown
  const coconutGeo = new THREE.SphereGeometry(0.145, 7, 7);
  const coconutMat = new THREE.MeshStandardMaterial({ color: '#5c3b22', roughness: 0.85 });
  [
    [0.16, -0.14, 0.12],
    [-0.14, -0.17, 0.14],
    [0.03, -0.15, -0.16],
  ].forEach(([cx, cy, cz]) => {
    const c = new THREE.Mesh(coconutGeo, coconutMat);
    c.position.set(cx, cy, cz);
    c.castShadow = true;
    crownGroup.add(c);
  });

  // Two tiers of arching feathered fronds (lower wider tier + upper airy tier)
  const lowerAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
  lowerAngles.forEach((angle, idx) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(0.12 + (idx % 2) * 0.08, angle, 0);
    const leaf = new THREE.Mesh(frondGeo, idx % 2 === 0 ? leafMatA : leafMatB);
    leaf.castShadow = true;
    pivot.add(leaf);
    crownGroup.add(pivot);
  });

  const upperAngles = [0.45, 1.7, 2.95, 4.2, 5.45];
  upperAngles.forEach((angle, idx) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(-0.22, angle, 0);
    pivot.scale.setScalar(0.8);
    const leaf = new THREE.Mesh(frondGeo, idx % 2 === 0 ? leafMatB : leafMatA);
    leaf.castShadow = true;
    pivot.add(leaf);
    crownGroup.add(pivot);
  });

  group.add(crownGroup);
  return { group, crownGroup, phaseOffset: position[2] + position[0] * 0.3 };
}

function buildWoodenPier() {
  const z = -14.8;
  const startX = getShorelineX(z) - 1.4;
  const plankCount = 24;
  const pilingPairs = 6;
  const pierLength = 9.4;

  const group = new THREE.Group();
  group.position.set(startX, 0.78, z);
  group.rotation.y = -0.05;

  const stringerGeo = new THREE.BoxGeometry(pierLength, 0.14, 0.14);
  const stringerMat = new THREE.MeshStandardMaterial({ color: '#78563c', roughness: 0.92 });
  [-0.58, 0.58].forEach((zPos) => {
    const s = new THREE.Mesh(stringerGeo, stringerMat);
    s.position.set(pierLength / 2, -0.1, zPos);
    s.castShadow = true;
    s.receiveShadow = true;
    group.add(s);
  });

  const plankGeo = new THREE.BoxGeometry(0.31, 0.08, 1.65);
  const plankMats = [
    new THREE.MeshStandardMaterial({ color: '#ad825a', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#9c724d', roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: '#8f6645', roughness: 0.9 }),
  ];

  for (let i = 0; i < plankCount; i++) {
    const x = (i / (plankCount - 1)) * pierLength;
    const plank = new THREE.Mesh(plankGeo, plankMats[i % 3]);
    plank.position.set(x, 0, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    group.add(plank);
  }

  // Pilings rising slightly above the deck like mooring bollards (matches reference)
  const pilingGeo = new THREE.CylinderGeometry(0.11, 0.13, 2.75, 10);
  const { map: pilingMap, roughnessMap: pilingRoughnessMap } = createPierPilingTextures();
  const pilingMat = new THREE.MeshStandardMaterial({
    map: pilingMap,
    roughnessMap: pilingRoughnessMap,
    roughness: 1.0,
    metalness: 0.04,
  });

  for (let i = 0; i < pilingPairs; i++) {
    const x = 1.1 + (i / (pilingPairs - 1)) * (pierLength - 1.3);
    [-0.76, 0.76].forEach((zPos) => {
      const post = new THREE.Mesh(pilingGeo, pilingMat);
      post.position.set(x, -0.78, zPos);
      post.castShadow = true;
      group.add(post);
    });
  }

  return group;
}

function buildBeachUmbrella(position) {
  const group = new THREE.Group();
  group.position.set(position[0], position[1], position[2]);

  // Striped Beach Towel
  const towelGroup = new THREE.Group();
  towelGroup.position.set(0.55, 0.04, 0.35);
  towelGroup.rotation.set(0.04, -0.45, -0.05);

  const towelBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.03, 0.85),
    new THREE.MeshStandardMaterial({ color: '#f7f2ea', roughness: 0.95 })
  );
  towelBase.receiveShadow = true;
  towelGroup.add(towelBase);

  const stripeGeo = new THREE.BoxGeometry(0.18, 0.012, 0.84);
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#e56f7a', roughness: 0.95 });
  [-0.4, 0, 0.4].forEach((xPos) => {
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(xPos, 0.02, 0);
    towelGroup.add(stripe);
  });
  group.add(towelGroup);

  // Tilted Umbrella Pole & Canopy
  const poleGroup = new THREE.Group();
  poleGroup.rotation.set(0.1, 0.25, -0.14);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 1.85, 7),
    new THREE.MeshStandardMaterial({ color: '#b88c5e', roughness: 0.8 })
  );
  pole.position.set(0, 0.85, 0);
  pole.castShadow = true;
  poleGroup.add(pole);

  const canopyGroup = new THREE.Group();
  canopyGroup.position.set(0, 1.68, 0);

  const segments = 8;
  const orangeMat = new THREE.MeshStandardMaterial({
    color: '#ed7a45',
    side: THREE.DoubleSide,
    roughness: 0.8,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: '#faf5ea',
    side: THREE.DoubleSide,
    roughness: 0.8,
  });

  for (let i = 0; i < segments; i++) {
    const thetaStart = (i / segments) * Math.PI * 2;
    const thetaLength = (1 / segments) * Math.PI * 2;
    const wedge = new THREE.Mesh(
      new THREE.ConeGeometry(1.18, 0.42, 2, 1, true, thetaStart, thetaLength),
      i % 2 === 0 ? orangeMat : creamMat
    );
    wedge.castShadow = true;
    canopyGroup.add(wedge);
  }

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), orangeMat);
  finial.position.set(0, 0.23, 0);
  canopyGroup.add(finial);

  poleGroup.add(canopyGroup);
  group.add(poleGroup);

  return group;
}

function buildCoastalRock(position, scale, rotation, color) {
  const mesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, envMapIntensity: 0.35 })
  );
  mesh.position.set(position[0], position[1], position[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds a shoreline-hugging, surf-zone-concentrated ocean mesh so curved
 * breaking wave crests have crisp sculpted geometry right where waves roll in.
 */
function buildOceanGeometry() {
  const segX = 140;
  const segZ = 210;
  const cols = segX + 1;
  const rows = segZ + 1;

  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices = [];

  let pIdx = 0;
  let uvIdx = 0;

  for (let iz = 0; iz <= segZ; iz++) {
    // Non-linear Z distribution: dense in visible bay (+22..-20), stretching smoothly to far horizon (-110)
    const t = 2 * iz / segZ - 1;
    const z = -5 + 34*t + 145*t**5;
    const shoreX = getShorelineX(z);

    for (let ix = 0; ix <= segX; ix++) {
      // Non-linear X distribution following the exact bay curve: ultra-dense in surf zone (0..22m)
      const u = ix / segX;
      const shoreDist = -2.2 + 24.0 * u + 150.0 * Math.pow(u, 3.2);
      const x = shoreX + shoreDist;

      positions[pIdx++] = x;
      positions[pIdx++] = 0.0;
      positions[pIdx++] = z;

      uvs[uvIdx++] = u;
      uvs[uvIdx++] = iz / segZ;
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * cols + ix;
      const b = a + 1;
      const c = (iz + 1) * cols + ix;
      const d = c + 1;
      // Counter-clockwise winding viewed from +Y
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function createBeach(env, fog){
    const scene=new THREE.Group();
    scene.name='Beach';
    scene.position.set(BEACH_X,0,BEACH_Z);
    env.site.add(scene);
    const params={...DEFAULT_PARAMS};
    const initialPalette=WATER_PALETTES[0];
    const sky=env.skyUniforms;
    const reflection={
      uBeachOrigin:{value:scene.position},uSunDir:sky.uSunDir,uSunColor:sky.uSunColor,
      uSkyHorizon:sky.uHorizonColor, uSkyTop:sky.uZenithColor, uSkyMid:sky.uMidSkyColor,
      uFogColor:{value:fog.color}
    };
    // 5. Beach Terrain (with Wet Sand Mirror Sheen & Micro-Ripples)
    const terrainUniforms = {
      ...reflection,
      uTime: { value: 0 },
      uWaveSpeed: { value: params.waveSpeed },
      uWaveHeight: { value: params.waveHeight },
    };
    const { mesh: terrainMesh, material: terrainMat } = buildBeachTerrainMesh(terrainUniforms);
    terrainMesh.name='Dunes';
    scene.add(terrainMesh);

    // 7. Animated Ocean Mesh (Shoreline-Hugging Surf-Zone-Concentrated Geometry)
    const oceanUniforms = {
      ...reflection,
      uTime: { value: 0 },
      uWaveHeight: { value: params.waveHeight },
      uWaveFrequency: { value: params.waveFrequency },
      uWaveSpeed: { value: params.waveSpeed },
      uFoamIntensity: { value: params.foamIntensity },
      uShallowColor: { value: new THREE.Color(initialPalette.shallow) },
      uMidColor: { value: new THREE.Color(initialPalette.mid) },
      uDeepColor: { value: new THREE.Color(initialPalette.deep) },
      uPierOrigin: { value: new THREE.Vector2(getShorelineX(-14.8) - 1.4, -14.8) },
    };
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERTEX_SHADER,
      fragmentShader: OCEAN_FRAGMENT_SHADER,
      uniforms: oceanUniforms,
      transparent: true,
      wireframe: env.settings.wireframe,
    });
    const oceanMesh = new THREE.Mesh(buildOceanGeometry(), oceanMat);
    oceanMesh.name='Surf';
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    // 8. Coastal Props (Hero Palm, Background Palms, Pier, Umbrella, Boulders)
    const place = (x, z, yOffset = 0) => [x, getTerrainHeight(x, z) + yOffset, z];
    const sharedFrondGeo = createPalmFrondGeometry();
    const barkTexture = createPalmBarkTexture();
    const frondTexture = createPalmFrondTexture();

    const palmBarkMat = new THREE.MeshStandardMaterial({
      map: barkTexture,
      roughness: 0.92,
      envMapIntensity: 0.32,
    });
    const palmLeafMatA = new THREE.MeshStandardMaterial({
      map: frondTexture,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.72,
      envMapIntensity: 0.38,
    });
    const palmLeafMatB = new THREE.MeshStandardMaterial({
      map: frondTexture,
      color: '#cfe8a9',
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.72,
      envMapIntensity: 0.38,
    });

    const palmTrees = [
      // Hero foreground-left palm leaning gently toward the ocean
      buildPalmTree(place(-6.4, 0.8, -0.15), 1.18, 0.42, 0.15, sharedFrondGeo, palmBarkMat, palmLeafMatA, palmLeafMatB),
      // Mid-distance palms framing the umbrella and pier
      buildPalmTree(place(-7.6, -10.2, -0.15), 0.78, 0.25, 0.85, sharedFrondGeo, palmBarkMat, palmLeafMatA, palmLeafMatB),
      buildPalmTree(place(-4.8, -12.6, -0.15), 0.92, 0.34, -0.2, sharedFrondGeo, palmBarkMat, palmLeafMatA, palmLeafMatB),
      buildPalmTree(place(-4.2, -13.3, -0.15), 0.72, 0.46, 0.45, sharedFrondGeo, palmBarkMat, palmLeafMatA, palmLeafMatB),
      // Left-edge framing palm peeking behind the controls panel
      buildPalmTree(place(-14.1, 4.2, -0.15), 1.48, 0.35, 0.1, sharedFrondGeo, palmBarkMat, palmLeafMatA, palmLeafMatB),
    ];
    palmTrees.forEach((p) => scene.add(p.group));

    scene.add(buildWoodenPier());
    scene.add(buildBeachUmbrella(place(-2.55, -6.4, 0.02)));

    // Prominent foreground boulder + companion pebble (bottom-left of beach, matching reference)
    scene.add(buildCoastalRock(place(-4.55, 9.5, 0.16), [.88, .55, .78], [0.18, 0.55, 0.1], '#a69686'));
    scene.add(buildCoastalRock(place(-3.68, 9.45, 0.08), [0.36, 0.26, 0.32], [0.35, 1.1, 0.2], '#948678'));
    // Medium rock nestled beside hero palm trunk
    scene.add(buildCoastalRock(place(-6.8, 1.3, 0.18), [0.72, 0.5, 0.62], [0.12, -0.55, 0.14], '#9e8f80'));
    // Distant dune boulder
    scene.add(buildCoastalRock(place(-8.6, -5.8, 0.16), [0.85, 0.52, 0.7], [0.2, 0.9, -0.1], '#a8998a'));

    // Small stones scattered along the high tide line and around the sign feet.
    const pebbles=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
      new THREE.MeshStandardMaterial({roughness:.95}),380);
    const pose=new THREE.Object3D();
    let seed=940;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<pebbles.count;i++){
      let z=-22+rand()*40, x=getShorelineX(z)-2.6-rand()**2*2.5;
      if(i<114){x=-4.3+(i%2?1.35:-1.35)+(rand()-.5)*1.14;z=3.27-(x+4.3)*.33+(rand()-.5)*.84}
      const radius=.013+rand()**4*(i<114?.105:.058);
      pose.position.set(x,getTerrainHeight(x,z)+radius*.1,z);
      pose.rotation.set(rand()*.35,rand()*6,rand()*.43);
      pose.scale.set(radius,radius*.5,radius*(.5+rand()*.7));
      pose.updateMatrix();pebbles.setMatrixAt(i,pose.matrix);
      pebbles.setColorAt(i,new THREE.Color().setHSL(.07+rand()*.05,.11+rand()*.21,.2+rand()*.48));
    }
    pebbles.castShadow=pebbles.receiveShadow=true;
    scene.add(pebbles);
    const sign=createVillageSign();
    scene.add(sign.group);
    let simTime=0;
    function update(dt){
      if(env.settings.isPlaying) simTime+=dt;
      const palette=WATER_PALETTES.find(c=>c.id===params.waterColorId) || initialPalette;
      oceanUniforms.uTime.value=terrainUniforms.uTime.value=simTime;
      oceanUniforms.uWaveHeight.value=terrainUniforms.uWaveHeight.value=params.waveHeight;
      oceanUniforms.uWaveSpeed.value=terrainUniforms.uWaveSpeed.value=params.waveSpeed;
      oceanUniforms.uWaveFrequency.value=params.waveFrequency;
      oceanUniforms.uFoamIntensity.value=params.foamIntensity;
      oceanUniforms.uShallowColor.value.set(palette.shallow);
      oceanUniforms.uMidColor.value.set(palette.mid);
      oceanUniforms.uDeepColor.value.set(palette.deep);
      oceanMat.wireframe=terrainMat.wireframe=env.settings.wireframe;
      // Animate Palm Breeze
      if (env.settings.isPlaying) {
        palmTrees.forEach(({ crownGroup, phaseOffset }) => {
          crownGroup.rotation.z = Math.sin(simTime * 1.1 + phaseOffset) * 0.045;
          crownGroup.rotation.x = Math.cos(simTime * 0.85 + phaseOffset) * 0.035;
        });
      }

    }
    function dispose(){
      const assets=new Set();
      scene.traverse(o=>{
        if(!o.isMesh)return;
        if(o.isInstancedMesh)assets.add(o);
        assets.add(o.geometry);
        for(const m of [o.material].flat()){
          assets.add(m);
          for(const v of Object.values(m))if(v?.isTexture)assets.add(v);
        }
      });
      assets.forEach(asset=>asset.dispose());
      scene.removeFromParent();
    }
    return {scene,params,update,dispose,sign};
}
