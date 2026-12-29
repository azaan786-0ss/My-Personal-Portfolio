import * as THREE from 'three';
import { DESK, CHAIR_POS } from '../config/constants.js';
import { createDeskWoodTexture, createMeshFabricTexture } from '../textures/ProceduralTextures.js';

export function createMainFurniture() {
  const group = new THREE.Group();
  group.name = 'MainFurniture';

  const ledMaterials = [];

  // 1. Industrial Walnut Desk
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

  const deskLedMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    emissive: 0xefe2cb,
    emissiveIntensity: 0.95
  });
  ledMaterials.push(deskLedMat);
  const deskLed = new THREE.Mesh(new THREE.BoxGeometry(DESK.width - 0.24, 0.012, 0.014), deskLedMat);
  deskLed.position.set(0, DESK.height - DESK.topThickness - 0.008, DESK.z - DESK.depth / 2 + 0.02);
  deskGroup.add(deskLed);
  group.add(deskGroup);

  // 2. High-Back Ergonomic Mesh Office Chair (Swivelable & Clickable)
  const chairRoot = new THREE.Group();
  chairRoot.name = 'OfficeChair';
  chairRoot.position.set(CHAIR_POS.x, CHAIR_POS.y, CHAIR_POS.z);

  const chairDarkMat = new THREE.MeshStandardMaterial({ color: 0x191b20, roughness: 0.5, metalness: 0.28 });
  const meshMat = new THREE.MeshStandardMaterial({
    map: createMeshFabricTexture(),
    color: 0x262930,
    roughness: 0.82
  });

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

  const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.34, 16), steelMat);
  cylinder.position.y = 0.27;
  chairRoot.add(cylinder);

  const chairSwivel = new THREE.Group();
  chairSwivel.position.y = 0.44;
  chairRoot.add(chairSwivel);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.075, 0.48), meshMat);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chairSwivel.add(seat);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.045), meshMat);
  backrest.position.set(0, 0.33, 0.22);
  backrest.rotation.x = 0.08;
  backrest.castShadow = true;
  chairSwivel.add(backrest);

  const lumbarCenter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.028), chairDarkMat);
  lumbarCenter.position.set(0, 0.18, 0.25);
  const lumbarLeft = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.026), chairDarkMat);
  lumbarLeft.position.set(-0.1, 0.36, 0.258);
  lumbarLeft.rotation.z = 0.45;
  const lumbarRight = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.26, 0.026), chairDarkMat);
  lumbarRight.position.set(0.1, 0.36, 0.258);
  lumbarRight.rotation.z = -0.45;
  chairSwivel.add(lumbarCenter, lumbarLeft, lumbarRight);

  const neckPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.025), chairDarkMat);
  neckPost.position.set(0, 0.65, 0.245);
  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.055), meshMat);
  headrest.position.set(0, 0.74, 0.225);
  headrest.castShadow = true;
  chairSwivel.add(neckPost, headrest);

  [-0.27, 0.27].forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.21, 0.045), chairDarkMat);
    post.position.set(x, 0.11, 0.04);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.26), chairDarkMat);
    pad.position.set(x, 0.22, 0.01);
    pad.castShadow = true;
    chairSwivel.add(post, pad);
  });

  group.add(chairRoot);

  return {
    group,
    chairRoot,
    chairSwivel,
    ledMaterials,
    getChairYaw() {
      return chairSwivel.rotation.y;
    },
    setChairSwivel(degrees) {
      chairSwivel.rotation.y = THREE.MathUtils.degToRad(degrees);
    },
    setChairZ(z) {
      chairRoot.position.z = z;
    }
  };
}
