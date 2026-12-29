import * as CANNON from 'cannon-es';
import { CLOCK_MODES, LIGHTING_PRESETS, SCENE_LAYOUT } from '../constants/sceneConfig.js';
import { createTriptychPanelCanvases } from '../utils/proceduralTextures.js';

/**
 * Software-accelerated HiDPI 3D-projected Canvas + cannon-es rigid-body fallback engine.
 * Activates automatically whenever WebGL is blocked or unavailable.
 */
export function createCanvas3DFallbackEngine({
  container,
  audio,
  initialMode = CLOCK_MODES.LIVE,
  initialLighting = 'gallery',
  onDetachedCountChange,
  onTimeStringChange,
}) {
  const canvas = document.createElement('canvas');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  container.innerHTML = '';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const triptychCanvases = createTriptychPanelCanvases();

  let lightingId = initialLighting;
  let clockMode = initialMode;

  const camState = {
    yaw: SCENE_LAYOUT.camera.defaultYaw,
    pitch: SCENE_LAYOUT.camera.defaultPitch,
    distance: SCENE_LAYOUT.camera.defaultDistance,
    targetYaw: SCENE_LAYOUT.camera.defaultYaw,
    targetPitch: SCENE_LAYOUT.camera.defaultPitch,
    targetDistance: SCENE_LAYOUT.camera.defaultDistance,
    targetX: SCENE_LAYOUT.camera.targetX,
    targetY: SCENE_LAYOUT.camera.targetY,
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  // ---------------- Physics World ----------------
  const world = new CANNON.World();
  world.gravity.set(0, -9.81, 0);
  world.broadphase = new CANNON.SAPBroadphase(world);

  const defaultMat = new CANNON.Material('default');
  const wallMat = new CANNON.Material('wall');
  world.addContactMaterial(new CANNON.ContactMaterial(defaultMat, wallMat, { friction: 0.45, restitution: 0.28 }));

  function addPlane(pos, axis, angle) {
    const b = new CANNON.Body({ mass: 0, material: wallMat });
    b.addShape(new CANNON.Plane());
    b.position.set(pos[0], pos[1], pos[2]);
    if (axis) b.quaternion.setFromAxisAngle(new CANNON.Vec3(...axis), angle);
    world.addBody(b);
  }
  addPlane([0, SCENE_LAYOUT.floorY, 0], [1, 0, 0], -Math.PI / 2);
  addPlane([0, SCENE_LAYOUT.ceilingY, 0], [1, 0, 0], Math.PI / 2);
  addPlane([0, 0, 0], null, 0);
  addPlane([SCENE_LAYOUT.wallLeftX, 0, 0], [0, 1, 0], Math.PI / 2);
  addPlane([SCENE_LAYOUT.wallRightX, 0, 0], [0, 1, 0], -Math.PI / 2);
  addPlane([0, 0, 3.2], [0, 1, 0], Math.PI);

  // ---------------- 3D Projection Helper ----------------
  function project(wx, wy, wz) {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    const fovRad = (SCENE_LAYOUT.camera.fov * Math.PI) / 180;
    const focal = (h * 0.5) / Math.tan(fovRad * 0.5);

    const camX = camState.targetX + Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    const camY = camState.targetY + Math.sin(camState.pitch) * camState.distance;
    const camZ = 0.05 + Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.distance;

    // Camera basis
    const dx = wx - camX;
    const dy = wy - camY;
    const dz = wz - camZ;

    const cosY = Math.cos(-camState.yaw);
    const sinY = Math.sin(-camState.yaw);
    const rx = dx * cosY - dz * sinY;
    const rz1 = dx * sinY + dz * cosY;

    const cosP = Math.cos(-camState.pitch);
    const sinP = Math.sin(-camState.pitch);
    const ry = dy * cosP - rz1 * sinP;
    const rz = dy * sinP + rz1 * cosP;

    const depth = -rz;
    if (depth <= 0.1) return null;
    const scale = focal / depth;
    return {
      x: w * 0.5 + rx * scale,
      y: h * 0.5 - ry * scale,
      scale,
      depth,
    };
  }

  function drawQuad(pts, fill, stroke = null, lineWidth = 1) {
    const p = pts.map(([x, y, z]) => project(x, y, z));
    if (p.some((v) => !v)) return;
    ctx.beginPath();
    ctx.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  // ---------------- Interactive Parts ----------------
  const interactiveParts = [];
  const projectiles = [];

  function registerPart({ id, kind, pos, rotZ = 0, w, h, d, mass, extra = {} }) {
    const body = new CANNON.Body({ mass: 0, material: defaultMat, linearDamping: 0.22, angularDamping: 0.28 });
    body.type = CANNON.Body.STATIC;
    body.addShape(new CANNON.Box(new CANNON.Vec3(w * 0.5, h * 0.5, d * 0.5)));
    body.position.set(pos[0], pos[1], pos[2]);
    body.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 0, 1), rotZ);

    const part = {
      id,
      kind,
      body,
      w,
      h,
      d,
      mass,
      extra,
      homePos: new CANNON.Vec3(pos[0], pos[1], pos[2]),
      homeQuat: body.quaternion.clone(),
      pos: new CANNON.Vec3(pos[0], pos[1], pos[2]),
      rotZ,
      detached: false,
      returning: false,
    };

    body.addEventListener('collide', (evt) => {
      const spd = Math.abs(evt.contact.getImpactVelocityAlongNormal());
      if (part.detached && spd > 0.8) audio.playImpact(Math.min(1, spd / 6), 1.0);
      if (!part.detached && evt.body && evt.body.userData && evt.body.userData.isProjectile && spd > 0.4) {
        detachPart(part);
      }
    });

    world.addBody(body);
    interactiveParts.push(part);
    return part;
  }

  function notifyDetached() {
    if (onDetachedCountChange) {
      onDetachedCountChange(interactiveParts.filter((p) => p.detached).length);
    }
  }

  function detachPart(part) {
    if (!part || part.detached) return;
    part.detached = true;
    part.returning = false;
    part.body.type = CANNON.Body.DYNAMIC;
    part.body.mass = part.mass;
    part.body.updateMassProperties();
    part.body.wakeUp();
    part.body.velocity.set((Math.random() - 0.5) * 1.1, 0.7 + Math.random() * 0.7, 1.2 + Math.random() * 0.7);
    part.body.angularVelocity.set(0, 0, (Math.random() - 0.5) * 4.2);
    audio.playImpact(0.55, 1.1);
    notifyDetached();
  }

  // Register 3 enlarged mountain frames
  const { centerX, centerY, frameWidth, frameHeight, frameDepth, gap } = SCENE_LAYOUT.triptych;
  for (let i = 0; i < 3; i++) {
    const fx = centerX + (i - 1) * (frameWidth + gap);
    registerPart({
      id: `frame-${i}`,
      kind: 'frame',
      pos: [fx, centerY, frameDepth * 0.5 + 0.004],
      w: frameWidth,
      h: frameHeight,
      d: frameDepth,
      mass: 2.2,
      extra: { panelIdx: i },
    });
  }

  // Register 12 hour batons
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const bx = SCENE_LAYOUT.clock.x + Math.sin(angle) * SCENE_LAYOUT.clock.radius;
    const by = SCENE_LAYOUT.clock.y + Math.cos(angle) * SCENE_LAYOUT.clock.radius;
    registerPart({
      id: `baton-${i}`,
      kind: 'baton',
      pos: [bx, by, 0.018],
      rotZ: -angle,
      w: SCENE_LAYOUT.clock.batonWidth,
      h: SCENE_LAYOUT.clock.batonLength,
      d: SCENE_LAYOUT.clock.batonDepth,
      mass: 0.34,
    });
  }

  // Register "Good Things Take Time" letters
  SCENE_LAYOUT.typography.lines.forEach((line, lineIdx) => {
    let cx = SCENE_LAYOUT.typography.startX;
    for (let i = 0; i < line.text.length; i++) {
      const ch = line.text[i];
      if (ch === ' ') {
        cx += 0.07;
        continue;
      }
      const w = ch === 'i' || ch === 'l' ? 0.06 : ch === 'm' || ch === 'G' ? 0.135 : 0.105;
      registerPart({
        id: `glyph-${lineIdx}-${i}`,
        kind: 'glyph',
        pos: [cx + w * 0.5, line.y, SCENE_LAYOUT.veneer.depth + 0.014],
        w,
        h: SCENE_LAYOUT.typography.letterHeight,
        d: 0.024,
        mass: 0.18,
        extra: { char: ch },
      });
      cx += w * 0.98;
    }
  });

  // Register matte-teal accent bar
  const tb = SCENE_LAYOUT.typography.tealBar;
  registerPart({
    id: 'teal-bar',
    kind: 'teal',
    pos: [tb.x, tb.y, tb.z],
    w: tb.width,
    h: tb.height,
    d: tb.depth,
    mass: 0.28,
  });

  // ---------------- Clock Hand Physics ----------------
  function getLiveAngles() {
    const now = new Date();
    const s = now.getSeconds();
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    return {
      hour: -(h / 12) * Math.PI * 2,
      minute: -(m / 60) * Math.PI * 2,
      second: -(s / 60) * Math.PI * 2,
      secInt: s,
      timeStr: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
    };
  }

  const init = getLiveAngles();
  let lastSec = init.secInt;
  const hands = {
    hour: { angle: init.hour, vel: 0, length: 0.54, tail: 0.13, width: 0.042, color: '#17181A' },
    minute: { angle: init.minute, vel: 0, length: 0.82, tail: 0.16, width: 0.03, color: '#17181A' },
    second: { angle: init.second, vel: 0, length: 0.87, tail: 0.19, width: 0.011, color: '#D4AE62' },
  };
  if (onTimeStringChange) onTimeStringChange(init.timeStr);

  // ---------------- Pointer Hit-Testing & Orbit ----------------
  let draggingOrbit = false;
  let draggingHand = null;
  let lastPtr = { x: 0, y: 0 };
  let lastHandAngle = 0;

  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function pickAtScreen(sx, sy) {
    // 1. Check clock hands
    const cProj = project(SCENE_LAYOUT.clock.x, SCENE_LAYOUT.clock.y, 0.05);
    if (cProj) {
      for (const key of ['second', 'minute', 'hour']) {
        const h = hands[key];
        const tipX = SCENE_LAYOUT.clock.x - Math.sin(h.angle) * h.length;
        const tipY = SCENE_LAYOUT.clock.y + Math.cos(h.angle) * h.length;
        const pTip = project(tipX, tipY, 0.05);
        if (pTip && distToSegment(sx, sy, cProj.x, cProj.y, pTip.x, pTip.y) < 14) {
          return { type: 'hand', key };
        }
      }
    }

    // 2. Check interactive rigid bodies
    for (let i = interactiveParts.length - 1; i >= 0; i--) {
      const part = interactiveParts[i];
      if (part.detached) continue;
      const p = project(part.pos.x, part.pos.y, part.pos.z);
      if (!p) continue;
      const hw = Math.max(12, part.w * 0.5 * p.scale);
      const hh = Math.max(12, part.h * 0.5 * p.scale);
      if (Math.abs(sx - p.x) <= hw && Math.abs(sy - p.y) <= hh) {
        return { type: 'part', part };
      }
    }
    return null;
  }

  function screenToClockAngle(sx, sy) {
    const cProj = project(SCENE_LAYOUT.clock.x, SCENE_LAYOUT.clock.y, 0.05);
    if (!cProj) return lastHandAngle;
    return -Math.atan2(sx - cProj.x, -(sy - cProj.y));
  }

  function throwSphere(targetWorldX = (Math.random() - 0.5) * 4.2, targetWorldY = (Math.random() - 0.5) * 1.4) {
    audio.unlock();
    const body = new CANNON.Body({ mass: 0.95, material: defaultMat, linearDamping: 0.08 });
    body.userData = { isProjectile: true };
    body.addShape(new CANNON.Sphere(0.11));
    body.position.set(camState.targetX, camState.targetY, 3.0);
    const dx = targetWorldX - body.position.x;
    const dy = targetWorldY - body.position.y;
    const dz = -3.0;
    const len = Math.hypot(dx, dy, dz) || 1;
    body.velocity.set((dx / len) * 9.0, (dy / len) * 9.0 + 1.1, (dz / len) * 9.0);
    world.addBody(body);
    projectiles.push({ body, brass: projectiles.length % 2 === 0 });
    while (projectiles.length > 14) {
      const old = projectiles.shift();
      world.removeBody(old.body);
    }
  }

  function onPointerDown(e) {
    audio.unlock();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    lastPtr = { x: e.clientX, y: e.clientY };

    if (e.button === 2) {
      throwSphere();
      return;
    }

    const hit = pickAtScreen(sx, sy);
    if (hit && hit.type === 'hand') {
      draggingHand = hit.key;
      lastHandAngle = screenToClockAngle(sx, sy);
      return;
    }
    if (hit && hit.type === 'part') {
      detachPart(hit.part);
      return;
    }
    draggingOrbit = true;
  }

  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (draggingHand) {
      const next = screenToClockAngle(sx, sy);
      let d = next - lastHandAngle;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      hands[draggingHand].angle += d;
      hands[draggingHand].vel = d * 48;
      lastHandAngle = next;
      return;
    }

    if (draggingOrbit) {
      const dx = e.clientX - lastPtr.x;
      const dy = e.clientY - lastPtr.y;
      lastPtr = { x: e.clientX, y: e.clientY };
      camState.targetYaw = Math.max(-0.75, Math.min(0.75, camState.targetYaw - dx * 0.005));
      camState.targetPitch = Math.max(-0.3, Math.min(0.32, camState.targetPitch + dy * 0.004));
    }
  }

  function onPointerUp() {
    draggingOrbit = false;
    draggingHand = null;
  }

  function onWheel(e) {
    e.preventDefault();
    camState.targetDistance = Math.max(
      SCENE_LAYOUT.camera.minDistance,
      Math.min(SCENE_LAYOUT.camera.maxDistance, camState.targetDistance + e.deltaY * 0.003)
    );
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('resize', resize);

  // ---------------- Animation Loop ----------------
  let rafId = 0;
  let lastT = performance.now();
  let disposed = false;

  function shortestDiff(target, cur) {
    let d = (target - cur) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.033, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;

    world.step(1 / 60, dt, 3);

    // Update live clock
    const live = getLiveAngles();
    if (live.secInt !== lastSec) {
      lastSec = live.secInt;
      if (onTimeStringChange) onTimeStringChange(live.timeStr);
      if (clockMode === CLOCK_MODES.LIVE) {
        hands.second.vel -= 2.3;
        audio.playTick();
      }
    }

    ['hour', 'minute', 'second'].forEach((k) => {
      const h = hands[k];
      if (draggingHand === k) return;
      if (clockMode === CLOCK_MODES.LIVE) {
        const diff = shortestDiff(live[k], h.angle);
        const acc = diff * (k === 'second' ? 130 : 45) - h.vel * (k === 'second' ? 13 : 9);
        h.vel += acc * dt;
        h.angle += h.vel * dt;
      } else if (clockMode === CLOCK_MODES.PENDULUM) {
        h.vel += -(9.81 / (h.length * 1.15)) * Math.sin(h.angle - Math.PI) * dt;
        h.vel *= Math.exp(-0.42 * dt);
        h.angle += h.vel * dt;
      } else {
        h.vel *= Math.exp(-1.1 * dt);
        h.angle += h.vel * dt;
      }
    });

    // Sync interactive rigid bodies
    for (let i = 0; i < interactiveParts.length; i++) {
      const p = interactiveParts[i];
      if (p.returning) {
        p.pos.x += (p.homePos.x - p.pos.x) * Math.min(1, dt * 8.5);
        p.pos.y += (p.homePos.y - p.pos.y) * Math.min(1, dt * 8.5);
        p.pos.z += (p.homePos.z - p.pos.z) * Math.min(1, dt * 8.5);
        const targetZ = p.kind === 'baton' ? -((parseInt(p.id.split('-')[1], 10) / 12) * Math.PI * 2) : 0;
        p.rotZ += (targetZ - p.rotZ) * Math.min(1, dt * 8.5);
        p.body.position.copy(p.pos);
        if (p.pos.distanceTo(p.homePos) < 0.005) {
          p.pos.copy(p.homePos);
          p.rotZ = targetZ;
          p.returning = false;
        }
      } else if (p.detached) {
        p.pos.copy(p.body.position);
        const q = p.body.quaternion;
        p.rotZ = Math.atan2(2 * (q.w * q.z + q.x * q.y), 1 - 2 * (q.y * q.y + q.z * q.z));
      }
    }

    camState.yaw += (camState.targetYaw - camState.yaw) * 0.1;
    camState.pitch += (camState.targetPitch - camState.pitch) * 0.1;
    camState.distance += (camState.targetDistance - camState.distance) * 0.1;

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    const pal = LIGHTING_PRESETS[lightingId] || LIGHTING_PRESETS.gallery;

    ctx.fillStyle = pal.bgHex;
    ctx.fillRect(0, 0, w, h);

    // Floor plinth
    drawQuad(
      [
        [-5.2, SCENE_LAYOUT.floorY, 0],
        [4.2, SCENE_LAYOUT.floorY, 0],
        [4.2, SCENE_LAYOUT.floorY, 2.8],
        [-5.2, SCENE_LAYOUT.floorY, 2.8],
      ],
      '#27221E'
    );

    // Smooth plaster wall (left + center, left slats removed)
    drawQuad(
      [
        [SCENE_LAYOUT.wallLeftX, SCENE_LAYOUT.ceilingY, 0],
        [SCENE_LAYOUT.plasterRightX, SCENE_LAYOUT.ceilingY, 0],
        [SCENE_LAYOUT.plasterRightX, SCENE_LAYOUT.floorY, 0],
        [SCENE_LAYOUT.wallLeftX, SCENE_LAYOUT.floorY, 0],
      ],
      pal.wallTint
    );

    // Right proud veneer panel
    const vx1 = SCENE_LAYOUT.veneer.x - SCENE_LAYOUT.veneer.width * 0.5;
    const vx2 = SCENE_LAYOUT.veneer.x + SCENE_LAYOUT.veneer.width * 0.5;
    const vz = SCENE_LAYOUT.veneer.depth;
    drawQuad(
      [
        [vx1, SCENE_LAYOUT.ceilingY, 0],
        [vx1, SCENE_LAYOUT.ceilingY, vz],
        [vx1, SCENE_LAYOUT.floorY, vz],
        [vx1, SCENE_LAYOUT.floorY, 0],
      ],
      '#8F7F70'
    );
    drawQuad(
      [
        [vx1, SCENE_LAYOUT.ceilingY, vz],
        [vx2, SCENE_LAYOUT.ceilingY, vz],
        [vx2, SCENE_LAYOUT.floorY, vz],
        [vx1, SCENE_LAYOUT.floorY, vz],
      ],
      pal.veneerTint
    );

    // Right acoustic slats
    drawQuad(
      [
        [vx2, SCENE_LAYOUT.ceilingY, 0],
        [SCENE_LAYOUT.wallRightX, SCENE_LAYOUT.ceilingY, 0],
        [SCENE_LAYOUT.wallRightX, SCENE_LAYOUT.floorY, 0],
        [vx2, SCENE_LAYOUT.floorY, 0],
      ],
      '#181412'
    );
    for (let i = 0; i < SCENE_LAYOUT.slats.count; i++) {
      const sx = SCENE_LAYOUT.slats.startX + i * SCENE_LAYOUT.slats.spacing;
      const hw = SCENE_LAYOUT.slats.width * 0.5;
      drawQuad(
        [
          [sx - hw, SCENE_LAYOUT.ceilingY, 0.052],
          [sx + hw, SCENE_LAYOUT.ceilingY, 0.052],
          [sx + hw, SCENE_LAYOUT.floorY, 0.052],
          [sx - hw, SCENE_LAYOUT.floorY, 0.052],
        ],
        '#6B4F39'
      );
    }

    // Warm wall-wash glow on veneer panel
    const spotP = project(1.96, 1.56, vz + 0.01);
    if (spotP) {
      const r = 1.28 * spotP.scale;
      const g = ctx.createRadialGradient(spotP.x, spotP.y, r * 0.05, spotP.x, spotP.y + r * 0.4, r);
      g.addColorStop(0, `rgba(255, 232, 185, ${pal.canvasWashAlpha})`);
      g.addColorStop(0.5, `rgba(255, 200, 128, ${pal.canvasWashAlpha * 0.45})`);
      g.addColorStop(1, 'rgba(255, 200, 128, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(spotP.x - r, spotP.y - r * 0.3, r * 2, r * 1.8);
    }

    // Ceiling cove warm glow & linear picture light wash on left gallery wall
    const picP = project(SCENE_LAYOUT.triptych.centerX, SCENE_LAYOUT.triptych.lightY, 0.02);
    if (picP) {
      const r = 1.45 * picP.scale;
      const g = ctx.createRadialGradient(picP.x, picP.y, r * 0.05, picP.x, picP.y + r * 0.32, r);
      g.addColorStop(0, `rgba(255, 226, 168, ${pal.canvasPictureAlpha})`);
      g.addColorStop(1, 'rgba(255, 212, 140, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(picP.x - r, picP.y - r * 0.35, r * 2, r * 1.5);
    }

    // Ceiling soffit & recessed lights
    drawQuad(
      [
        [SCENE_LAYOUT.wallLeftX, SCENE_LAYOUT.ceilingY, 0],
        [SCENE_LAYOUT.wallRightX, SCENE_LAYOUT.ceilingY, 0],
        [SCENE_LAYOUT.wallRightX, SCENE_LAYOUT.ceilingY, 0.5],
        [SCENE_LAYOUT.wallLeftX, SCENE_LAYOUT.ceilingY, 0.5],
      ],
      '#DDD5CC'
    );
    drawQuad(
      [
        [SCENE_LAYOUT.triptych.centerX - 1.65, SCENE_LAYOUT.ceilingY - 0.01, 0.04],
        [SCENE_LAYOUT.triptych.centerX + 1.65, SCENE_LAYOUT.ceilingY - 0.01, 0.04],
        [SCENE_LAYOUT.triptych.centerX + 1.65, SCENE_LAYOUT.ceilingY - 0.035, 0.04],
        [SCENE_LAYOUT.triptych.centerX - 1.65, SCENE_LAYOUT.ceilingY - 0.035, 0.04],
      ],
      '#FFE7B4'
    );

    // Overhead linear LED picture light bar
    const lbX = SCENE_LAYOUT.triptych.centerX;
    const lbY = SCENE_LAYOUT.triptych.lightY;
    const lbHalf = SCENE_LAYOUT.triptych.lightWidth * 0.5;
    drawQuad(
      [
        [lbX - lbHalf, lbY + 0.02, 0.16],
        [lbX + lbHalf, lbY + 0.02, 0.16],
        [lbX + lbHalf, lbY - 0.016, 0.16],
        [lbX - lbHalf, lbY - 0.016, 0.16],
      ],
      '#1A1B1D'
    );
    drawQuad(
      [
        [lbX - lbHalf + 0.03, lbY - 0.016, 0.16],
        [lbX + lbHalf - 0.03, lbY - 0.016, 0.16],
        [lbX + lbHalf - 0.03, lbY - 0.028, 0.16],
        [lbX - lbHalf + 0.03, lbY - 0.028, 0.16],
      ],
      '#FFF0C8'
    );

    // Draw interactive rigid bodies sorted back-to-front
    const sorted = [...interactiveParts].sort((a, b) => a.pos.z - b.pos.z);
    for (const part of sorted) {
      const p = project(part.pos.x, part.pos.y, part.pos.z);
      if (!p) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(-part.rotZ);

      const pw = part.w * p.scale;
      const ph = part.h * p.scale;

      if (part.kind === 'frame') {
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = '#151618';
        ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
        ctx.shadowColor = 'transparent';
        const bz = SCENE_LAYOUT.triptych.bezelWidth * p.scale;
        ctx.drawImage(triptychCanvases[part.extra.panelIdx], -pw * 0.5 + bz, -ph * 0.5 + bz, pw - bz * 2, ph - bz * 2);
      } else if (part.kind === 'baton') {
        ctx.shadowColor = 'rgba(0,0,0,0.24)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = '#17181A';
        ctx.beginPath();
        ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, pw * 0.45);
        ctx.fill();
      } else if (part.kind === 'glyph') {
        ctx.font = `700 ${Math.max(10, Math.round(ph * 0.94))}px "Inter", "Helvetica Neue", Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillText(part.extra.char, 2.5, 3);
        ctx.fillStyle = '#181A1D';
        ctx.fillText(part.extra.char, 0, 0);
      } else if (part.kind === 'teal') {
        ctx.shadowColor = 'rgba(0,0,0,0.2)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = '#1D7C82';
        ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
      }
      ctx.restore();
    }

    // Draw working clock hands
    const cProj = project(SCENE_LAYOUT.clock.x, SCENE_LAYOUT.clock.y, 0.05);
    if (cProj) {
      ['hour', 'minute', 'second'].forEach((k) => {
        const hand = hands[k];
        ctx.save();
        ctx.translate(cProj.x, cProj.y);
        ctx.rotate(-hand.angle);
        ctx.shadowColor = 'rgba(0,0,0,0.28)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = hand.color;
        const hw = Math.max(1.8, hand.width * cProj.scale);
        const len = hand.length * cProj.scale;
        const tail = hand.tail * cProj.scale;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.5, -len, hw, len + tail, hw * 0.5);
        ctx.fill();
        ctx.restore();
      });

      // Center hub + brushed brass cap
      ctx.fillStyle = '#161719';
      ctx.beginPath();
      ctx.arc(cProj.x, cProj.y, 0.056 * cProj.scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D4AE62';
      ctx.beginPath();
      ctx.arc(cProj.x, cProj.y, 0.025 * cProj.scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw thrown spheres
    for (const pr of projectiles) {
      const sp = project(pr.body.position.x, pr.body.position.y, pr.body.position.z);
      if (!sp) continue;
      const r = 0.11 * sp.scale;
      const grad = ctx.createRadialGradient(sp.x - r * 0.3, sp.y - r * 0.3, r * 0.1, sp.x, sp.y, r);
      if (pr.brass) {
        grad.addColorStop(0, '#FFF1C2');
        grad.addColorStop(0.55, '#C89E4F');
        grad.addColorStop(1, '#5A431C');
      } else {
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.6, '#DCD3C8');
        grad.addColorStop(1, '#7D7369');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  rafId = requestAnimationFrame(animate);

  return {
    backend: 'canvas-3d',
    setClockMode: (m) => {
      clockMode = m;
      if (m === CLOCK_MODES.PENDULUM) {
        hands.hour.vel += 1.5;
        hands.minute.vel -= 2.2;
        hands.second.vel += 3.0;
      }
    },
    setLighting: (id) => {
      lightingId = id;
    },
    dropAll: () => {
      audio.unlock();
      interactiveParts.forEach((p) => detachPart(p));
    },
    reassemble: () => {
      audio.unlock();
      audio.playReassemble();
      interactiveParts.forEach((p) => {
        if (p.detached || p.returning) {
          p.returning = true;
          p.detached = false;
          p.body.type = CANNON.Body.STATIC;
          p.body.mass = 0;
          p.body.velocity.set(0, 0, 0);
          p.body.angularVelocity.set(0, 0, 0);
          p.body.updateMassProperties();
        }
      });
      while (projectiles.length > 0) {
        const old = projectiles.shift();
        world.removeBody(old.body);
      }
      notifyDetached();
    },
    throwSphere: () => throwSphere(),
    resetCamera: () => {
      camState.targetYaw = SCENE_LAYOUT.camera.defaultYaw;
      camState.targetPitch = SCENE_LAYOUT.camera.defaultPitch;
      camState.targetDistance = SCENE_LAYOUT.camera.defaultDistance;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('resize', resize);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
}
