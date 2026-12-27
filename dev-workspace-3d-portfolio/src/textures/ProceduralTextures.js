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
  const { canvas, ctx } = makeCanvas(1600, 640);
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

export function createMacOSMonitorTexture(width = 1024, height = 640) {
  const { canvas, ctx } = makeCanvas(width, height);
  const scaleX = width / 1024;
  const rightEdge = width;

  // Warm Pastel macOS wallpaper gradient (Deep Plum -> Soft Lavender -> Peach)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#231934');
  bg.addColorStop(0.42, '#3E2B57');
  bg.addColorStop(0.78, '#9A75BA');
  bg.addColorStop(1, '#231934');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft radial pastel glows
  const glow1 = ctx.createRadialGradient(180 * scaleX, 110, 10, 180 * scaleX, 110, 420 * scaleX);
  glow1.addColorStop(0, 'rgba(251, 206, 190, 0.5)');
  glow1.addColorStop(1, 'rgba(251, 206, 190, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(860 * scaleX, 130, 10, 860 * scaleX, 130, 400 * scaleX);
  glow2.addColorStop(0, 'rgba(215, 184, 236, 0.58)');
  glow2.addColorStop(1, 'rgba(215, 184, 236, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // Layered pastel aurora waves
  const drawWave = (yStart, yEnd, cp1x, cp1y, cp2x, cp2y, colorA, colorB) => {
    const grad = ctx.createLinearGradient(0, yStart - 60, width, yEnd);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, yStart);
    ctx.bezierCurveTo(cp1x * scaleX, cp1y, cp2x * scaleX, cp2y, width, yEnd);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
  };

  drawWave(250, 170, 280, 130, 660, 340, 'rgba(251, 206, 190, 0.36)', 'rgba(154, 117, 186, 0.38)');
  drawWave(355, 275, 260, 260, 680, 460, 'rgba(59, 42, 84, 0.72)', 'rgba(235, 208, 216, 0.44)');
  drawWave(460, 400, 300, 390, 720, 560, 'rgba(35, 25, 52, 0.9)', 'rgba(108, 78, 142, 0.78)');

  // Top macOS Menu Bar
  ctx.fillStyle = 'rgba(35, 25, 52, 0.76)';
  ctx.fillRect(0, 0, width, 34);
  ctx.fillStyle = 'rgba(215, 184, 236, 0.25)';
  ctx.fillRect(0, 33, width, 1);

  ctx.fillStyle = '#FDF2F0';
  ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Finder', 46, 22);
  ctx.font = '500 14px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillStyle = 'rgba(241, 219, 247, 0.85)';
  ctx.fillText('File   Edit   View   Go   Window   Help', 112, 22);
  ctx.fillStyle = '#FDF2F0';
  ctx.textAlign = 'right';
  ctx.fillText('Portfolio OS  ·  Click to open', rightEdge - 20, 22);
  ctx.textAlign = 'left';

  // Apple-inspired minimal dot mark
  ctx.fillStyle = '#FDF2F0';
  ctx.beginPath();
  ctx.arc(24, 18, 6, 0, Math.PI * 2);
  ctx.fill();

  // Desktop Folder Icons on Right Side
  const drawFolder = (x, y, label, highlighted = false) => {
    if (highlighted) {
      ctx.fillStyle = 'rgba(253, 242, 240, 0.18)';
      ctx.strokeStyle = 'rgba(215, 184, 236, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x - 14, y - 10, 104, 102, 12);
      ctx.fill();
      ctx.stroke();
    }
    // Back tab
    ctx.fillStyle = '#9A75BA';
    ctx.beginPath();
    ctx.roundRect(x, y, 76, 56, 8);
    ctx.fill();
    // Paper strip
    ctx.fillStyle = 'rgba(253, 242, 240, 0.78)';
    ctx.fillRect(x + 8, y + 7, 60, 10);
    // Front face
    const fGrad = ctx.createLinearGradient(0, y + 12, 0, y + 62);
    fGrad.addColorStop(0, '#F1DBF7');
    fGrad.addColorStop(0.35, '#D7B8EC');
    fGrad.addColorStop(1, '#9A75BA');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.roundRect(x - 2, y + 12, 80, 50, 9);
    ctx.fill();
    // Label
    ctx.fillStyle = '#FDF2F0';
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 38, y + 81);
    ctx.textAlign = 'left';
  };

  const folderX = rightEdge - 126;
  drawFolder(folderX, 72, 'Portfolio', true);
  drawFolder(folderX, 198, 'About Me', false);

  // Resume.pdf icon
  const rx = rightEdge - 114;
  const ry = 324;
  ctx.fillStyle = '#FDF2F0';
  ctx.beginPath();
  ctx.roundRect(rx, ry, 52, 66, 6);
  ctx.fill();
  ctx.fillStyle = '#EBD0D8';
  ctx.fillRect(rx + 10, ry + 18, 32, 4);
  ctx.fillStyle = '#D7B8EC';
  ctx.fillRect(rx + 10, ry + 28, 24, 4);
  ctx.fillStyle = '#9A75BA';
  ctx.beginPath();
  ctx.roundRect(rx + 8, ry + 42, 36, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#FDF2F0';
  ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PDF', rx + 26, ry + 54);
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Resume.pdf', rx + 26, ry + 86);
  ctx.textAlign = 'left';

  // "Click to open →" pill pointing to Portfolio folder
  const pillX = folderX - 206;
  ctx.fillStyle = 'rgba(35, 25, 52, 0.86)';
  ctx.strokeStyle = 'rgba(215, 184, 236, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pillX, 92, 178, 38, 19);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FDF2F0';
  ctx.font = '600 15px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click to open  →', pillX + 89, 117);
  ctx.textAlign = 'left';

  // Subtle Finder Preview Card (wider on ultrawide, identical layout)
  const cardW = width > 1200 ? 640 : 470;
  const cardX = width > 1200 ? Math.round((width - 200 - cardW) / 2) : 108;
  ctx.fillStyle = 'rgba(253, 242, 240, 0.14)';
  ctx.strokeStyle = 'rgba(241, 219, 247, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cardX, 172, cardW, 260, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FF5F57';
  ctx.beginPath();
  ctx.arc(cardX + 26, 198, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FEBC2E';
  ctx.beginPath();
  ctx.arc(cardX + 48, 198, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#28C840';
  ctx.beginPath();
  ctx.arc(cardX + 70, 198, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(253, 242, 240, 0.92)';
  ctx.font = 'bold 26px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Sanaulla S', cardX + 28, 266);
  ctx.fillStyle = '#FBCEBE';
  ctx.font = '600 16px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Front-End Developer · macOS Portfolio', cardX + 28, 296);
  ctx.fillStyle = 'rgba(241, 219, 247, 0.85)';
  ctx.font = '500 15px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Interactive Finder, About Me & Resume', cardX + 28, 336);
  ctx.fillStyle = 'rgba(215, 184, 236, 0.9)';
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText('Click this monitor to launch interactive view', cardX + 28, 392);

  // Frosted Bottom macOS Dock
  const dockW = 412;
  const dockH = 60;
  const dockX = (width - dockW) / 2;
  const dockY = height - 78;
  ctx.fillStyle = 'rgba(241, 219, 247, 0.24)';
  ctx.strokeStyle = 'rgba(241, 219, 247, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(dockX, dockY, dockW, dockH, 20);
  ctx.fill();
  ctx.stroke();

  const dockColors = ['#B490D2', '#F1DBF7', '#3A2B52', '#9A75BA', '#FBCEBE', '#FDF2F0'];
  dockColors.forEach((col, i) => {
    const ix = dockX + 22 + i * 62;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(ix, dockY + 10, 40, 40, 10);
    ctx.fill();
  });

  // Subtle glass reflection sheen
  const sheen = ctx.createLinearGradient(0, 0, width * 0.55, height * 0.65);
  sheen.addColorStop(0, 'rgba(253, 242, 240, 0.14)');
  sheen.addColorStop(0.5, 'rgba(241, 219, 247, 0.02)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
