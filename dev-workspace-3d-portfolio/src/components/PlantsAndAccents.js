import * as THREE from 'three';

export function createPlantsAndAccents() {
  const group = new THREE.Group();
  group.name = 'PlantsAndAccents';

  // 1. Tall Potted Areca Palm (Left Window Corner)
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

  return { group };
}
