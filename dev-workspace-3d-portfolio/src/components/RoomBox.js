import * as THREE from 'three';
import { ROOM } from '../config/constants.js';
import {
  createHardwoodTexture,
  createWallTexture,
  createRugTexture
} from '../textures/ProceduralTextures.js';
import { createCircularWindow } from './CircularWindow3D.js';

export function createRoomBox() {
  const group = new THREE.Group();
  group.name = 'RoomBox';

  const ledMaterials = [];

  // 1. Hardwood Floor
  const floorTex = createHardwoodTexture();
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.42,
    metalness: 0.05
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.depth), floorMat);
  floor.name = 'WalkableFloor';
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. Individual Wall Materials (Back Wall, Right Wall, Left Wall) & Ceiling
  const backWallMat = new THREE.MeshStandardMaterial({
    map: createWallTexture('#333438'),
    roughness: 0.9,
    metalness: 0.02
  });

  const rightWallMat = new THREE.MeshStandardMaterial({
    map: createWallTexture('#333438'),
    roughness: 0.9,
    metalness: 0.02
  });

  const leftWallMat = new THREE.MeshStandardMaterial({
    map: createWallTexture('#A3AB9D'), // Pale Moss
    roughness: 0.9,
    metalness: 0.02
  });

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.width, ROOM.height), backWallMat);
  backWall.position.set(0, ROOM.height / 2, ROOM.backWallZ);
  backWall.receiveShadow = true;
  group.add(backWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.depth, ROOM.height), rightWallMat);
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

  // 4. Left Wall (Pale Moss) with Seamless Circular Window Cutout & Architectural Circular Window
  const leftWallGroup = new THREE.Group();
  const winCenterZ = -0.1;
  const winCenterY = 1.77;
  const winRadius = 0.96;
  const wallThickness = 0.14;

  const wallShape = new THREE.Shape();
  wallShape.moveTo(-ROOM.depth / 2, 0);
  wallShape.lineTo(ROOM.depth / 2, 0);
  wallShape.lineTo(ROOM.depth / 2, ROOM.height);
  wallShape.lineTo(-ROOM.depth / 2, ROOM.height);
  wallShape.closePath();

  // After rotation.y = +PI/2, shape X maps to -Z, so +0.10 aligns with world z = -0.10
  const holePath = new THREE.Path();
  holePath.absarc(-winCenterZ, winCenterY, winRadius, 0, Math.PI * 2, true);
  wallShape.holes.push(holePath);

  const leftWallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: wallThickness,
    bevelEnabled: false,
    curveSegments: 64
  });
  leftWallGeo.translate(0, 0, -wallThickness / 2);

  // Normalize planar UVs so the Pale Moss plaster grain tiles cleanly around the circle
  const posAttr = leftWallGeo.attributes.position;
  const uvAttr = leftWallGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const u = (posAttr.getX(i) + ROOM.depth / 2) / ROOM.depth;
    const v = posAttr.getY(i) / ROOM.height;
    uvAttr.setXY(i, u, v);
  }
  uvAttr.needsUpdate = true;

  const leftWallMesh = new THREE.Mesh(leftWallGeo, leftWallMat);
  leftWallMesh.rotation.y = Math.PI / 2;
  leftWallMesh.position.set(ROOM.leftWallX, 0, 0);
  leftWallMesh.castShadow = true;
  leftWallMesh.receiveShadow = true;
  leftWallGroup.add(leftWallMesh);

  const circularWindow = createCircularWindow({
    radius: winRadius,
    wallThickness,
    initialMood: 'sunset'
  });
  circularWindow.group.rotation.y = Math.PI / 2;
  circularWindow.group.position.set(ROOM.leftWallX, winCenterY, winCenterZ);
  leftWallGroup.add(circularWindow.group);

  group.add(leftWallGroup);

  // 5. Textured Area Rug
  const rugTex = createRugTexture();
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.25, 0.018, 2.05),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.96, metalness: 0.0 })
  );
  rug.name = 'WalkableRug';
  rug.position.set(0, 0.009, -0.78);
  rug.receiveShadow = true;
  group.add(rug);

  const wallMaterials = {
    back: backWallMat,
    right: rightWallMat,
    left: leftWallMat
  };

  return {
    group,
    walkableMeshes: [floor, rug],
    ledMaterials,
    wallMaterials,
    circularWindow,
    setWallColor(wall, hexColor) {
      const mat = wallMaterials[wall];
      if (!mat) return;
      if (mat.map) mat.map.dispose();
      mat.map = createWallTexture(hexColor);
      mat.needsUpdate = true;
    }
  };
}
