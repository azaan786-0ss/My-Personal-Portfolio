import * as THREE from 'three';
import { DESK } from '../config/constants.js';
import { createDeskWoodTexture, createMeshFabricTexture } from '../textures/ProceduralTextures.js';

export function createMainFurniture() {
  const group = new THREE.Group();
  group.name = 'MainFurniture';

  const ledMaterials = [];
  const fanMeshes = [];
  let pcRingMat = null;
  let pcInternalLight = null;

  // =========================================================================
  // 1. Industrial Walnut Desk
  // =========================================================================
  const deskGroup = new THREE.Group();
  const woodTex = createDeskWoodTexture();
  const tabletop = new THREE.Mesh(
    new THREE.BoxGeometry(DESK.width, DESK.topThickness, DESK.depth),
    new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45, metalness: 0.05 })
  );
  tabletop.position.set(0, DESK.height - DESK.topThickness / 2, DESK.z);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskGroup.add(tabletop);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.42, metalness: 0.78 });
  const legH = DESK.height - DESK.topThickness;

  [-DESK.width / 2 + 0.08, DESK.width / 2 - 0.08].forEach((x) => {
    const frontLeg = new THREE.Mesh(new THREE.BoxGeometry(0.048, legH, 0.048), steelMat);
    frontLeg.position.set(x, legH / 2, DESK.z + DESK.depth / 2 - 0.06);
    frontLeg.castShadow = true;

    const backLeg = new THREE.Mesh(new THREE.BoxGeometry(0.048, legH, 0.048), steelMat);
    backLeg.position.set(x, legH / 2, DESK.z - DESK.depth / 2 + 0.06);
    backLeg.castShadow = true;

    const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.036, DESK.depth - 0.12), steelMat);
    bottomBar.position.set(x, 0.018, DESK.z);

    deskGroup.add(frontLeg, backLeg, bottomBar);
  });

  // Under-desk warm LED strip
  const deskLedMat = new THREE.MeshStandardMaterial({
    color: 0xffd29d,
    emissive: 0xff9e3d,
    emissiveIntensity: 1.7
  });
  ledMaterials.push(deskLedMat);
  const deskLed = new THREE.Mesh(new THREE.BoxGeometry(DESK.width - 0.24, 0.012, 0.014), deskLedMat);
  deskLed.position.set(0, DESK.height - DESK.topThickness - 0.008, DESK.z - DESK.depth / 2 + 0.02);
  deskGroup.add(deskLed);
  group.add(deskGroup);

  // =========================================================================
  // 2. 3-Drawer Matte Black Filing Cabinet (Left)
  // =========================================================================
  const cabinet = new THREE.Group();
  const cabMat = new THREE.MeshStandardMaterial({ color: 0x1f2228, roughness: 0.62, metalness: 0.22 });
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.56), cabMat);
  cabBody.position.set(-0.98, 0.31, DESK.z + 0.02);
  cabBody.castShadow = true;
  cabBody.receiveShadow = true;
  cabinet.add(cabBody);

  const handleMat = new THREE.MeshStandardMaterial({ color: 0x0d0e11, roughness: 0.4, metalness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const dy = 0.12 + i * 0.195;
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.175, 0.018), cabMat);
    face.position.set(-0.98, dy, DESK.z + 0.305);
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.012), handleMat);
    pull.position.set(-0.98, dy + 0.055, DESK.z + 0.316);
    cabinet.add(face, pull);
  }
  group.add(cabinet);

  // =========================================================================
  // 3. High-Back Ergonomic Mesh Office Chair (Swivelable)
  // =========================================================================
  const chairRoot = new THREE.Group();
  chairRoot.position.set(0.0, 0.018, -1.16);

  const chairDarkMat = new THREE.MeshStandardMaterial({ color: 0x191b20, roughness: 0.5, metalness: 0.28 });
  const meshMat = new THREE.MeshStandardMaterial({
    map: createMeshFabricTexture(),
    color: 0x262930,
    roughness: 0.82
  });

  // 5-star caster base
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.06, 16), chairDarkMat);
  hub.position.y = 0.09;
  chairRoot.add(hub);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.32), chairDarkMat);
    arm.position.set(Math.sin(a) * 0.16, 0.075, Math.cos(a) * 0.16);
    arm.rotation.y = a;
    arm.castShadow = true;

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 14), chairDarkMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.31, 0.028, Math.cos(a) * 0.31);
    chairRoot.add(arm, wheel);
  }

  // Pneumatic cylinder
  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.34, 16), steelMat);
  cylinder.position.y = 0.27;
  chairRoot.add(cylinder);

  // Swivel upper assembly
  const chairSwivel = new THREE.Group();
  chairSwivel.position.y = 0.44;
  chairRoot.add(chairSwivel);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.075, 0.48), meshMat);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chairSwivel.add(seat);

  // Backrest frame & mesh
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.045), meshMat);
  backrest.position.set(0, 0.33, 0.22);
  backrest.rotation.x = 0.08;
  backrest.castShadow = true;
  chairSwivel.add(backrest);

  // Rear Y-shaped lumbar brace
  const lumbarCenter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.028), chairDarkMat);
  lumbarCenter.position.set(0, 0.18, 0.25);
  const lumbarLeft = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.026), chairDarkMat);
  lumbarLeft.position.set(-0.1, 0.36, 0.258);
  lumbarLeft.rotation.z = 0.45;
  const lumbarRight = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.026), chairDarkMat);
  lumbarRight.position.set(0.1, 0.36, 0.258);
  lumbarRight.rotation.z = -0.45;
  chairSwivel.add(lumbarCenter, lumbarLeft, lumbarRight);

  // Headrest
  const neckPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.025), chairDarkMat);
  neckPost.position.set(0, 0.65, 0.245);
  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.055), meshMat);
  headrest.position.set(0, 0.74, 0.225);
  headrest.castShadow = true;
  chairSwivel.add(neckPost, headrest);

  // Armrests
  [-0.27, 0.27].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.21, 0.045), chairDarkMat);
    post.position.set(x, 0.11, 0.04);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.26), chairDarkMat);
    pad.position.set(x, 0.22, 0.01);
    pad.castShadow = true;
    chairSwivel.add(post, pad);
  });

  group.add(chairRoot);

  // =========================================================================
  // 4. ATX PC Tower with Spinning Amber Ring Fans (Right)
  // =========================================================================
  const pcGroup = new THREE.Group();
  pcGroup.position.set(0.98, 0.245, DESK.z + 0.04);

  const pcCaseMat = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.48, metalness: 0.45 });
  const pcChassis = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.49, 0.48), pcCaseMat);
  pcChassis.castShadow = true;
  pcChassis.receiveShadow = true;
  pcGroup.add(pcChassis);

  // Smoked glass side panel (facing left toward chair)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x111318,
    roughness: 0.12,
    metalness: 0.1,
    transmission: 0.45,
    transparent: true,
    opacity: 0.78
  });
  const glassPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), glassMat);
  glassPanel.rotation.y = -Math.PI / 2;
  glassPanel.position.set(-0.122, 0.0, 0.0);
  pcGroup.add(glassPanel);

  // Twin front amber RGB ring fans
  pcRingMat = new THREE.MeshStandardMaterial({
    color: 0xffb347,
    emissive: 0xff8c1a,
    emissiveIntensity: 2.2
  });

  [0.09, -0.06].forEach((fy) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0055, 10, 28), pcRingMat);
    ring.position.set(0, fy, 0.244);
    pcGroup.add(ring);

    const fanHub = new THREE.Group();
    fanHub.position.set(0, fy, 0.242);
    for (let b = 0; b < 5; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.046, 0.004), steelMat);
      const ba = (b / 5) * Math.PI * 2;
      blade.position.set(Math.cos(ba) * 0.022, Math.sin(ba) * 0.022, 0);
      blade.rotation.z = ba + 0.4;
      fanHub.add(blade);
    }
    fanMeshes.push(fanHub);
    pcGroup.add(fanHub);
  });

  // Subtle internal warm glow
  pcInternalLight = new THREE.PointLight(0xff8c24, 0.9, 1.35, 2);
  pcInternalLight.position.set(-0.18, 0.02, 0.18);
  pcGroup.add(pcInternalLight);

  group.add(pcGroup);

  return {
    group,
    ledMaterials,
    setChairSwivel(degrees) {
      chairSwivel.rotation.y = THREE.MathUtils.degToRad(degrees);
    },
    setPCPower(isOn) {
      pcRingMat.emissiveIntensity = isOn ? 2.2 : 0.0;
      pcInternalLight.intensity = isOn ? 0.9 : 0.0;
    },
    update(delta, pcPowerOn) {
      if (pcPowerOn) {
        fanMeshes.forEach((fan) => {
          fan.rotation.z -= delta * 7.5;
        });
      }
    }
  };
}
