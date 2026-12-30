import * as THREE from 'three';

export const CIRCULAR_WINDOW_MOODS = {
  day: {
    label: 'Clear Day',
    isNight: false,
    skyStops: ['#2f6ec4', '#5293de', '#82baf0', '#b2daf7', '#d8eefc', '#eef8fe'],
    sunX: 705,
    sunY: 255,
    sunCore: '#ffffff',
    sunMid: '#fffbe0',
    sunOuter: '#bde2ff',
    cloudStops: ['#c9dff2', '#e4f0fa', '#f5fafe', '#ffffff'],
    cloudRimColor: '#ffffff',
    cloudWispColor: '#e8f4fc',
    ridgeFar: '#6d94ba',
    ridgeMid1: '#4c799e',
    ridgeMid2: '#35647c',
    ridgeNear: '#27545c',
    mistColor: '#d9edf7',
    mountainSpillColor: '#d9f0ff',
    mountainSpillOpacity: 0.38,
    foliageBrightness: 1.12,
    ledColor: 0xeee5d5,
    ledCore: 0xfaf7f2
  },
  dawn: {
    label: 'Misty Dawn',
    isNight: false,
    skyStops: ['#6d8fb8', '#9ebad9', '#d8d7dc', '#f5d8c6', '#ffd29d', '#fff0c4'],
    sunX: 695,
    sunY: 576,
    sunCore: '#ffffff',
    sunMid: '#fff7cc',
    sunOuter: '#ffb554',
    cloudStops: ['#a894a6', '#d9a49c', '#f7c59c', '#ffebc2'],
    cloudRimColor: '#fff2cc',
    cloudWispColor: '#f7d4bc',
    ridgeFar: '#8e9eb8',
    ridgeMid1: '#6e84a1',
    ridgeMid2: '#557087',
    ridgeNear: '#425e6b',
    mistColor: '#dce6e8',
    mountainSpillColor: '#ffd499',
    mountainSpillOpacity: 0.52,
    foliageBrightness: 0.98,
    ledColor: 0xffbe5c,
    ledCore: 0xfff9e6
  },
  sunset: {
    label: 'Golden Sunset',
    isNight: false,
    skyStops: ['#7996c4', '#a4b7d6', '#e4c7be', '#f9be8c', '#ff9f58', '#ffe49e'],
    sunX: 695,
    sunY: 594,
    sunCore: '#ffffff',
    sunMid: '#fff0a8',
    sunOuter: '#ff7e29',
    cloudStops: ['#9d7484', '#d98468', '#f8a96c', '#ffe09e'],
    cloudRimColor: '#ffe09e',
    cloudWispColor: '#f7ba92',
    ridgeFar: '#8a95b0',
    ridgeMid1: '#647694',
    ridgeMid2: '#4d647c',
    ridgeNear: '#3b5362',
    mistColor: '#c9d1d1',
    mountainSpillColor: '#ffb35c',
    mountainSpillOpacity: 0.7,
    foliageBrightness: 1.0,
    ledColor: 0xffae42,
    ledCore: 0xfff6da
  },
  dusk: {
    label: 'Twilight Dusk',
    isNight: false,
    skyStops: ['#222c4a', '#3c456b', '#705878', '#b86c70', '#de805c', '#f5ad73'],
    sunX: 695,
    sunY: 622,
    sunCore: '#fff4d4',
    sunMid: '#ffb06b',
    sunOuter: '#d9532f',
    cloudStops: ['#473f5c', '#854e61', '#c76d58', '#f0a672'],
    cloudRimColor: '#f2b179',
    cloudWispColor: '#c77c72',
    ridgeFar: '#4c5270',
    ridgeMid1: '#37425e',
    ridgeMid2: '#29374d',
    ridgeNear: '#1e2c3b',
    mistColor: '#8d92a8',
    mountainSpillColor: '#e88254',
    mountainSpillOpacity: 0.45,
    foliageBrightness: 0.76,
    ledColor: 0xff9632,
    ledCore: 0xffebd0
  },
  night: {
    label: 'Starry Night',
    isNight: true,
    skyStops: ['#050914', '#0a1429', '#112142', '#192e54', '#223b63', '#2d4a73'],
    sunX: 695,
    sunY: 280,
    sunCore: '#f8fbff',
    sunMid: '#cfe2ff',
    sunOuter: '#4c79b8',
    cloudStops: ['#0e1a30', '#182b4a', '#26416b', '#4e73a3'],
    cloudRimColor: '#9ec2ed',
    cloudWispColor: '#3a5c8a',
    ridgeFar: '#1f3152',
    ridgeMid1: '#162540',
    ridgeMid2: '#101d33',
    ridgeNear: '#0b1626',
    mistColor: '#4c698f',
    mountainSpillColor: '#8ab8f0',
    mountainSpillOpacity: 0.26,
    foliageBrightness: 0.46,
    ledColor: 0xe6dcc8,
    ledCore: 0xf7f2e8
  }
};

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawMountainPath(ctx, controlPoints, detailSteps, roughness, seed) {
  const rand = seededRandom(seed);
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  const p3 = rand() * Math.PI * 2;
  const p4 = rand() * Math.PI * 2;

  const sampleBaseY = (x) => {
    for (let i = 0; i < controlPoints.length - 1; i++) {
      const a = controlPoints[i];
      const b = controlPoints[i + 1];
      if (x >= a.x && x <= b.x) {
        const t = (x - a.x) / Math.max(1, b.x - a.x);
        const st = t * t * (3 - 2 * t);
        return a.y + (b.y - a.y) * st;
      }
    }
    return controlPoints[controlPoints.length - 1].y;
  };

  const startX = controlPoints[0].x;
  const endX = controlPoints[controlPoints.length - 1].x;
  ctx.beginPath();
  ctx.moveTo(startX, 1040);
  ctx.lineTo(startX, sampleBaseY(startX));
  for (let i = 1; i <= detailSteps; i++) {
    const t = i / detailSteps;
    const x = startX + (endX - startX) * t;
    const baseY = sampleBaseY(x);
    const noise =
      Math.sin(t * 14 + p1) * roughness * 0.55 +
      Math.sin(t * 31 + p2) * roughness * 0.28 +
      Math.sin(t * 67 + p3) * roughness * 0.14 +
      Math.sin(t * 140 + p4) * roughness * 0.08;
    ctx.lineTo(x, baseY + noise);
  }
  ctx.lineTo(endX, 1040);
  ctx.closePath();
}

