import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { CHAIR_POS } from '../config/constants.js';

export const COMPANION_POSES = [
  'Idle',
  'Wave',
  'Presenting',
  'Coding',
  'Thinking',
  'Walking',
  'Pointing'
];

const both = (name, w) => ({ [`${name}Left`]: w, [`${name}Right`]: w });

export const COMPANION_EXPRESSIONS = {
  neutral: {},
  smile: { ...both('mouthSmile', 0.75), ...both('browOuterUp', 0.2), ...both('eyeSquint', 0.2), jawOpen: 0.4 },
  thinking: { browOuterUpLeft: 0.5, browDownRight: 0.45, mouthPucker: 0.3, mouthSmileLeft: 0.25, eyeSquintRight: 0.25 },
  surprised: { ...both('browOuterUp', 0.8), ...both('eyeWide', 1), browInnerUp: 0.8, jawOpen: 0.45, mouthFunnel: 0.75 },
  focused: { ...both('browDown', 0.9), ...both('eyeSquint', 0.55), ...both('mouthFrown', 0.2), mouthPucker: 0.15 },
  confident: { ...both('eyeBlink', 1), ...both('mouthSmile', 0.5), ...both('browOuterUp', 0.35) },
  curious: { browOuterUpLeft: 0.8, browOuterUpRight: 0.35, browInnerUp: 0.4, mouthSmileLeft: 0.55, mouthSmileRight: 0.2, eyeWideLeft: 0.4, eyeWideRight: 0.3 },
  excited: { ...both('mouthSmile', 0.9), ...both('browOuterUp', 0.65), ...both('eyeWide', 0.4), browInnerUp: 0.5, jawOpen: 1 }
};

export const COMPANION_EXPRESSION_NAMES = Object.keys(COMPANION_EXPRESSIONS);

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
    { x: 1.92, z: -1.78, r: 0.54 }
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

// Scratch math objects to avoid per-frame allocations
const _euler = new THREE.Euler();
const _turn = new THREE.Quaternion();
const _parentQ = new THREE.Quaternion();
const _parentQInv = new THREE.Quaternion();
const _rootQ = new THREE.Quaternion();
const _bonePos = new THREE.Vector3();
const _childPos = new THREE.Vector3();
const _curDir = new THREE.Vector3();
const _desDir = new THREE.Vector3();
const _deltaWorldQ = new THREE.Quaternion();
const _boneWorldQ = new THREE.Quaternion();
const _newWorldQ = new THREE.Quaternion();
const _parentWorldQ = new THREE.Quaternion();
const _shoulderPos = new THREE.Vector3();
const _elbowRefPos = new THREE.Vector3();
const _wristRefPos = new THREE.Vector3();
const _toTarget = new THREE.Vector3();
const _poleVec = new THREE.Vector3();
const _poleOut = new THREE.Vector3();
const _elbowTarget = new THREE.Vector3();
const _wristTarget = new THREE.Vector3();
const _ikStartQ = new THREE.Quaternion();
const _ikEndQ = new THREE.Quaternion();

function aimBoneTowardWorld(bone, childBone, targetWorldPos, weight = 1.0) {
  if (!bone.parent || weight <= 0.001) return;
  bone.updateWorldMatrix(true, false);
  childBone.updateWorldMatrix(true, false);
  bone.getWorldPosition(_bonePos);
  childBone.getWorldPosition(_childPos);
  _curDir.subVectors(_childPos, _bonePos);
  _desDir.subVectors(targetWorldPos, _bonePos);
  if (_curDir.lengthSq() < 1e-8 || _desDir.lengthSq() < 1e-8) return;
  _curDir.normalize();
  _desDir.normalize();

  _deltaWorldQ.setFromUnitVectors(_curDir, _desDir);
  bone.getWorldQuaternion(_boneWorldQ);
  _newWorldQ.multiplyQuaternions(_deltaWorldQ, _boneWorldQ);
  bone.parent.getWorldQuaternion(_parentWorldQ).invert();
  _ikStartQ.copy(bone.quaternion);
  _ikEndQ.multiplyQuaternions(_parentWorldQ, _newWorldQ);
  if (weight >= 0.999) {
    bone.quaternion.copy(_ikEndQ);
  } else {
    bone.quaternion.slerpQuaternions(_ikStartQ, _ikEndQ, weight);
  }
}

