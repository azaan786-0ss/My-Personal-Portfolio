import * as THREE from "three";
import { HIGHLIGHTED_KEYS, KEYBOARD_ROWS } from "../constants/keyboardConfig";
import { PALETTE } from "../constants/theme";
import { createKeycapTexture } from "./keycapTexture";

/**
 * Creates a rounded rectangle THREE.Shape centered at (0, 0).
 */
function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

/**
 * Builds the 3D keyboard group (unibody chassis, ergonomic wedge,
 * 4 rubber feet, and 26 interactive keycaps).
 */
export function buildKeyboardGroup() {
  const rootGroup = new THREE.Group();
  const keyMap = new Map();
  const interactiveMeshes = [];
  const disposableResources = {
    geometries: [],
    materials: [],
    textures: [],
  };

  // --- 1. Unibody Beveled Chassis ---
  const chassisWidth = 10.6;
  const chassisDepth = 3.75;
  const chassisRadius = 0.58;

  const chassisShape = createRoundedRectShape(
    chassisWidth,
    chassisDepth,
    chassisRadius
  );
  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.1,
    bevelThickness: 0.1,
  });
  chassisGeo.rotateX(Math.PI / 2);
  disposableResources.geometries.push(chassisGeo);

  const chassisMat = new THREE.MeshStandardMaterial({
    color: PALETTE.chassisLight,
    roughness: 0.48,
    metalness: 0.04,
  });
  disposableResources.materials.push(chassisMat);

  const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
  chassisMesh.position.y = 0.1;
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  rootGroup.add(chassisMesh);

  // --- 2. Recessed Keybed Plate ---
  const plateGeo = new THREE.BoxGeometry(9.85, 0.06, 3.05);
  const plateMat = new THREE.MeshStandardMaterial({
    color: PALETTE.dustGrey,
    roughness: 0.72,
    metalness: 0.02,
  });
  disposableResources.geometries.push(plateGeo);
  disposableResources.materials.push(plateMat);

  const plateMesh = new THREE.Mesh(plateGeo, plateMat);
  plateMesh.position.y = 0.21;
  plateMesh.receiveShadow = true;
  rootGroup.add(plateMesh);

  // --- 3. Underside Panel & 4 Rubber Feet (Back View Detail) ---
  const undersideGeo = new THREE.BoxGeometry(9.4, 0.04, 2.75);
  const undersideMat = new THREE.MeshStandardMaterial({
    color: PALETTE.chassisUnderside,
    roughness: 0.65,
  });
  disposableResources.geometries.push(undersideGeo);
  disposableResources.materials.push(undersideMat);

  const undersideMesh = new THREE.Mesh(undersideGeo, undersideMat);
  undersideMesh.position.y = -0.43;
  rootGroup.add(undersideMesh);

  const footGeo = new THREE.CylinderGeometry(0.22, 0.2, 0.12, 20);
  const footMat = new THREE.MeshStandardMaterial({
    color: PALETTE.rubberFoot,
    roughness: 0.85,
  });
  disposableResources.geometries.push(footGeo);
  disposableResources.materials.push(footMat);

  const footPositions = [
    [-4.35, -0.48, -1.15],
    [4.35, -0.48, -1.15],
    [-4.35, -0.48, 1.15],
    [4.35, -0.48, 1.15],
  ];

  footPositions.forEach(([x, y, z]) => {
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(x, y, z);
    foot.castShadow = true;
    rootGroup.add(foot);
  });

  // --- 4. 26 Sculpted Alphabet Keycaps ---
  const keySize = 0.82;
  const keyHeight = 0.34;
  const keyGap = 0.14;
  const step = keySize + keyGap;

  const keyGeo = new THREE.BoxGeometry(keySize, keyHeight, keySize);
  disposableResources.geometries.push(keyGeo);

  const normalSideMat = new THREE.MeshStandardMaterial({
    color: "#E3DFD5",
    roughness: 0.45,
    metalness: 0.03,
  });
  const highlightSideMat = new THREE.MeshStandardMaterial({
    color: PALETTE.hunterGreen,
    roughness: 0.42,
    metalness: 0.05,
  });
  disposableResources.materials.push(normalSideMat, highlightSideMat);

  const rowOffsetsZ = [-step, 0, step];

  KEYBOARD_ROWS.forEach((row, rowIndex) => {
    const rowWidth = (row.length - 1) * step;
    const startX = -rowWidth / 2;
    const z = rowOffsetsZ[rowIndex];

    row.forEach((letter, colIndex) => {
      const isHighlighted = HIGHLIGHTED_KEYS.has(letter);
      const topTexture = createKeycapTexture(letter, isHighlighted);
      disposableResources.textures.push(topTexture);

      const topMat = new THREE.MeshStandardMaterial({
        map: topTexture,
        roughness: 0.38,
        metalness: 0.04,
      });
      disposableResources.materials.push(topMat);

      const sideMat = isHighlighted ? highlightSideMat : normalSideMat;
      // BoxGeometry material order: +x, -x, +y (top), -y, +z, -z
      const materials = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];

      const keyMesh = new THREE.Mesh(keyGeo, materials);
      const restY = 0.39;
      keyMesh.position.set(startX + colIndex * step, restY, z);
      keyMesh.castShadow = true;
      keyMesh.receiveShadow = true;
      keyMesh.userData = {
        letter,
        isHighlighted,
        restY,
        targetY: restY,
      };

      rootGroup.add(keyMesh);
      keyMap.set(letter, keyMesh);
      interactiveMeshes.push(keyMesh);
    });
  });

  // Subtle ergonomic wedge pitch
  rootGroup.rotation.z = 0;

  return {
    rootGroup,
    keyMap,
    interactiveMeshes,
    dispose: () => {
      disposableResources.geometries.forEach((g) => g.dispose());
      disposableResources.materials.forEach((m) => m.dispose());
      disposableResources.textures.forEach((t) => t.dispose());
    },
  };
}