function drawForestCanopy(ctx, yBase, amplitude, count, seed, baseColor, midColor, highlightColor) {
  const rand = seededRandom(seed);
  const step = 1080 / count;
  const crowns = [];

  ctx.beginPath();
  ctx.moveTo(-40, 1040);
  ctx.lineTo(-40, yBase);

  for (let i = 0; i <= count; i++) {
    const x = -40 + i * step;
    const crownH = yBase - (0.3 + rand() * 0.7) * amplitude;
    const cx1 = x - step * 0.6;
    const cy1 = crownH - rand() * (amplitude * 0.42);
    const cx2 = x - step * 0.18;
    const cy2 = crownH + rand() * (amplitude * 0.2);

    if (i > 0) {
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x, crownH + rand() * 10);
    }

    const crownR = 14 + rand() * 20;
    crowns.push({
      cx: x + (rand() - 0.5) * 16,
      cy: crownH + rand() * 26,
      rx: crownR * (0.95 + rand() * 0.35),
      ry: crownR * (0.78 + rand() * 0.25),
      litOffset: 3 + rand() * 4,
      hasSunTip: rand() > 0.32
    });
  }
  ctx.lineTo(1040, 1040);
  ctx.closePath();
  ctx.fillStyle = baseColor;
  ctx.fill();

  for (const c of crowns) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.ellipse(c.cx, c.cy + 4, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.72;
    ctx.fillStyle = midColor;
    ctx.beginPath();
    ctx.ellipse(c.cx + 1, c.cy, c.rx * 0.88, c.ry * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    if (c.hasSunTip) {
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.ellipse(c.cx + c.litOffset, c.cy - c.ry * 0.34, c.rx * 0.56, c.ry * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawLeaf(ctx, x, y, angleDeg, scale, color, highlightColor, rimColor, opacity = 1, flip = 1) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.scale(scale, scale * flip);

  // Petiole stem
  ctx.strokeStyle = '#231f13';
  ctx.lineWidth = 0.95;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 0.4);
  ctx.quadraticCurveTo(-1.5, 0.2, 0.8, 0);
  ctx.stroke();

  // Main blade
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(3.5, -5.8, 11.5, -8.6, 19.5, -4.8);
  ctx.bezierCurveTo(23.2, -3.0, 26.2, -1.2, 29.2, 0);
  ctx.bezierCurveTo(25.8, 1.5, 22.8, 3.6, 18.8, 5.4);
  ctx.bezierCurveTo(11.0, 8.2, 3.8, 5.6, 0, 0);
  ctx.closePath();
  ctx.fill();

  if (highlightColor) {
    ctx.globalAlpha = opacity * 0.58;
    ctx.fillStyle = highlightColor;
    ctx.beginPath();
    ctx.moveTo(1.2, -0.2);
    ctx.bezierCurveTo(5, -5.2, 12, -7.6, 19.2, -4.2);
    ctx.bezierCurveTo(22.8, -2.5, 25.5, -1.0, 28.2, 0);
    ctx.bezierCurveTo(19.5, -0.9, 10.5, -1.1, 1.2, -0.2);
    ctx.closePath();
    ctx.fill();
  }

  if (rimColor) {
    ctx.globalAlpha = opacity * 0.52;
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(2, -2.2);
    ctx.bezierCurveTo(7.5, -6.6, 15.5, -7.6, 26.5, -1.0);
    ctx.stroke();
  }

  // Subtle veins
  ctx.globalAlpha = opacity * 0.34;
  ctx.strokeStyle = 'rgba(16, 26, 8, 1)';
  ctx.lineWidth = 0.52;
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.quadraticCurveTo(13, 0.4, 26.8, 0);
  ctx.moveTo(7, -0.2);
  ctx.lineTo(11.5, -3.6);
  ctx.moveTo(12.5, 0.1);
  ctx.lineTo(17.2, -3.2);
  ctx.moveTo(18, 0.1);
  ctx.lineTo(21.8, -2.0);
  ctx.moveTo(8.5, 0.2);
  ctx.lineTo(13, 3.5);
  ctx.moveTo(14.5, 0.2);
  ctx.lineTo(18.8, 2.9);
  ctx.stroke();
  ctx.restore();
}

function drawBranch(ctx, points, leafCount, leafScaleRange, seed, palette, stemWidth = 2.8) {
  const rand = seededRandom(seed);
  const [p0, p1, p2] = points;
  const evalQuad = (t) => {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
      dx: 2 * inv * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
      dy: 2 * inv * (p1.y - p0.y) + 2 * t * (p2.y - p1.y)
    };
  };

  // Tapered stem
  const leftPts = [];
  const rightPts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const pt = evalQuad(t);
    const len = Math.hypot(pt.dx, pt.dy) || 1;
    const nx = -pt.dy / len;
    const ny = pt.dx / len;
    const halfW = (stemWidth * (1 - t * 0.78)) / 2;
    leftPts.push([pt.x + nx * halfW, pt.y + ny * halfW]);
    rightPts.unshift([pt.x - nx * halfW, pt.y - ny * halfW]);
  }
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = '#1f1a12';
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  for (let i = 0; i < rightPts.length; i++) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const backLeaves = [];
  const frontLeaves = [];
  for (let i = 0; i < leafCount; i++) {
    const t = 0.06 + (i / Math.max(1, leafCount - 1)) * 0.92;
    const pt = evalQuad(t);
    const baseAngle = (Math.atan2(pt.dy, pt.dx) * 180) / Math.PI;
    const side = i % 2 === 0 ? 1 : -1;
    const spread = (28 + rand() * 40) * side;
    const scale = (leafScaleRange[0] + rand() * (leafScaleRange[1] - leafScaleRange[0])) * (1 - t * 0.24);
    const sunFactor = Math.min(1, t * 0.55 + rand() * 0.6);
    const colorIdx = Math.min(palette.length - 1, Math.floor(sunFactor * palette.length));
    const highlightIdx = Math.min(palette.length - 1, colorIdx + 1);

    frontLeaves.push([
      pt.x + (rand() - 0.5) * 3.5,
      pt.y + (rand() - 0.5) * 3.5,
      baseAngle + spread,
      scale,
      palette[colorIdx],
      palette[highlightIdx],
      colorIdx >= palette.length - 2 ? '#e8e878' : null,
      0.94 + rand() * 0.06,
      rand() > 0.5 ? 1 : -1
    ]);

    if (rand() > 0.38) {
      const darkIdx = Math.max(0, colorIdx - 2);
      backLeaves.push([
        pt.x + (rand() - 0.5) * 6,
        pt.y + (rand() - 0.5) * 6,
        baseAngle + spread * (0.5 + rand() * 0.72),
        scale * (0.7 + rand() * 0.38),
        palette[darkIdx],
        palette[Math.min(palette.length - 1, darkIdx + 1)],
        null,
        0.92,
        rand() > 0.5 ? 1 : -1
      ]);
    }
  }

  for (const args of backLeaves) drawLeaf(ctx, ...args);
  for (const args of frontLeaves) drawLeaf(ctx, ...args);

  const tip = evalQuad(1);
  const tipAngle = (Math.atan2(tip.dy, tip.dx) * 180) / Math.PI;
  drawLeaf(
    ctx,
    tip.x,
    tip.y,
    tipAngle + (rand() - 0.5) * 10,
    leafScaleRange[0] * 0.92,
    palette[palette.length - 2],
    palette[palette.length - 1],
    '#f0ed86',
    0.97,
    1
  );
}

