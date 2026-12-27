import * as THREE from 'three';
import { CHAIR_POS } from '../config/constants.js';

function getSurfaceHeightAt(x, z) {
  const onRug = Math.abs(x) <= 1.6 && z >= -1.78 && z <= 0.22;
  return onRug ? 0.018 : 0.0;
}

function clampToWalkableArea(pos, ignoreChair = false) {
  const minZ = ignoreChair ? -1.34 : -0.72;
  pos.x = THREE.MathUtils.clamp(pos.x, -2.38, 2.45);
  pos.z = THREE.MathUtils.clamp(pos.z, minZ, 1.88);

  const obstacles = [
    { x: -2.08, z: -1.78, r: 0.56 },
    { x: 1.92, z: -1.78, r: 0.54 },
    { x: -1.38, z: -0.58, r: 0.56 }
  ];
  if (!ignoreChair) {
    obstacles.push({ x: CHAIR_POS.x, z: CHAIR_POS.z, r: 0.62 });
  }

  for (const obs of obstacles) {
    const dx = pos.x - obs.x;
    const dz = pos.z - obs.z;
    const dist = Math.hypot(dx, dz);
    if (dist < obs.r && dist > 0.0001) {
      const push = (obs.r - dist) / dist;
      pos.x += dx * push;
      pos.z += dz * push;
    }
  }
  return pos;
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function createBlazerJacketShell() {
  // Single seamless contoured open-front blazer shell (no floating flat card artifacts)
  const shape = new THREE.Shape();
  shape.moveTo(-0.19, 0.0);
  shape.lineTo(-0.175, 0.44);
  shape.quadraticCurveTo(-0.08, 0.49, 0.0, 0.48);
  shape.quadraticCurveTo(0.08, 0.49, 0.175, 0.44);
  shape.lineTo(0.19, 0.0);
  shape.lineTo(0.06, 0.0);
  shape.lineTo(0.05, 0.36);
  shape.quadraticCurveTo(0.0, 0.42, -0.05, 0.36);
  shape.lineTo(-0.06, 0.0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.19,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 4
  });
  geo.translate(0, 0, -0.095);
  return geo;
}

