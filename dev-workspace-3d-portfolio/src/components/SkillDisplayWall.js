import * as THREE from 'three';
import { ROOM } from '../config/constants.js';
import { SKILL_CATEGORIES } from '../config/skillsData.js';
import { makeCanvas } from '../textures/ProceduralTextures.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createSkillDisplayWall() {
  const group = new THREE.Group();
  group.name = 'SkillDisplayWall';
  // Mounted cleanly on the right wall where the bookshelf was removed
  group.position.set(ROOM.rightWallX - 0.03, 1.44, -0.35);
  group.rotation.y = -Math.PI / 2;

  const panelW = 2.75;
  const panelH = 1.46;

  const ledMaterials = [];
  let activeCatIndex = 0;
  let hoveredTabIndex = -1;
  let hoveredTileIndex = -1;
  let selectedTileIndex = -1;
  let revealProgress = 1.0;
  let isPowered = true;

  // Architectural recessed surround
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.55, metalness: 0.35 });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.08, panelH + 0.08, 0.04), frameMat);
  backing.castShadow = true;
  backing.receiveShadow = true;
  group.add(backing);

  // Warm top & bottom architectural cove LED strips
  const coveLedMat = new THREE.MeshStandardMaterial({
    color: 0xffd5a6,
    emissive: 0xff9e3d,
    emissiveIntensity: 1.55
  });
  ledMaterials.push(coveLedMat);

  const topStrip = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.04, 0.014, 0.016), coveLedMat);
  topStrip.position.set(0, panelH / 2 + 0.036, 0.022);
  const botStrip = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.04, 0.014, 0.016), coveLedMat);
  botStrip.position.set(0, -panelH / 2 - 0.036, 0.022);
  group.add(topStrip, botStrip);

  // Subtle architectural bounce light
  const wallAccentLight = new THREE.PointLight(0xffae52, 0.95, 2.8, 2);
  wallAccentLight.position.set(0, 0.05, 0.45);
  group.add(wallAccentLight);

  // High-resolution interactive display canvas (1600 x 850)
  const { canvas, ctx } = makeCanvas(1600, 850);
  const displayTex = new THREE.CanvasTexture(canvas);
  displayTex.colorSpace = THREE.SRGBColorSpace;
  displayTex.anisotropy = 8;

  const displayMat = new THREE.MeshStandardMaterial({
    map: displayTex,
    emissiveMap: displayTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.92,
    roughness: 0.32,
    metalness: 0.08
  });

  const displayMesh = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), displayMat);
  displayMesh.name = 'SkillWallInteractiveSurface';
  displayMesh.position.z = 0.022;
  group.add(displayMesh);

  // Layout hit-test rects in canvas pixel space (1600 x 850)
  const tabRects = [];
  const tileRects = [];

  function drawDisplay() {
    ctx.clearRect(0, 0, 1600, 850);

    // Charcoal brushed studio backdrop
    const bg = ctx.createLinearGradient(0, 0, 1600, 850);
    bg.addColorStop(0, '#14161b');
    bg.addColorStop(0.55, '#191c22');
    bg.addColorStop(1, '#121419');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1600, 850);

    if (!isPowered) {
      displayTex.needsUpdate = true;
      return;
    }

    // Subtle warm top glow wash
    const topGlow = ctx.createLinearGradient(0, 0, 0, 140);
    topGlow.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
    topGlow.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, 1600, 140);

    // Left Exhibition Header & Category Tabs (x: 48 .. 1080)
    ctx.fillStyle = '#f59e0b';
    ctx.font = '600 18px "Segoe UI", Inter, sans-serif';
    ctx.fillText('TECHNICAL ARCHITECTURE  ·  INTERACTIVE EXHIBITION', 52, 62);

    tabRects.length = 0;
    const tabY = 88;
    const tabH = 54;
    const tabGap = 14;
    const tabStartX = 52;
    const tabTotalW = 1018;
    const tabW = (tabTotalW - tabGap * (SKILL_CATEGORIES.length - 1)) / SKILL_CATEGORIES.length;

    SKILL_CATEGORIES.forEach((cat, idx) => {
      const tx = tabStartX + idx * (tabW + tabGap);
      tabRects.push({ x: tx, y: tabY, w: tabW, h: tabH, index: idx });

      const tabAlpha = THREE.MathUtils.clamp((revealProgress - idx * 0.08) / 0.25, 0, 1);
      ctx.save();
      ctx.globalAlpha = tabAlpha;

      const isActive = idx === activeCatIndex;
      const isHovered = idx === hoveredTabIndex;

      roundRect(ctx, tx, tabY, tabW, tabH, 10);
      ctx.fillStyle = isActive
        ? 'rgba(245, 158, 11, 0.2)'
        : isHovered
          ? 'rgba(255, 255, 255, 0.09)'
          : 'rgba(255, 255, 255, 0.035)';
      ctx.fill();
      ctx.lineWidth = isActive ? 2 : 1;
      ctx.strokeStyle = isActive
        ? '#f59e0b'
        : isHovered
          ? 'rgba(251, 191, 36, 0.55)'
          : 'rgba(255, 255, 255, 0.1)';
      ctx.stroke();

      ctx.fillStyle = isActive ? '#fde68a' : isHovered ? '#ffffff' : '#cbd5e1';
      ctx.font = `${isActive ? '600' : '500'} 21px "Segoe UI", Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cat.shortLabel, tx + tabW / 2, tabY + tabH / 2 + 1);
      ctx.restore();
    });

    // Active Category Title & Subtitle
    const activeCat = SKILL_CATEGORIES[activeCatIndex];
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 32px "Segoe UI", Inter, sans-serif';
    ctx.fillText(activeCat.label, 52, 200);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 19px "Segoe UI", Inter, sans-serif';
    ctx.fillText(activeCat.summary, 52, 232);

    // 3 x 2 Technology Cards Grid
    tileRects.length = 0;
    const cols = 3;
    const tileGapX = 22;
    const tileGapY = 22;
    const gridStartX = 52;
    const gridStartY = 266;
    const tileW = (1018 - tileGapX * (cols - 1)) / cols;
    const tileH = 248;

    activeCat.items.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = gridStartX + col * (tileW + tileGapX);
      const y = gridStartY + row * (tileH + tileGapY);
      tileRects.push({ x, y, w: tileW, h: tileH, index: idx });

      const itemAlpha = THREE.MathUtils.clamp((revealProgress - 0.18 - idx * 0.06) / 0.25, 0, 1);
      ctx.save();
      ctx.globalAlpha = itemAlpha;

      const isHovered = idx === hoveredTileIndex;
      const isSelected = idx === selectedTileIndex;

      roundRect(ctx, x, y, tileW, tileH, 16);
      ctx.fillStyle = isSelected
        ? 'rgba(245, 158, 11, 0.12)'
        : isHovered
          ? 'rgba(255, 255, 255, 0.07)'
          : 'rgba(255, 255, 255, 0.032)';
      ctx.fill();
      ctx.lineWidth = isSelected || isHovered ? 2 : 1;
      ctx.strokeStyle = isSelected
        ? '#f59e0b'
        : isHovered
          ? 'rgba(245, 158, 11, 0.65)'
          : 'rgba(255, 255, 255, 0.09)';
      ctx.stroke();

      // Badge emblem
      roundRect(ctx, x + 22, y + 24, 64, 64, 14);
      ctx.fillStyle = 'rgba(15, 17, 22, 0.9)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = item.color;
      ctx.stroke();

      ctx.fillStyle = item.color;
      ctx.font = '700 24px "Segoe UI", Inter, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.badge, x + 54, y + 57);

      // Skill Name & Percent
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 25px "Segoe UI", Inter, sans-serif';
      ctx.fillText(item.name, x + 104, y + 58);

      ctx.fillStyle = '#fbbf24';
      ctx.font = '600 18px "Segoe UI", Inter, monospace';
      ctx.fillText(`${item.level}%`, x + 104, y + 84);

      // Description (wrapped cleanly to 2-3 lines)
      ctx.fillStyle = '#9ca3af';
      ctx.font = '400 17px "Segoe UI", Inter, sans-serif';
      const words = item.desc.split(' ');
      let line = '';
      let ly = y + 132;
      const maxW = tileW - 44;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW) {
          ctx.fillText(line, x + 22, ly);
          line = word;
          ly += 25;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, x + 22, ly);

      // Mini progress bar at bottom of tile
      const barY = y + tileH - 28;
      roundRect(ctx, x + 22, barY, tileW - 44, 6, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fill();
      roundRect(ctx, x + 22, barY, ((tileW - 44) * item.level * itemAlpha) / 100, 6, 3);
      ctx.fillStyle = isSelected || isHovered ? '#f59e0b' : item.color;
      ctx.fill();

      ctx.restore();
    });

    // Right Panel: "My Proficiency" Card (x: 1110 .. 1548)
    const cardX = 1110;
    const cardY = 88;
    const cardW = 438;
    const cardH = 696;
    roundRect(ctx, cardX, cardY, cardW, cardH, 18);
    ctx.fillStyle = 'rgba(13, 15, 20, 0.72)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 28px "Segoe UI", Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('My Proficiency', cardX + 32, cardY + 62);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '400 17px "Segoe UI", Inter, sans-serif';
    ctx.fillText(activeCat.label, cardX + 32, cardY + 92);

    activeCat.proficiencies.forEach((metric, idx) => {
      const my = cardY + 162 + idx * 96;
      const mAlpha = THREE.MathUtils.clamp((revealProgress - 0.25 - idx * 0.07) / 0.28, 0, 1);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 21px "Segoe UI", Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(metric.name, cardX + 32, my);

      ctx.fillStyle = '#fbbf24';
      ctx.font = '600 20px "Segoe UI", Inter, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(metric.value * mAlpha)}%`, cardX + cardW - 32, my);

      // Track
      const trackW = cardW - 64;
      roundRect(ctx, cardX + 32, my + 18, trackW, 12, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fill();

      // Glowing amber fill
      const fillW = Math.max(8, (trackW * metric.value * mAlpha) / 100);
      const barGrad = ctx.createLinearGradient(cardX + 32, 0, cardX + 32 + fillW, 0);
      barGrad.addColorStop(0, '#d97706');
      barGrad.addColorStop(1, '#fbbf24');
      roundRect(ctx, cardX + 32, my + 18, fillW, 12, 6);
      ctx.fillStyle = barGrad;
      ctx.fill();
    });

    // Subtle footer hint inside proficiency card
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '400 16px "Segoe UI", Inter, sans-serif';
    ctx.fillText('Hover or click any category or skill tile', cardX + 32, cardY + cardH - 36);

    displayTex.needsUpdate = true;
  }

  function uvToCanvas(uv) {
    return {
      x: uv.x * 1600,
      y: (1 - uv.y) * 850
    };
  }

  function hitTestUV(uv) {
    if (!uv || !isPowered) return null;
    const { x, y } = uvToCanvas(uv);

    for (const r of tabRects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return { type: 'tab', index: r.index, category: SKILL_CATEGORIES[r.index] };
      }
    }
    for (const r of tileRects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        const category = SKILL_CATEGORIES[activeCatIndex];
        return { type: 'tile', index: r.index, category, item: category.items[r.index] };
      }
    }
    return null;
  }

  drawDisplay();

  return {
    group,
    displayMesh,
    ledMaterials,
    getActiveCategory() {
      return SKILL_CATEGORIES[activeCatIndex];
    },
    setActiveCategory(index) {
      const clamped = THREE.MathUtils.clamp(index, 0, SKILL_CATEGORIES.length - 1);
      if (clamped !== activeCatIndex || selectedTileIndex !== -1) {
        activeCatIndex = clamped;
        selectedTileIndex = -1;
        drawDisplay();
      }
      return SKILL_CATEGORIES[activeCatIndex];
    },
    setRevealProgress(val) {
      const next = THREE.MathUtils.clamp(val, 0, 1);
      if (Math.abs(next - revealProgress) > 0.004) {
        revealProgress = next;
        displayMat.emissiveIntensity = isPowered ? 0.35 + 0.6 * revealProgress : 0.0;
        wallAccentLight.intensity = isPowered ? 0.3 + 0.7 * revealProgress : 0.0;
        drawDisplay();
      }
    },
    handleHoverUV(uv) {
      const hit = hitTestUV(uv);
      const nextTab = hit && hit.type === 'tab' ? hit.index : -1;
      const nextTile = hit && hit.type === 'tile' ? hit.index : -1;
      if (nextTab !== hoveredTabIndex || nextTile !== hoveredTileIndex) {
        hoveredTabIndex = nextTab;
        hoveredTileIndex = nextTile;
        drawDisplay();
      }
      return hit;
    },
    clearHover() {
      if (hoveredTabIndex !== -1 || hoveredTileIndex !== -1) {
        hoveredTabIndex = -1;
        hoveredTileIndex = -1;
        drawDisplay();
      }
    },
    handleClickUV(uv) {
      const hit = hitTestUV(uv);
      if (!hit) return null;
      if (hit.type === 'tab') {
        activeCatIndex = hit.index;
        selectedTileIndex = -1;
        drawDisplay();
        return { type: 'tab', category: SKILL_CATEGORIES[activeCatIndex] };
      }
      if (hit.type === 'tile') {
        selectedTileIndex = hit.index;
        drawDisplay();
        return { type: 'tile', category: hit.category, item: hit.item };
      }
      return null;
    },
    setPower(on) {
      isPowered = on;
      displayMat.emissiveIntensity = on ? 0.92 : 0.0;
      wallAccentLight.intensity = on ? 0.95 : 0.0;
      coveLedMat.emissiveIntensity = on ? 1.55 : 0.0;
      drawDisplay();
    }
  };
}