function solveTwoBoneArmIK(upperEntry, foreEntry, handBone, wristWorldPos, poleDirWorld, weight) {
  if (!upperEntry || !foreEntry || !handBone || weight <= 0.001) return;
  const upperBone = upperEntry.bone;
  const foreBone = foreEntry.bone;

  // Restore animated pose first so IK never accumulates drift across frames
  restoreBoneIfApplied(upperEntry);
  restoreBoneIfApplied(foreEntry);
  upperEntry.animated.copy(upperBone.quaternion);
  foreEntry.animated.copy(foreBone.quaternion);

  upperBone.updateWorldMatrix(true, false);
  foreBone.updateWorldMatrix(true, false);
  handBone.updateWorldMatrix(true, false);

  upperBone.getWorldPosition(_shoulderPos);
  foreBone.getWorldPosition(_elbowRefPos);
  handBone.getWorldPosition(_wristRefPos);

  const lenA = _shoulderPos.distanceTo(_elbowRefPos);
  const lenB = _elbowRefPos.distanceTo(_wristRefPos);
  _toTarget.subVectors(wristWorldPos, _shoulderPos);
  const distRaw = _toTarget.length();
  if (distRaw < 1e-5) return;

  const dist = THREE.MathUtils.clamp(distRaw, Math.abs(lenA - lenB) + 0.01, (lenA + lenB) * 0.995);
  _toTarget.multiplyScalar(1 / distRaw);

  const cosAngle = THREE.MathUtils.clamp((lenA * lenA + dist * dist - lenB * lenB) / (2 * lenA * dist), -1, 1);
  const along = lenA * cosAngle;
  const perp = lenA * Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));

  // Project pole direction perpendicular to shoulder->wrist axis
  _poleOut.copy(poleDirWorld).addScaledVector(_toTarget, -poleDirWorld.dot(_toTarget));
  if (_poleOut.lengthSq() < 1e-6) _poleOut.set(0, -1, 0);
  _poleOut.normalize();

  _elbowTarget.copy(_shoulderPos).addScaledVector(_toTarget, along).addScaledVector(_poleOut, perp);

  aimBoneTowardWorld(upperBone, foreBone, _elbowTarget, weight);
  upperBone.updateWorldMatrix(true, true);
  aimBoneTowardWorld(foreBone, handBone, wristWorldPos, weight);

  upperEntry.applied.copy(upperBone.quaternion);
  foreEntry.applied.copy(foreBone.quaternion);
}

function rotateBoneInRootSpace(entry, root, pitch, yaw, roll = 0) {
  const { bone, animated, applied } = entry;
  if (!bone.parent) return;
  if (bone.quaternion.equals(applied)) bone.quaternion.copy(animated);
  animated.copy(bone.quaternion);
  root.getWorldQuaternion(_rootQ).invert();
  bone.parent.getWorldQuaternion(_parentQ).premultiply(_rootQ);
  _parentQInv.copy(_parentQ).invert();
  _turn.setFromEuler(_euler.set(pitch, yaw, roll, 'YXZ'));
  bone.quaternion.premultiply(_turn.multiply(_parentQ).premultiply(_parentQInv));
  applied.copy(bone.quaternion);
}

function restoreBoneIfApplied(entry) {
  if (entry.bone.quaternion.equals(entry.applied)) {
    entry.bone.quaternion.copy(entry.animated);
    entry.applied.set(0, 0, 0, 0);
  }
}

