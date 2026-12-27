import * as THREE from 'three';
import { DESK } from '../config/constants.js';
import {
  createMonitorPortalTexture,
  createCodeSymbolTexture,
  createMacOSMonitorTexture
} from '../textures/ProceduralTextures.js';

function createCurvedPlane(width, height, depth, segsX = 32) {
  const geo = new THREE.PlaneGeometry(width, height, segsX, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const norm = x / (width / 2);
    pos.setZ(i, norm * norm * depth);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createDesktopHardware() {
  const group = new THREE.Group();
  group.name = 'DesktopHardware';

  const deskY = DESK.height;
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.42, metalness: 0.7 });
  const matteBlack = new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.65, metalness: 0.18 });

  // 1. Forward-Curving 38" Ultrawide Monitor + Seamless Digital Portal Layer
  const monitorGroup = new THREE.Group();
  const monY = deskY + 0.45;
  const monZ = DESK.z - 0.16;
  const monWidth = 1.12;
  const monHeight = 0.44;
  const curveDepth = 0.075;

  const armPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 16), darkMetal);
  armPole.position.set(0, deskY + 0.24, monZ - 0.08);
  armPole.castShadow = true;
  const vesaPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.03), darkMetal);
  vesaPlate.position.set(0, monY, monZ - 0.05);
  monitorGroup.add(armPole, vesaPlate);

  const backShellMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    emissive: 0xd7b8ec,
    emissiveIntensity: 0.0,
    roughness: 0.5,
    metalness: 0.35,
    side: THREE.DoubleSide
  });
  const backShell = new THREE.Mesh(
    createCurvedPlane(monWidth + 0.03, monHeight + 0.03, curveDepth),
    backShellMat
  );
  backShell.position.set(0, monY, monZ - 0.015);
  backShell.castShadow = true;
  monitorGroup.add(backShell);

  const screenTex = createMacOSMonitorTexture(1632, 640);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissiveMap: screenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.92,
    roughness: 0.16,
    metalness: 0.04
  });
  const screenMesh = new THREE.Mesh(createCurvedPlane(monWidth, monHeight, curveDepth), screenMat);
  screenMesh.position.set(0, monY, monZ);
  monitorGroup.add(screenMesh);

  // Seamless portal surface layer that dissolves in during Act 2 monitor entry
  const portalTex = createMonitorPortalTexture();
  const portalMat = new THREE.MeshBasicMaterial({
    map: portalTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false
  });
  const portalMesh = new THREE.Mesh(createCurvedPlane(monWidth - 0.004, monHeight - 0.004, curveDepth), portalMat);
  portalMesh.position.set(0, monY, monZ + 0.003);
  monitorGroup.add(portalMesh);

  const screenLight = new THREE.PointLight(0xd7b8ec, 0.55, 1.8, 2);
  screenLight.position.set(0, monY, monZ + 0.25);
  monitorGroup.add(screenLight);

  // Top-mounted 4K Webcam
  const webcamBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.036), matteBlack);
  webcamBody.position.set(0, monY + monHeight / 2 + 0.025, monZ + 0.005);
  const webcamLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.008, 16),
    new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.1, metalness: 0.9 })
  );
  webcamLens.rotation.x = Math.PI / 2;
  webcamLens.position.set(0, monY + monHeight / 2 + 0.025, monZ + 0.024);
  const webcamLedMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2.0 });
  const webcamLed = new THREE.Mesh(new THREE.SphereGeometry(0.003, 8, 8), webcamLedMat);
  webcamLed.position.set(0.024, monY + monHeight / 2 + 0.025, monZ + 0.024);
  monitorGroup.add(webcamBody, webcamLens, webcamLed);
  group.add(monitorGroup);

  // 2. Extended Desk Mat, 75% Mechanical Keyboard & Wireless Mouse
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.004, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.92 })
  );
  deskMat.position.set(0, deskY + 0.002, DESK.z + 0.14);
  deskMat.receiveShadow = true;
  group.add(deskMat);

  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.06, deskY + 0.012, DESK.z + 0.14);
  const kbBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.016, 0.135), matteBlack);
  kbBase.castShadow = true;
  kbGroup.add(kbBase);

  const keyMat = new THREE.MeshStandardMaterial({ color: 0x2a2e38, roughness: 0.6 });
  const accentKeyMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.45 });
  for (let row = 0; row < 5; row++) {
    const cols = row === 4 ? 7 : 13;
    for (let col = 0; col < cols; col++) {
      const kw = row === 4 && col === 3 ? 0.11 : 0.02;
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(kw, 0.008, 0.018),
        row === 0 && col === 0 ? accentKeyMat : keyMat
      );
      const kx = -0.155 + (col / Math.max(cols - 1, 1)) * 0.31;
      const kz = -0.048 + row * 0.024;
      key.position.set(kx, 0.012, kz);
      kbGroup.add(key);
    }
  }
  group.add(kbGroup);

  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), matteBlack);
  mouse.scale.set(0.82, 0.55, 1.38);
  mouse.position.set(0.24, deskY + 0.018, DESK.z + 0.14);
  mouse.castShadow = true;
  group.add(mouse);

  // 3. Articulated Architect Desk Lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.02, deskY, DESK.z + 0.02);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.022, 24), darkMetal);
  lampBase.position.y = 0.011;
  lampBase.castShadow = true;

  const lowerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 12), darkMetal);
  lowerArm.position.set(-0.04, 0.18, 0);
  lowerArm.rotation.z = 0.26;

  const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.32, 12), darkMetal);
  upperArm.position.set(0.07, 0.42, 0);
  upperArm.rotation.z = -0.75;

  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.095, 0.15, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide })
  );
  shade.position.set(0.21, 0.46, 0.02);
  shade.rotation.z = -0.55;
  shade.castShadow = true;

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d6,
    emissive: 0xffbe6b,
    emissiveIntensity: 3.0
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 14), bulbMat);
  bulb.position.set(0.22, 0.43, 0.02);

  const lampSpot = new THREE.SpotLight(0xffcb85, 3.2, 2.2, Math.PI / 3.4, 0.65, 1.6);
  lampSpot.position.set(0.22, 0.43, 0.02);
  lampSpot.target.position.set(0.36, 0.0, 0.08);
  lampGroup.add(lampBase, lowerArm, upperArm, shade, bulb, lampSpot, lampSpot.target);
  group.add(lampGroup);

  // 4. </> Coffee Mug, Smart Speaker Puck & Headphone Stand
  const mugTex = createCodeSymbolTexture('#14161a', '#f1f5f9', false);
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.038, 0.095, 22),
    new THREE.MeshStandardMaterial({ map: mugTex, roughness: 0.35 })
  );
  mug.position.set(-0.62, deskY + 0.048, DESK.z + 0.14);
  mug.rotation.y = -Math.PI / 2;
  mug.castShadow = true;
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 8, 18, Math.PI), matteBlack);
  mugHandle.position.set(-0.58, deskY + 0.048, DESK.z + 0.14);
  mugHandle.rotation.z = -Math.PI / 2;
  group.add(mug, mugHandle);

  const speaker = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.042, 24), matteBlack);
  speaker.position.set(0.58, deskY + 0.021, DESK.z + 0.22);
  speaker.castShadow = true;
  group.add(speaker);

  const hpStand = new THREE.Group();
  hpStand.position.set(1.22, deskY, DESK.z - 0.16);
  const hpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.012, 20), darkMetal);
  hpBase.position.y = 0.006;
  const hpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.25, 12), darkMetal);
  hpStem.position.y = 0.13;
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.012, 10, 24, Math.PI), matteBlack);
  headband.position.y = 0.18;
  const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.034, 18), matteBlack);
  cupL.rotation.z = Math.PI / 2;
  cupL.position.set(-0.072, 0.14, 0);
  const cupR = cupL.clone();
  cupR.position.x = 0.072;
  hpStand.add(hpBase, hpStem, headband, cupL, cupR);
  group.add(hpStand);

  // 5. Secondary iMac-Style macOS Portfolio Monitor (right of ultrawide, angled toward chair)
  const imacGroup = new THREE.Group();
  imacGroup.name = 'MacOSPortfolioMonitor';
  imacGroup.position.set(0.86, deskY, DESK.z - 0.02);
  imacGroup.rotation.y = -0.34;

  const plumBodyMat = new THREE.MeshStandardMaterial({
    color: 0x231934,
    roughness: 0.36,
    metalness: 0.42
  });
  const plumTrimMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a54,
    emissive: 0xd7b8ec,
    emissiveIntensity: 0.06,
    roughness: 0.28,
    metalness: 0.52
  });

  // Flat foot resting flush on desk surface
  const imacFoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.008, 0.13), plumBodyMat);
  imacFoot.position.set(0, 0.004, -0.02);
  imacFoot.castShadow = true;
  imacFoot.receiveShadow = true;

  // Tapered stand neck angled gently back behind frame
  const imacNeck = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.19, 0.016), plumTrimMat);
  imacNeck.position.set(0, 0.1, -0.048);
  imacNeck.rotation.x = 0.12;
  imacNeck.castShadow = true;

  // Unibody display panel + lower chin
  const imacFrameW = 0.51;
  const imacFrameH = 0.352;
  const imacPanelY = 0.282;
  const imacBack = new THREE.Mesh(new THREE.BoxGeometry(imacFrameW, imacFrameH, 0.02), plumBodyMat);
  imacBack.position.set(0, imacPanelY, 0);
  imacBack.castShadow = true;

  // Subtle pastel lavender hover rim around the panel
  const imacRim = new THREE.Mesh(
    new THREE.BoxGeometry(imacFrameW + 0.008, imacFrameH + 0.008, 0.014),
    plumTrimMat
  );
  imacRim.position.set(0, imacPanelY, -0.001);

  // Subtle top bezel webcam dot & chin indicator LED
  const imacCamDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.0032, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xd7b8ec, emissive: 0xd7b8ec, emissiveIntensity: 0.7 })
  );
  imacCamDot.position.set(0, imacPanelY + imacFrameH / 2 - 0.008, 0.011);

  const imacChinLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.003, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfbcebe, emissive: 0xfbcebe, emissiveIntensity: 0.85 })
  );
  imacChinLed.position.set(imacFrameW / 2 - 0.026, imacPanelY - imacFrameH / 2 + 0.018, 0.011);

  // Pastel macOS desktop screen surface
  const imacScreenTex = createMacOSMonitorTexture();
  const imacScreenMat = new THREE.MeshStandardMaterial({
    map: imacScreenTex,
    emissiveMap: imacScreenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.88,
    roughness: 0.16,
    metalness: 0.04
  });
  const imacScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.478, 0.296), imacScreenMat);
  imacScreen.name = 'MacOSMonitorScreen';
  imacScreen.position.set(0, imacPanelY + 0.016, 0.0115);

  const imacLight = new THREE.PointLight(0xd7b8ec, 0.28, 1.1, 2);
  imacLight.position.set(0, imacPanelY + 0.02, 0.18);

  imacGroup.add(imacFoot, imacNeck, imacRim, imacBack, imacCamDot, imacChinLed, imacScreen, imacLight);
  group.add(imacGroup);

  const imacHitMeshes = [imacScreen, imacBack];
  const ultrawideHitMeshes = [screenMesh, backShell];
  let isImacPoweredOn = true;
  let isImacHovered = false;
  let isUltrawideHovered = false;

  function syncUltrawideVisuals() {
    screenMat.emissiveIntensity = isImacPoweredOn ? (isUltrawideHovered ? 1.15 : 0.92) : 0.0;
    screenMat.color.setHex(isImacPoweredOn ? 0xffffff : 0x16111e);
    screenLight.intensity = isImacPoweredOn ? (isUltrawideHovered ? 0.78 : 0.55) : 0.0;
    backShellMat.emissiveIntensity = isImacPoweredOn && isUltrawideHovered ? 0.16 : 0.0;
  }

  function syncImacVisuals() {
    imacScreenMat.emissiveIntensity = isImacPoweredOn ? (isImacHovered ? 1.12 : 0.88) : 0.0;
    imacScreenMat.color.setHex(isImacPoweredOn ? 0xffffff : 0x16111e);
    imacLight.intensity = isImacPoweredOn ? (isImacHovered ? 0.48 : 0.28) : 0.0;
    plumTrimMat.emissiveIntensity = isImacHovered ? 0.65 : 0.06;
  }

  return {
    group,
    monitorCenter: new THREE.Vector3(0, monY, monZ),
    imacHitMeshes,
    ultrawideHitMeshes,
    setImacHovered(hovered) {
      if (isImacHovered === hovered) return;
      isImacHovered = hovered;
      syncImacVisuals();
    },
    setUltrawideHovered(hovered) {
      if (isUltrawideHovered === hovered) return;
      isUltrawideHovered = hovered;
      syncUltrawideVisuals();
    },
    setPortalOpacity(alpha) {
      portalMat.opacity = THREE.MathUtils.clamp(alpha, 0, 1);
    },
    setDisplayPower(isOn) {
      webcamLedMat.emissiveIntensity = isOn ? 2.0 : 0.0;
      isImacPoweredOn = isOn;
      syncUltrawideVisuals();
      syncImacVisuals();
    },
    setDeskLamp(isOn) {
      bulbMat.emissiveIntensity = isOn ? 3.0 : 0.0;
      lampSpot.intensity = isOn ? 3.2 : 0.0;
    }
  };
}
