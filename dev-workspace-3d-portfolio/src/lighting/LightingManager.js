import * as THREE from 'three';
import { LIGHTING_MOODS, ROOM, DESK } from '../config/constants.js';

export class LightingManager {
  constructor(scene, renderer, ledMaterials = []) {
    this.scene = scene;
    this.renderer = renderer;
    this.ledMaterials = ledMaterials;
    this.ledStrength = 1.0;
    this.currentMood = 'golden';

    this._setupLights();
    this._setupVolumetricBeams();
    this._setupDustMotes();
    this.setMood('golden');
  }

  _setupLights() {
    // 1. Directional Sunlight through Left Window Blinds
    this.sunLight = new THREE.DirectionalLight(0xffc88a, 3.2);
    this.sunLight.position.set(-5.6, 2.9, 0.85);
    this.sunLight.target.position.set(0.6, 0.4, -1.65);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 14;
    this.sunLight.shadow.camera.left = -3.8;
    this.sunLight.shadow.camera.right = 3.8;
    this.sunLight.shadow.camera.top = 3.5;
    this.sunLight.shadow.camera.bottom = -2.0;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight, this.sunLight.target);

    // 2. Ambient Hemisphere & Soft Room Fill
    this.hemiLight = new THREE.HemisphereLight(0xffe4c4, 0x26211e, 0.62);
    this.scene.add(this.hemiLight);

    this.fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.45);
    this.fillLight.position.set(1.8, 2.4, 3.2);
    this.scene.add(this.fillLight);

    // 3. Warm Accent Bounce Lights (Under-Desk, Under-Shelf, Bookshelf)
    this.rearDeskLight = new THREE.PointLight(0xff9e44, 1.4, 3.2, 2);
    this.rearDeskLight.position.set(0, DESK.height - 0.18, ROOM.backWallZ + 0.25);

    this.shelfBounceLight = new THREE.PointLight(0xffaa52, 1.15, 2.4, 2);
    this.shelfBounceLight.position.set(-0.68, 1.9, ROOM.backWallZ + 0.24);

    this.bookshelfLight = new THREE.PointLight(0xffaa52, 1.35, 3.2, 2);
    this.bookshelfLight.position.set(2.55, 1.45, -1.55);

    this.scene.add(this.rearDeskLight, this.shelfBounceLight, this.bookshelfLight);
  }

  _setupVolumetricBeams() {
    this.beamGroup = new THREE.Group();
    this.beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd59e,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });

    const beamGeo = new THREE.PlaneGeometry(3.4, 0.36);
    for (let i = 0; i < 4; i++) {
      const beam = new THREE.Mesh(beamGeo, this.beamMat);
      beam.position.set(-1.55, 1.25 + i * 0.34, -0.75 + i * 0.38);
      beam.rotation.y = 0.32;
      beam.rotation.z = -0.34;
      this.beamGroup.add(beam);
    }
    this.scene.add(this.beamGroup);
  }

  _setupDustMotes() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -2.8 + Math.random() * 5.2;
      positions[i * 3 + 1] = 0.35 + Math.random() * 2.4;
      positions[i * 3 + 2] = -2.1 + Math.random() * 2.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe4b8,
      size: 0.016,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    });
    this.dustMotes = new THREE.Points(geo, mat);
    this.scene.add(this.dustMotes);
  }

  setMood(moodKey) {
    const mood = LIGHTING_MOODS[moodKey];
    if (!mood) return;
    this.currentMood = moodKey;

    this.scene.background = new THREE.Color(mood.background);
    this.sunLight.color.setHex(mood.sunColor);
    this.sunLight.intensity = mood.sunIntensity;
    this.hemiLight.color.setHex(mood.hemiSky);
    this.hemiLight.groundColor.setHex(mood.hemiGround);
    this.hemiLight.intensity = mood.hemiIntensity;
    this.fillLight.intensity = mood.fillIntensity;
    this.beamMat.opacity = mood.beamOpacity;
    this.renderer.toneMappingExposure = mood.exposure;
  }

  setLedIntensity(multiplier) {
    this.ledStrength = multiplier;
    this.ledMaterials.forEach((mat) => {
      mat.emissiveIntensity = 1.65 * multiplier;
    });
    this.rearDeskLight.intensity = 1.4 * multiplier;
    this.shelfBounceLight.intensity = 1.15 * multiplier;
    this.bookshelfLight.intensity = 1.35 * multiplier;
  }

  setBlindsTiltFactor(degrees) {
    // Open blinds (~0 deg) let maximum light & beams through; closed (~75 deg) dim sunlight
    const openness = Math.max(0.15, Math.cos(THREE.MathUtils.degToRad(degrees)));
    const mood = LIGHTING_MOODS[this.currentMood];
    this.sunLight.intensity = mood.sunIntensity * openness;
    this.beamMat.opacity = mood.beamOpacity * openness;
  }

  update(elapsed) {
    if (this.dustMotes) {
      this.dustMotes.position.y = Math.sin(elapsed * 0.35) * 0.04;
      this.dustMotes.rotation.y = elapsed * 0.015;
    }
  }
}
