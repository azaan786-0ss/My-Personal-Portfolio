import * as THREE from 'three';
import { ROOM } from '../config/constants.js';

// Reference layout from architectural-clock-wall/constants/sceneConfig.js
const LAYOUT = {
  wallLeftX: -4.45,
  wallRightX: 3.65,
  plasterRightX: 1.22,
  veneer: {
    x: 1.93,
    width: 1.42,
    depth: 0.06
  },
  slats: {
    startX: 2.68,
    count: 11,
    spacing: 0.088,
    width: 0.052,
    depth: 0.055
  },
  clock: {
    x: 0.08,
    y: -0.02,
    z: 0.015,
    radius: 0.96,
    batonWidth: 0.036,
    batonLength: 0.155,
    batonDepth: 0.032
  },
  triptych: {
    centerX: -2.28,
    centerY: -0.02,
    frameWidth: 0.62,
    frameHeight: 1.48,
    frameDepth: 0.052,
    bezelWidth: 0.028,
    gap: 0.088,
    lightY: 0.96,
    lightWidth: 1.28
  },
  typography: {
    lines: [
      { text: 'Good', y: 0.18 },
      { text: 'Things', y: -0.08 },
      { text: 'Take Time', y: -0.34 }
    ],
    startX: 1.42,
    letterHeight: 0.21,
    letterDepth: 0.024,
    tealBar: {
      x: 1.62,
      y: -0.56,
      z: 0.075,
      width: 0.36,
      height: 0.034,
      depth: 0.026
    }
  }
};

const WALL_MOOD_PRESETS = {
  day: {
    wallTint: '#EFEAE4',
    veneerTint: '#D2C5B6',
    spotColor: 0xffe8c6,
    spotIntensity: 0.0,
    pictureLightColor: 0xffe9c8,
    pictureLightIntensity: 0.0,
    coveIntensity: 0.0,
    washOpacity: 0.0,
    coveWashOpacity: 0.0,
    picWashOpacity: 0.0,
    emitterIntensity: 0.0
  },
  night: {
    wallTint: '#D6C8BB',
    veneerTint: '#B4A18E',
    spotColor: 0xffc675,
    spotIntensity: 5.8,
    pictureLightColor: 0xffcf82,
    pictureLightIntensity: 4.0,
    coveIntensity: 1.8,
    washOpacity: 0.6,
    coveWashOpacity: 0.44,
    picWashOpacity: 0.52,
    emitterIntensity: 1.05
  }
};

function createSeededRandom(seed = 42) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createPlasterCanvas(width = 256, height = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(101);

  ctx.fillStyle = '#E6DDD4';
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 64; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 12 + rand() * 44;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const shade = rand() > 0.5 ? 'rgba(255,250,245,0.035)' : 'rgba(182,165,150,0.032)';
    g.addColorStop(0, shade);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 7;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function createVeneerCanvas(width = 512, height = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(307);

  ctx.fillStyle = '#C7B6A4';
  ctx.fillRect(0, 0, width, height);

  for (let x = 0; x < width; x += 2) {
    const alpha = 0.025 + rand() * 0.055;
    ctx.fillStyle = rand() > 0.45
      ? `rgba(148, 126, 106, ${alpha})`
      : `rgba(235, 224, 212, ${alpha * 0.85})`;
    ctx.fillRect(x, 0, 1 + rand() * 2, height);
  }

  ctx.lineWidth = 1;
  for (let i = 0; i < 42; i++) {
    const xBase = rand() * width;
    const amp = 2 + rand() * 5;
    const freq = 0.005 + rand() * 0.01;
    const phase = rand() * Math.PI * 2;
    ctx.strokeStyle = `rgba(128, 108, 88, ${0.04 + rand() * 0.05})`;
    ctx.beginPath();
    for (let y = 0; y <= height; y += 16) {
      const px = xBase + Math.sin(y * freq + phase) * amp;
      if (y === 0) ctx.moveTo(px, y);
      else ctx.lineTo(px, y);
    }
    ctx.stroke();
  }
  return canvas;
}

function createWalnutCanvas(width = 256, height = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(719);

  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0, '#59402C');
  grad.addColorStop(0.5, '#72543B');
  grad.addColorStop(1, '#543B27');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 95; i++) {
    const x = rand() * width;
    const w = 1 + rand() * 3.5;
    ctx.fillStyle = rand() > 0.5
      ? `rgba(42, 26, 15, ${0.12 + rand() * 0.16})`
      : `rgba(155, 118, 85, ${0.07 + rand() * 0.1})`;
    ctx.fillRect(x, 0, w, height);
  }
  return canvas;
}

