import * as THREE from 'three';

export function createBookshelf() {
  const group = new THREE.Group();
  group.name = 'IndustrialBookshelf';
  group.position.set(2.92, 0, -1.55);

  const ledMaterials = [];
  const shelfW = 0.48;
  const shelfD = 1.45;
  const shelfH = 2.75;

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.45, metalness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.65, metalness: 0.05 });

  // Vertical posts
  const postGeo = new THREE.BoxGeometry(0.032, shelfH, 0.032);
  [
    [-shelfW / 2, -shelfD / 2],
    [shelfW / 2, -shelfD / 2],
    [-shelfW / 2, shelfD / 2],
    [shelfW / 2, shelfD / 2]
  ].forEach(([x, z]) => {
    const post = new THREE.Mesh(postGeo, metalMat);
    post.position.set(x, shelfH / 2, z);
    post.castShadow = true;
    group.add(post);
  });

  // Shelves & warm under-shelf LED strips
  const shelfLevels = [0.22, 0.78, 1.36, 1.94, 2.52];
  shelfLevels.forEach((y, idx) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(shelfW, 0.028, shelfD), woodMat);
    board.position.set(0, y, 0);
    board.castShadow = true;
    board.receiveShadow = true;
    group.add(board);

    if (idx > 0) {
      const ledMat = new THREE.MeshStandardMaterial({
        color: 0xffd7a8,
        emissive: 0xffa64d,
        emissiveIntensity: 1.55
      });
      ledMaterials.push(ledMat);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.01, shelfD - 0.12), ledMat);
      strip.position.set(-shelfW / 2 + 0.04, y - 0.018, 0);
      group.add(strip);
    }
  });

  // Curated hardcover books (shelves 2 & 3)
  const bookColors = [0xd6d3d1, 0x334155, 0x7c2d12, 0x1e293b, 0x92400e, 0xe7e5e4, 0x3f6212];
  [1.36, 1.94].forEach((shelfY, rowIdx) => {
    let cursorZ = -0.54;
    for (let i = 0; i < 11; i++) {
      const thickness = 0.028 + ((i * 7 + rowIdx * 3) % 4) * 0.008;
      const height = 0.21 + ((i * 11 + rowIdx * 5) % 5) * 0.022;
      const depth = 0.19 + (i % 3) * 0.02;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(depth, height, thickness),
        new THREE.MeshStandardMaterial({
          color: bookColors[(i + rowIdx * 2) % bookColors.length],
          roughness: 0.72
        })
      );
      book.position.set(-0.02, shelfY + 0.014 + height / 2, cursorZ);
      book.castShadow = true;
      group.add(book);
      cursorZ += thickness + 0.006;
    }
  });

  // Illuminated vintage globe on shelf 1 (y = 0.78)
  const globeGroup = new THREE.Group();
  globeGroup.position.set(-0.02, 0.794, 0.24);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc89d54, roughness: 0.3, metalness: 0.85 });
  const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.02, 20), brassMat);
  globeBase.position.y = 0.01;
  const globeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.08, 12), brassMat);
  globeStem.position.y = 0.055;
  const globeSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0xd9b98b,
      emissive: 0xd98a3c,
      emissiveIntensity: 0.45,
      roughness: 0.5
    })
  );
  globeSphere.position.y = 0.185;
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.006, 8, 32, Math.PI * 1.15), brassMat);
  meridian.position.y = 0.185;
  meridian.rotation.z = -0.35;
  globeGroup.add(globeBase, globeStem, globeSphere, meridian);
  group.add(globeGroup);

  // Minimal ceramic sculpture / vase trinket on shelf 1
  const vaseMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.35, metalness: 0.2 });
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.058, 0.19, 18), vaseMat);
  vase.position.set(0.0, 0.794 + 0.095, -0.3);
  vase.castShadow = true;
  group.add(vase);

  // Top-shelf trailing potted plant
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.068, 0.14, 16),
    new THREE.MeshStandardMaterial({ color: 0x2c2f36, roughness: 0.75 })
  );
  pot.position.set(-0.02, 2.534 + 0.07, 0.22);
  group.add(pot);

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b6e35, roughness: 0.65, side: THREE.DoubleSide });
  const leafGeo = new THREE.SphereGeometry(0.042, 8, 6);
  leafGeo.scale(1.0, 0.35, 1.45);
  for (let i = 0; i < 24; i++) {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    const angle = (i / 24) * Math.PI * 2;
    const trail = i > 14 ? (i - 14) * 0.045 : 0;
    leaf.position.set(
      -0.02 - trail * 0.65 + Math.cos(angle) * 0.08,
      2.66 - trail * 0.85 + Math.sin(i) * 0.03,
      0.22 + Math.sin(angle) * 0.1
    );
    leaf.rotation.set(0.4, angle, 0.3);
    group.add(leaf);
  }

  return { group, ledMaterials };
}
