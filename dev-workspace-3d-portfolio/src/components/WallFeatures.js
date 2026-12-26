import * as THREE from 'three';
import { ROOM } from '../config/constants.js';
import { createCodeSymbolTexture, createPolaroidTexture } from '../textures/ProceduralTextures.js';

export function createWallFeatures() {
  const group = new THREE.Group();
  group.name = 'WallFeatures';

  const wallZ = ROOM.backWallZ;
  const ledMaterials = [];
  const matteDark = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.6, metalness: 0.25 });

  // =========================================================================
  // 1. Floating Top-Left Wall Shelf (Pothos, Books, Funko Pop, Vintage Camera)
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-0.68, 2.02, wallZ + 0.12);

  const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.038, 0.24), matteDark);
  shelfBoard.castShadow = true;
  shelfBoard.receiveShadow = true;
  shelfGroup.add(shelfBoard);

  // Under-shelf warm LED strip + bounce light
  const shelfLedMat = new THREE.MeshStandardMaterial({
    color: 0xffd7a8,
    emissive: 0xffa042,
    emissiveIntensity: 1.8
  });
  ledMaterials.push(shelfLedMat);
  const shelfLed = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.01, 0.012), shelfLedMat);
  shelfLed.position.set(0, -0.022, -0.07);
  shelfGroup.add(shelfLed);

  // Trailing Potted Pothos (Left side of shelf)
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.056, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.7 })
  );
  pot.position.set(-0.42, 0.079, 0);
  shelfGroup.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x457d3b, roughness: 0.62, side: THREE.DoubleSide });
  const leafGeo = new THREE.SphereGeometry(0.032, 8, 6);
  leafGeo.scale(1.0, 0.32, 1.45);
  for (let i = 0; i < 36; i++) {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    if (i < 16) {
      const a = (i / 16) * Math.PI * 2;
      leaf.position.set(-0.42 + Math.cos(a) * 0.09, 0.16 + (i % 3) * 0.03, Math.sin(a) * 0.08);
      leaf.rotation.set(0.3, a, 0.2);
    } else {
      const step = i - 16;
      const strand = step % 2;
      leaf.position.set(
        -0.46 + strand * 0.11 + Math.sin(step * 0.9) * 0.035,
        0.1 - Math.floor(step / 2) * 0.065,
        0.09 + Math.cos(step) * 0.02
      );
      leaf.rotation.set(0.8, step * 0.5, 0.3);
    }
    shelfGroup.add(leaf);
  }

  // Curated Books on Shelf
  const bookPalette = [0xc2410c, 0x1e293b, 0xe7e5e4, 0x334155, 0x78350f, 0x475569];
  for (let i = 0; i < 6; i++) {
    const h = 0.18 + (i % 3) * 0.025;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, h, 0.16),
      new THREE.MeshStandardMaterial({ color: bookPalette[i], roughness: 0.72 })
    );
    book.position.set(-0.08 + i * 0.038, 0.019 + h / 2, 0);
    book.castShadow = true;
    shelfGroup.add(book);
  }

  // Stylized Developer Funko Pop Figurine
  const popGroup = new THREE.Group();
  popGroup.position.set(0.28, 0.019, 0.01);
  const popBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.065, 0.042),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 })
  );
  popBody.position.y = 0.035;
  const popHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.085, 0.075, 0.075),
    new THREE.MeshStandardMaterial({ color: 0xf1c7a5, roughness: 0.55 })
  );
  popHead.position.y = 0.105;
  const popHair = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.026, 0.08), matteDark);
  popHair.position.y = 0.145;
  const eyeGeo = new THREE.SphereGeometry(0.008, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, matteDark);
  eyeL.position.set(-0.02, 0.102, 0.038);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.02;
  popGroup.add(popBody, popHead, popHair, eyeL, eyeR);
  shelfGroup.add(popGroup);

  // Vintage Camera
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.072, 0.055), matteDark);
  camBody.position.set(0.5, 0.055, 0.01);
  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.028, 0.038, 18),
    new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.25, metalness: 0.8 })
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0.5, 0.055, 0.046);
  shelfGroup.add(camBody, camLens);
  group.add(shelfGroup);

  // =========================================================================
  // 2. Perforated Pegboard Unit (Hanging Headphones & Two Polaroids)
  // =========================================================================
  const pegGroup = new THREE.Group();
  pegGroup.position.set(0.84, 1.56, wallZ + 0.02);

  const pegBoard = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.022), matteDark);
  pegBoard.castShadow = true;
  pegBoard.receiveShadow = true;
  pegGroup.add(pegBoard);

  // Hanging Over-Ear Headphones
  const hangBand = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.013, 10, 24, Math.PI), matteDark);
  hangBand.position.set(0, 0.11, 0.038);
  const hangCupL = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.035, 16), matteDark);
  hangCupL.rotation.z = Math.PI / 2;
  hangCupL.position.set(-0.076, 0.07, 0.038);
  const hangCupR = hangCupL.clone();
  hangCupR.position.x = 0.076;
  pegGroup.add(hangBand, hangCupL, hangCupR);

  // Two Pinned Polaroids
  [0, 1].forEach((idx) => {
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.13, 0.155),
      new THREE.MeshStandardMaterial({ map: createPolaroidTexture(idx), roughness: 0.55 })
    );
    photo.position.set(idx === 0 ? -0.1 : 0.1, -0.14, 0.018);
    photo.rotation.z = idx === 0 ? 0.05 : -0.06;
    pegGroup.add(photo);
  });
  group.add(pegGroup);

  // =========================================================================
  // 3. Framed </> Neon Wall Sign
  // =========================================================================
  const neonGroup = new THREE.Group();
  neonGroup.position.set(1.52, 1.66, wallZ + 0.025);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.85 });
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.035), frameMat);
  frameOuter.castShadow = true;
  neonGroup.add(frameOuter);

  const neonTex = createCodeSymbolTexture('#0b0c10', '#ffffff', true);
  const neonMat = new THREE.MeshStandardMaterial({
    map: neonTex,
    emissiveMap: neonTex,
    emissive: new THREE.Color(0xeef6ff),
    emissiveIntensity: 1.5,
    roughness: 0.3
  });
  const neonFace = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.49), neonMat);
  neonFace.position.z = 0.019;
  neonGroup.add(neonFace);

  const neonGlowLight = new THREE.PointLight(0xdcebff, 0.7, 1.6, 2);
  neonGlowLight.position.set(0, 0, 0.18);
  neonGroup.add(neonGlowLight);
  group.add(neonGroup);

  return {
    group,
    ledMaterials,
    setNeonSign(isOn) {
      neonMat.emissiveIntensity = isOn ? 1.5 : 0.0;
      neonGlowLight.intensity = isOn ? 0.7 : 0.0;
    }
  };
}