function drawFoliageCluster(ctx, cx, cy, rx, ry, count, seed, palette, scaleRange) {
  const rand = seededRandom(seed);
  const items = [];
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand());
    const x = cx + Math.cos(a) * rx * dist;
    const y = cy + Math.sin(a) * ry * dist;
    const sunBias = Math.max(
      0,
      Math.min(1, ((x - (cx - rx)) / (rx * 2)) * 0.58 + (1 - (y - (cy - ry)) / (ry * 2)) * 0.42)
    );
    const rawIdx = Math.floor(sunBias * (palette.length - 1) + (rand() - 0.35) * 2.2);
    const safeIdx = Math.max(0, Math.min(palette.length - 1, rawIdx));
    items.push({
      sortKey: safeIdx,
      args: [
        x,
        y,
        -165 + rand() * 215,
        scaleRange[0] + rand() * (scaleRange[1] - scaleRange[0]),
        palette[safeIdx],
        palette[Math.min(palette.length - 1, safeIdx + 1)],
        safeIdx >= palette.length - 2 ? '#edf08a' : null,
        0.9 + rand() * 0.1,
        rand() > 0.5 ? 1 : -1
      ]
    });
  }
  items.sort((a, b) => a.sortKey - b.sortKey);
  for (const item of items) drawLeaf(ctx, ...item.args);
}

const DEFAULT_BRANCH_PALETTE = ['#18280d', '#294214', '#415f1d', '#627f25', '#8fa52f', '#bcc842'];
const DEFAULT_CLUSTER_PALETTE = ['#101c09', '#1c310e', '#2f4d16', '#4c6d1f', '#7a962a', '#b3c23d', '#d6de58'];

const BASE_REPEAT = 0.84;
const BASE_OFFSET = (1 - BASE_REPEAT) / 2; // 0.08 UV margin in every direction for smooth parallax