export function createStylizedCharacter({
  scene,
  getChairYaw = () => 0,
  onChairZChange = null,
  url = './character.glb',
  position = [-1.38, 0.018, -0.58],
  rotationY = 0.52,
  initialPose = 'Wave',
  initialExpression = 'smile',
  initialSeated = true
} = {}) {
  const root = new THREE.Group();
  root.name = 'StylizedCompanionCharacter';
  root.position.set(position[0], position[1], position[2]);
  root.rotation.y = rotationY;

  // Gentle local lavender rim/fill light so the companion reads clearly against dark studio walls
  const fillLight = new THREE.PointLight(0xe6dcff, 1.35, 3.2, 1.8);
  fillLight.position.set(-0.35, 1.95, 0.85);
  root.add(fillLight);

  // Pulsing amber floor ring for Click-to-Walk destinations
  const targetRingMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide
  });
  const targetRing = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.16, 32), targetRingMat);
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.position.y = 0.024;
  if (scene) scene.add(targetRing);

  const patrolWaypoints = [
    new THREE.Vector3(-1.35, 0.018, -0.45),
    new THREE.Vector3(-1.45, 0.018, 0.88),
    new THREE.Vector3(0.35, 0.018, 1.15),
    new THREE.Vector3(1.42, 0.018, 0.55),
    new THREE.Vector3(1.08, 0.018, -0.42)
  ];

  const state = {
    mode: 'idle', // 'idle' | 'patrol' | 'manual'
    walkPace: 1.0,
    speed: 0,
    patrolIdx: 0,
    patrolPause: 0,
    manualTarget: null,
    keys: { w: false, a: false, s: false, d: false },
    sitPhase: initialSeated ? 'seated' : 'none', // 'none' | 'approaching' | 'aligning' | 'sitting_down' | 'seated' | 'standing_up' | 'stepping_out'
    sitAmount: initialSeated ? 1 : 0,
    lockedApproach: null,
    lockedChairYaw: 0,
    pendingModeAfterStand: null
  };

  let mixer = null;
  let actions = {};
  let activeAction = null;
  let activeClipName = null;
  let preferredPose = initialPose;
  let currentExpression = initialExpression;
  let showDesk = false;
  let loadedScene = null;
  let faces = [];
  let lookBones = [];
  let legBones = {
    leftThigh: null,
    rightThigh: null,
    leftCalf: null,
    rightCalf: null
  };
  let armBones = {
    leftUpper: null,
    leftFore: null,
    leftHand: null,
    rightUpper: null,
    rightFore: null,
    rightHand: null
  };
  let userVisible = true;
  let cinematicHidden = false;
  function syncVisibility() {
    root.visible = userVisible && !cinematicHidden;
  }

  let currentChairZ = initialSeated ? CHAIR_POS.z - 0.26 : CHAIR_POS.z;
  let isLoaded = false;

  if (initialSeated) {
    const startChairYaw = getChairYaw();
    const startOffset = new THREE.Vector3(0, 0, 0.05).applyAxisAngle(new THREE.Vector3(0, 1, 0), startChairYaw);
    root.position.set(CHAIR_POS.x + startOffset.x, -0.35, currentChairZ + startOffset.z);
    root.rotation.y = startChairYaw + Math.PI;
    if (onChairZChange) onChairZChange(currentChairZ);
  }

  const pointerTarget = { x: 0, y: 0 };
  const lookCurrent = { x: 0, y: 0 };
  const blink = { next: 2.2, t: 1 };
  const easedWeights = {};

  function updatePropVisibility() {
    if (!loadedScene) return;
    const laptop = loadedScene.getObjectByName('Laptop');
    const desk = loadedScene.getObjectByName('Desk');
    const isStandingCoding = activeClipName === 'Coding' && state.sitPhase === 'none';
    if (laptop) laptop.visible = isStandingCoding;
    if (desk) desk.visible = isStandingCoding && showDesk;
  }

  function playClip(clipName, immediate = false) {
    if (activeClipName === clipName && activeAction) return;
    const nextAction = actions[clipName];
    if (!nextAction) return;

    if (activeAction && !immediate) {
      activeAction.fadeOut(0.3);
    }
    nextAction.reset();
    if (immediate) {
      nextAction.play();
    } else {
      nextAction.fadeIn(0.3).play();
    }
    activeAction = nextAction;
    activeClipName = clipName;
    updatePropVisibility();
  }

  function computeChairTransforms(chairYaw, fromPos, chairZ = CHAIR_POS.z) {
    const up = new THREE.Vector3(0, 1, 0);
    const center = new THREE.Vector3(CHAIR_POS.x, CHAIR_POS.y, chairZ);
    // In chair local space, backrest is at +Z, open front is at -Z.
    // Facing the desk (-Z) when chairYaw = 0 -> seatYaw = chairYaw + Math.PI
    const seatYaw = chairYaw + Math.PI;

    const candidates = [
      { offset: new THREE.Vector3(0, 0, -0.68), bonus: -0.25 },
      { offset: new THREE.Vector3(-0.62, 0, -0.22), bonus: 0.0 },
      { offset: new THREE.Vector3(0.62, 0, -0.22), bonus: 0.0 },
      { offset: new THREE.Vector3(-0.64, 0, 0.28), bonus: 0.15 },
      { offset: new THREE.Vector3(0.64, 0, 0.28), bonus: 0.15 },
      { offset: new THREE.Vector3(0, 0, 0.72), bonus: 0.35 }
    ];

    let bestPos = null;
    let bestScore = Infinity;

    for (const c of candidates) {
      const worldOffset = c.offset.clone().applyAxisAngle(up, chairYaw);
      const wp = center.clone().add(worldOffset);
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
      bestPos = new THREE.Vector3(-0.62, 0.018, -0.88);
    }

    const standOffset = new THREE.Vector3(0, 0, -0.02).applyAxisAngle(up, chairYaw);
    const standSeatPos = new THREE.Vector3(center.x + standOffset.x, 0.018, center.z + standOffset.z);

    // Places hips cleanly on the seat cushion (top y ≈ 0.495) with sneakers just above the rug
    const seatedOffset = new THREE.Vector3(0, 0, 0.05).applyAxisAngle(up, chairYaw);
    const seatedPos = new THREE.Vector3(center.x + seatedOffset.x, -0.35, center.z + seatedOffset.z);

    return { approachPos: bestPos, standSeatPos, seatedPos, seatYaw };
  }

  function startSitSequence() {
    if (state.sitPhase === 'seated' || state.sitPhase === 'sitting_down' || state.sitPhase === 'approaching' || state.sitPhase === 'aligning') {
      startStandUpSequence();
      return;
    }
    const chairYaw = getChairYaw();
    const { approachPos } = computeChairTransforms(chairYaw, root.position);
    state.lockedApproach = approachPos.clone();
    state.lockedChairYaw = chairYaw;
    state.manualTarget = null;
    targetRingMat.opacity = 0;
    state.sitPhase = 'approaching';
  }

  function startStandUpSequence(nextMode = null) {
    state.pendingModeAfterStand = nextMode;
    if (state.sitPhase === 'approaching' || state.sitPhase === 'aligning') {
      state.sitPhase = 'none';
      if (nextMode) state.mode = nextMode;
      return;
    }
    if (state.sitPhase === 'seated' || state.sitPhase === 'sitting_down') {
      state.sitPhase = 'standing_up';
    }
  }

  function setManualDestination(worldPoint) {
    const dest = clampToWalkableArea(worldPoint.clone(), false);
    dest.y = getSurfaceHeightAt(dest.x, dest.z);
    state.manualTarget = dest;
    state.mode = 'manual';
    targetRing.position.set(dest.x, dest.y + 0.008, dest.z);
    targetRingMat.opacity = 0.85;
    if (state.sitPhase !== 'none') {
      startStandUpSequence('manual');
    }
  }

  function steerToward(target, delta, ignoreChair = false) {
    const dx = target.x - root.position.x;
    const dz = target.z - root.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.06) {
      state.speed = THREE.MathUtils.lerp(state.speed, 0, Math.min(1, delta * 10));
      return true;
    }

    const desiredYaw = Math.atan2(dx, dz);
    const diff = normalizeAngle(desiredYaw - root.rotation.y);
    root.rotation.y += diff * Math.min(1, delta * 7.5);

    const maxSpeed = 1.05 * state.walkPace;
    const slowFactor = THREE.MathUtils.clamp(dist / 0.45, 0.28, 1);
    const targetSpeed = maxSpeed * slowFactor;
    state.speed = THREE.MathUtils.lerp(state.speed, targetSpeed, Math.min(1, delta * 6.5));

    const step = Math.min(dist, state.speed * delta);
    root.position.x += (dx / dist) * step;
    root.position.z += (dz / dist) * step;
    clampToWalkableArea(root.position, ignoreChair);
    root.position.y = getSurfaceHeightAt(root.position.x, root.position.z);
    return false;
  }

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loader.load(
    url,
    (gltf) => {
      loadedScene = cloneSkeleton(gltf.scene);
      faces = [];
      lookBones = [];
      legBones = { leftThigh: null, rightThigh: null, leftCalf: null, rightCalf: null };
      armBones = {
        leftUpper: null,
        leftFore: null,
        leftHand: null,
        rightUpper: null,
        rightFore: null,
        rightHand: null
      };

      const makeTrackEntry = (bone) => ({
        bone,
        animated: bone.quaternion.clone(),
        applied: new THREE.Quaternion(0, 0, 0, 0)
      });

      loadedScene.traverse((obj) => {
        if (obj.isBone) {
          if (/^(Head|LeftEye|RightEye)$/.test(obj.name)) {
            lookBones.push(makeTrackEntry(obj));
          } else if (obj.name === 'LeftUpLeg') {
            legBones.leftThigh = makeTrackEntry(obj);
          } else if (obj.name === 'RightUpLeg') {
            legBones.rightThigh = makeTrackEntry(obj);
          } else if (obj.name === 'LeftLeg') {
            legBones.leftCalf = makeTrackEntry(obj);
          } else if (obj.name === 'RightLeg') {
            legBones.rightCalf = makeTrackEntry(obj);
          } else if (obj.name === 'LeftArm') {
            armBones.leftUpper = makeTrackEntry(obj);
          } else if (obj.name === 'LeftForeArm') {
            armBones.leftFore = makeTrackEntry(obj);
          } else if (obj.name === 'LeftHand') {
            armBones.leftHand = obj;
          } else if (obj.name === 'RightArm') {
            armBones.rightUpper = makeTrackEntry(obj);
          } else if (obj.name === 'RightForeArm') {
            armBones.rightFore = makeTrackEntry(obj);
          } else if (obj.name === 'RightHand') {
            armBones.rightHand = obj;
          }
        }
        if (!obj.isMesh) return;
        const isGlass = obj.name === 'GlassesLenses';
        const skipShadow = isGlass || /^(Eyes|Teeth|Tongue|Lashes|Brows|Watch|GlassesFrame)$/.test(obj.name);
        obj.castShadow = !skipShadow;
        obj.receiveShadow = !isGlass && obj.name !== 'Eyes';
        obj.frustumCulled = false;
        if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
          obj.morphTargetInfluences = obj.morphTargetInfluences.slice();
          faces.push(obj);
        }
      });

      root.add(loadedScene);

      mixer = new THREE.AnimationMixer(loadedScene);
      actions = {};
      for (const clip of gltf.animations) {
        actions[clip.name] = mixer.clipAction(clip);
      }

      isLoaded = true;
      playClip(state.sitPhase === 'seated' ? 'Coding' : preferredPose, true);
      if (state.sitPhase === 'seated' && mixer) {
        mixer.update(0);
      }
    },
    undefined,
    (err) => {
      console.error('[StylizedCharacter] Failed to load character.glb:', err);
    }
  );

  function update(delta, elapsed, onSitStatusChange) {
    if (!isLoaded || !root.visible) return;
    const dt = Math.min(delta, 0.1);

    // 1. Update Locomotion & Chair Sit State Machine
    const chairYaw = getChairYaw();

    if (state.sitPhase === 'approaching' && Math.abs(chairYaw - state.lockedChairYaw) > 0.05) {
      const updated = computeChairTransforms(chairYaw, root.position);
      state.lockedApproach = updated.approachPos.clone();
      state.lockedChairYaw = chairYaw;
    }

    // Smoothly scoot the chair closer to the desk when seated facing the keyboard
    const facingDesk = Math.cos(chairYaw) > 0.72;
    const isSeatedPhase = state.sitPhase === 'sitting_down' || state.sitPhase === 'seated';
    const targetChairZ = isSeatedPhase && facingDesk ? CHAIR_POS.z - 0.26 * state.sitAmount : CHAIR_POS.z;
    currentChairZ = THREE.MathUtils.lerp(currentChairZ, targetChairZ, Math.min(1, dt * 6.0));
    if (onChairZChange) onChairZChange(currentChairZ);

    const { standSeatPos, seatedPos, seatYaw } = computeChairTransforms(chairYaw, root.position, currentChairZ);

    if (state.sitPhase === 'approaching') {
      const arrived = steerToward(state.lockedApproach, dt, true);
      if (arrived) state.sitPhase = 'aligning';
    } else if (state.sitPhase === 'aligning') {
      const posErr = root.position.distanceTo(standSeatPos);
      root.position.lerp(standSeatPos, Math.min(1, dt * 7.5));
      state.speed = posErr > 0.04 ? 0.55 : 0;

      const yawDiff = normalizeAngle(seatYaw - root.rotation.y);
      root.rotation.y += yawDiff * Math.min(1, dt * 9.0);

      if (posErr < 0.03 && Math.abs(yawDiff) < 0.06) {
        root.position.copy(standSeatPos);
        root.rotation.y = seatYaw;
        state.speed = 0;
        state.sitPhase = 'sitting_down';
      }
    } else if (state.sitPhase === 'sitting_down') {
      state.speed = 0;
      state.sitAmount = Math.min(1, state.sitAmount + dt * 1.75);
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
      state.sitAmount = Math.max(0, state.sitAmount - dt * 1.9);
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
      const clear = steerToward(state.lockedApproach, dt, true);
      if (clear) {
        state.sitPhase = 'none';
        if (state.pendingModeAfterStand) {
          state.mode = state.pendingModeAfterStand;
          state.pendingModeAfterStand = null;
        }
      }
    } else {
      const keyForward = (state.keys.w ? 1 : 0) - (state.keys.s ? 1 : 0);
      const keyRight = (state.keys.d ? 1 : 0) - (state.keys.a ? 1 : 0);

      if (keyForward !== 0 || keyRight !== 0) {
        state.mode = 'manual';
        state.manualTarget = null;
        targetRingMat.opacity = 0;
        const len = Math.hypot(keyRight, keyForward);
        const target = root.position.clone().add(
          new THREE.Vector3((keyRight / len) * 0.65, 0, (-keyForward / len) * 0.65)
        );
        steerToward(target, dt, false);
      } else if (state.mode === 'manual' && state.manualTarget) {
        const done = steerToward(state.manualTarget, dt, false);
        targetRing.scale.setScalar(1 + Math.sin(elapsed * 5) * 0.08);
        if (done) {
          state.manualTarget = null;
          targetRingMat.opacity = 0;
        }
      } else if (state.mode === 'patrol') {
        if (state.patrolPause > 0) {
          state.patrolPause -= dt;
          state.speed = THREE.MathUtils.lerp(state.speed, 0, Math.min(1, dt * 8));
        } else {
          const wp = patrolWaypoints[state.patrolIdx];
          const done = steerToward(wp, dt, false);
          if (done) {
            state.patrolIdx = (state.patrolIdx + 1) % patrolWaypoints.length;
            state.patrolPause = 1.6;
          }
        }
      } else {
        state.speed = THREE.MathUtils.lerp(state.speed, 0, Math.min(1, dt * 8));
      }
    }

    // 2. Choose Matching Animation Clip (Walking / Coding-seated / Selected Pose)
    const isMoving = state.speed > 0.08;
    const isSitting = state.sitPhase === 'sitting_down' || state.sitPhase === 'seated' || state.sitPhase === 'standing_up';

    if (isSitting) {
      playClip('Coding', false);
      if (activeAction) activeAction.timeScale = 1.0;
    } else if (isMoving) {
      playClip('Walking', false);
      if (activeAction) {
        activeAction.timeScale = THREE.MathUtils.clamp(state.speed / 0.85, 0.55, 1.9);
      }
    } else {
      playClip(preferredPose, false);
      if (activeAction) {
        activeAction.timeScale = preferredPose === 'Walking' ? state.walkPace : 1.0;
      }
    }

    // 3. Advance Animation Mixer
    if (mixer) {
      mixer.update(dt);
    }

    // 4. Procedural 90° Seated Leg Bend + Keyboard Arm IK on Top of Coding Animation
    const easeSit = state.sitAmount * state.sitAmount * (3 - 2 * state.sitAmount);
    if (legBones.leftThigh && legBones.rightThigh && legBones.leftCalf && legBones.rightCalf) {
      if (easeSit > 0.001) {
        rotateBoneInRootSpace(legBones.leftThigh, root, -1.52 * easeSit, -0.04 * easeSit, 0);
        rotateBoneInRootSpace(legBones.rightThigh, root, -1.52 * easeSit, 0.04 * easeSit, 0);
        root.updateMatrixWorld(true);
        rotateBoneInRootSpace(legBones.leftCalf, root, 1.48 * easeSit, 0, 0);
        rotateBoneInRootSpace(legBones.rightCalf, root, 1.48 * easeSit, 0, 0);
      } else {
        restoreBoneIfApplied(legBones.leftThigh);
        restoreBoneIfApplied(legBones.rightThigh);
        restoreBoneIfApplied(legBones.leftCalf);
        restoreBoneIfApplied(legBones.rightCalf);
      }
    }

    // Reach hands right onto the keyboard home row when seated facing the desk
    const kbReachWeight = facingDesk ? easeSit : 0;
    if (kbReachWeight > 0.001) {
      const lTapY = Math.max(0, Math.sin(elapsed * 8.4)) * 0.008;
      const rTapY = Math.max(0, Math.sin(elapsed * 9.1 + 1.4)) * 0.008;
      const lDriftX = Math.sin(elapsed * 1.9) * 0.016;
      const rDriftX = Math.cos(elapsed * 2.2) * 0.016;

      // Keyboard center is at (-0.06, 0.778 top, -1.82). Wrists sit just behind the keys so fingers hover on the keys.
      _wristTarget.set(-0.14 + lDriftX, 0.805 + lTapY, -1.735);
      _poleVec.set(-0.7, -0.75, 0.35);
      solveTwoBoneArmIK(armBones.leftUpper, armBones.leftFore, armBones.leftHand, _wristTarget, _poleVec, kbReachWeight);

      _wristTarget.set(0.02 + rDriftX, 0.805 + rTapY, -1.735);
      _poleVec.set(0.7, -0.75, 0.35);
      solveTwoBoneArmIK(armBones.rightUpper, armBones.rightFore, armBones.rightHand, _wristTarget, _poleVec, kbReachWeight);
    } else {
      if (armBones.leftUpper) restoreBoneIfApplied(armBones.leftUpper);
      if (armBones.leftFore) restoreBoneIfApplied(armBones.leftFore);
      if (armBones.rightUpper) restoreBoneIfApplied(armBones.rightUpper);
      if (armBones.rightFore) restoreBoneIfApplied(armBones.rightFore);
    }

    // 5. Facial Expressions + Natural Random Eye Blink
    const targetExpr = COMPANION_EXPRESSIONS[currentExpression] || {};
    if (elapsed > blink.next) {
      blink.t = 0;
      blink.next = elapsed + 2 + Math.random() * 3.5;
    }
    blink.t = Math.min(1, blink.t + dt / 0.18);
    const lid = Math.sin(Math.PI * blink.t);

    for (const mesh of faces) {
      const influences = mesh.morphTargetInfluences;
      const dict = mesh.morphTargetDictionary;
      for (const [name, idx] of Object.entries(dict)) {
        const key = `${mesh.uuid}:${name}`;
        const prev = easedWeights[key] ?? 0;
        const next = THREE.MathUtils.damp(prev, targetExpr[name] ?? 0, 9, dt);
        easedWeights[key] = next;
        if (name.startsWith('eyeBlink')) {
          influences[idx] = Math.max(next, lid);
        } else if (name.startsWith('eye')) {
          influences[idx] = next * (1 - lid);
        } else {
          influences[idx] = next;
        }
      }
    }

    // 6. Subtle Head & Eye Tracking Toward Pointer
    const trackAmount = isMoving ? 0.35 : isSitting ? 0.3 : activeClipName === 'Coding' ? 0.25 : 1.0;
    lookCurrent.x = THREE.MathUtils.damp(lookCurrent.x, pointerTarget.x * trackAmount, 5, dt);
    lookCurrent.y = THREE.MathUtils.damp(lookCurrent.y, pointerTarget.y * trackAmount, 5, dt);

    for (const entry of lookBones) {
      const isHead = entry.bone.name === 'Head';
      rotateBoneInRootSpace(
        entry,
        root,
        -lookCurrent.y * (isHead ? 0.22 : 0.16),
        lookCurrent.x * (isHead ? 0.42 : 0.26),
        0
      );
    }
  }

  return {
    root,
    state,
    setPose(poseName) {
      if (!COMPANION_POSES.includes(poseName)) return;
      preferredPose = poseName;
      if (poseName === 'Walking') {
        state.mode = 'patrol';
        state.patrolPause = 0;
      } else if (state.mode === 'patrol') {
        state.mode = 'idle';
      }
      if (state.sitPhase === 'none' && state.speed <= 0.08) {
        playClip(poseName, false);
      }
    },
    setExpression(exprName) {
      if (!(exprName in COMPANION_EXPRESSIONS)) return;
      currentExpression = exprName;
    },
    setPointerNDC(x, y) {
      pointerTarget.x = THREE.MathUtils.clamp(x, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(y, -1, 1);
    },
    setTurnDegrees(deg) {
      if (state.sitPhase === 'none') {
        root.rotation.y = THREE.MathUtils.degToRad(deg);
      }
    },
    setMode(mode) {
      state.mode = mode;
      if (mode !== 'manual') {
        state.manualTarget = null;
        targetRingMat.opacity = 0;
      }
      if (mode === 'patrol') {
        state.patrolPause = 0;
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
        if (pressed && state.sitPhase !== 'none') {
          startStandUpSequence('manual');
        }
      }
    },
    toggleSit: startSitSequence,
    setManualDestination,
    setShowDesk(visible) {
      showDesk = Boolean(visible);
      updatePropVisibility();
    },
    setVisible(visible) {
      userVisible = Boolean(visible);
      syncVisibility();
    },
    setCinematicHidden(hidden) {
      cinematicHidden = Boolean(hidden);
      syncVisibility();
    },
    update
  };
}
