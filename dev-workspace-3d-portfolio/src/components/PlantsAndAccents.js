import * as THREE from 'three';
import { DESK } from '../config/constants.js';

function createSmallDeskPlant(position, potColor = 0xd6c7b2) {
  const plant = new THREE.Group();
  plant.position.copy(position);

  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.056, 0.125, 18),
    new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.72 })
  );
  pot.position.y = 0.0625;
  pot.castShadow = true;
  plant.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4c8a3d, roughness: 0.58, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16 + (i % 3) * 0.03, 5), leafMat);
    blade.position.set(Math.cos(a) * 0.025, 0.16, Math.sin(a) * 0.025);
    blade.rotation.z = -Math.cos(a) * (0.35 + (i % 2) * 0.22);
    blade.rotation.x = Math.sin(a) * (0.35 + (i % 2) * 0.22);
    blade.castShadow = true;
    plant.add(blade);
  }
  return plant;
}

export function createPlantsAndAccents() {
  const group = new THREE.Group();
  group.name = 'PlantsAndAccents';

  // 1. Left Tall Potted Areca Palm (by sunlit window)
  const palmGroup = new THREE.Group();
  palmGroup.position.set(-2.08, 0, -1.78);

  const palmPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.135, 0.38, 22),
    new THREE.MeshStandardMaterial({ color: 0x8f887d, roughness: 0.85 })
  );
  palmPot.position.y = 0.19;
  palmPot.castShadow = true;
  palmPot.receiveShadow = true;
  palmGroup.add(palmPot);

  const frondMat = new THREE.MeshStandardMaterial({ color: 0x4b8736, roughness: 0.6, side: THREE.DoubleSide });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x3a6b29, roughness: 0.75 });

  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const height = 0.82 + (i % 3) * 0.24;
    const frond = new THREE.Group();
    frond.position.set(Math.cos(a) * 0.04, 0.36, Math.sin(a) * 0.04);
    frond.rotation.y = a;
    frond.rotation.z = 0.24 + (i % 3) * 0.12;

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.011, height, 6), stemMat);
    stem.position.y = height / 2;
    frond.add(stem);

    for (let l = 0; l < 8; l++) {
      const t = 0.25 + (l / 8) * 0.72;
      [-1, 1].forEach((side) => {
        const leaflet = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.22, 4), frondMat);
        leaflet.position.set(side * 0.06, height * t, 0);
        leaflet.rotation.z = -side * 1.15;
        leaflet.castShadow = true;
        frond.add(leaflet);
      });
    }
    palmGroup.add(frond);
  }
  group.add(palmGroup);

  // 2. Left & Right Ceramic Desk Plants
  group.add(createSmallDeskPlant(new THREE.Vector3(-0.79, DESK.height, DESK.z + 0.06), 0xd8c3a8));
  group.add(createSmallDeskPlant(new THREE.Vector3(1.12, DESK.height, DESK.z + 0.06), 0xcfd4d8));

  // 3. Right Broadleaf Floor Plant (near bookshelf)
  const rightPlant = new THREE.Group();
  rightPlant.position.set(1.92, 0, -1.78);

  const rightPot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.13, 0.32, 20),
    new THREE.MeshStandardMaterial({ color: 0x3b3e45, roughness: 0.78 })
  );
  rightPot.position.y = 0.16;
  rightPot.castShadow = true;
  rightPlant.add(rightPot);

  const broadLeafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b2e, roughness: 0.45, side: THREE.DoubleSide });
  const broadLeafGeo = new THREE.SphereGeometry(0.11, 10, 8);
  broadLeafGeo.scale(0.85, 0.12, 1.85);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const h = 0.45 + (i % 3) * 0.16;
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, h, 6), stemMat);
    stalk.position.set(Math.cos(a) * 0.05, 0.28 + h / 2, Math.sin(a) * 0.05);
    stalk.rotation.z = -Math.cos(a) * 0.32;
    stalk.rotation.x = Math.sin(a) * 0.32;
    rightPlant.add(stalk);

    const leaf = new THREE.Mesh(broadLeafGeo, broadLeafMat);
    leaf.position.set(Math.cos(a) * 0.18, 0.28 + h, Math.sin(a) * 0.18);
    leaf.rotation.y = -a + Math.PI / 2;
    leaf.rotation.x = 0.42;
    leaf.castShadow = true;
    rightPlant.add(leaf);
  }
  group.add(rightPlant);

  return { group };
}
