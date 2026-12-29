import * as THREE from 'three';

function createSeededRandom(seed = 42) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createPlasterCanvas(width = 512, height = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(101);

  ctx.fillStyle = '#E6DDD4';
  ctx.fillRect(0, 0, width, height);

  // Soft plaster clouds
  for (let i = 0; i < 160; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 24 + rand() * 88;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const shade = rand() > 0.5 ? 'rgba(255,250,245,0.035)' : 'rgba(182,165,150,0.032)';
    g.addColorStop(0, shade);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine matte plaster grain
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

export function createVeneerCanvas(width = 512, height = 1024) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rand = createSeededRandom(307);

  ctx.fillStyle = '#C7B6A4';
  ctx.fillRect(0, 0, width, height);

  // Subtle vertical architectural wood-linen veneer striations
  for (let x = 0; x < width; x += 2) {
    const alpha = 0.025 + rand() * 0.055;
    ctx.fillStyle = rand() > 0.45
      ? `rgba(148, 126, 106, ${alpha})`
      : `rgba(235, 224, 212, ${alpha * 0.85})`;
    ctx.fillRect(x, 0, 1 + rand() * 2, height);
  }

  // Subtle organic cathedral veneer grain lines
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

export function createWalnutCanvas(width = 256, height = 1024) {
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

export function createGlowTexture(innerHex = '#FFE3B0', midHex = '#FFCA7A') {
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

/**
 * Generates a continuous high-resolution misty mountain & evergreen pine forest
 * panorama and slices it seamlessly across 3 vertical triptych canvases.
 */
export function createTriptychPanelCanvases() {
  const panelW = 540;
  const panelH = 1260;
  const totalW = panelW * 3;
  const totalH = panelH;

  const pano = document.createElement('canvas');
  pano.width = totalW;
  pano.height = totalH;
  const ctx = pano.getContext('2d');
  const rand = createSeededRandom(2026);

  // 1. Soft misty cream-peach sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, totalH * 0.72);
  sky.addColorStop(0, '#F5E7DB');
  sky.addColorStop(0.28, '#EFE2D8');
  sky.addColorStop(0.55, '#DDD8D6');
  sky.addColorStop(1, '#B8C0C8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, totalW, totalH);

  // Subtle warm sun haze in upper center-right
  const haze = ctx.createRadialGradient(totalW * 0.56, totalH * 0.16, 40, totalW * 0.56, totalH * 0.22, totalW * 0.55);
  haze.addColorStop(0, 'rgba(255, 240, 224, 0.55)');
  haze.addColorStop(1, 'rgba(255, 240, 224, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, totalW, totalH);

  // Helper to draw an atmospheric mountain ridge with soft bottom mist fade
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
      // Crisp angular mountain crags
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

    // Valley mist band hugging the base of this ridge
    const mist = ctx.createLinearGradient(0, baseY - 20, 0, baseY + 230);
    mist.addColorStop(0, 'rgba(232, 232, 234, 0)');
    mist.addColorStop(0.55, `rgba(226, 228, 232, ${mistAlpha})`);
    mist.addColorStop(1, 'rgba(226, 228, 232, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, baseY - 20, totalW, 250);
  }

  // 2. Five layered misty mountain ranges spanning across all 3 frames
  drawMountainRidge({
    baseY: totalH * 0.42,
    amp: 42,
    peaks: [
      { pos: 0.14, height: 150, width: 0.16 },
      { pos: 0.44, height: 175, width: 0.15 },
      { pos: 0.78, height: 165, width: 0.18 },
      { pos: 0.96, height: 120, width: 0.12 },
    ],
    topColor: '#C5C7CD',
    bottomColor: '#D6D8DC',
    mistAlpha: 0.52,
  });

  drawMountainRidge({
    baseY: totalH * 0.52,
    amp: 46,
    peaks: [
      { pos: 0.06, height: 170, width: 0.13 },
      { pos: 0.25, height: 195, width: 0.15 },
      { pos: 0.58, height: 225, width: 0.14 },
      { pos: 0.86, height: 185, width: 0.15 },
    ],
    topColor: '#9AA5B2',
    bottomColor: '#B8C1CA',
    mistAlpha: 0.48,
  });

  drawMountainRidge({
    baseY: totalH * 0.62,
    amp: 40,
    peaks: [
      { pos: 0.12, height: 180, width: 0.14 },
      { pos: 0.39, height: 155, width: 0.13 },
      { pos: 0.61, height: 240, width: 0.12 },
      { pos: 0.91, height: 195, width: 0.14 },
    ],
    topColor: '#6D7E8E',
    bottomColor: '#93A0AC',
    mistAlpha: 0.42,
  });

  drawMountainRidge({
    baseY: totalH * 0.72,
    amp: 34,
    peaks: [
      { pos: 0.08, height: 175, width: 0.13 },
      { pos: 0.32, height: 135, width: 0.14 },
      { pos: 0.52, height: 165, width: 0.14 },
      { pos: 0.76, height: 190, width: 0.13 },
      { pos: 0.95, height: 150, width: 0.11 },
    ],
    topColor: '#455A68',
    bottomColor: '#647683',
    mistAlpha: 0.35,
  });

  // 3. Pine tree silhouette helper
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

  // Mid-ground misty forest
  for (let x = -20; x < totalW + 20; x += 22 + rand() * 24) {
    const wave = Math.sin(x * 0.0042) * 55 + Math.cos(x * 0.009) * 28;
    const treeH = 110 + rand() * 145;
    drawPineTree(x, totalH * 0.83 + wave, treeH, 26 + rand() * 22, '#213640');
  }

  // Soft forest mist layer
  const forestMist = ctx.createLinearGradient(0, totalH * 0.72, 0, totalH * 0.9);
  forestMist.addColorStop(0, 'rgba(195, 206, 214, 0)');
  forestMist.addColorStop(0.5, 'rgba(170, 186, 196, 0.28)');
  forestMist.addColorStop(1, 'rgba(14, 30, 38, 0.12)');
  ctx.fillStyle = forestMist;
  ctx.fillRect(0, totalH * 0.72, totalW, totalH * 0.22);

  // Foreground dark evergreen pine forest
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

  // Deep bottom anchor shadow
  const bottomDark = ctx.createLinearGradient(0, totalH * 0.86, 0, totalH);
  bottomDark.addColorStop(0, 'rgba(8, 20, 26, 0)');
  bottomDark.addColorStop(1, 'rgba(6, 15, 20, 0.85)');
  ctx.fillStyle = bottomDark;
  ctx.fillRect(0, totalH * 0.86, totalW, totalH * 0.14);

  // Slice cleanly into 3 vertical canvases
  const panels = [];
  for (let i = 0; i < 3; i++) {
    const c = document.createElement('canvas');
    c.width = panelW;
    c.height = panelH;
    const pCtx = c.getContext('2d');
    pCtx.drawImage(pano, i * panelW, 0, panelW, panelH, 0, 0, panelW, panelH);

    // Subtle paper grain & vignette inside the frame edge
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

/**
 * Generates crisp anti-aliased alpha textures for individual 3D architectural
 * typography glyphs without requiring external font JSON files.
 */
export function createGlyphTexture(char, color = '#1A1C1E') {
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

  return { texture, canvas, advanceRatio };
}
