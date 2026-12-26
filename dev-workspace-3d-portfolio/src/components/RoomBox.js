import * as THREE from 'three';
import { ROOM } from '../config/constants.js';
import {
  createHardwoodTexture,
  createCharcoalWallTexture,
  createRugTexture,
  createExteriorBackdropTexture
} from '../textures/ProceduralTextures.js';

export function createRoomBox() {
  const group = new THREE.Group();
  group.name = 'RoomBox';

  const ledMaterials = [];
  const blindSlats = [];

  // 1. Hardwood Floor
  const floorTex = createHardwoodTexture();
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.42,
    metalness: 0.05
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.depth), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Matte Charcoal Back Wall & Ceiling
  const wallTex = createCharcoalWallTexture();
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.9,
    metalness: 0.02
  });

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.height), wallMat);
  backWall.position.set(0, ROOM.height / 2, ROOM.backWallZ);
  backWall.receiveShadow = true;
  group.add(backWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.depth, ROOM.height), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(ROOM.rightWallX, ROOM.height / 2, 0);
  rightWall.receiveShadow = true;
  group.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.width, ROOM.depth),
    new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.95 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, ROOM.height, 0);
  group.add(ceiling);

  // 3. Baseboard & Warm LED Strip
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.7 });
  const baseboard = new THREE.Mesh(new THREE.BoxGeometry(ROOM.width, 0.1, 0.03), trimMat);
  baseboard.position.set(0, 0.05, ROOM.backWallZ + 0.015);
  group.add(baseboard);

  const baseboardLedMat = new THREE.MeshStandardMaterial({
    color: 0xffd29d,
    emissive: 0xffa84c,
    emissiveIntensity: 1.5,
    roughness: 0.3
  });
  ledMaterials.push(baseboardLedMat);

  const baseboardLed = new THREE.Mesh(new THREE.BoxGeometry(ROOM.width - 0.6, 0.014, 0.014), baseboardLedMat);
  baseboardLed.position.set(0, 0.106, ROOM.backWallZ + 0.02);
  group.add(baseboardLed);

  // 4. Left Wall with Window Cutout & Interactive Venetian Blinds
  const leftWallGroup = new THREE.Group();
  const winMinZ = -1.65;
  const winMaxZ = 1.45;
  const winMinY = 0.72;
  const winMaxY = 2.82;

  const wallSegments = [
    // Bottom apron
    { w: ROOM.depth, h: winMinY, y: winMinY / 2, z: 0 },
    // Top header
    { w: ROOM.depth, h: ROOM.height - winMaxY, y: winMaxY + (ROOM.height - winMaxY) / 2, z: 0 },
    // Rear pillar
    { w: winMinZ - (-ROOM.depth / 2), h: winMaxY - winMinY, y: (winMinY + winMaxY) / 2, z: (-ROOM.depth / 2 + winMinZ) / 2 },
    // Front pillar
    { w: ROOM.depth / 2 - winMaxZ, h: winMaxY - winMinY, y: (winMinY + winMaxY) / 2, z: (winMaxZ + ROOM.depth / 2) / 2 }
  ];

  wallSegments.forEach((seg) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, seg.h, seg.w), wallMat);
    mesh.position.set(ROOM.leftWallX, seg.y, seg.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    leftWallGroup.add(mesh);
  });

  // Window frame & sill
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.55, metalness: 0.25 });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, winMaxZ - winMinZ + 0.14), frameMat);
  sill.position.set(ROOM.leftWallX + 0.04, winMinY, (winMinZ + winMaxZ) / 2);
  sill.receiveShadow = true;
  leftWallGroup.add(sill);

  // Sunlit exterior backdrop plane
  const exteriorTex = createExteriorBackdropTexture();
  const exterior = new THREE.Mesh(
    new THREE.PlaneGeometry(winMaxZ - winMinZ + 0.4, winMaxY - winMinY + 0.4),
    new THREE.MeshBasicMaterial({ map: exteriorTex })
  );
  exterior.rotation.y = Math.PI / 2;
  exterior.position.set(ROOM.leftWallX - 0.35, (winMinY + winMaxY) / 2, (winMinZ + winMaxZ) / 2);
  leftWallGroup.add(exterior);

  // Venetian blind slats
  const slatCount = 34;
  const slatMat = new THREE.MeshStandardMaterial({
    color: 0x26282e,
    roughness: 0.45,
    metalness: 0.35
  });
  const slatGeo = new THREE.BoxGeometry(0.036, 0.004, winMaxZ - winMinZ - 0.04);
  for (let i = 0; i < slatCount; i++) {
    const t = i / (slatCount - 1);
    const y = winMinY + 0.06 + t * (winMaxY - winMinY - 0.12);
    const slat = new THREE.Mesh(slatGeo, slatMat);
    slat.position.set(ROOM.leftWallX + 0.02, y, (winMinZ + winMaxZ) / 2);
    slat.rotation.z = THREE.MathUtils.degToRad(26);
    slat.castShadow = true;
    slat.receiveShadow = true;
    blindSlats.push(slat);
    leftWallGroup.add(slat);
  }
  group.add(leftWallGroup);

  // 5. Textured Area Rug
  const rugTex = createRugTexture();
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.25, 0.018, 2.05),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.96, metalness: 0.0 })
  );
  rug.position.set(0, 0.009, -0.78);
  rug.receiveShadow = true;
  group.add(rug);

  return {
    group,
    ledMaterials,
    setBlindsTilt(degrees) {
      const rad = THREE.MathUtils.degToRad(degrees);
      blindSlats.forEach((slat) => {
        slat.rotation.z = rad;
      });
    }
  };
}
