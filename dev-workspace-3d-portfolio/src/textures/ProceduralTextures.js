import * as THREE from 'three';

function makeCanvas(width, height) {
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

      // Subtle wood grain lines
      ctx.strokeStyle = `rgba(28, 14, 7, 0.22)`;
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

export function createCharcoalWallTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#333438';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 45 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgba(${v},${v},${v + 2},0.35)`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#6f7175';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 45000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 82 + Math.floor(Math.random() * 78);
    ctx.fillStyle = `rgba(${shade},${shade},${shade + 3},0.42)`;
    ctx.fillRect(x, y, 2 + Math.random() * 2, 1.5);
  }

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

  // Soft sunlit foliage silhouettes outside the window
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

  // Activity bar & file tree
  ctx.fillStyle = '#161b24';
  ctx.fillRect(0, 0, 170, 640);
  ctx.fillStyle = '#1f2633';
  ctx.fillRect(0, 0, 760, 32);

  const syntaxColors = ['#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#c084fc', '#e2e8f0'];
  for (let line = 0; line < 26; line++) {
    const y = 52 + line * 21;
    // Sidebar items
    if (line < 16) {
      ctx.fillStyle = line === 4 ? '#38bdf8' : '#64748b';
      ctx.fillRect(24 + (line % 3) * 10, y, 65 + ((line * 19) % 50), 6);
    }
    // Code tokens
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

  // Stars
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 60; i++) {
    const sx = 780 + Math.random() * 800;
    const sy = 20 + Math.random() * 210;
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Distant mountain ridge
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

  // Foreground snow-capped peaks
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

  // Warm snow highlights
  ctx.fillStyle = 'rgba(255, 214, 184, 0.55)';
  ctx.beginPath();
  ctx.moveTo(1230, 260);
  ctx.lineTo(1285, 312);
  ctx.lineTo(1245, 305);
  ctx.lineTo(1210, 325);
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

  // Minimal mountain / sun silhouette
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