function createGlowTexture(innerHex = '#FFF0CC', midHex = '#FFCE85') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 70, 12, 256, 220, 270);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.32, midHex);
  grad.addColorStop(0.68, 'rgba(255, 198, 125, 0.22)');
  grad.addColorStop(1, 'rgba(255, 198, 125, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTriptychPanelCanvases() {
  const panelW = 360;
  const panelH = 840;
  const realW = panelW * 3;
  const realH = panelH;
  const totalW = 1620;
  const totalH = 1260;

  const pano = document.createElement('canvas');
  pano.width = realW;
  pano.height = realH;
  const ctx = pano.getContext('2d');
  ctx.scale(realW / totalW, realH / totalH);
  const rand = createSeededRandom(2026);

  const sky = ctx.createLinearGradient(0, 0, 0, totalH * 0.72);
  sky.addColorStop(0, '#F5E7DB');
  sky.addColorStop(0.28, '#EFE2D8');
  sky.addColorStop(0.55, '#DDD8D6');
  sky.addColorStop(1, '#B8C0C8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, totalW, totalH);

  const haze = ctx.createRadialGradient(
    totalW * 0.56,
    totalH * 0.16,
    40,
    totalW * 0.56,
    totalH * 0.22,
    totalW * 0.55
  );
  haze.addColorStop(0, 'rgba(255, 240, 224, 0.55)');
  haze.addColorStop(1, 'rgba(255, 240, 224, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, totalW, totalH);

  function drawMountainRidge({ baseY, amp, peaks, topColor, bottomColor, mistAlpha = 0.45 }) {
    const pts = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * totalW;
      let y = baseY;
      for (const p of peaks) {
        const dist = (t - p.pos) / p.width;
        y -= p.height * Math.exp(-dist * dist * 2.2);
      }
      y += Math.sin(t * 26 + baseY) * amp * 0.28;
      y += Math.sin(t * 63 + amp) * amp * 0.12;
      y += Math.cos(t * 115 + baseY * 0.1) * amp * 0.05;
      pts.push({ x, y });
    }

    const grad = ctx.createLinearGradient(0, baseY - amp * 2.2, 0, baseY + totalH * 0.32);
    grad.addColorStop(0, topColor);
    grad.addColorStop(0.55, bottomColor);
    grad.addColorStop(1, `rgba(220, 223, 228, ${mistAlpha})`);

    ctx.beginPath();
    ctx.moveTo(0, totalH);
    for (const pt of pts) ctx.lineTo(pt.x, pt.y);
    ctx.lineTo(totalW, totalH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    const mist = ctx.createLinearGradient(0, baseY - 20, 0, baseY + 230);
    mist.addColorStop(0, 'rgba(232, 232, 234, 0)');
    mist.addColorStop(0.55, `rgba(226, 228, 232, ${mistAlpha})`);
    mist.addColorStop(1, 'rgba(226, 228, 232, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, baseY - 20, totalW, 250);
  }

  drawMountainRidge({
    baseY: totalH * 0.42,
    amp: 42,
    peaks: [
      { pos: 0.14, height: 150, width: 0.16 },
      { pos: 0.44, height: 175, width: 0.15 },
      { pos: 0.78, height: 165, width: 0.18 },
      { pos: 0.96, height: 120, width: 0.12 }
    ],
    topColor: '#C5C7CD',
    bottomColor: '#D6D8DC',
    mistAlpha: 0.52
  });

  drawMountainRidge({
    baseY: totalH * 0.52,
    amp: 46,
    peaks: [
      { pos: 0.06, height: 170, width: 0.13 },
      { pos: 0.25, height: 195, width: 0.15 },
      { pos: 0.58, height: 225, width: 0.14 },
      { pos: 0.86, height: 185, width: 0.15 }
    ],
    topColor: '#9AA5B2',
    bottomColor: '#B8C1CA',
    mistAlpha: 0.48
  });

  drawMountainRidge({
    baseY: totalH * 0.62,
    amp: 40,
    peaks: [
      { pos: 0.12, height: 180, width: 0.14 },
      { pos: 0.39, height: 155, width: 0.13 },
      { pos: 0.61, height: 240, width: 0.12 },
      { pos: 0.91, height: 195, width: 0.14 }
    ],
    topColor: '#6D7E8E',
    bottomColor: '#93A0AC',
    mistAlpha: 0.42
  });

  drawMountainRidge({
    baseY: totalH * 0.72,
    amp: 34,
    peaks: [
      { pos: 0.08, height: 175, width: 0.13 },
      { pos: 0.32, height: 135, width: 0.14 },
      { pos: 0.52, height: 165, width: 0.14 },
      { pos: 0.76, height: 190, width: 0.13 },
      { pos: 0.95, height: 150, width: 0.11 }
    ],
    topColor: '#455A68',
    bottomColor: '#647683',
    mistAlpha: 0.35
  });

  function drawPineTree(x, baseY, height, width, color) {
    ctx.fillStyle = color;
    const tiers = 6 + Math.floor(rand() * 4);
    ctx.beginPath();
    ctx.moveTo(x, baseY - height);
    for (let i = 1; i <= tiers; i++) {
      const f = i / tiers;
      const tierY = baseY - height * (1 - f * 0.9);
      const halfW = width * (0.22 + f * 0.78) * (0.85 + rand() * 0.3);
      ctx.lineTo(x + halfW, tierY);
      ctx.lineTo(x + halfW * 0.42, tierY - height * 0.03);
    }
    ctx.lineTo(x + width * 0.15, baseY + 12);
    ctx.lineTo(x - width * 0.15, baseY + 12);
    for (let i = tiers; i >= 1; i--) {
      const f = i / tiers;
      const tierY = baseY - height * (1 - f * 0.9);
      const halfW = width * (0.22 + f * 0.78) * (0.85 + rand() * 0.3);
      ctx.lineTo(x - halfW * 0.42, tierY - height * 0.03);
      ctx.lineTo(x - halfW, tierY);
    }
    ctx.closePath();
    ctx.fill();
  }

  for (let x = -20; x < totalW + 20; x += 22 + rand() * 24) {
    const wave = Math.sin(x * 0.0042) * 55 + Math.cos(x * 0.009) * 28;
    const treeH = 110 + rand() * 145;
    drawPineTree(x, totalH * 0.83 + wave, treeH, 26 + rand() * 22, '#213640');
  }

  const forestMist = ctx.createLinearGradient(0, totalH * 0.72, 0, totalH * 0.9);
  forestMist.addColorStop(0, 'rgba(195, 206, 214, 0)');
  forestMist.addColorStop(0.5, 'rgba(170, 186, 196, 0.28)');
  forestMist.addColorStop(1, 'rgba(14, 30, 38, 0.12)');
  ctx.fillStyle = forestMist;
  ctx.fillRect(0, totalH * 0.72, totalW, totalH * 0.22);

  ctx.fillStyle = '#0D2027';
  ctx.fillRect(0, totalH * 0.86, totalW, totalH * 0.14);

  for (let x = -25; x < totalW + 25; x += 20 + rand() * 26) {
    const ridgeOffset =
      Math.sin((x / totalW) * Math.PI * 3.1 + 0.4) * 52 +
      Math.cos((x / totalW) * Math.PI * 6.5) * 24;
    const treeH = 135 + rand() * 185;
    const treeW = 30 + rand() * 28;
    drawPineTree(x, totalH * 0.91 + ridgeOffset * 0.55, treeH, treeW, '#0C1E26');
  }

  const bottomDark = ctx.createLinearGradient(0, totalH * 0.86, 0, totalH);
  bottomDark.addColorStop(0, 'rgba(8, 20, 26, 0)');
  bottomDark.addColorStop(1, 'rgba(6, 15, 20, 0.85)');
  ctx.fillStyle = bottomDark;
  ctx.fillRect(0, totalH * 0.86, totalW, totalH * 0.14);

  const panels = [];
  for (let i = 0; i < 3; i++) {
    const c = document.createElement('canvas');
    c.width = panelW;
    c.height = panelH;
    const pCtx = c.getContext('2d');
    pCtx.drawImage(pano, i * panelW, 0, panelW, panelH, 0, 0, panelW, panelH);

    const edge = pCtx.createLinearGradient(0, 0, panelW, 0);
    edge.addColorStop(0, 'rgba(0,0,0,0.12)');
    edge.addColorStop(0.04, 'rgba(0,0,0,0)');
    edge.addColorStop(0.96, 'rgba(0,0,0,0)');
    edge.addColorStop(1, 'rgba(0,0,0,0.12)');
    pCtx.fillStyle = edge;
    pCtx.fillRect(0, 0, panelW, panelH);

    panels.push(c);
  }
  return panels;
}

function createGlyphTexture(char, color = '#1A1C1E') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = color;
  ctx.font = '700 198px "Inter", "SF Pro Display", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, size * 0.5, size * 0.53);

  const metrics = ctx.measureText(char);
  const advanceRatio = Math.max(0.28, Math.min(0.88, (metrics.width + 12) / size));

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return { texture, advanceRatio };
}

function createRoundedBatonGeometry(width, length, depth) {
  const r = width * 0.48;
  const halfLen = Math.max(0.001, length * 0.5 - r);
  const shape = new THREE.Shape();
  shape.absarc(0, halfLen, r, 0, Math.PI, false);
  shape.absarc(0, -halfLen, r, Math.PI, Math.PI * 2, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 3,
    curveSegments: 12
  });
  geo.center();
  return geo;
}

export function createArchitecturalClockWall({ initialMood = 'day' } = {}) {
  const group = new THREE.Group();
  group.name = 'ArchitecturalClockWall';

  // Position on the right room wall, facing -X (into the room)
  group.position.set(ROOM.rightWallX, 0, 0);
  group.rotation.y = -Math.PI / 2;

  const totalOrigW = LAYOUT.wallRightX - LAYOUT.wallLeftX; // 8.10
  const localMidX = (LAYOUT.wallLeftX + LAYOUT.wallRightX) * 0.5; // -0.40
  const S = ROOM.depth / totalOrigW; // ~0.5926 so wall spans exact ROOM.depth (4.8m)
  const fullH = ROOM.height;
  const midY = fullH * 0.5;
  const toWallX = (x) => (x - localMidX) * S;

  const preset0 = WALL_MOOD_PRESETS[initialMood] || WALL_MOOD_PRESETS.day;
  const ledMaterials = [];
  const disposableTextures = [];
  const disposableGeometries = [];
  const disposableMaterials = [];

  const trackTex = (t) => { disposableTextures.push(t); return t; };
  const trackGeo = (g) => { disposableGeometries.push(g); return g; };
  const trackMat = (m) => { disposableMaterials.push(m); return m; };

  // Textures & Materials
  const plasterTex = trackTex(new THREE.CanvasTexture(createPlasterCanvas()));
  plasterTex.wrapS = THREE.RepeatWrapping;
  plasterTex.wrapT = THREE.RepeatWrapping;
  plasterTex.repeat.set(3.2, 2.0);
  plasterTex.colorSpace = THREE.SRGBColorSpace;

  const veneerTex = trackTex(new THREE.CanvasTexture(createVeneerCanvas()));
  veneerTex.colorSpace = THREE.SRGBColorSpace;

  const walnutTex = trackTex(new THREE.CanvasTexture(createWalnutCanvas()));
  walnutTex.colorSpace = THREE.SRGBColorSpace;

  const glowTex = trackTex(createGlowTexture('#FFF0CC', '#FFCE85'));

  const plasterMat = trackMat(new THREE.MeshStandardMaterial({
    map: plasterTex,
    color: new THREE.Color(preset0.wallTint),
    roughness: 0.92,
    metalness: 0.02
  }));

  const veneerMat = trackMat(new THREE.MeshStandardMaterial({
    map: veneerTex,
    color: new THREE.Color(preset0.veneerTint),
    roughness: 0.78,
    metalness: 0.04
  }));

  const walnutMat = trackMat(new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.62,
    metalness: 0.06
  }));

  const feltMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x161311,
    roughness: 0.98,
    metalness: 0.0
  }));

  const matteBlackMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x18191b,
    roughness: 0.42,
    metalness: 0.18
  }));

  const brassMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xd4ae62,
    roughness: 0.28,
    metalness: 0.86
  }));

  const tealMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x1d7c82,
    roughness: 0.44,
    metalness: 0.12
  }));

  // 1. Full-height structural plaster wall (left + center section)
  const plasterW = (LAYOUT.plasterRightX - LAYOUT.wallLeftX) * S;
  const plasterWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(plasterW, fullH, 0.08)),
    plasterMat
  );
  plasterWall.position.set(toWallX((LAYOUT.wallLeftX + LAYOUT.plasterRightX) * 0.5), midY, -0.04);
  plasterWall.receiveShadow = true;
  group.add(plasterWall);

  // Subtle dark shadow-reveal seam between plaster & proud veneer panel
  const seam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.012, fullH, 0.032)),
    feltMat
  );
  seam.position.set(toWallX(LAYOUT.plasterRightX), midY, 0.008);
  group.add(seam);

  // 2. Full-height proud wood-linen veneer panel
  const veneerW = LAYOUT.veneer.width * S;
  const veneerD = LAYOUT.veneer.depth * S;
  const veneerMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(veneerW, fullH, veneerD)),
    veneerMat
  );
  veneerMesh.position.set(toWallX(LAYOUT.veneer.x), midY, veneerD * 0.5);
  veneerMesh.receiveShadow = true;
  group.add(veneerMesh);

  // 3. Full-height walnut acoustic slats on dark felt backing
  const veneerRightEdge = LAYOUT.veneer.x + LAYOUT.veneer.width * 0.5;
  const slatPanelW = (LAYOUT.wallRightX - veneerRightEdge) * S;
  const feltBacking = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(slatPanelW, fullH, 0.025)),
    feltMat
  );
  feltBacking.position.set(toWallX(veneerRightEdge) + slatPanelW * 0.5, midY, -0.002);
  feltBacking.receiveShadow = true;
  group.add(feltBacking);

  const slatGeo = trackGeo(new THREE.BoxGeometry(
    LAYOUT.slats.width * S,
    fullH,
    LAYOUT.slats.depth * S
  ));
  for (let i = 0; i < LAYOUT.slats.count; i++) {
    const sx = toWallX(LAYOUT.slats.startX + i * LAYOUT.slats.spacing);
    const slat = new THREE.Mesh(slatGeo, walnutMat);
    slat.position.set(sx, midY, (LAYOUT.slats.depth * S) * 0.5 + 0.008);
    slat.receiveShadow = true;
    group.add(slat);
  }

  // 4. Subtle gallery ceiling soffit & recessed lighting fixtures (shadow-less for fast 60fps)
  const soffitH = 0.09;
  const soffitD = 0.34;
  const soffitMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xe3dcd4,
    roughness: 0.9,
    metalness: 0.02
  }));
  const soffit = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(ROOM.depth, soffitH, soffitD)),
    soffitMat
  );
  soffit.position.set(0, fullH - soffitH * 0.5, soffitD * 0.5);
  soffit.receiveShadow = true;
  group.add(soffit);

  // Recessed LED spotlight trim + wash over veneer panel
  const spotX = toWallX(1.98);
  const spotTrim = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.048, 0.01, 28)),
    matteBlackMat
  );
  spotTrim.position.set(spotX, fullH - soffitH - 0.002, 0.16);
  group.add(spotTrim);

  const spotEmitterMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xf8f4ec,
    emissive: 0xf2e9d8,
    emissiveIntensity: 1.05,
    roughness: 0.2
  }));
  ledMaterials.push(spotEmitterMat);
  const spotEmitter = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.04, 24)),
    spotEmitterMat
  );
  spotEmitter.rotation.x = Math.PI / 2;
  spotEmitter.position.set(spotX, fullH - soffitH - 0.008, 0.16);
  group.add(spotEmitter);

  const veneerWashMat = trackMat(new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: preset0.washOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  const veneerWash = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(veneerW * 0.98, 1.45)),
    veneerWashMat
  );
  veneerWash.position.set(toWallX(1.95), fullH - soffitH - 0.68, veneerD + 0.004);
  group.add(veneerWash);

  // Recessed warm LED ceiling cove strip on the left gallery section
  const coveX = toWallX(LAYOUT.triptych.centerX + 0.05);
  const coveStripMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    emissive: 0xefe3ce,
    emissiveIntensity: 0.95,
    roughness: 0.25
  }));
  ledMaterials.push(coveStripMat);
  const coveStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.45 * S, 0.015, 0.022)),
    coveStripMat
  );
  coveStrip.position.set(coveX, fullH - soffitH - 0.006, 0.04);
  group.add(coveStrip);

  const coveWashMat = trackMat(new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: preset0.coveWashOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  const coveWash = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.6 * S, 0.62)),
    coveWashMat
  );
  coveWash.position.set(coveX, fullH - soffitH - 0.3, 0.004);
  group.add(coveWash);

  // Lightweight accent lights (castShadow = false for smooth performance)
  const veneerSpot = new THREE.SpotLight(preset0.spotColor, preset0.spotIntensity, 5.2, Math.PI * 0.36, 0.72, 1.4);
  veneerSpot.position.set(spotX, fullH - soffitH - 0.03, 0.26);
  veneerSpot.target.position.set(toWallX(1.92), midY - 0.15, 0.04);
  group.add(veneerSpot, veneerSpot.target);

  const pictureLight = new THREE.SpotLight(
    preset0.pictureLightColor,
    preset0.pictureLightIntensity,
    4.0,
    Math.PI * 0.44,
    0.78,
    1.3
  );
  pictureLight.position.set(toWallX(LAYOUT.triptych.centerX), midY + 0.62, 0.28);
  pictureLight.target.position.set(toWallX(LAYOUT.triptych.centerX), midY - 0.08, 0.04);
  group.add(pictureLight, pictureLight.target);

  const coveLight = new THREE.PointLight(0xffd9a0, preset0.coveIntensity, 3.8, 1.6);
  coveLight.position.set(coveX, fullH - soffitH - 0.08, 0.22);
  group.add(coveLight);

  // 5. Uniformly scaled feature layer (keeps clock perfectly round & typography crisp!)
  const featureGroup = new THREE.Group();
  featureGroup.position.set(-localMidX * S, midY, 0);
  featureGroup.scale.set(S, S, S);
  group.add(featureGroup);

  // Overhead matte-black linear LED picture light bar above the 3 mountain frames
  const barY = LAYOUT.triptych.lightY;
  const barX = LAYOUT.triptych.centerX;
  const barW = LAYOUT.triptych.lightWidth;

  const wallPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.052, 0.024)),
    matteBlackMat
  );
  wallPlate.position.set(barX, barY + 0.02, 0.012);
  featureGroup.add(wallPlate);

  const arm = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.052, 0.032, 0.17)),
    matteBlackMat
  );
  arm.position.set(barX, barY + 0.02, 0.095);
  featureGroup.add(arm);

  const lightBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(barW, 0.032, 0.044)),
    matteBlackMat
  );
  lightBar.position.set(barX, barY, 0.17);
  featureGroup.add(lightBar);

  const barDiffuserMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xf8f4ec,
    emissive: 0xf2e9d8,
    emissiveIntensity: 1.1,
    roughness: 0.2
  }));
  ledMaterials.push(barDiffuserMat);
  const barDiffuser = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(barW - 0.04, 0.026)),
    barDiffuserMat
  );
  barDiffuser.rotation.x = Math.PI / 2;
  barDiffuser.position.set(barX, barY - 0.017, 0.17);
  featureGroup.add(barDiffuser);

  const picWashMat = trackMat(new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: preset0.picWashOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  const picWash = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.45, 1.35)),
    picWashMat
  );
  picWash.position.set(barX, barY - 0.45, 0.006);
  featureGroup.add(picWash);

  // 6. 3-Panel Misty Mountain Triptych Frames
  const triptychCanvases = createTriptychPanelCanvases();
  const { centerX, centerY, frameWidth, frameHeight, frameDepth, bezelWidth, gap } = LAYOUT.triptych;
  const frameStep = frameWidth + gap;
  const sideH = frameHeight - bezelWidth * 2;
  const glassMat = trackMat(new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.07,
    roughness: 0.08,
    metalness: 0.0,
    reflectivity: 0.6
  }));

  for (let i = 0; i < 3; i++) {
    const fx = centerX + (i - 1) * frameStep;
    const frameGroup = new THREE.Group();
    frameGroup.position.set(fx, centerY, frameDepth * 0.5 + 0.004);

    const back = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(frameWidth - 0.01, frameHeight - 0.01, 0.014)),
      matteBlackMat
    );
    back.position.z = -frameDepth * 0.5 + 0.007;
    back.receiveShadow = true;
    frameGroup.add(back);

    const topRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(frameWidth, bezelWidth, frameDepth)),
      matteBlackMat
    );
    topRail.position.y = frameHeight * 0.5 - bezelWidth * 0.5;
    frameGroup.add(topRail);

    const bottomRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(frameWidth, bezelWidth, frameDepth)),
      matteBlackMat
    );
    bottomRail.position.y = -frameHeight * 0.5 + bezelWidth * 0.5;
    frameGroup.add(bottomRail);

    const leftRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bezelWidth, sideH, frameDepth)),
      matteBlackMat
    );
    leftRail.position.x = -frameWidth * 0.5 + bezelWidth * 0.5;
    frameGroup.add(leftRail);

    const rightRail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bezelWidth, sideH, frameDepth)),
      matteBlackMat
    );
    rightRail.position.x = frameWidth * 0.5 - bezelWidth * 0.5;
    frameGroup.add(rightRail);

    const artTex = trackTex(new THREE.CanvasTexture(triptychCanvases[i]));
    artTex.colorSpace = THREE.SRGBColorSpace;
    artTex.anisotropy = 8;
    const artMat = trackMat(new THREE.MeshStandardMaterial({
      map: artTex,
      roughness: 0.45,
      metalness: 0.04
    }));
    const artPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(frameWidth - bezelWidth * 2.02, frameHeight - bezelWidth * 2.02)),
      artMat
    );
    artPlane.position.z = frameDepth * 0.5 - 0.016;
    artPlane.receiveShadow = true;
    frameGroup.add(artPlane);

    const glassPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(frameWidth - bezelWidth * 2.02, frameHeight - bezelWidth * 2.02)),
      glassMat
    );
    glassPlane.position.z = frameDepth * 0.5 - 0.008;
    frameGroup.add(glassPlane);

    featureGroup.add(frameGroup);
  }

  // 7. Architectural Wall Clock (12 hour batons + live ticking hands!)
  const batonGeo = trackGeo(createRoundedBatonGeometry(
    LAYOUT.clock.batonWidth,
    LAYOUT.clock.batonLength,
    LAYOUT.clock.batonDepth
  ));
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const baton = new THREE.Mesh(batonGeo, matteBlackMat);
    baton.position.set(
      LAYOUT.clock.x + Math.sin(angle) * LAYOUT.clock.radius,
      LAYOUT.clock.y + Math.cos(angle) * LAYOUT.clock.radius,
      LAYOUT.clock.batonDepth * 0.5 + 0.002
    );
    baton.rotation.z = -angle;
    baton.receiveShadow = true;
    featureGroup.add(baton);
  }

  const clockCenterGroup = new THREE.Group();
  clockCenterGroup.position.set(LAYOUT.clock.x, LAYOUT.clock.y, LAYOUT.clock.z);
  featureGroup.add(clockCenterGroup);

  const hubBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.056, 0.062, 0.045, 32)),
    matteBlackMat
  );
  hubBase.rotation.x = Math.PI / 2;
  hubBase.position.z = 0.014;
  clockCenterGroup.add(hubBase);

  const brassCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.024, 0.026, 0.016, 28)),
    brassMat
  );
  brassCap.rotation.x = Math.PI / 2;
  brassCap.position.z = 0.068;
  clockCenterGroup.add(brassCap);

  function buildClockHand({ length, tail, width: w, depth: d, zOffset, material }) {
    const pivot = new THREE.Group();
    pivot.position.z = zOffset;
    const blade = new THREE.Mesh(
      trackGeo(createRoundedBatonGeometry(w, length + tail, d)),
      material
    );
    blade.position.y = (length - tail) * 0.5;
    pivot.add(blade);

    const collar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(w * 0.72, w * 0.72, d + 0.004, 24)),
      material
    );
    collar.rotation.x = Math.PI / 2;
    pivot.add(collar);

    clockCenterGroup.add(pivot);
    return pivot;
  }

  const hourHandPivot = buildClockHand({
    length: 0.54,
    tail: 0.13,
    width: 0.042,
    depth: 0.014,
    zOffset: 0.032,
    material: matteBlackMat
  });

  const minuteHandPivot = buildClockHand({
    length: 0.82,
    tail: 0.16,
    width: 0.03,
    depth: 0.012,
    zOffset: 0.048,
    material: matteBlackMat
  });

  const secondHandPivot = buildClockHand({
    length: 0.87,
    tail: 0.19,
    width: 0.011,
    depth: 0.008,
    zOffset: 0.06,
    material: brassMat
  });

  // 8. 3D Extruded "Good Things Take Time" Typography on Veneer Panel
  const glyphCache = new Map();
  const { lines, startX, letterHeight, letterDepth, tealBar } = LAYOUT.typography;
  const veneerFrontZ = LAYOUT.veneer.depth;
  const planeGeo = trackGeo(new THREE.PlaneGeometry(letterHeight, letterHeight));
  const sliceCount = 6;

  lines.forEach((line) => {
    let cursorX = startX;
    for (let cIdx = 0; cIdx < line.text.length; cIdx++) {
      const ch = line.text[cIdx];
      if (ch === ' ') {
        cursorX += letterHeight * 0.34;
        continue;
      }

      if (!glyphCache.has(ch)) {
        const front = createGlyphTexture(ch, '#181A1D');
        const extrude = createGlyphTexture(ch, '#0E1012');
        trackTex(front.texture);
        trackTex(extrude.texture);
        // Reuse 2 shared materials per unique glyph instead of creating 108 unique instances
        const frontMat = trackMat(new THREE.MeshStandardMaterial({
          map: front.texture,
          transparent: false,
          alphaTest: 0.42,
          roughness: 0.38,
          metalness: 0.14,
          side: THREE.DoubleSide
        }));
        const extrudeMat = trackMat(new THREE.MeshStandardMaterial({
          map: extrude.texture,
          transparent: false,
          alphaTest: 0.42,
          roughness: 0.65,
          metalness: 0.14,
          side: THREE.DoubleSide
        }));
        glyphCache.set(ch, { front, frontMat, extrudeMat });
      }
      const { front, frontMat, extrudeMat } = glyphCache.get(ch);
      const glyphW = letterHeight * front.advanceRatio;
      const cx = cursorX + glyphW * 0.5;
      const cz = veneerFrontZ + letterDepth * 0.5 + 0.002;

      const letterGroup = new THREE.Group();
      letterGroup.position.set(cx, line.y, cz);

      for (let s = 0; s < sliceCount; s++) {
        const isFront = s === sliceCount - 1;
        const zSlice = -letterDepth * 0.5 + (s / (sliceCount - 1)) * letterDepth;
        const slice = new THREE.Mesh(planeGeo, isFront ? frontMat : extrudeMat);
        slice.position.z = zSlice;
        letterGroup.add(slice);
      }

      featureGroup.add(letterGroup);
      cursorX += glyphW * 0.94;
    }
  });

  // Matte-teal accent bar below typography
  const tealBarMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(tealBar.width, tealBar.height, tealBar.depth)),
    tealMat
  );
  tealBarMesh.position.set(tealBar.x, tealBar.y, tealBar.z);
  tealBarMesh.receiveShadow = true;
  featureGroup.add(tealBarMesh);

  let currentPreset = preset0;
  let ledMultiplier = 1.0;

  // Zero-allocation live clock sync using local-midnight anchor + performance.now()
  const initNow = new Date();
  const midnightOffsetMs =
    (initNow.getHours() * 3600 + initNow.getMinutes() * 60 + initNow.getSeconds()) * 1000 +
    initNow.getMilliseconds() -
    performance.now();
  let lastMinuteKey = -1;

  function syncClockHands() {
    const dayMs = (midnightOffsetMs + performance.now()) % 43200000;
    const s = (dayMs / 1000) % 60;
    secondHandPivot.rotation.z = -(s / 60) * Math.PI * 2;
    const minuteKey = Math.floor(dayMs / 1000);
    if (minuteKey !== lastMinuteKey) {
      lastMinuteKey = minuteKey;
      const m = (dayMs / 60000) % 60;
      const h = (dayMs / 3600000) % 12;
      hourHandPivot.rotation.z = -(h / 12) * Math.PI * 2;
      minuteHandPivot.rotation.z = -(m / 60) * Math.PI * 2;
    }
  }
  syncClockHands();

  // Freeze static wall & typography matrices so Three.js skips redundant per-frame matrix math
  const dynamicClockNodes = new Set([hourHandPivot, minuteHandPivot, secondHandPivot]);
  group.updateMatrixWorld(true);
  group.traverse((obj) => {
    if (dynamicClockNodes.has(obj)) return;
    obj.matrixAutoUpdate = false;
    obj.updateMatrix();
  });

  function applyLighting() {
    plasterMat.color.set(currentPreset.wallTint);
    veneerMat.color.set(currentPreset.veneerTint);
    veneerSpot.color.setHex(currentPreset.spotColor);
    veneerSpot.intensity = currentPreset.spotIntensity * ledMultiplier;
    pictureLight.color.setHex(currentPreset.pictureLightColor);
    pictureLight.intensity = currentPreset.pictureLightIntensity * ledMultiplier;
    coveLight.intensity = currentPreset.coveIntensity * ledMultiplier;
    veneerWashMat.opacity = currentPreset.washOpacity * ledMultiplier;
    coveWashMat.opacity = currentPreset.coveWashOpacity * ledMultiplier;
    picWashMat.opacity = currentPreset.picWashOpacity * ledMultiplier;
    spotEmitterMat.emissiveIntensity = currentPreset.emitterIntensity * ledMultiplier;
    coveStripMat.emissiveIntensity = currentPreset.emitterIntensity * ledMultiplier;
    barDiffuserMat.emissiveIntensity = currentPreset.emitterIntensity * ledMultiplier;
  }
  applyLighting();

  return {
    group,
    ledMaterials,
    setMood(mood) {
      const next = WALL_MOOD_PRESETS[mood];
      if (!next) return;
      currentPreset = next;
      applyLighting();
    },
    setLedIntensity(val) {
      ledMultiplier = val;
      applyLighting();
    },
    update() {
      syncClockHands();
    },
    dispose() {
      disposableTextures.forEach((t) => t.dispose());
      disposableGeometries.forEach((g) => g.dispose());
      disposableMaterials.forEach((m) => m.dispose());
    }
  };
}
