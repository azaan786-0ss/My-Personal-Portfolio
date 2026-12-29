import * as THREE from 'three';
import { LIGHTING_MOODS, ROOM, DESK } from '../config/constants.js';

export class LightingManager {
  constructor(scene, renderer, ledMaterials = []) {
    this.scene = scene;
    this.renderer = renderer;
    this.ledMaterials = ledMaterials;
    this.ledStrength = 1.0;
    this.currentMood = 'day';
    this.isNight = false;

    this._setupLights();
    this.setMood('day');
  }

  _setupLights() {
    // Realistic sunlight pouring strictly through the circular left-wall window (no open-edge leak)
    this.sunLight = new THREE.SpotLight(0xffc88a, 42, 12, Math.PI / 4.2, 0.45, 1.35);
    this.sunLight.position.set(-4.35, 2.38, 0.14);
    this.sunLight.target.position.set(0.35, 0.25, -0.82);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 0.6;
    this.sunLight.shadow.camera.far = 10.5;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight, this.sunLight.target);

    // Warm indoor ambient bounce so shaded walls stay rich and readable instead of black
    this.hemiLight = new THREE.HemisphereLight(0xffe4c4, 0x2a2623, 0.92);
    this.scene.add(this.hemiLight);

    this.fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.55);
    this.fillLight.position.set(1.8, 2.4, 3.2);
    this.scene.add(this.fillLight);

    this.rearDeskLight = new THREE.PointLight(0xefe6d6, 0.78, 3.2, 2);
    this.rearDeskLight.position.set(0, DESK.height - 0.18, ROOM.backWallZ + 0.25);

    this.shelfBounceLight = new THREE.PointLight(0xefe6d6, 0.68, 2.4, 2);
    this.shelfBounceLight.position.set(-0.68, 1.9, ROOM.backWallZ + 0.24);

    this.scene.add(this.rearDeskLight, this.shelfBounceLight);
  }

  setMood(moodKey) {
    const mood = LIGHTING_MOODS[moodKey];
    if (!mood) return;
    this.currentMood = moodKey;
    this.isNight = moodKey === 'night';

    this.scene.background = new THREE.Color(mood.background);
    this.sunLight.color.setHex(mood.sunColor);
    // SpotLight uses candelas with distance falloff, scaled naturally from mood intensity
    this.sunLight.intensity = mood.sunIntensity * 14;
    this.hemiLight.color.setHex(mood.hemiSky);
    this.hemiLight.groundColor.setHex(mood.hemiGround);
    this.hemiLight.intensity = mood.hemiIntensity * 1.45;
    this.fillLight.intensity = mood.fillIntensity * 1.15;
    this.renderer.toneMappingExposure = mood.exposure;
    this._applyLedState();
  }

  _applyLedState() {
    const mult = this.isNight ? this.ledStrength : 0.0;
    this.ledMaterials.forEach((mat) => {
      mat.emissiveIntensity = 0.95 * mult;
    });
    this.rearDeskLight.intensity = 0.78 * mult;
    this.shelfBounceLight.intensity = 0.68 * mult;
  }

  setLedIntensity(multiplier) {
    this.ledStrength = multiplier;
    this._applyLedState();
  }

  update() {}
}