function makeLayerTex(drawFn, size = 768) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.scale(size / 1000, size / 1000);
  drawFn(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(BASE_REPEAT, BASE_REPEAT);
  tex.offset.set(BASE_OFFSET, BASE_OFFSET);
  tex.needsUpdate = true;
  return tex;
}

function renderOutdoorSceneLayers(moodKey) {
  const mood = CIRCULAR_WINDOW_MOODS[moodKey] || CIRCULAR_WINDOW_MOODS.day;

  // Layer 0: Sky, stars, drifting clouds, sun/moon
  const sky = makeLayerTex((ctx) => {
    const skyGrad = ctx.createLinearGradient(420, 0, 580, 720);
    skyGrad.addColorStop(0.0, mood.skyStops[0]);
    skyGrad.addColorStop(0.28, mood.skyStops[1]);
    skyGrad.addColorStop(0.56, mood.skyStops[2]);
    skyGrad.addColorStop(0.76, mood.skyStops[3]);
    skyGrad.addColorStop(0.9, mood.skyStops[4]);
    skyGrad.addColorStop(1.0, mood.skyStops[5]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 1000, 1000);

    const sunR = mood.isNight ? 380 : 460;
    const sunGlow = ctx.createRadialGradient(mood.sunX, mood.sunY, 8, mood.sunX, mood.sunY, sunR);
    sunGlow.addColorStop(0.0, mood.sunCore);
    sunGlow.addColorStop(0.1, mood.sunMid);
    sunGlow.addColorStop(0.28, mood.sunOuter);
    sunGlow.addColorStop(0.58, 'rgba(255, 160, 80, 0.14)');
    sunGlow.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.globalAlpha = mood.isNight ? 0.55 : 0.85;
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, 1000, 1000);
    ctx.restore();

    if (mood.isNight) {
      const rand = seededRandom(909);
      for (let i = 0; i < 68; i++) {
        ctx.save();
        ctx.globalAlpha = 0.35 + rand() * 0.6;
        ctx.fillStyle = '#e6f0ff';
        ctx.beginPath();
        ctx.arc(120 + rand() * 760, 40 + rand() * 470, 0.7 + rand() * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    const coreHalo = ctx.createRadialGradient(mood.sunX, mood.sunY, 4, mood.sunX, mood.sunY, 96);
    coreHalo.addColorStop(0, mood.sunCore);
    coreHalo.addColorStop(0.35, mood.sunMid);
    coreHalo.addColorStop(0.68, 'rgba(255,160,70,0.28)');
    coreHalo.addColorStop(1, 'rgba(255,160,70,0)');
    ctx.fillStyle = coreHalo;
    ctx.beginPath();
    ctx.arc(mood.sunX, mood.sunY, 96, 0, Math.PI * 2);
    ctx.fill();

    if (mood.isNight) {
      ctx.fillStyle = '#f2f7ff';
      ctx.beginPath();
      ctx.arc(mood.sunX, mood.sunY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(195, 211, 235, 0.5)';
      ctx.beginPath();
      ctx.arc(mood.sunX - 7, mood.sunY - 5, 5.5, 0, Math.PI * 2);
      ctx.arc(mood.sunX + 6, mood.sunY + 4, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(mood.sunX, mood.sunY, moodKey === 'day' ? 18 : 16, moodKey === 'day' ? 18 : 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Layer 0b: Drifting cloud banks & wispy cirrus (transparent, 512px matches blurred softness ~4x faster)
  const clouds = makeLayerTex((ctx) => {
    ctx.save();
    ctx.filter = 'blur(6px)';
    ctx.globalAlpha = mood.isNight ? 0.18 : 0.38;
    ctx.fillStyle = mood.cloudWispColor;
    ctx.beginPath();
    ctx.ellipse(670, 392, 145, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(425, 425, 130, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.filter = 'blur(4px)';
    ctx.globalAlpha = mood.isNight ? 0.38 : 0.78;
    const cloudGrad = ctx.createLinearGradient(0, 440, 0, 520);
    cloudGrad.addColorStop(0, mood.cloudStops[0]);
    cloudGrad.addColorStop(0.48, mood.cloudStops[1]);
    cloudGrad.addColorStop(0.82, mood.cloudStops[2]);
    cloudGrad.addColorStop(1, mood.cloudStops[3]);
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.ellipse(760, 474, 185, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(660, 488, 125, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(765, 522, 165, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mood.cloudWispColor;
    ctx.globalAlpha = mood.isNight ? 0.26 : 0.56;
    ctx.beginPath();
    ctx.ellipse(335, 518, 155, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(225, 482, 110, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, 512);

  // Layer 1: Layered misty mountains (transparent above ridge line)
  const mountains = makeLayerTex((ctx) => {
    const drawRidgeLayer = (pts, topColor, botColor, seed, rough) => {
      const g = ctx.createLinearGradient(0, 580, 0, 960);
      g.addColorStop(0, topColor);
      g.addColorStop(1, botColor);
      drawMountainPath(ctx, pts, 110, rough, seed);
      ctx.fillStyle = g;
      ctx.fill();
    };

    drawRidgeLayer(
      [
        { x: -50, y: 618 }, { x: 140, y: 602 }, { x: 290, y: 610 }, { x: 430, y: 598 },
        { x: 560, y: 606 }, { x: 690, y: 599 }, { x: 830, y: 592 }, { x: 1050, y: 600 }
      ],
      mood.ridgeFar, mood.mistColor, 401, 7.5
    );
    drawRidgeLayer(
      [
        { x: -50, y: 614 }, { x: 120, y: 604 }, { x: 265, y: 614 }, { x: 410, y: 632 },
        { x: 545, y: 654 }, { x: 675, y: 638 }, { x: 830, y: 618 }, { x: 1050, y: 622 }
      ],
      mood.ridgeMid1, mood.mistColor, 402, 9.5
    );
    drawRidgeLayer(
      [
        { x: -50, y: 634 }, { x: 145, y: 622 }, { x: 315, y: 642 }, { x: 475, y: 676 },
        { x: 595, y: 704 }, { x: 745, y: 682 }, { x: 895, y: 656 }, { x: 1050, y: 648 }
      ],
      mood.ridgeMid2, mood.mistColor, 403, 11
    );

    ctx.save();
    ctx.filter = 'blur(11px)';
    ctx.globalAlpha = mood.isNight ? 0.25 : 0.42;
    ctx.fillStyle = mood.mistColor;
    ctx.beginPath();
    ctx.ellipse(585, 668, 390, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawRidgeLayer(
      [
        { x: -50, y: 684 }, { x: 165, y: 670 }, { x: 345, y: 700 }, { x: 515, y: 734 },
        { x: 675, y: 738 }, { x: 845, y: 702 }, { x: 1050, y: 674 }
      ],
      mood.ridgeNear, '#243a3c', 404, 13
    );

    ctx.save();
    ctx.filter = 'blur(11px)';
    ctx.globalAlpha = mood.isNight ? 0.24 : 0.36;
    ctx.fillStyle = mood.mistColor;
    ctx.beginPath();
    ctx.ellipse(515, 754, 275, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Layer 1b: Drifting valley mist banks (transparent, 512px matches blurred softness ~4x faster)
  const mist = makeLayerTex((ctx) => {
    ctx.save();
    ctx.filter = 'blur(7px)';
    ctx.globalAlpha = mood.isNight ? 0.26 : 0.42;
    ctx.fillStyle = mood.mistColor;
    ctx.beginPath();
    ctx.ellipse(515, 754, 275, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = mood.isNight ? 0.18 : 0.28;
    ctx.fillStyle = mood.isNight ? '#82a6d6' : '#ebe1cc';
    ctx.beginPath();
    ctx.ellipse(660, 734, 210, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = mood.isNight ? 0.16 : 0.24;
    ctx.fillStyle = mood.mistColor;
    ctx.beginPath();
    ctx.ellipse(395, 742, 165, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, 512);

  // Layer 2: Valley forest canopy + night fireflies (transparent above trees)
  const forest = makeLayerTex((ctx) => {
    ctx.save();
    ctx.filter = `brightness(${mood.foliageBrightness})`;
    drawForestCanopy(ctx, 806, 46, 32, 101, '#213a2a', '#2f4d34', '#6e8c4c');
    drawForestCanopy(ctx, 854, 54, 28, 202, '#172d1c', '#254227', '#5f7e38');
    drawForestCanopy(ctx, 912, 58, 24, 303, '#102112', '#1d351b', '#4e6e29');
    ctx.restore();

    if (mood.isNight) {
      const rand = seededRandom(909);
      for (let i = 0; i < 14; i++) {
        const fx = 130 + rand() * 720;
        const fy = 640 + rand() * 260;
        const g = ctx.createRadialGradient(fx, fy, 1, fx, fy, 10);
        g.addColorStop(0, '#ffe680');
        g.addColorStop(1, 'rgba(255,230,128,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  // Layer 3: Foreground framing botanical branches & foliage clusters
  const foliage = makeLayerTex((ctx) => {
    ctx.save();
    ctx.filter = `brightness(${mood.foliageBrightness})`;
    drawBranch(ctx, [{ x: 240, y: 40 }, { x: 410, y: 125 }, { x: 585, y: 270 }], 20, [1.05, 1.75], 11, DEFAULT_BRANCH_PALETTE, 3);
    drawBranch(ctx, [{ x: 310, y: 20 }, { x: 445, y: 78 }, { x: 545, y: 145 }], 14, [0.95, 1.55], 22, DEFAULT_BRANCH_PALETTE, 2.4);
    drawBranch(ctx, [{ x: 145, y: 155 }, { x: 295, y: 248 }, { x: 430, y: 310 }], 18, [1.0, 1.65], 33, DEFAULT_BRANCH_PALETTE, 2.8);
    drawBranch(ctx, [{ x: 95, y: 250 }, { x: 215, y: 335 }, { x: 345, y: 408 }], 16, [0.95, 1.55], 44, DEFAULT_BRANCH_PALETTE, 2.4);
    drawBranch(ctx, [{ x: 65, y: 315 }, { x: 140, y: 405 }, { x: 218, y: 495 }], 15, [0.9, 1.5], 55, DEFAULT_BRANCH_PALETTE, 2.2);

    drawFoliageCluster(ctx, 155, 195, 125, 110, 48, 66, DEFAULT_CLUSTER_PALETTE, [1.0, 1.75]);
    drawFoliageCluster(ctx, 175, 715, 165, 175, 72, 77, DEFAULT_CLUSTER_PALETTE, [1.05, 1.85]);
    drawFoliageCluster(ctx, 275, 795, 145, 130, 58, 88, DEFAULT_CLUSTER_PALETTE, [0.95, 1.7]);
    drawBranch(ctx, [{ x: 35, y: 540 }, { x: 115, y: 585 }, { x: 195, y: 615 }], 14, [0.9, 1.5], 99, DEFAULT_BRANCH_PALETTE);

    drawBranch(ctx, [{ x: 345, y: 970 }, { x: 355, y: 895 }, { x: 330, y: 825 }], 12, [1.05, 1.6], 111, ['#3a571c', '#618024', '#8ea82e', '#b8c73e', '#d6de58']);
    drawBranch(ctx, [{ x: 515, y: 985 }, { x: 510, y: 910 }, { x: 500, y: 850 }], 13, [1.0, 1.65], 122, ['#3a571c', '#658525', '#92ad30', '#bccb42', '#d9e05a']);
    drawBranch(ctx, [{ x: 645, y: 970 }, { x: 655, y: 910 }, { x: 685, y: 855 }], 12, [0.95, 1.55], 133, ['#38541b', '#5e7d23', '#8ca62e', '#b7c740', '#d6de58']);
    drawBranch(ctx, [{ x: 765, y: 925 }, { x: 805, y: 815 }, { x: 865, y: 715 }], 18, [0.95, 1.55], 144, ['#2d4717', '#4e6e20', '#7c992b', '#a8bc38', '#cdd64f']);
    drawFoliageCluster(ctx, 760, 895, 110, 75, 38, 155, DEFAULT_CLUSTER_PALETTE, [0.85, 1.45]);
    ctx.restore();
  });

  return { sky, clouds, mountains, mist, forest, foliage };
}

function createWindLayerMaterial(map, {
  swayX = 0.011,
  swayY = 0.0045,
  flutter = 0.0028,
  speed = 1.25,
  edgeAnchor = 1.0
} = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: map },
      uTime: { value: 0 },
      uRepeat: { value: new THREE.Vector2(BASE_REPEAT, BASE_REPEAT) },
      uOffset: { value: new THREE.Vector2(BASE_OFFSET, BASE_OFFSET) },
      uSwayX: { value: swayX },
      uSwayY: { value: swayY },
      uFlutter: { value: flutter },
      uSpeed: { value: speed },
      uEdgeAnchor: { value: edgeAnchor }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform vec2 uRepeat;
      uniform vec2 uOffset;
      uniform float uSwayX;
      uniform float uSwayY;
      uniform float uFlutter;
      uniform float uSpeed;
      uniform float uEdgeAnchor;
      varying vec2 vUv;

      void main() {
        // Anchor branches near the circular frame edge while inner leafy tips sway freely
        float r = length(vUv - vec2(0.5)) * 2.0;
        float flex = mix(1.0, pow(clamp(1.0 - r * 0.85, 0.0, 1.0), 0.72), uEdgeAnchor);

        // Organic breeze gust envelope + primary sway + subtle leaf flutter
        float gust = 0.68 + 0.32 * sin(uTime * 0.48 + 0.6);
        float primaryWave = sin(uTime * uSpeed + vUv.y * 2.9 + vUv.x * 1.35);
        float crossWave = cos(uTime * (uSpeed * 0.78) + vUv.x * 2.6 - vUv.y * 1.2);
        float leafFlutter = sin(uTime * (uSpeed * 2.4) + vUv.x * 13.0 + vUv.y * 9.0);

        vec2 windOffset = vec2(
          (primaryWave * uSwayX * gust + leafFlutter * uFlutter) * flex,
          (crossWave * uSwayY * gust + leafFlutter * uFlutter * 0.35) * flex
        );

        vec2 uv = clamp(vUv * uRepeat + uOffset + windOffset, vec2(0.002), vec2(0.998));
        vec4 texColor = texture2D(uMap, uv);
        if (texColor.a < 0.01) discard;

        gl_FragColor = texColor;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
}

function makeVignetteRimTex() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const rim = ctx.createRadialGradient(128, 128, 108, 128, 128, 128);
  rim.addColorStop(0, 'rgba(0,0,0,0)');
  rim.addColorStop(0.84, 'rgba(0,0,0,0.18)');
  rim.addColorStop(1, 'rgba(255, 200, 125, 0.36)');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCircularWindow({
  radius = 0.96,
  wallThickness = 0.14,
  initialMood = 'day'
} = {}) {
  const group = new THREE.Group();
  group.name = 'CircularArchitecturalWindow';

  const layerCache = {};
  const getMoodLayers = (key) => {
    if (!layerCache[key]) {
      layerCache[key] = renderOutdoorSceneLayers(key);
    }
    return layerCache[key];
  };

  let currentMoodKey = initialMood;
  const mood = CIRCULAR_WINDOW_MOODS[currentMoodKey] || CIRCULAR_WINDOW_MOODS.day;
  let activeLayers = getMoodLayers(currentMoodKey);

  // Pre-warm the alternate room mood on idle so Day <-> Night switching feels instant
  const warmMoodKey = currentMoodKey === 'night' ? 'day' : 'night';
  const warmAltMood = () => {
    if (!layerCache[warmMoodKey]) getMoodLayers(warmMoodKey);
  };
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(warmAltMood, { timeout: 2500 });
  } else if (typeof window !== 'undefined') {
    setTimeout(warmAltMood, 1200);
  }

  // 1. Multi-layer Parallax + Wind-Animated Outdoor Scene (fixed circular geometry, GPU UV offsets & wind shader)
  const discGeo = new THREE.CircleGeometry(radius - 0.015, 64);

  const skyMat = new THREE.MeshBasicMaterial({ map: activeLayers.sky });
  const cloudsMat = new THREE.MeshBasicMaterial({ map: activeLayers.clouds, transparent: true, depthWrite: false });
  const mountainsMat = new THREE.MeshBasicMaterial({ map: activeLayers.mountains, transparent: true, depthWrite: false });
  const mistMat = new THREE.MeshBasicMaterial({ map: activeLayers.mist, transparent: true, depthWrite: false });
  const forestMat = createWindLayerMaterial(activeLayers.forest, {
    swayX: 0.0026,
    swayY: 0.0008,
    flutter: 0.0008,
    speed: 0.95,
    edgeAnchor: 0.25
  });
  const foliageMat = createWindLayerMaterial(activeLayers.foliage, {
    swayX: 0.0125,
    swayY: 0.0048,
    flutter: 0.0032,
    speed: 1.35,
    edgeAnchor: 1.0
  });
  const vignetteMat = new THREE.MeshBasicMaterial({ map: makeVignetteRimTex(), transparent: true, depthWrite: false });

  const skyMesh = new THREE.Mesh(discGeo, skyMat);
  skyMesh.position.z = -0.106;
  const cloudsMesh = new THREE.Mesh(discGeo, cloudsMat);
  cloudsMesh.position.z = -0.102;
  const mountainsMesh = new THREE.Mesh(discGeo, mountainsMat);
  mountainsMesh.position.z = -0.097;
  const mistMesh = new THREE.Mesh(discGeo, mistMat);
  mistMesh.position.z = -0.093;
  const forestMesh = new THREE.Mesh(discGeo, forestMat);
  forestMesh.position.z = -0.089;
  const foliageMesh = new THREE.Mesh(discGeo, foliageMat);
  foliageMesh.position.z = -0.085;
  const vignetteMesh = new THREE.Mesh(discGeo, vignetteMat);
  vignetteMesh.position.z = -0.081;

  group.add(skyMesh, cloudsMesh, mountainsMesh, mistMesh, forestMesh, foliageMesh, vignetteMesh);

  // 2. Deep recessed cylindrical window jamb / barrel
  const barrelMat = new THREE.MeshStandardMaterial({
    color: 0x1c1713,
    roughness: 0.72,
    metalness: 0.18,
    side: THREE.BackSide
  });
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, wallThickness + 0.08, 64, 1, true),
    barrelMat
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = -0.01;
  barrel.receiveShadow = true;
  group.add(barrel);

  // 3. Outer architectural matte dark bezel ring
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x171513,
    roughness: 0.42,
    metalness: 0.48
  });
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.032, 0.048, 20, 72), bezelMat);
  bezel.position.z = 0.072;
  bezel.castShadow = true;
  bezel.receiveShadow = true;
  group.add(bezel);

  // Inner step bevel ring for realistic depth
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.008, 0.014, 12, 64), bezelMat);
  innerRim.position.z = 0.052;
  group.add(innerRim);

  // 4. Recessed warm glowing LED perimeter ring
  const ledMat = new THREE.MeshStandardMaterial({
    color: mood.ledCore,
    emissive: mood.ledColor,
    emissiveIntensity: currentMoodKey === 'night' ? 1.15 : 0.0,
    roughness: 0.25
  });
  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.018, 0.014, 16, 72), ledMat);
  ledRing.position.z = -0.072;
  group.add(ledRing);

  // 5. Soft warm-white LED bounce light spilling onto the recessed barrel & wall (night only)
  const bounceLight = new THREE.PointLight(mood.ledColor, currentMoodKey === 'night' ? 0.55 : 0.0, 3.2, 2);
  bounceLight.position.set(0, 0, 0.24);
  group.add(bounceLight);

  let ledMultiplier = 1.0;
  const pointerTarget = { x: 0, y: 0 };
  const smoothParallax = { x: 0, y: 0 };
  const _winWorldPos = new THREE.Vector3();

  // Parallax strengths matching CircularWindow.jsx proportions (sky < clouds < mountains < mist < forest < foliage)
  const PARALLAX_STRENGTH = {
    sky: 0.012,
    clouds: 0.016,
    mountains: 0.026,
    mist: 0.032,
    forest: 0.044,
    foliage: 0.064
  };

  let cloudDriftX = 0;
  let mistDriftX = 0;
  let lastOffsetKeyPx = 999;
  let lastOffsetKeyPy = 999;
  let lastCloudDrift = 999;
  let lastMistDrift = 999;

  function applyParallaxOffsets(force = false) {
    const px = smoothParallax.x;
    const py = smoothParallax.y;
    if (
      !force &&
      Math.abs(px - lastOffsetKeyPx) < 0.00004 &&
      Math.abs(py - lastOffsetKeyPy) < 0.00004 &&
      Math.abs(cloudDriftX - lastCloudDrift) < 0.00004 &&
      Math.abs(mistDriftX - lastMistDrift) < 0.00004
    ) {
      return;
    }
    lastOffsetKeyPx = px;
    lastOffsetKeyPy = py;
    lastCloudDrift = cloudDriftX;
    lastMistDrift = mistDriftX;
    activeLayers.sky.offset.set(BASE_OFFSET + px * PARALLAX_STRENGTH.sky, BASE_OFFSET + py * PARALLAX_STRENGTH.sky);
    activeLayers.clouds.offset.set(
      THREE.MathUtils.clamp(BASE_OFFSET + px * PARALLAX_STRENGTH.clouds + cloudDriftX, 0.004, 0.156),
      BASE_OFFSET + py * PARALLAX_STRENGTH.clouds
    );
    activeLayers.mountains.offset.set(BASE_OFFSET + px * PARALLAX_STRENGTH.mountains, BASE_OFFSET + py * PARALLAX_STRENGTH.mountains);
    activeLayers.mist.offset.set(
      THREE.MathUtils.clamp(BASE_OFFSET + px * PARALLAX_STRENGTH.mist + mistDriftX, 0.004, 0.156),
      BASE_OFFSET + py * PARALLAX_STRENGTH.mist
    );
    forestMat.uniforms.uOffset.value.set(
      BASE_OFFSET + px * PARALLAX_STRENGTH.forest,
      BASE_OFFSET + py * PARALLAX_STRENGTH.forest
    );
    foliageMat.uniforms.uOffset.value.set(
      BASE_OFFSET + px * PARALLAX_STRENGTH.foliage,
      BASE_OFFSET + py * PARALLAX_STRENGTH.foliage
    );
  }

  return {
    group,
    ledMaterials: [ledMat],
    setPointerNDC(x, y) {
      pointerTarget.x = THREE.MathUtils.clamp(x, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(y, -1, 1);
    },
    setMood(moodKey) {
      const m = CIRCULAR_WINDOW_MOODS[moodKey];
      if (!m) return;
      currentMoodKey = moodKey;
      activeLayers = getMoodLayers(moodKey);
      skyMat.map = activeLayers.sky;
      cloudsMat.map = activeLayers.clouds;
      mountainsMat.map = activeLayers.mountains;
      mistMat.map = activeLayers.mist;
      forestMat.uniforms.uMap.value = activeLayers.forest;
      foliageMat.uniforms.uMap.value = activeLayers.foliage;
      skyMat.needsUpdate = true;
      cloudsMat.needsUpdate = true;
      mountainsMat.needsUpdate = true;
      mistMat.needsUpdate = true;
      ledMat.color.setHex(m.ledCore);
      ledMat.emissive.setHex(m.ledColor);
      bounceLight.color.setHex(m.ledColor);
      const activeMult = currentMoodKey === 'night' ? ledMultiplier : 0.0;
      ledMat.emissiveIntensity = 1.15 * activeMult;
      bounceLight.intensity = 0.55 * activeMult;
      applyParallaxOffsets(true);
    },
    setLedIntensity(multiplier) {
      ledMultiplier = multiplier;
      const activeMult = currentMoodKey === 'night' ? multiplier : 0.0;
      ledMat.emissiveIntensity = 1.15 * activeMult;
      bounceLight.intensity = 0.55 * activeMult;
    },
    update(elapsed, delta = 0.016, camera = null) {
      const dt = Math.min(delta, 0.05);
      const breath = 0.94 + 0.06 * Math.sin(elapsed * 1.4);
      const activeMult = currentMoodKey === 'night' ? ledMultiplier : 0.0;
      ledMat.emissiveIntensity = 1.15 * activeMult * breath;
      bounceLight.intensity = 0.55 * activeMult * breath;

      // Breeze / wind animations: drifting clouds, drifting valley mist, swaying forest & foliage
      cloudDriftX = Math.sin(elapsed * 0.24) * 0.028;
      mistDriftX = Math.sin(elapsed * 0.34 + 1.4) * 0.024;
      forestMat.uniforms.uTime.value = elapsed;
      foliageMat.uniforms.uTime.value = elapsed;

      // Combine spring-damped pointer parallax with 3D camera viewing angle
      let camX = 0;
      let camY = 0;
      if (camera) {
        group.getWorldPosition(_winWorldPos);
        camX = THREE.MathUtils.clamp((camera.position.z - _winWorldPos.z) / 3.8, -0.75, 0.75);
        camY = THREE.MathUtils.clamp((camera.position.y - _winWorldPos.y) / 2.2, -0.55, 0.55);
      }

      const targetX = THREE.MathUtils.clamp(pointerTarget.x * 0.6 + camX * 0.65, -1, 1);
      const targetY = THREE.MathUtils.clamp(pointerTarget.y * 0.6 + camY * 0.65, -1, 1);

      smoothParallax.x = THREE.MathUtils.damp(smoothParallax.x, targetX, 6.5, dt);
      smoothParallax.y = THREE.MathUtils.damp(smoothParallax.y, targetY, 6.5, dt);
      applyParallaxOffsets();
    }
  };
}