export function createDeveloperCharacter(scene, getChairYaw) {
  const root = new THREE.Group();
  root.name = 'DeveloperCharacter';
  root.position.set(1.08, 0.018, -0.42);

  // Materials
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b593, roughness: 0.56, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1514, roughness: 0.85, metalness: 0.04 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.62, metalness: 0.02 });
  const blazerMat = new THREE.MeshStandardMaterial({ color: 0x1e2025, roughness: 0.72, metalness: 0.06 });
  const lapelMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.65, metalness: 0.08 });
  const trouserMat = new THREE.MeshStandardMaterial({ color: 0x202227, roughness: 0.78, metalness: 0.04 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.45, metalness: 0.04 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xe5e4df, roughness: 0.7 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, roughness: 0.25, metalness: 0.85 });

  // =========================================================================
  // Body Hierarchy
  // =========================================================================
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.y = 0.88;
  root.add(pelvisGroup);

  // Rounded oval pelvis + leather belt
  const pelvisMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.155, 0.14, 24), trouserMat);
  pelvisMesh.scale.set(1.08, 1.0, 0.72);
  pelvisMesh.castShadow = true;
  pelvisGroup.add(pelvisMesh);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.169, 0.169, 0.032, 24),
    new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.45 })
  );
  belt.scale.set(1.08, 1.0, 0.73);
  belt.position.y = 0.055;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, 0.014), buckleMat);
  buckle.position.set(0, 0.055, 0.125);
  pelvisGroup.add(belt, buckle);

  // Upper Torso Pivot
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.07;
  pelvisGroup.add(torsoPivot);

  // Crisp White Button-Down Dress Shirt Torso
  const shirtTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.148, 0.47, 24), shirtMat);
  shirtTorso.scale.set(1.08, 1.0, 0.7);
  shirtTorso.position.y = 0.235;
  shirtTorso.castShadow = true;
  torsoPivot.add(shirtTorso);

  // Button placket & pearl buttons
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.44, 0.012), shirtMat);
  placket.position.set(0, 0.23, 0.109);
  torsoPivot.add(placket);

  const btnGeo = new THREE.SphereGeometry(0.0055, 10, 10);
  const btnMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e0, roughness: 0.25, metalness: 0.2 });
  for (let b = 0; b < 5; b++) {
    const btn = new THREE.Mesh(btnGeo, btnMat);
    btn.position.set(0, 0.09 + b * 0.072, 0.116);
    torsoPivot.add(btn);
  }

  // Open-Neck Structured Spread Collar
  const collarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.042, 20), shirtMat);
  collarBase.position.y = 0.478;
  torsoPivot.add(collarBase);

  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.01), shirtMat);
    wing.position.set(side * 0.042, 0.476, 0.064);
    wing.rotation.y = -side * 0.48;
    wing.rotation.z = side * 0.22;
    torsoPivot.add(wing);
  });

  // Seamless Contoured Open-Front Charcoal Blazer Shell
  const blazerShell = new THREE.Mesh(createBlazerJacketShell(), blazerMat);
  blazerShell.position.y = -0.02;
  blazerShell.castShadow = true;
  blazerShell.receiveShadow = true;
  torsoPivot.add(blazerShell);

  // Flush Slim Notched Lapels
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.24, 0.016), lapelMat);
    lapel.position.set(side * 0.076, 0.34, 0.114);
    lapel.rotation.z = -side * 0.16;
    lapel.rotation.y = side * 0.15;
    torsoPivot.add(lapel);
  });

  // Neck & Minimalist Faceless Head with Layered Wavy Hair
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.51;
  torsoPivot.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.08, 18), skinMat);
  neck.position.y = 0.02;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 26, 22), skinMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.position.y = 0.145;
  head.castShadow = true;
  headPivot.add(head);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), skinMat);
    ear.scale.set(0.55, 1.0, 0.75);
    ear.position.set(side * 0.102, 0.14, -0.005);
    headPivot.add(ear);
  });

  // Voluminous layered wavy dark hair
  const hairCluster = [
    [0.0, 0.225, -0.01, 0.118, 0.088, 0.115],
    [-0.068, 0.215, 0.02, 0.072, 0.064, 0.078],
    [0.068, 0.218, 0.015, 0.074, 0.062, 0.076],
    [0.01, 0.258, 0.032, 0.082, 0.052, 0.074],
    [-0.042, 0.246, 0.055, 0.062, 0.044, 0.058],
    [0.045, 0.244, 0.052, 0.058, 0.042, 0.056],
    [0.0, 0.175, -0.082, 0.104, 0.095, 0.062],
    [-0.084, 0.175, -0.035, 0.052, 0.068, 0.065],
    [0.084, 0.175, -0.035, 0.052, 0.068, 0.065]
  ];
  hairCluster.forEach(([x, y, z, sx, sy, sz]) => {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 14), hairMat);
    tuft.scale.set(sx, sy, sz);
    tuft.position.set(x, y, z);
    tuft.castShadow = true;
    headPivot.add(tuft);
  });

  // Articulated Arms (Shoulders + Elbows + Shirt Cuffs + Hands)
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.225, 0.435, 0.0);
    torsoPivot.add(shoulder);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 14), blazerMat);
    shoulder.add(cap);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.27, 16), blazerMat);
    upperArm.position.y = -0.135;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.y = -0.27;
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 12), blazerMat);
    elbow.add(elbowJoint);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.24, 16), blazerMat);
    forearm.position.y = -0.12;
    forearm.castShadow = true;
    elbow.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.033, 0.028, 16), shirtMat);
    cuff.position.y = -0.245;
    elbow.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), skinMat);
    hand.scale.set(0.82, 1.22, 0.65);
    hand.position.y = -0.285;
    hand.castShadow = true;
    elbow.add(hand);

    return { shoulder, elbow };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Articulated Legs (Hips + Knees + Ankles + Crisp White Sneakers)
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.05, 0);
    pelvisGroup.add(hip);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.058, 0.42, 18), trouserMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), trouserMat);
    knee.add(kneeCap);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.41, 18), trouserMat);
    shin.position.y = -0.205;
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.y = -0.41;
    knee.add(ankle);

    // Crisp White Low-Top Sneaker
    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.062, 0.22), sneakerMat);
    shoeUpper.position.set(0, 0.026, 0.048);
    shoeUpper.castShadow = true;
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), sneakerMat);
    toeCap.scale.set(1.0, 0.68, 1.15);
    toeCap.position.set(0, 0.022, 0.145);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.022, 0.245), soleMat);
    sole.position.set(0, 0.0, 0.054);
    ankle.add(shoeUpper, toeCap, sole);

    return { hip, knee, ankle };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Glowing Amber Click-to-Walk Floor Ring
  const targetRingMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide
  });
  const targetRing = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.16, 32), targetRingMat);
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.position.y = 0.024;
  scene.add(targetRing);

  // =========================================================================
  // 360° Chair Sit & Smooth Locomotion State
  // =========================================================================
  const patrolWaypoints = [
    new THREE.Vector3(1.15, 0.018, -0.35),
    new THREE.Vector3(1.45, 0.018, 0.95),
    new THREE.Vector3(-0.35, 0.018, 1.18),
    new THREE.Vector3(-1.55, 0.018, 0.45),
    new THREE.Vector3(-1.25, 0.018, -0.45)
  ];

  const state = {
    mode: 'patrol', // 'patrol' | 'manual' | 'idle'
    walkPace: 1.0,
    speed: 0,
    walkBlend: 0,
    walkPhase: 0,
    patrolIdx: 0,
    patrolPause: 0,
    manualTarget: null,
    keys: { w: false, a: false, s: false, d: false },
    sitPhase: 'none', // 'none' | 'approaching' | 'aligning' | 'sitting_down' | 'seated' | 'standing_up' | 'stepping_out'
    sitAmount: 0,
    lockedApproach: null,
    lockedChairYaw: 0,
    pendingModeAfterStand: null,
    cinematicControlled: false,
    cinematicTypingWeight: 1.0,
    cinematicHeadTurn: 0.0
  };

  function computeChairTransforms(chairYaw, fromPos) {
    const up = new THREE.Vector3(0, 1, 0);
    const center = new THREE.Vector3(CHAIR_POS.x, CHAIR_POS.y, CHAIR_POS.z);
    // In chair local space, backrest is at +Z, open front is at -Z.
    // When seated, character faces -Z (toward desk when chairYaw = 0) -> yaw = chairYaw + Math.PI
    const seatYaw = chairYaw + Math.PI;

    // Candidate open-front and side approach offsets in chair-local coordinates
    const candidates = [
      { offset: new THREE.Vector3(0, 0, -0.68), bonus: -0.25 },
      { offset: new THREE.Vector3(-0.62, 0, -0.28), bonus: 0.0 },
      { offset: new THREE.Vector3(0.62, 0, -0.28), bonus: 0.0 },
      { offset: new THREE.Vector3(-0.64, 0, 0.22), bonus: 0.15 },
      { offset: new THREE.Vector3(0.64, 0, 0.22), bonus: 0.15 },
      { offset: new THREE.Vector3(0, 0, 0.72), bonus: 0.35 }
    ];

    let bestPos = null;
    let bestScore = Infinity;

    for (const c of candidates) {
      const worldOffset = c.offset.clone().applyAxisAngle(up, chairYaw);
      const wp = center.clone().add(worldOffset);
      // Reject points blocked by the desk (z < -1.36) or outside room walls
      if (wp.z < -1.36 || Math.abs(wp.x) > 2.2 || wp.z > 1.75) continue;
      wp.y = getSurfaceHeightAt(wp.x, wp.z);
      const dist = fromPos ? wp.distanceTo(fromPos) : 0;
      const score = dist + c.bonus;
      if (score < bestScore) {
        bestScore = score;
        bestPos = wp;
      }
    }

    if (!bestPos) {
      bestPos = new THREE.Vector3(0.62, 0.018, -0.68);
    }

    const standOffset = new THREE.Vector3(0, 0, -0.02).applyAxisAngle(up, chairYaw);
    const standSeatPos = new THREE.Vector3(center.x + standOffset.x, 0.018, center.z + standOffset.z);

    // Seated root offset places thighs cleanly on top of the cushion and sneakers flat on the rug
    const seatedOffset = new THREE.Vector3(0, 0, 0.045).applyAxisAngle(up, chairYaw);
    const seatedPos = new THREE.Vector3(center.x + seatedOffset.x, -0.338, center.z + seatedOffset.z);

    return { approachPos: bestPos, standSeatPos, seatedPos, seatYaw };
  }

  function applyBodyPose(elapsed, typingWeight = 0, headTurnRad = 0) {
    const s = state.sitAmount;
    const ease = s * s * (3 - 2 * s);
    const wb = state.walkBlend * (1 - ease);
    const phase = state.walkPhase;

    // Legs: smooth blend between idle/walk stride and 90-degree seated posture
    const lSwing = Math.sin(phase);
    const lLift = Math.max(0, -Math.cos(phase));
    const rSwing = Math.sin(phase + Math.PI);
    const rLift = Math.max(0, -Math.cos(phase + Math.PI));

    const standLHipX = lSwing * 0.44 * wb;
    const standLKneeX = lLift * 0.64 * wb;
    const standLAnkleX = (-lLift * 0.25 + Math.max(0, Math.cos(phase)) * 0.12) * wb;

    const standRHipX = -0.05 * (1 - wb) + rSwing * 0.44 * wb;
    const standRKneeX = 0.08 * (1 - wb) + rLift * 0.64 * wb;
    const standRAnkleX = -0.03 * (1 - wb) + (-rLift * 0.25 + Math.max(0, Math.cos(phase + Math.PI)) * 0.12) * wb;

    const sitHipX = -1.52;
    const sitKneeX = 1.48;
    const sitAnkleX = 0.04;

    leftLeg.hip.rotation.x = THREE.MathUtils.lerp(standLHipX, sitHipX, ease);
    leftLeg.hip.rotation.z = THREE.MathUtils.lerp(-0.025 * (1 - wb), -0.045, ease);
    leftLeg.knee.rotation.x = THREE.MathUtils.lerp(standLKneeX, sitKneeX, ease);
    leftLeg.ankle.rotation.x = THREE.MathUtils.lerp(standLAnkleX, sitAnkleX, ease);

    rightLeg.hip.rotation.x = THREE.MathUtils.lerp(standRHipX, sitHipX, ease);
    rightLeg.hip.rotation.z = THREE.MathUtils.lerp(0.035 * (1 - wb), 0.045, ease);
    rightLeg.knee.rotation.x = THREE.MathUtils.lerp(standRKneeX, sitKneeX, ease);
    rightLeg.ankle.rotation.x = THREE.MathUtils.lerp(standRAnkleX, sitAnkleX, ease);

    // Pelvis stride bob + subtle breathing
    const strideBounce = Math.abs(Math.sin(phase)) * 0.024 * wb;
    pelvisGroup.position.y = 0.88 + strideBounce;

    // Torso counter-twist while walking + subtle upright settle when seated
    const breathe = Math.sin(elapsed * 1.8) * 0.012;
    torsoPivot.rotation.y = Math.sin(phase) * -0.08 * wb + headTurnRad * 0.24 * ease;
    torsoPivot.rotation.x = THREE.MathUtils.lerp(0.03 * wb, 0.04 * typingWeight - 0.03 * (1 - typingWeight), ease) + breathe;

    // Arms: opposite swing while walking; relaxed armrests or natural typing while seated
    const armWalkL = Math.sin(phase + Math.PI) * 0.36 * wb;
    const armWalkR = Math.sin(phase) * 0.36 * wb;

    const typeL = Math.sin(elapsed * 8.2) * 0.035 * typingWeight;
    const typeR = Math.cos(elapsed * 9.4 + 0.8) * 0.035 * typingWeight;

    const sitShoulderX = THREE.MathUtils.lerp(-0.42, -0.78, typingWeight);
    const sitElbowX = THREE.MathUtils.lerp(-0.85, -1.08, typingWeight);

    leftArm.shoulder.rotation.x = THREE.MathUtils.lerp(armWalkL, sitShoulderX + typeL, ease);
    leftArm.shoulder.rotation.z = THREE.MathUtils.lerp(0.06, 0.14 - 0.08 * typingWeight, ease);
    leftArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.18 - Math.max(0, -armWalkL) * 0.35, sitElbowX - typeL * 1.4, ease);

    rightArm.shoulder.rotation.x = THREE.MathUtils.lerp(armWalkR, sitShoulderX + typeR, ease);
    rightArm.shoulder.rotation.z = THREE.MathUtils.lerp(-0.06, -0.14 + 0.08 * typingWeight, ease);
    rightArm.elbow.rotation.x = THREE.MathUtils.lerp(-0.18 - Math.max(0, -armWalkR) * 0.35, sitElbowX - typeR * 1.4, ease);

    // Head: gentle scan / natural rightward look toward Skill Wall
    const idleLook = Math.sin(elapsed * 0.7) * 0.05 * (1 - ease);
    const codeScan = Math.sin(elapsed * 0.9) * 0.05 * typingWeight * ease;
    headPivot.rotation.y = idleLook + codeScan + headTurnRad * ease;
    headPivot.rotation.x = THREE.MathUtils.lerp(0.0, 0.04 * typingWeight, ease);
  }

  function snapSeatedForCinematic(typingWeight = 1.0, headTurnRad = 0.0) {
    state.cinematicControlled = true;
    state.cinematicTypingWeight = typingWeight;
    state.cinematicHeadTurn = headTurnRad;
    state.sitPhase = 'seated';
    state.sitAmount = 1.0;
    state.speed = 0;
    state.walkBlend = 0;
    const yaw = getChairYaw();
    const { seatedPos, seatYaw } = computeChairTransforms(yaw, root.position);
    root.position.copy(seatedPos);
    root.rotation.y = seatYaw;
    targetRingMat.opacity = 0;
  }

  function releaseFromCinematic() {
    state.cinematicControlled = false;
    state.cinematicHeadTurn = 0;
    state.cinematicTypingWeight = 0.35;
  }

  function startSitSequence() {
    if (state.sitPhase === 'seated' || state.sitPhase === 'sitting_down') {
      startStandUpSequence();
      return false;
    }
    const yaw = getChairYaw();
    const tf = computeChairTransforms(yaw, root.position);
    state.lockedApproach = tf.approachPos.clone();
    state.lockedChairYaw = yaw;
    state.sitPhase = 'approaching';
    state.manualTarget = null;
    targetRingMat.opacity = 0;
    return true;
  }

  function startStandUpSequence(nextMode = null) {
    state.pendingModeAfterStand = nextMode;
    if (state.sitPhase === 'seated' || state.sitPhase === 'sitting_down') {
      state.sitPhase = 'standing_up';
    } else if (state.sitPhase !== 'none') {
      state.sitPhase = 'none';
      state.sitAmount = 0;
    }
  }

  function setManualDestination(point) {
    if (state.cinematicControlled) return;
    const dest = clampToWalkableArea(point.clone(), false);
    dest.y = getSurfaceHeightAt(dest.x, dest.z);
    state.mode = 'manual';
    state.manualTarget = dest;
    targetRing.position.set(dest.x, dest.y + 0.008, dest.z);
    targetRingMat.opacity = 0.85;
    if (state.sitPhase !== 'none') {
      startStandUpSequence('manual');
    }
  }

  function steerToward(target, dt, ignoreChair = false) {
    const dx = target.x - root.position.x;
    const dz = target.z - root.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.05) {
      state.speed = THREE.MathUtils.lerp(state.speed, 0, Math.min(1, dt * 10));
      return true;
    }

    let dirX = dx / dist;
    let dirZ = dz / dist;

    // Tangential arc steering around chair when approaching from behind backrest
    if (ignoreChair) {
      const cx = root.position.x - CHAIR_POS.x;
      const cz = root.position.z - CHAIR_POS.z;
      const chairDist = Math.hypot(cx, cz);
      if (chairDist < 0.58 && dist > 0.35) {
        const rx = cx / Math.max(chairDist, 0.001);
        const rz = cz / Math.max(chairDist, 0.001);
        const dot = dirX * rx + dirZ * rz;
        if (dot < 0) {
          // Slide tangentially around the chair instead of stalling
          const cross = rx * dirZ - rz * dirX;
          const sign = cross >= 0 ? 1 : -1;
          dirX = -rz * sign * 0.85 + rx * 0.25;
          dirZ = rx * sign * 0.85 + rz * 0.25;
          const len = Math.hypot(dirX, dirZ) || 1;
          dirX /= len;
          dirZ /= len;
        }
      }
    }

    const maxSpeed = 1.05 * state.walkPace;
    const desiredSpeed = dist < 0.45 ? maxSpeed * (0.35 + (dist / 0.45) * 0.65) : maxSpeed;
    state.speed = THREE.MathUtils.lerp(state.speed, desiredSpeed, Math.min(1, dt * 7.5));

    const targetYaw = Math.atan2(dirX, dirZ);
    root.rotation.y += normalizeAngle(targetYaw - root.rotation.y) * Math.min(1, dt * 9.0);

    root.position.x += dirX * state.speed * dt;
    root.position.z += dirZ * state.speed * dt;
    clampToWalkableArea(root.position, ignoreChair);
    const groundY = getSurfaceHeightAt(root.position.x, root.position.z);
    root.position.y = THREE.MathUtils.lerp(root.position.y, groundY, Math.min(1, dt * 12));
    return false;
  }

  function update(delta, elapsed, onSitStatusChange) {
    if (state.cinematicControlled) {
      snapSeatedForCinematic(state.cinematicTypingWeight, state.cinematicHeadTurn);
      applyBodyPose(elapsed, state.cinematicTypingWeight, state.cinematicHeadTurn);
      return;
    }

    const chairYaw = getChairYaw();

    // Update locked chair target only if the user rotated the Chair Swivel slider
    if (state.sitPhase === 'approaching' && Math.abs(chairYaw - state.lockedChairYaw) > 0.05) {
      const updated = computeChairTransforms(chairYaw, root.position);
      state.lockedApproach = updated.approachPos.clone();
      state.lockedChairYaw = chairYaw;
    }

    const { standSeatPos, seatedPos, seatYaw } = computeChairTransforms(chairYaw, root.position);

    if (state.sitPhase === 'approaching') {
      const arrived = steerToward(state.lockedApproach, delta, true);
      if (arrived) {
        state.sitPhase = 'aligning';
      }
    } else if (state.sitPhase === 'aligning') {
      const posErr = root.position.distanceTo(standSeatPos);
      root.position.lerp(standSeatPos, Math.min(1, delta * 7.5));
      state.speed = posErr > 0.03 ? 0.5 : 0;

      const yawDiff = normalizeAngle(seatYaw - root.rotation.y);
      root.rotation.y += yawDiff * Math.min(1, delta * 9.0);

      if (posErr < 0.03 && Math.abs(yawDiff) < 0.06) {
        root.position.copy(standSeatPos);
        root.rotation.y = seatYaw;
        state.speed = 0;
        state.sitPhase = 'sitting_down';
      }
    } else if (state.sitPhase === 'sitting_down') {
      state.speed = 0;
      state.sitAmount = Math.min(1, state.sitAmount + delta * 1.65);
      const ease = state.sitAmount * state.sitAmount * (3 - 2 * state.sitAmount);
      root.position.lerpVectors(standSeatPos, seatedPos, ease);
      root.rotation.y = seatYaw;
      if (state.sitAmount >= 1) {
        state.sitPhase = 'seated';
        if (onSitStatusChange) onSitStatusChange(true);
      }
    } else if (state.sitPhase === 'seated') {
      state.speed = 0;
      state.sitAmount = 1;
      root.position.copy(seatedPos);
      root.rotation.y = seatYaw;
    } else if (state.sitPhase === 'standing_up') {
      state.speed = 0;
      state.sitAmount = Math.max(0, state.sitAmount - delta * 1.85);
      const ease = state.sitAmount * state.sitAmount * (3 - 2 * state.sitAmount);
      root.position.lerpVectors(standSeatPos, seatedPos, ease);
      root.rotation.y = seatYaw;
      if (state.sitAmount <= 0) {
        const exitTf = computeChairTransforms(chairYaw, null);
        state.lockedApproach = exitTf.approachPos.clone();
        state.sitPhase = 'stepping_out';
        if (onSitStatusChange) onSitStatusChange(false);
      }
    } else if (state.sitPhase === 'stepping_out') {
      const clear = steerToward(state.lockedApproach, delta, true);
      if (clear) {
        state.sitPhase = 'none';
        if (state.pendingModeAfterStand) {
          state.mode = state.pendingModeAfterStand;
          state.pendingModeAfterStand = null;
        }
      }
    } else {
      // Standard Free-Orbit Walking Modes
      const keyForward = (state.keys.w ? 1 : 0) - (state.keys.s ? 1 : 0);
      const keyRight = (state.keys.d ? 1 : 0) - (state.keys.a ? 1 : 0);

      if (keyForward !== 0 || keyRight !== 0) {
        state.mode = 'manual';
        state.manualTarget = null;
        targetRingMat.opacity = 0;
        const len = Math.hypot(keyRight, keyForward);
        const dirX = keyRight / len;
        const dirZ = -keyForward / len;
        const target = root.position.clone().add(new THREE.Vector3(dirX * 0.6, 0, dirZ * 0.6));
        steerToward(target, delta, false);
      } else if (state.mode === 'manual' && state.manualTarget) {
        const done = steerToward(state.manualTarget, delta, false);
        targetRing.scale.setScalar(1 + Math.sin(elapsed * 5) * 0.08);
        if (done) {
          state.manualTarget = null;
          targetRingMat.opacity = 0;
        }
      } else if (state.mode === 'patrol') {
        if (state.patrolPause > 0) {
          state.patrolPause -= delta;
          state.speed = THREE.MathUtils.lerp(state.speed, 0, Math.min(1, delta * 8));
        } else {
          const wp = patrolWaypoints[state.patrolIdx];
          const done = steerToward(wp, delta, false);
          if (done) {
            state.patrolIdx = (state.patrolIdx + 1) % patrolWaypoints.length;
            state.patrolPause = 1.6;
          }
        }
      } else {
        state.speed = THREE.MathUtils.lerp(state.speed, 0, Math.min(1, delta * 8));
      }
    }

    // Speed-matched stride phase prevents foot sliding
    const targetBlend = THREE.MathUtils.clamp(state.speed / 0.7, 0, 1);
    state.walkBlend = THREE.MathUtils.lerp(state.walkBlend, targetBlend, Math.min(1, delta * 10));
    state.walkPhase += state.speed * delta * 6.4;

    applyBodyPose(elapsed, state.sitPhase === 'seated' ? 0.55 : 0.0, 0.0);
  }

  return {
    root,
    state,
    setVisible(v) {
      root.visible = v;
    },
    setTurnDegrees(deg) {
      if (state.sitPhase === 'none' && !state.cinematicControlled) {
        root.rotation.y = THREE.MathUtils.degToRad(deg);
      }
    },
    setMode(mode) {
      state.mode = mode;
      if (mode !== 'manual') {
        state.manualTarget = null;
        targetRingMat.opacity = 0;
      }
      if (state.sitPhase !== 'none') {
        startStandUpSequence(mode);
      }
    },
    setWalkPace(pace) {
      state.walkPace = pace;
    },
    setKey(key, pressed) {
      if (key in state.keys) {
        state.keys[key] = pressed;
        if (pressed && state.sitPhase !== 'none' && !state.cinematicControlled) {
          startStandUpSequence('manual');
        }
      }
    },
    toggleSit: startSitSequence,
    setManualDestination,
    snapSeatedForCinematic,
    releaseFromCinematic,
    update
  };
}
