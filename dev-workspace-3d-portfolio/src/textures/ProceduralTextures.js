import * as THREE from 'three';

export function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

export function createHardwoodTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#4e311f';
  ctx.fillRect(0, 0, 1024, 1024);

  const plankRows = 12;
  const plankH = 1024 / plankRows;

  for (let row = 0; row < plankRows; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 190 + ((row * 73) % 140);
    const cols = 4;
    const plankW = 1024 / cols;

    for (let col = -1; col <= cols; col++) {
      const x = col * plankW + offset - 256;
      const tone = ((row * 17 + col * 31) % 24) - 12;
      const r = 82 + tone;
      const g = 50 + Math.floor(tone * 0.7);
      const b = 30 + Math.floor(tone * 0.5);

      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, plankW - 2, plankH - 2);

      ctx.strokeStyle = 'rgba(28, 14, 7, 0.22)';
      ctx.lineWidth = 1;
      for (let gLine = 0; gLine < 14; gLine++) {
        const gy = y + (gLine + 0.5) * (plankH / 14);
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(
          x + plankW * 0.33,
          gy + Math.sin(row + gLine) * 3,
          x + plankW * 0.66,
          gy - Math.cos(col + gLine) * 3,
          x + plankW,
          gy
        );
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDeskWoodTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#784e2e');
  grad.addColorStop(0.5, '#8c5c38');
  grad.addColorStop(1, '#6f4628');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * 512;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(42, 22, 10, 0.24)' : 'rgba(165, 116, 74, 0.14)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y + Math.sin(i * 0.4) * 6, 700, y - Math.cos(i * 0.3) * 6, 1024, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWallTexture(baseHex = '#333438') {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);
  const hex = baseHex.replace('#', '');
  const baseR = parseInt(hex.slice(0, 2), 16);
  const baseG = parseInt(hex.slice(2, 4), 16);
  const baseB = parseInt(hex.slice(4, 6), 16);

  // Direct ImageData write replaces 16,000 fillRect + CSS string allocations (~20x faster)
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    d[i] = Math.min(255, Math.max(0, baseR + n));
    d[i + 1] = Math.min(255, Math.max(0, baseG + n));
    d[i + 2] = Math.min(255, Math.max(0, baseB + n));
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCharcoalWallTexture() {
  return createWallTexture('#333438');
}

export function createRugTexture() {
  const size = 512;
  const { canvas, ctx } = makeCanvas(size, size);

  // Direct ImageData weave replaces 45,000 fillRect + rgba() parses (~25x faster)
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    const rowJitter = (y % 2) * 5;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const weave = ((x >> 1) + (y & 1)) & 1 ? 6 : -6;
      const grain = (Math.random() - 0.5) * 34 + weave + rowJitter;
      const s = 114 + grain;
      d[idx] = Math.min(255, Math.max(0, s));
      d[idx + 1] = Math.min(255, Math.max(0, s));
      d[idx + 2] = Math.min(255, Math.max(0, s + 3));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createExteriorBackdropTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#ffd8a8');
  sky.addColorStop(0.45, '#fff0d6');
  sky.addColorStop(0.7, '#a5c68a');
  sky.addColorStop(1, '#4f6d3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 512;
    const y = 210 + Math.random() * 290;
    const r = 18 + Math.random() * 44;
    ctx.fillStyle = `rgba(${68 + Math.random() * 48}, ${104 + Math.random() * 52}, 48, 0.32)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMeshFabricTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#2a2d34';
  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      ctx.fillRect(x, y, 3, 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMonitorScreenTexture() {
  const { canvas, ctx } = makeCanvas(1600, 640);

  // Left half: Dark IDE Code Editor
  ctx.fillStyle = '#0f131a';
  ctx.fillRect(0, 0, 760, 640);

  ctx.fillStyle = '#161b24';
  ctx.fillRect(0, 0, 170, 640);
  ctx.fillStyle = '#1f2633';
  ctx.fillRect(0, 0, 760, 32);

  const syntaxColors = ['#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#c084fc', '#e2e8f0'];
  for (let line = 0; line < 26; line++) {
    const y = 52 + line * 21;
    if (line < 16) {
      ctx.fillStyle = line === 4 ? '#38bdf8' : '#64748b';
      ctx.fillRect(24 + (line % 3) * 10, y, 65 + ((line * 19) % 50), 6);
    }
    let x = 200 + ((line * 3) % 4) * 18;
    const tokens = 3 + (line % 4);
    for (let t = 0; t < tokens; t++) {
      const w = 28 + ((line * 13 + t * 29) % 85);
      ctx.fillStyle = syntaxColors[(line + t) % syntaxColors.length];
      ctx.fillRect(x, y, w, 7);
      x += w + 12;
      if (x > 720) break;
    }
  }

  // Right half: Twilight Mountain Peaks Wallpaper
  const sky = ctx.createLinearGradient(760, 0, 760, 640);
  sky.addColorStop(0, '#171c3a');
  sky.addColorStop(0.38, '#4a3568');
  sky.addColorStop(0.68, '#d97757');
  sky.addColorStop(1, '#1e2438');
  ctx.fillStyle = sky;
  ctx.fillRect(760, 0, 840, 640);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(780 + Math.random() * 800, 20 + Math.random() * 210, 2, 2);
  }

  ctx.fillStyle = '#2d2b4e';
  ctx.beginPath();
  ctx.moveTo(760, 480);
  ctx.lineTo(900, 310);
  ctx.lineTo(1050, 395);
  ctx.lineTo(1230, 260);
  ctx.lineTo(1410, 375);
  ctx.lineTo(1600, 290);
  ctx.lineTo(1600, 640);
  ctx.lineTo(760, 640);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#181c30';
  ctx.beginPath();
  ctx.moveTo(760, 560);
  ctx.lineTo(960, 370);
  ctx.lineTo(1140, 470);
  ctx.lineTo(1350, 330);
  ctx.lineTo(1540, 445);
  ctx.lineTo(1600, 420);
  ctx.lineTo(1600, 640);
  ctx.lineTo(760, 640);
  ctx.closePath();
  ctx.fill();

  // Bottom OS taskbar
  ctx.fillStyle = 'rgba(12, 14, 20, 0.88)';
  ctx.fillRect(0, 608, 1600, 32);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i === 1 ? '#38bdf8' : '#94a3b8';
    ctx.fillRect(720 + i * 26, 617, 14, 14);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMonitorPortalTexture() {
  const { canvas, ctx } = makeCanvas(800, 320);
  ctx.scale(0.5, 0.5);
  const bg = ctx.createRadialGradient(800, 280, 60, 800, 320, 920);
  bg.addColorStop(0, '#1a1c22');
  bg.addColorStop(0.55, '#121318');
  bg.addColorStop(1, '#0b0c10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1600, 640);

  // Subtle warm amber horizon glow matching the digital portfolio surface
  const amber = ctx.createRadialGradient(800, 640, 40, 800, 640, 580);
  amber.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
  amber.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
  ctx.fillStyle = amber;
  ctx.fillRect(0, 0, 1600, 640);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1600; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  for (let y = 0; y <= 640; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1600, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCodeSymbolTexture(bgColor = '#0c0d10', fgColor = '#f8fafc', glow = true) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 512);

  if (glow) {
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 24;
  }
  ctx.fillStyle = fgColor;
  ctx.font = '600 185px "Segoe UI", Inter, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('</>', 256, 268);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPolaroidTexture(variant = 0) {
  const { canvas, ctx } = makeCanvas(256, 300);
  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, 256, 300);

  const grad = ctx.createLinearGradient(18, 18, 18, 226);
  if (variant === 0) {
    grad.addColorStop(0, '#312e81');
    grad.addColorStop(0.6, '#f97316');
    grad.addColorStop(1, '#1e1b4b');
  } else {
    grad.addColorStop(0, '#0f766e');
    grad.addColorStop(0.6, '#f59e0b');
    grad.addColorStop(1, '#1c1917');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(18, 18, 220, 210);

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(variant === 0 ? 175 : 88, 92, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.moveTo(18, 228);
  ctx.lineTo(95, 138);
  ctx.lineTo(155, 186);
  ctx.lineTo(210, 145);
  ctx.lineTo(238, 228);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMacOSMonitorTexture(width = 3072, height = 1200) {
  // Draw in crisp logical Retina coordinates scaled cleanly to the full canvas resolution
  const logicalW = 1536;
  const logicalH = 600;
  const sx = width / logicalW;
  const sy = height / logicalH;

  const { canvas, ctx } = makeCanvas(width, height);
  ctx.scale(sx, sy);
  ctx.textBaseline = 'middle';

  // 1. Realistic macOS Daylight Coastal-Sage Wallpaper (clean light mode, harmonizes with room walls)
  const sky = ctx.createLinearGradient(0, 0, logicalW, logicalH);
  sky.addColorStop(0.0, '#9DBED8');
  sky.addColorStop(0.28, '#BED4E4');
  sky.addColorStop(0.56, '#DCE4E5');
  sky.addColorStop(0.82, '#E8E3D9');
  sky.addColorStop(1.0, '#C8D1C7');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, logicalW, logicalH);

  // Soft sunlit ivory atmospheric glow (right-center)
  const sunGlow = ctx.createRadialGradient(logicalW * 0.72, logicalH * 0.44, 24, logicalW * 0.72, logicalH * 0.44, 580);
  sunGlow.addColorStop(0.0, 'rgba(255, 250, 238, 0.78)');
  sunGlow.addColorStop(0.4, 'rgba(242, 232, 214, 0.42)');
  sunGlow.addColorStop(0.75, 'rgba(210, 222, 224, 0.14)');
  sunGlow.addColorStop(1.0, 'rgba(210, 222, 224, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, logicalW, logicalH);

  // Soft airy sky bloom (upper-left)
  const skyGlow = ctx.createRadialGradient(logicalW * 0.22, logicalH * 0.16, 12, logicalW * 0.22, logicalH * 0.16, 520);
  skyGlow.addColorStop(0.0, 'rgba(255, 255, 255, 0.48)');
  skyGlow.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = skyGlow;
  ctx.fillRect(0, 0, logicalW, logicalH);

  // Layered realistic daylight sage-slate mountain ridges
  const drawRidge = (pts, topCol, botCol, yTop) => {
    const grad = ctx.createLinearGradient(0, yTop, 0, logicalH);
    grad.addColorStop(0, topCol);
    grad.addColorStop(1, botCol);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, pts[0][1]);
    for (let i = 1; i < pts.length; i += 2) {
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    }
    ctx.lineTo(logicalW, logicalH);
    ctx.lineTo(0, logicalH);
    ctx.closePath();
    ctx.fill();
  };

  drawRidge(
    [[0, 290], [210, 215], [460, 265], [760, 195], [1040, 240], [1290, 182], [logicalW, 232]],
    'rgba(148, 173, 186, 0.68)',
    'rgba(116, 140, 152, 0.88)',
    182
  );
  drawRidge(
    [[0, 368], [260, 298], [560, 355], [870, 282], [1160, 344], [1380, 295], [logicalW, 338]],
    'rgba(108, 129, 134, 0.84)',
    'rgba(82, 101, 104, 0.94)',
    282
  );
  drawRidge(
    [[0, 446], [300, 392], [620, 438], [940, 386], [1240, 430], [1420, 396], [logicalW, 424]],
    'rgba(74, 89, 86, 0.92)',
    'rgba(52, 66, 62, 0.96)',
    386
  );

  // Subtle sunlit horizon mist line
  const shimmer = ctx.createLinearGradient(logicalW * 0.42, 0, logicalW * 0.92, 0);
  shimmer.addColorStop(0, 'rgba(255, 250, 240, 0)');
  shimmer.addColorStop(0.5, 'rgba(255, 252, 245, 0.45)');
  shimmer.addColorStop(1, 'rgba(255, 250, 240, 0)');
  ctx.fillStyle = shimmer;
  ctx.fillRect(logicalW * 0.42, 340, logicalW * 0.5, 2);

  // 2. Top macOS Light Frosted Menu Bar
  const barH = 30;
  ctx.fillStyle = 'rgba(248, 249, 251, 0.78)';
  ctx.fillRect(0, 0, logicalW, barH);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  ctx.fillRect(0, barH - 1, logicalW, 1);

  // Crisp Apple icon mark (dark ink for light menu bar)
  ctx.fillStyle = '#1D1D1F';
  ctx.beginPath();
  ctx.arc(22, 16.5, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(24.2, 9.2, 2.3, 1.3, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(248, 249, 251, 0.92)';
  ctx.beginPath();
  ctx.arc(26.6, 15.2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1D1D1F';
  ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('Finder', 42, 15.5);

  ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillStyle = 'rgba(29, 29, 31, 0.85)';
  const menuItems = ['File', 'Edit', 'View', 'Go', 'Window', 'Help'];
  let mx = 98;
  for (const label of menuItems) {
    ctx.fillText(label, mx, 15.5);
    mx += ctx.measureText(label).width + 20;
  }

  // Right status cluster (Wi-Fi, Battery, Search, Date/Time)
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(29, 29, 31, 0.9)';
  ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('Sun Dec 27   8:15 PM', logicalW - 18, 15.5);
  ctx.textAlign = 'left';

  // Search magnifier icon
  ctx.strokeStyle = 'rgba(29, 29, 31, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(logicalW - 168, 14.5, 4.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(logicalW - 165, 17.5);
  ctx.lineTo(logicalW - 161.5, 21);
  ctx.stroke();

  // Wi-Fi waves
  ctx.strokeStyle = 'rgba(29, 29, 31, 0.85)';
  ctx.lineWidth = 1.4;
  [8, 5.2, 2.6].forEach((r) => {
    ctx.beginPath();
    ctx.arc(logicalW - 196, 19.5, r, Math.PI * 1.22, Math.PI * 1.78);
    ctx.stroke();
  });

  // Battery pill
  ctx.strokeStyle = 'rgba(29, 29, 31, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(logicalW - 238, 10.5, 22, 10, 2.5);
  ctx.stroke();
  ctx.fillStyle = '#34C759';
  ctx.beginPath();
  ctx.roundRect(logicalW - 236, 12.3, 16, 6.4, 1.3);
  ctx.fill();
  ctx.fillStyle = 'rgba(29, 29, 31, 0.65)';
  ctx.fillRect(logicalW - 215.5, 13.5, 1.8, 4);

  // 3. Realistic Right-Side macOS Desktop Icons (Classic Blue Folders + White PDF)
  const drawMacFolder = (x, y, label, selected = false, hasPersonBadge = false) => {
    if (selected) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(x - 12, y - 8, 92, 92, 10);
      ctx.fill();
      ctx.stroke();
    }

    // Back tab
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#2B7FD6';
    ctx.beginPath();
    ctx.roundRect(x, y, 68, 50, 7);
    ctx.fill();
    ctx.fillRect(x, y - 4, 28, 14);
    ctx.beginPath();
    ctx.roundRect(x, y - 6, 29, 14, 5);
    ctx.fill();
    ctx.restore();

    // Inner sheet edge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
    ctx.beginPath();
    ctx.roundRect(x + 5, y + 7, 58, 9, 2);
    ctx.fill();

    // Classic macOS blue front plate
    const fGrad = ctx.createLinearGradient(0, y + 11, 0, y + 54);
    fGrad.addColorStop(0, '#78D2FA');
    fGrad.addColorStop(0.28, '#46A9F0');
    fGrad.addColorStop(1, '#1E73CE');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.roundRect(x - 2, y + 11, 72, 43, 8);
    ctx.fill();

    // Top specular rim
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.fillRect(x + 5, y + 12.2, 58, 1.2);

    if (hasPersonBadge) {
      ctx.fillStyle = 'rgba(13, 56, 108, 0.55)';
      ctx.beginPath();
      ctx.arc(x + 34, y + 27, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 34, y + 41, 8.5, Math.PI, 0, false);
      ctx.fill();
    }

    // Crisp label
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
    ctx.font = '600 12.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
    ctx.textAlign = 'center';
    if (selected) {
      const tw = ctx.measureText(label).width + 14;
      ctx.fillStyle = '#0A84FF';
      ctx.beginPath();
      ctx.roundRect(x + 34 - tw / 2, y + 59, tw, 19, 4);
      ctx.fill();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, x + 34, y + 68.5);
    ctx.restore();
    ctx.textAlign = 'left';
  };

  drawMacFolder(logicalW - 118, 66, 'Portfolio', true, false);
  drawMacFolder(logicalW - 118, 184, 'About Me', false, true);

  // Resume.pdf realistic document icon
  const px = logicalW - 108;
  const py = 298;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(px, py, 48, 62, 5);
  ctx.fill();
  ctx.restore();
  // Folded corner
  ctx.fillStyle = '#E5E7EB';
  ctx.beginPath();
  ctx.moveTo(px + 34, py);
  ctx.lineTo(px + 48, py + 14);
  ctx.lineTo(px + 34, py + 14);
  ctx.closePath();
  ctx.fill();
  // Preview document lines
  ctx.fillStyle = '#9CA3AF';
  ctx.fillRect(px + 8, py + 18, 28, 3);
  ctx.fillStyle = '#D1D5DB';
  ctx.fillRect(px + 8, py + 25, 32, 2.5);
  ctx.fillRect(px + 8, py + 31, 24, 2.5);
  // Crisp red PDF badge
  ctx.fillStyle = '#E53935';
  ctx.beginPath();
  ctx.roundRect(px + 6, py + 41, 36, 15, 3);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 9.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PDF', px + 24, py + 48.5);
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 4;
  ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('Resume.pdf', px + 24, py + 76);
  ctx.restore();
  ctx.textAlign = 'left';

  // 4. Crisp Authentic Light-Mode macOS Finder Window (Portfolio — Overview)
  const winX = 216;
  const winY = 64;
  const winW = 1044;
  const winH = 442;
  const titleH = 40;
  const sideW = 186;

  // Window shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 14);
  ctx.fill();
  ctx.restore();

  // Clip window contents
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 14);
  ctx.clip();

  // Main white Finder canvas
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(winX, winY, winW, winH);

  // Left frosted sidebar
  ctx.fillStyle = '#F3F4F6';
  ctx.fillRect(winX, winY, sideW, winH);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(winX + sideW, winY, 1, winH);

  // Titlebar (right area)
  ctx.fillStyle = '#F8F9FA';
  ctx.fillRect(winX + sideW + 1, winY, winW - sideW - 1, titleH);
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(winX + sideW + 1, winY + titleH, winW - sideW - 1, 1);

  // Authentic macOS Traffic Lights
  const lights = ['#FF5F57', '#FEBC2E', '#28C840'];
  lights.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(winX + 22 + i * 20, winY + 20, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Titlebar back/forward arrows & title
  ctx.strokeStyle = '#9CA3AF';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(winX + sideW + 24, winY + 15);
  ctx.lineTo(winX + sideW + 18, winY + 20);
  ctx.lineTo(winX + sideW + 24, winY + 25);
  ctx.stroke();

  ctx.fillStyle = '#1D1D1F';
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('Portfolio — Overview', winX + sideW + 42, winY + 20);

  ctx.fillStyle = '#6E6E73';
  ctx.font = '500 12px "SF Mono", ui-monospace, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.fillText('Finder  ·  Interactive', winX + winW - 22, winY + 20);
  ctx.textAlign = 'left';

  // Sidebar sections
  ctx.fillStyle = '#8E8E93';
  ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('PORTFOLIO', winX + 18, winY + 62);

  // Active item: Overview
  ctx.fillStyle = 'rgba(0, 122, 255, 0.14)';
  ctx.beginPath();
  ctx.roundRect(winX + 10, winY + 76, sideW - 20, 30, 7);
  ctx.fill();
  ctx.fillStyle = '#007AFF';
  ctx.beginPath();
  ctx.roundRect(winX + 20, winY + 84, 15, 13, 3);
  ctx.fill();
  ctx.fillStyle = '#0A5FD1';
  ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('Overview', winX + 43, winY + 91);

  // About Me item
  ctx.fillStyle = '#6E6E73';
  ctx.beginPath();
  ctx.arc(winX + 27.5, winY + 123, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1D1D1F';
  ctx.font = '500 13px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('About Me', winX + 43, winY + 124);

  // Links section
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(winX + 16, winY + 156, sideW - 32, 1);
  ctx.fillStyle = '#8E8E93';
  ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('LINKS', winX + 18, winY + 176);

  const sideLinks = [
    ['GitHub', '#24292F'],
    ['LinkedIn', '#0A66C2'],
    ['Email', '#007AFF'],
    ['Resume.pdf', '#E53935']
  ];
  sideLinks.forEach(([name, col], idx) => {
    const ly = winY + 202 + idx * 30;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(winX + 20, ly - 6, 12, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#374151';
    ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
    ctx.fillText(name, winX + 41, ly);
  });

  // Main Content Area: Profile Hero Card
  const cx = winX + sideW + 28;
  const cw = winW - sideW - 56;
  const heroY = winY + titleH + 22;

  const heroGrad = ctx.createLinearGradient(cx, heroY, cx + cw, heroY + 126);
  heroGrad.addColorStop(0, '#F5F7FA');
  heroGrad.addColorStop(1, '#EEF2F7');
  ctx.fillStyle = heroGrad;
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(cx, heroY, cw, 128, 12);
  ctx.fill();
  ctx.stroke();

  // Avatar badge
  const avGrad = ctx.createLinearGradient(cx + 22, heroY + 22, cx + 98, heroY + 98);
  avGrad.addColorStop(0, '#1D4ED8');
  avGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = avGrad;
  ctx.beginPath();
  ctx.roundRect(cx + 22, heroY + 24, 78, 78, 18);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SS', cx + 61, heroY + 64);
  ctx.textAlign = 'left';

  // Text copy
  ctx.fillStyle = '#007AFF';
  ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('HELLO, I\'M', cx + 120, heroY + 30);

  ctx.fillStyle = '#111827';
  ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, sans-serif';
  ctx.fillText('Sanaulla S', cx + 120, heroY + 56);

  ctx.fillStyle = '#0A66C2';
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Front-End Developer', cx + cw - 24, heroY + 56);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#4B5563';
  ctx.font = '400 13.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('Building fast, accessible and user-friendly web experiences with React.js, Next.js, and TypeScript.', cx + 120, heroY + 84);

  // Action pill button
  ctx.fillStyle = '#007AFF';
  ctx.beginPath();
  ctx.roundRect(cx + 120, heroY + 98, 146, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Read About Me  →', cx + 193, heroY + 109.5);
  ctx.textAlign = 'left';

  // What I Do section
  const widY = heroY + 150;
  ctx.fillStyle = '#6E6E73';
  ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
  ctx.fillText('WHAT I DO', cx, widY);

  const skills = [
    'Responsive UI development',
    'REST API and CMS integration',
    'Performance optimization',
    'State management and testing'
  ];
  const cardGap = 14;
  const halfW = (cw - cardGap) / 2;
  skills.forEach((txt, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sxCard = cx + col * (halfW + cardGap);
    const syCard = widY + 16 + row * 48;
    ctx.fillStyle = '#F9FAFB';
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(sxCard, syCard, halfW, 38, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#007AFF';
    ctx.beginPath();
    ctx.arc(sxCard + 18, syCard + 19, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sxCard + 14.8, syCard + 19);
    ctx.lineTo(sxCard + 17.2, syCard + 21.4);
    ctx.lineTo(sxCard + 21.5, syCard + 16.6);
    ctx.stroke();

    ctx.fillStyle = '#1F2937';
    ctx.font = '500 13px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
    ctx.fillText(txt, sxCard + 33, syCard + 19);
  });

  // Key Highlights / Stats Row
  const statsY = widY + 126;
  const stats = [
    ['1+', 'Year of experience'],
    ['3', 'Company projects'],
    ['95', 'Lighthouse score'],
    ['100+', 'REST APIs integrated']
  ];
  const statW = (cw - 3 * 12) / 4;
  stats.forEach(([val, lbl], i) => {
    const bx = cx + i * (statW + 12);
    ctx.fillStyle = '#F9FAFB';
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(bx, statsY, statW, 74, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#007AFF';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, sans-serif';
    ctx.fillText(val, bx + 16, statsY + 28);
    ctx.fillStyle = '#4B5563';
    ctx.font = '500 12px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif';
    ctx.fillText(lbl, bx + 16, statsY + 54);
  });

  ctx.restore(); // end window clip

  // Subtle crisp border around window
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(winX, winY, winW, winH, 14);
  ctx.stroke();

  // 5. Realistic Frosted Glass macOS Dock
  const dockIcons = [
    { bg: '#2C8DF4', label: 'F', text: '#FFFFFF', dot: true },
    { bg: '#1E293B', label: '⌘', text: '#38BDF8', dot: false },
    { bg: '#34C759', label: '●', text: '#FFFFFF', dot: false },
    { bg: '#24292F', label: 'GH', text: '#FFFFFF', dot: false },
    { bg: '#0A66C2', label: 'in', text: '#FFFFFF', dot: false },
    { bg: '#007AFF', label: '✉', text: '#FFFFFF', dot: false },
    { bg: '#F8FAFC', label: 'PDF', text: '#E53935', dot: false }
  ];
  const iconSz = 42;
  const iconGap = 11;
  const dockPadX = 14;
  const dockW = dockIcons.length * iconSz + (dockIcons.length - 1) * iconGap + dockPadX * 2;
  const dockH = 60;
  const dockX = (logicalW - dockW) / 2;
  const dockY = logicalH - 72;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(dockX, dockY, dockW, dockH, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  dockIcons.forEach((ic, idx) => {
    const ix = dockX + dockPadX + idx * (iconSz + iconGap);
    const iy = dockY + 8;
    ctx.fillStyle = ic.bg;
    ctx.beginPath();
    ctx.roundRect(ix, iy, iconSz, iconSz, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.roundRect(ix + 1, iy + 1, iconSz - 2, iconSz * 0.42, 9);
    ctx.fill();
    ctx.fillStyle = ic.text;
    ctx.font = ic.label.length > 2
      ? '700 12px -apple-system, BlinkMacSystemFont, Inter, sans-serif'
      : '700 17px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ic.label, ix + iconSz / 2, iy + iconSz / 2 + 1);
    if (ic.dot) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(ix + iconSz / 2, dockY + dockH - 4.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.textAlign = 'left';

  // Very subtle glass screen sheen (keeps text super crisp!)
  const sheen = ctx.createLinearGradient(0, 0, logicalW * 0.45, logicalH * 0.55);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.01)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, logicalW, logicalH);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
