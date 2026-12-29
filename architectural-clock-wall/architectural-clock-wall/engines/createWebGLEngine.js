import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { CLOCK_MODES, LIGHTING_PRESETS, SCENE_LAYOUT } from '../constants/sceneConfig.js';
import {
  createPlasterCanvas,
  createVeneerCanvas,
  createWalnutCanvas,
  createGlowTexture,
  createTriptychPanelCanvases,
  createGlyphTexture,
} from '../utils/proceduralTextures.js';
import { createSafeWebGLRenderer, disposeWebGLRenderer } from '../utils/webglHelper.js';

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
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

export function createWebGLEngine({
  container,
  audio,
  initialMode = CLOCK_MODES.LIVE,
  initialLighting = 'gallery',
  onDetachedCountChange,
  onTimeStringChange,
}) {
  const renderer = createSafeWebGLRenderer(container);
  if (!renderer) return null;

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  const scene = new THREE.Scene();
  const preset0 = LIGHTING_PRESETS[initialLighting] || LIGHTING_PRESETS.gallery;
  scene.background = new THREE.Color(preset0.bgHex);

  const width = container.clientWidth || 800;
  const height = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(SCENE_LAYOUT.camera.fov, width / height, 0.1, 40);

  const camState = {
    yaw: SCENE_LAYOUT.camera.defaultYaw,
    pitch: SCENE_LAYOUT.camera.defaultPitch,
    distance: SCENE_LAYOUT.camera.defaultDistance,
    targetYaw: SCENE_LAYOUT.camera.defaultYaw,
    targetPitch: SCENE_LAYOUT.camera.defaultPitch,
    targetDistance: SCENE_LAYOUT.camera.defaultDistance,
    lookAt: new THREE.Vector3(SCENE_LAYOUT.camera.targetX, SCENE_LAYOUT.camera.targetY, 0.05),
  };

  function updateCameraTransform(instant = false) {
    const k = instant ? 1 : 0.1;
    camState.yaw += (camState.targetYaw - camState.yaw) * k;
    camState.pitch += (camState.targetPitch - camState.pitch) * k;
    camState.distance += (camState.targetDistance - camState.distance) * k;

    const cx = camState.lookAt.x + Math.sin(camState.yaw) * Math.cos(camState.pitch) * camState.distance;
    const cy = camState.lookAt.y + Math.sin(camState.pitch) * camState.distance;
    const cz = camState.lookAt.z + Math.cos(camState.yaw) * Math.cos(camState.pitch) * camState.distance;

    camera.position.set(cx, cy, cz);
    camera.lookAt(camState.lookAt);
  }
  updateCameraTransform(true);

  // ---------------- Physics World ----------------
  const world = new CANNON.World();
  world.gravity.set(0, -9.81, 0);
  world.broadphase = new CANNON.SAPBroadphase(world);
  world.allowSleep = false;

  const defaultMat = new CANNON.Material('default');
  const wallMat = new CANNON.Material('wall');
  const sphereMat = new CANNON.Material('sphere');

  world.addContactMaterial(new CANNON.ContactMaterial(defaultMat, wallMat, { friction: 0.45, restitution: 0.28 }));
  world.addContactMaterial(new CANNON.ContactMaterial(defaultMat, defaultMat, { friction: 0.42, restitution: 0.26 }));
  world.addContactMaterial(new CANNON.ContactMaterial(sphereMat, defaultMat, { friction: 0.28, restitution: 0.56 }));
  world.addContactMaterial(new CANNON.ContactMaterial(sphereMat, wallMat, { friction: 0.32, restitution: 0.52 }));

  function addStaticPlane(position, quatAxis, quatAngle) {
    const body = new CANNON.Body({ mass: 0, material: wallMat });
    body.addShape(new CANNON.Plane());
    body.position.set(position[0], position[1], position[2]);
    if (quatAxis) body.quaternion.setFromAxisAngle(new CANNON.Vec3(...quatAxis), quatAngle);
    world.addBody(body);
    return body;
  }

  // Room collision boundaries
  addStaticPlane([0, SCENE_LAYOUT.floorY, 0], [1, 0, 0], -Math.PI / 2); // Floor
  addStaticPlane([0, SCENE_LAYOUT.ceilingY, 0], [1, 0, 0], Math.PI / 2); // Ceiling
  addStaticPlane([0, 0, 0.0], null, 0); // Back plaster wall
  addStaticPlane([SCENE_LAYOUT.wallLeftX, 0, 0], [0, 1, 0], Math.PI / 2); // Left wall
  addStaticPlane([SCENE_LAYOUT.wallRightX, 0, 0], [0, 1, 0], -Math.PI / 2); // Right wall
  addStaticPlane([0, 0, 3.2], [0, 1, 0], Math.PI); // Front containment

  // Proud veneer panel static box collider
  const veneerCollider = new CANNON.Body({ mass: 0, material: wallMat });
  veneerCollider.addShape(
    new CANNON.Box(new CANNON.Vec3(SCENE_LAYOUT.veneer.width * 0.5, SCENE_LAYOUT.veneer.height * 0.5, SCENE_LAYOUT.veneer.depth * 0.5))
  );
  veneerCollider.position.set(SCENE_LAYOUT.veneer.x, -0.03, SCENE_LAYOUT.veneer.depth * 0.5);
  world.addBody(veneerCollider);

  // ---------------- Lighting ----------------
  const ambientLight = new THREE.AmbientLight(preset0.ambientColor, preset0.ambientIntensity);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(preset0.keyColor, preset0.keyIntensity);
  keyLight.position.set(-1.4, 2.8, 4.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -5.2;
  keyLight.shadow.camera.right = 4.2;
  keyLight.shadow.camera.top = 2.6;
  keyLight.shadow.camera.bottom = -2.4;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Right ceiling recessed spotlight washing the veneer panel
  const veneerSpot = new THREE.SpotLight(preset0.spotColor, preset0.spotIntensity, 7.5, Math.PI * 0.34, 0.72, 1.35);
  veneerSpot.position.set(1.98, 1.66, 0.34);
  veneerSpot.target.position.set(1.92, -0.25, 0.06);
  veneerSpot.castShadow = true;
  veneerSpot.shadow.mapSize.set(1024, 1024);
  veneerSpot.shadow.bias = -0.0006;
  scene.add(veneerSpot);
  scene.add(veneerSpot.target);

  // Overhead linear picture light above the 3 mountain frames
  const pictureLight = new THREE.SpotLight(
    preset0.pictureLightColor,
    preset0.pictureLightIntensity,
    5.4,
    Math.PI * 0.44,
    0.78,
    1.25
  );
  pictureLight.position.set(SCENE_LAYOUT.triptych.centerX, SCENE_LAYOUT.triptych.lightY - 0.02, 0.36);
  pictureLight.target.position.set(SCENE_LAYOUT.triptych.centerX, -0.15, 0.04);
  scene.add(pictureLight);
  scene.add(pictureLight.target);

  // Recessed warm cove light on the left soffit
  const coveLight = new THREE.PointLight(0xffd9a0, preset0.coveIntensity, 5.2, 1.5);
  coveLight.position.set(SCENE_LAYOUT.triptych.centerX, 1.56, 0.28);
  scene.add(coveLight);

  // ---------------- Textures & Materials ----------------
  const plasterTex = new THREE.CanvasTexture(createPlasterCanvas());
  plasterTex.wrapS = THREE.RepeatWrapping;
  plasterTex.wrapT = THREE.RepeatWrapping;
  plasterTex.repeat.set(3.2, 2.0);
  plasterTex.colorSpace = THREE.SRGBColorSpace;

  const veneerTex = new THREE.CanvasTexture(createVeneerCanvas());
  veneerTex.colorSpace = THREE.SRGBColorSpace;

  const walnutTex = new THREE.CanvasTexture(createWalnutCanvas());
  walnutTex.colorSpace = THREE.SRGBColorSpace;

  const glowTex = createGlowTexture('#FFF0CC', '#FFCE85');

  const plasterMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    color: new THREE.Color(preset0.wallTint),
    roughness: 0.92,
    metalness: 0.02,
  });

  const veneerMat = new THREE.MeshStandardMaterial({
    map: veneerTex,
    color: new THREE.Color(preset0.veneerTint),
    roughness: 0.78,
    metalness: 0.04,
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.62,
    metalness: 0.06,
  });

  const feltMat = new THREE.MeshStandardMaterial({
    color: 0x161311,
    roughness: 0.98,
    metalness: 0.0,
  });

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x18191b,
    roughness: 0.42,
    metalness: 0.18,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4ae62,
    roughness: 0.28,
    metalness: 0.86,
  });

  const tealMat = new THREE.MeshStandardMaterial({
    color: 0x1d7c82,
    roughness: 0.44,
    metalness: 0.12,
  });

  // ---------------- Architecture ----------------
  // Continuous left + center smooth plaster wall (left slats removed)
  const plasterWidth = SCENE_LAYOUT.plasterRightX - SCENE_LAYOUT.wallLeftX;
  const plasterWall = new THREE.Mesh(new THREE.BoxGeometry(plasterWidth, 3.6, 0.14), plasterMat);
  plasterWall.position.set(SCENE_LAYOUT.wallLeftX + plasterWidth * 0.5, -0.03, -0.07);
  plasterWall.receiveShadow = true;
  scene.add(plasterWall);

  // Subtle shadow-reveal gap seam between plaster and proud veneer panel
  const seamMesh = new THREE.Mesh(new THREE.BoxGeometry(0.014, 3.56, 0.04), feltMat);
  seamMesh.position.set(SCENE_LAYOUT.plasterRightX, -0.03, 0.012);
  scene.add(seamMesh);

  // Right proud beige-taupe veneer panel
  const veneerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(SCENE_LAYOUT.veneer.width, SCENE_LAYOUT.veneer.height, SCENE_LAYOUT.veneer.depth),
    veneerMat
  );
  veneerMesh.position.set(SCENE_LAYOUT.veneer.x, -0.03, SCENE_LAYOUT.veneer.depth * 0.5);
  veneerMesh.receiveShadow = true;
  veneerMesh.castShadow = true;
  scene.add(veneerMesh);

  // Right acoustic wood slats on dark felt backing
  const slatPanelWidth = SCENE_LAYOUT.wallRightX - (SCENE_LAYOUT.veneer.x + SCENE_LAYOUT.veneer.width * 0.5);
  const feltBacking = new THREE.Mesh(new THREE.BoxGeometry(slatPanelWidth + 0.1, 3.6, 0.04), feltMat);
  feltBacking.position.set(SCENE_LAYOUT.veneer.x + SCENE_LAYOUT.veneer.width * 0.5 + slatPanelWidth * 0.5, -0.03, 0.0);
  feltBacking.receiveShadow = true;
  scene.add(feltBacking);

  for (let i = 0; i < SCENE_LAYOUT.slats.count; i++) {
    const sx = SCENE_LAYOUT.slats.startX + i * SCENE_LAYOUT.slats.spacing;
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(SCENE_LAYOUT.slats.width, SCENE_LAYOUT.slats.height, SCENE_LAYOUT.slats.depth),
      walnutMat
    );
    slat.position.set(sx, -0.03, 0.032);
    slat.castShadow = true;
    slat.receiveShadow = true;
    scene.add(slat);
  }

  // Ceiling soffit
  const soffitWidth = SCENE_LAYOUT.wallRightX - SCENE_LAYOUT.wallLeftX + 0.6;
  const soffitMat = new THREE.MeshStandardMaterial({ color: 0xe3dcd4, roughness: 0.9, metalness: 0.02 });
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(soffitWidth, 0.18, 0.9), soffitMat);
  soffit.position.set((SCENE_LAYOUT.wallLeftX + SCENE_LAYOUT.wallRightX) * 0.5, SCENE_LAYOUT.ceilingY + 0.09, 0.36);
  soffit.receiveShadow = true;
  scene.add(soffit);

  // Recessed LED spotlight trim + warm emitter above veneer panel
  const spotTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.075, 0.014, 32), matteBlackMat);
  spotTrim.position.set(1.98, SCENE_LAYOUT.ceilingY + 0.002, 0.25);
  scene.add(spotTrim);

  const spotEmitterMat = new THREE.MeshBasicMaterial({ color: 0xfff3d4 });
  const spotEmitter = new THREE.Mesh(new THREE.CircleGeometry(0.062, 28), spotEmitterMat);
  spotEmitter.rotation.x = Math.PI / 2;
  spotEmitter.position.set(1.98, SCENE_LAYOUT.ceilingY - 0.006, 0.25);
  scene.add(spotEmitter);

  // Soft additive warm wall-wash scallop on the veneer panel
  const veneerWashMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const veneerWash = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.85), veneerWashMat);
  veneerWash.position.set(1.95, 0.85, SCENE_LAYOUT.veneer.depth + 0.004);
  scene.add(veneerWash);

  // Recessed warm LED ceiling cove strip on the left gallery section
  const coveStripMat = new THREE.MeshBasicMaterial({ color: 0xffe6b3 });
  const coveStrip = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.022, 0.03), coveStripMat);
  coveStrip.position.set(SCENE_LAYOUT.triptych.centerX + 0.05, SCENE_LAYOUT.ceilingY - 0.01, 0.06);
  scene.add(coveStrip);

  const coveWashMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coveWash = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.88), coveWashMat);
  coveWash.position.set(SCENE_LAYOUT.triptych.centerX + 0.05, 1.32, 0.006);
  scene.add(coveWash);

  // Overhead matte-black linear LED picture light bar above the 3 mountain frames
  const picBarGroup = new THREE.Group();
  const barY = SCENE_LAYOUT.triptych.lightY;
  const barX = SCENE_LAYOUT.triptych.centerX;
  const barW = SCENE_LAYOUT.triptych.lightWidth;

  const wallPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.052, 0.024), matteBlackMat);
  wallPlate.position.set(barX, barY + 0.02, 0.012);
  picBarGroup.add(wallPlate);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.032, 0.17), matteBlackMat);
  arm.position.set(barX, barY + 0.02, 0.095);
  arm.castShadow = true;
  picBarGroup.add(arm);

  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(barW, 0.032, 0.044), matteBlackMat);
  lightBar.position.set(barX, barY, 0.17);
  lightBar.castShadow = true;
  picBarGroup.add(lightBar);

  const barDiffuserMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
  const barDiffuser = new THREE.Mesh(new THREE.PlaneGeometry(barW - 0.04, 0.026), barDiffuserMat);
  barDiffuser.rotation.x = Math.PI / 2;
  barDiffuser.position.set(barX, barY - 0.017, 0.17);
  picBarGroup.add(barDiffuser);

  const picWashMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const picWash = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.35), picWashMat);
  picWash.position.set(barX, barY - 0.45, 0.005);
  picBarGroup.add(picWash);
  scene.add(picBarGroup);

  // Architectural gallery plinth floor
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x26211d, roughness: 0.72, metalness: 0.08 });
  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 4.6), floorMat);
  floorMesh.position.set(-0.3, SCENE_LAYOUT.floorY - 0.07, 1.8);
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // ---------------- Interactive Rigid-Body Registry ----------------
  const interactiveParts = [];
  const pickableMeshes = [];

  function registerInteractivePart({ id, label, mesh, halfExtents, homePos, homeQuat, mass = 0.35 }) {
    const body = new CANNON.Body({
      mass: 0,
      material: defaultMat,
      linearDamping: 0.22,
      angularDamping: 0.28,
    });
    body.type = CANNON.Body.STATIC;
    body.addShape(new CANNON.Box(new CANNON.Vec3(halfExtents[0], halfExtents[1], halfExtents[2])));
    body.position.set(homePos.x, homePos.y, homePos.z);
    body.quaternion.set(homeQuat.x, homeQuat.y, homeQuat.z, homeQuat.w);

    const part = {
      id,
      label,
      mesh,
      body,
      mass,
      homePos: homePos.clone(),
      homeQuat: homeQuat.clone(),
      detached: false,
      returning: false,
    };

    body.addEventListener('collide', (evt) => {
      const impactSpeed = Math.abs(evt.contact.getImpactVelocityAlongNormal());
      if (part.detached && impactSpeed > 0.75) {
        audio.playImpact(Math.min(1, impactSpeed / 6.5), part.mass > 1 ? 0.75 : 1.15);
      }
      // If a thrown sphere strikes a mounted object, detach it naturally
      if (!part.detached && evt.body && evt.body.userData && evt.body.userData.isProjectile && impactSpeed > 0.45) {
        const push = new CANNON.Vec3(
          evt.body.velocity.x * 0.45,
          evt.body.velocity.y * 0.35 + 0.5,
          Math.max(1.2, Math.abs(evt.body.velocity.z) * 0.45)
        );
        detachPart(part, push);
      }
    });

    world.addBody(body);

    mesh.traverse((child) => {
      if (child.isMesh) {
        child.userData.part = part;
        pickableMeshes.push(child);
      }
    });

    interactiveParts.push(part);
    return part;
  }

  function notifyDetachedCount() {
    if (onDetachedCountChange) {
      const count = interactiveParts.reduce((acc, p) => acc + (p.detached ? 1 : 0), 0);
      onDetachedCountChange(count);
    }
  }

  function detachPart(part, impulse = null) {
    if (!part || part.detached) return;
    part.detached = true;
    part.returning = false;
    part.body.type = CANNON.Body.DYNAMIC;
    part.body.mass = part.mass;
    part.body.updateMassProperties();
    part.body.wakeUp();

    const imp = impulse || new CANNON.Vec3((Math.random() - 0.5) * 0.9, 0.75 + Math.random() * 0.65, 1.35 + Math.random() * 0.7);
    part.body.velocity.set(imp.x, imp.y, imp.z);
    part.body.angularVelocity.set(
      (Math.random() - 0.5) * 3.8,
      (Math.random() - 0.5) * 3.8,
      (Math.random() - 0.5) * 3.2
    );
    audio.playImpact(0.55, part.mass > 1 ? 0.8 : 1.25);
    notifyDetachedCount();
  }

  // ---------------- 3-Panel Misty Mountain Triptych Frames ----------------
  const triptychCanvases = createTriptychPanelCanvases();
  const { centerX, centerY, frameWidth, frameHeight, frameDepth, bezelWidth, gap } = SCENE_LAYOUT.triptych;
  const frameStep = frameWidth + gap;

  for (let i = 0; i < 3; i++) {
    const fx = centerX + (i - 1) * frameStep;
    const fy = centerY;
    const fz = frameDepth * 0.5 + 0.004;

    const frameGroup = new THREE.Group();
    frameGroup.position.set(fx, fy, fz);

    // Backing board
    const back = new THREE.Mesh(
      new THREE.BoxGeometry(frameWidth - 0.01, frameHeight - 0.01, 0.014),
      matteBlackMat
    );
    back.position.z = -frameDepth * 0.5 + 0.007;
    back.castShadow = true;
    back.receiveShadow = true;
    frameGroup.add(back);

    // 4 matte-black shadowbox bezel rails
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(frameWidth, bezelWidth, frameDepth), matteBlackMat);
    topRail.position.y = frameHeight * 0.5 - bezelWidth * 0.5;
    topRail.castShadow = true;
    frameGroup.add(topRail);

    const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(frameWidth, bezelWidth, frameDepth), matteBlackMat);
    bottomRail.position.y = -frameHeight * 0.5 + bezelWidth * 0.5;
    bottomRail.castShadow = true;
    frameGroup.add(bottomRail);

    const sideH = frameHeight - bezelWidth * 2;
    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(bezelWidth, sideH, frameDepth), matteBlackMat);
    leftRail.position.x = -frameWidth * 0.5 + bezelWidth * 0.5;
    leftRail.castShadow = true;
    frameGroup.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(bezelWidth, sideH, frameDepth), matteBlackMat);
    rightRail.position.x = frameWidth * 0.5 - bezelWidth * 0.5;
    rightRail.castShadow = true;
    frameGroup.add(rightRail);

    // Recessed panoramic mountain print canvas
    const artTex = new THREE.CanvasTexture(triptychCanvases[i]);
    artTex.colorSpace = THREE.SRGBColorSpace;
    artTex.anisotropy = 8;
    const artMat = new THREE.MeshStandardMaterial({
      map: artTex,
      roughness: 0.45,
      metalness: 0.04,
    });
    const artPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(frameWidth - bezelWidth * 2.02, frameHeight - bezelWidth * 2.02),
      artMat
    );
    artPlane.position.z = frameDepth * 0.5 - 0.016;
    artPlane.receiveShadow = true;
    frameGroup.add(artPlane);

    // Subtle glass sheen cover
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.07,
      roughness: 0.08,
      metalness: 0.0,
      reflectivity: 0.6,
    });
    const glassPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(frameWidth - bezelWidth * 2.02, frameHeight - bezelWidth * 2.02),
      glassMat
    );
    glassPlane.position.z = frameDepth * 0.5 - 0.008;
    frameGroup.add(glassPlane);

    scene.add(frameGroup);

    registerInteractivePart({
      id: `frame-${i}`,
      label: `Mountain Frame ${i + 1}`,
      mesh: frameGroup,
      halfExtents: [frameWidth * 0.5, frameHeight * 0.5, frameDepth * 0.5],
      homePos: frameGroup.position.clone(),
      homeQuat: frameGroup.quaternion.clone(),
      mass: 2.2,
    });
  }

  // ---------------- 12 Architectural Clock Hour Batons ----------------
  const batonGeo = createRoundedBatonGeometry(
    SCENE_LAYOUT.clock.batonWidth,
    SCENE_LAYOUT.clock.batonLength,
    SCENE_LAYOUT.clock.batonDepth
  );

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const bx = SCENE_LAYOUT.clock.x + Math.sin(angle) * SCENE_LAYOUT.clock.radius;
    const by = SCENE_LAYOUT.clock.y + Math.cos(angle) * SCENE_LAYOUT.clock.radius;
    const bz = SCENE_LAYOUT.clock.batonDepth * 0.5 + 0.002;

    const baton = new THREE.Mesh(batonGeo, matteBlackMat);
    baton.position.set(bx, by, bz);
    baton.rotation.z = -angle;
    baton.castShadow = true;
    baton.receiveShadow = true;
    scene.add(baton);

    registerInteractivePart({
      id: `baton-${i}`,
      label: `Hour Marker ${i === 0 ? 12 : i}`,
      mesh: baton,
      halfExtents: [
        SCENE_LAYOUT.clock.batonWidth * 0.55,
        SCENE_LAYOUT.clock.batonLength * 0.52,
        SCENE_LAYOUT.clock.batonDepth * 0.55,
      ],
      homePos: baton.position.clone(),
      homeQuat: baton.quaternion.clone(),
      mass: 0.34,
    });
  }

  // ---------------- Working Wall Clock Mechanism & Hands ----------------
  const clockPivotPos = new THREE.Vector3(SCENE_LAYOUT.clock.x, SCENE_LAYOUT.clock.y, SCENE_LAYOUT.clock.z);
  const clockCenterGroup = new THREE.Group();
  clockCenterGroup.position.copy(clockPivotPos);
  scene.add(clockCenterGroup);

  // Back wall mounting spacer + matte black hub + brushed brass cap
  const hubBase = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.045, 32), matteBlackMat);
  hubBase.rotation.x = Math.PI / 2;
  hubBase.position.z = 0.014;
  hubBase.castShadow = true;
  clockCenterGroup.add(hubBase);

  const brassCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.016, 28), brassMat);
  brassCap.rotation.x = Math.PI / 2;
  brassCap.position.z = 0.068;
  brassCap.castShadow = true;
  clockCenterGroup.add(brassCap);

  function buildClockHand({ length, tail, width: w, depth: d, zOffset, material, handKey }) {
    const pivot = new THREE.Group();
    pivot.position.z = zOffset;

    const totalLen = length + tail;
    const shapeGeo = createRoundedBatonGeometry(w, totalLen, d);
    const blade = new THREE.Mesh(shapeGeo, material);
    blade.position.y = (length - tail) * 0.5;
    blade.castShadow = true;
    blade.userData.clockHand = handKey;
    pivot.add(blade);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.72, w * 0.72, d + 0.004, 24), material);
    collar.rotation.x = Math.PI / 2;
    collar.userData.clockHand = handKey;
    pivot.add(collar);

    clockCenterGroup.add(pivot);
    pickableMeshes.push(blade, collar);
    return pivot;
  }

  const hourHandPivot = buildClockHand({
    length: 0.54,
    tail: 0.13,
    width: 0.042,
    depth: 0.014,
    zOffset: 0.032,
    material: matteBlackMat,
    handKey: 'hour',
  });

  const minuteHandPivot = buildClockHand({
    length: 0.82,
    tail: 0.16,
    width: 0.03,
    depth: 0.012,
    zOffset: 0.048,
    material: matteBlackMat,
    handKey: 'minute',
  });

  const secondHandPivot = buildClockHand({
    length: 0.87,
    tail: 0.19,
    width: 0.011,
    depth: 0.008,
    zOffset: 0.06,
    material: brassMat,
    handKey: 'second',
  });

  // Clock rotational physics state (angles in radians: 0 = 12 o'clock, negative = clockwise)
  function getCurrentClockAngles() {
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

  const initAngles = getCurrentClockAngles();
  let clockMode = initialMode;
  let lastSecondInt = initAngles.secInt;

  const handsState = {
    hour: { angle: initAngles.hour, vel: 0, length: 0.54, pivot: hourHandPivot },
    minute: { angle: initAngles.minute, vel: 0, length: 0.82, pivot: minuteHandPivot },
    second: { angle: initAngles.second, vel: 0, length: 0.87, pivot: secondHandPivot },
  };
  hourHandPivot.rotation.z = handsState.hour.angle;
  minuteHandPivot.rotation.z = handsState.minute.angle;
  secondHandPivot.rotation.z = handsState.second.angle;

  if (onTimeStringChange) onTimeStringChange(initAngles.timeStr);

  // ---------------- 3D Extruded "Good Things Take Time" Typography ----------------
  const glyphCache = new Map();
  const { lines, startX, letterHeight, letterDepth, tealBar } = SCENE_LAYOUT.typography;
  const veneerFrontZ = SCENE_LAYOUT.veneer.depth;

  lines.forEach((line, lineIdx) => {
    let cursorX = startX;
    for (let cIdx = 0; cIdx < line.text.length; cIdx++) {
      const ch = line.text[cIdx];
      if (ch === ' ') {
        cursorX += letterHeight * 0.34;
        continue;
      }

      if (!glyphCache.has(ch)) {
        glyphCache.set(ch, {
          front: createGlyphTexture(ch, '#181A1D'),
          extrude: createGlyphTexture(ch, '#0E1012'),
        });
      }
      const { front, extrude } = glyphCache.get(ch);
      const glyphW = letterHeight * front.advanceRatio;
      const cx = cursorX + glyphW * 0.5;
      const cy = line.y;
      const cz = veneerFrontZ + letterDepth * 0.5 + 0.002;

      const letterGroup = new THREE.Group();
      letterGroup.position.set(cx, cy, cz);

      const planeGeo = new THREE.PlaneGeometry(letterHeight, letterHeight);
      const sliceCount = 7;

      for (let s = 0; s < sliceCount; s++) {
        const isFront = s === sliceCount - 1;
        const zSlice = -letterDepth * 0.5 + (s / (sliceCount - 1)) * letterDepth;
        const mat = new THREE.MeshStandardMaterial({
          map: isFront ? front.texture : extrude.texture,
          transparent: false,
          alphaTest: 0.42,
          roughness: isFront ? 0.38 : 0.65,
          metalness: 0.14,
          side: THREE.DoubleSide,
        });
        const slice = new THREE.Mesh(planeGeo, mat);
        slice.position.z = zSlice;
        if (isFront || s === 0) slice.castShadow = true;
        letterGroup.add(slice);
      }

      scene.add(letterGroup);

      registerInteractivePart({
        id: `glyph-${lineIdx}-${cIdx}-${ch}`,
        label: `Letter "${ch}"`,
        mesh: letterGroup,
        halfExtents: [glyphW * 0.48, letterHeight * 0.38, letterDepth * 0.55],
        homePos: letterGroup.position.clone(),
        homeQuat: letterGroup.quaternion.clone(),
        mass: 0.18,
      });

      cursorX += glyphW * 0.94;
    }
  });

  // Matte-teal accent bar below typography
  const tealMesh = new THREE.Mesh(
    new THREE.BoxGeometry(tealBar.width, tealBar.height, tealBar.depth),
    tealMat
  );
  tealMesh.position.set(tealBar.x, tealBar.y, tealBar.z);
  tealMesh.castShadow = true;
  tealMesh.receiveShadow = true;
  scene.add(tealMesh);

  registerInteractivePart({
    id: 'teal-bar',
    label: 'Teal Accent Bar',
    mesh: tealMesh,
    halfExtents: [tealBar.width * 0.5, tealBar.height * 0.5, tealBar.depth * 0.5],
    homePos: tealMesh.position.clone(),
    homeQuat: tealMesh.quaternion.clone(),
    mass: 0.28,
  });

  // ---------------- Throwable Spheres ----------------
  const projectiles = [];
  const sphereGeo = new THREE.SphereGeometry(0.11, 28, 24);
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xeae2d8, roughness: 0.24, metalness: 0.08 });
  let sphereToggle = 0;

  function throwSphereAtNDC(ndcX = 0, ndcY = 0.05) {
    audio.unlock();
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

    const origin = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, 0.7);
    const dir = raycaster.ray.direction.clone().normalize();
    const speed = 9.2;

    const mesh = new THREE.Mesh(sphereGeo, sphereToggle++ % 2 === 0 ? brassMat : ceramicMat);
    mesh.position.copy(origin);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const body = new CANNON.Body({
      mass: 0.95,
      material: sphereMat,
      linearDamping: 0.08,
      angularDamping: 0.14,
    });
    body.userData = { isProjectile: true };
    body.addShape(new CANNON.Sphere(0.11));
    body.position.set(origin.x, origin.y, origin.z);
    body.velocity.set(dir.x * speed, dir.y * speed + 1.15, dir.z * speed);

    body.addEventListener('collide', (evt) => {
      const spd = Math.abs(evt.contact.getImpactVelocityAlongNormal());
      if (spd > 1.0) audio.playImpact(Math.min(1, spd / 7), 1.3);
    });

    world.addBody(body);
    projectiles.push({ mesh, body, bornAt: performance.now() });

    // Cap active spheres to 16
    while (projectiles.length > 16) {
      const old = projectiles.shift();
      scene.remove(old.mesh);
      world.removeBody(old.body);
    }
  }

  // ---------------- Pointer Interaction ----------------
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const clockPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -SCENE_LAYOUT.clock.z);
  const planeHit = new THREE.Vector3();

  let draggingOrbit = false;
  let draggingHand = null;
  let lastPointer = { x: 0, y: 0 };
  let downPointer = { x: 0, y: 0 };
  let lastHandAngle = 0;

  function getNDC(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((e.clientY - rect.top) / rect.height) * 2 + 1,
    };
  }

  function getClockPlaneAngle(ndc) {
    raycaster.setFromCamera(new THREE.Vector2(ndc.x, ndc.y), camera);
    if (raycaster.ray.intersectPlane(clockPlane, planeHit)) {
      const dx = planeHit.x - SCENE_LAYOUT.clock.x;
      const dy = planeHit.y - SCENE_LAYOUT.clock.y;
      return -Math.atan2(dx, dy);
    }
    return lastHandAngle;
  }

  function onPointerDown(e) {
    audio.unlock();
    const ndc = getNDC(e);
    lastPointer = { x: e.clientX, y: e.clientY };
    downPointer = { x: e.clientX, y: e.clientY };

    if (e.button === 2) {
      throwSphereAtNDC(ndc.x, ndc.y);
      return;
    }

    pointer.set(ndc.x, ndc.y);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);

    if (hits.length > 0) {
      const hitObj = hits[0].object;
      if (hitObj.userData.clockHand) {
        draggingHand = hitObj.userData.clockHand;
        lastHandAngle = getClockPlaneAngle(ndc);
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }
      if (hitObj.userData.part && !hitObj.userData.part.detached) {
        detachPart(hitObj.userData.part);
        return;
      }
    }

    draggingOrbit = true;
    renderer.domElement.style.cursor = 'grabbing';
  }

  function onPointerMove(e) {
    const ndc = getNDC(e);
    if (draggingHand) {
      const nextAngle = getClockPlaneAngle(ndc);
      let delta = nextAngle - lastHandAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      handsState[draggingHand].angle += delta;
      handsState[draggingHand].vel = delta * 52;
      lastHandAngle = nextAngle;
      return;
    }

    if (draggingOrbit) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      lastPointer = { x: e.clientX, y: e.clientY };
      camState.targetYaw = Math.max(-0.82, Math.min(0.82, camState.targetYaw - dx * 0.005));
      camState.targetPitch = Math.max(-0.34, Math.min(0.38, camState.targetPitch + dy * 0.004));
      return;
    }

    // Hover cursor feedback
    pointer.set(ndc.x, ndc.y);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);
    if (hits.length > 0) {
      const u = hits[0].object.userData;
      renderer.domElement.style.cursor = u.clockHand ? 'grab' : 'pointer';
    } else {
      renderer.domElement.style.cursor = 'default';
    }
  }

  function onPointerUp() {
    draggingOrbit = false;
    draggingHand = null;
    renderer.domElement.style.cursor = 'default';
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

  function onKeyDown(e) {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      throwSphereAtNDC((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.45);
    }
  }

  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('wheel', onWheel, { passive: false });
  dom.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('keydown', onKeyDown);

  function onResize() {
    if (!container) return;
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 500;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // ---------------- Public Control API ----------------
  function setClockMode(nextMode) {
    clockMode = nextMode;
    if (nextMode === CLOCK_MODES.PENDULUM) {
      handsState.hour.vel += (Math.random() > 0.5 ? 1 : -1) * 1.4;
      handsState.minute.vel += (Math.random() > 0.5 ? 1 : -1) * 2.2;
      handsState.second.vel += (Math.random() > 0.5 ? 1 : -1) * 3.1;
    }
  }

  function setLighting(presetId) {
    const p = LIGHTING_PRESETS[presetId] || LIGHTING_PRESETS.gallery;
    scene.background.set(p.bgHex);
    plasterMat.color.set(p.wallTint);
    veneerMat.color.set(p.veneerTint);
    ambientLight.color.setHex(p.ambientColor);
    ambientLight.intensity = p.ambientIntensity;
    keyLight.color.setHex(p.keyColor);
    keyLight.intensity = p.keyIntensity;
    veneerSpot.color.setHex(p.spotColor);
    veneerSpot.intensity = p.spotIntensity;
    pictureLight.color.setHex(p.pictureLightColor);
    pictureLight.intensity = p.pictureLightIntensity;
    coveLight.intensity = p.coveIntensity;
    veneerWashMat.opacity = p.canvasWashAlpha + 0.12;
    coveWashMat.opacity = p.canvasCoveAlpha;
    picWashMat.opacity = p.canvasPictureAlpha;
    renderer.toneMappingExposure = p.exposure;
  }

  function dropAll() {
    audio.unlock();
    interactiveParts.forEach((p, idx) => {
      if (!p.detached) {
        const push = new CANNON.Vec3(
          (Math.random() - 0.5) * 1.4,
          0.4 + (idx % 5) * 0.18,
          1.1 + Math.random() * 1.1
        );
        detachPart(p, push);
      }
    });
  }

  function reassemble() {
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
    // Clear stray projectiles
    while (projectiles.length > 0) {
      const old = projectiles.shift();
      scene.remove(old.mesh);
      world.removeBody(old.body);
    }
    notifyDetachedCount();
  }

  function resetCamera() {
    camState.targetYaw = SCENE_LAYOUT.camera.defaultYaw;
    camState.targetPitch = SCENE_LAYOUT.camera.defaultPitch;
    camState.targetDistance = SCENE_LAYOUT.camera.defaultDistance;
  }

  // ---------------- Animation Loop ----------------
  let rafId = 0;
  let lastTime = performance.now();
  let disposed = false;

  function shortestAngleDiff(target, current) {
    let diff = (target - current) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function stepClockHands(dt) {
    const live = getCurrentClockAngles();
    if (live.secInt !== lastSecondInt) {
      lastSecondInt = live.secInt;
      if (onTimeStringChange) onTimeStringChange(live.timeStr);
      if (clockMode === CLOCK_MODES.LIVE) {
        // Subtle authentic quartz tick recoil kick
        handsState.second.vel -= 2.4;
        audio.playTick();
      }
    }

    ['hour', 'minute', 'second'].forEach((key) => {
      const h = handsState[key];
      if (draggingHand === key) {
        h.pivot.rotation.z = h.angle;
        return;
      }

      if (clockMode === CLOCK_MODES.LIVE) {
        const diff = shortestAngleDiff(live[key], h.angle);
        const stiffness = key === 'second' ? 140 : 48;
        const damping = key === 'second' ? 14 : 9.5;
        const acc = diff * stiffness - h.vel * damping;
        h.vel += acc * dt;
        h.angle += h.vel * dt;
      } else if (clockMode === CLOCK_MODES.PENDULUM) {
        // Compound pendulum: resting equilibrium is straight down (angle = PI)
        const gravAcc = -(9.81 / (h.length * 1.15)) * Math.sin(h.angle - Math.PI);
        h.vel += gravAcc * dt;
        h.vel *= Math.exp(-0.42 * dt);
        h.angle += h.vel * dt;
      } else {
        h.vel *= Math.exp(-1.1 * dt);
        h.angle += h.vel * dt;
      }

      h.pivot.rotation.z = h.angle;
    });
  }

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    world.step(1 / 60, dt, 3);
    stepClockHands(dt);

    // Sync interactive rigid bodies & magnetic reassembly
    for (let i = 0; i < interactiveParts.length; i++) {
      const p = interactiveParts[i];
      if (p.returning) {
        p.mesh.position.lerp(p.homePos, Math.min(1, dt * 8.5));
        p.mesh.quaternion.slerp(p.homeQuat, Math.min(1, dt * 8.5));
        p.body.position.set(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z);
        p.body.quaternion.set(p.mesh.quaternion.x, p.mesh.quaternion.y, p.mesh.quaternion.z, p.mesh.quaternion.w);

        if (p.mesh.position.distanceTo(p.homePos) < 0.003) {
          p.mesh.position.copy(p.homePos);
          p.mesh.quaternion.copy(p.homeQuat);
          p.body.position.set(p.homePos.x, p.homePos.y, p.homePos.z);
          p.body.quaternion.set(p.homeQuat.x, p.homeQuat.y, p.homeQuat.z, p.homeQuat.w);
          p.returning = false;
        }
      } else if (p.detached) {
        p.mesh.position.set(p.body.position.x, p.body.position.y, p.body.position.z);
        p.mesh.quaternion.set(p.body.quaternion.x, p.body.quaternion.y, p.body.quaternion.z, p.body.quaternion.w);
      }
    }

    for (let i = 0; i < projectiles.length; i++) {
      const pr = projectiles[i];
      pr.mesh.position.set(pr.body.position.x, pr.body.position.y, pr.body.position.z);
      pr.mesh.quaternion.set(pr.body.quaternion.x, pr.body.quaternion.y, pr.body.quaternion.z, pr.body.quaternion.w);
    }

    updateCameraTransform(false);
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  function dispose() {
    disposed = true;
    cancelAnimationFrame(rafId);
    dom.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    dom.removeEventListener('wheel', onWheel);
    dom.removeEventListener('contextmenu', onContextMenu);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });

    disposeWebGLRenderer(renderer);
    if (dom.parentNode) dom.parentNode.removeChild(dom);
  }

  return {
    backend: 'webgl',
    setClockMode,
    setLighting,
    dropAll,
    reassemble,
    throwSphere: () => throwSphereAtNDC((Math.random() - 0.5) * 0.75, (Math.random() - 0.5) * 0.45),
    resetCamera,
    dispose,
  };
}
