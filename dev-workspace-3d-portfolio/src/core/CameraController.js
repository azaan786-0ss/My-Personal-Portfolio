import * as THREE from 'three';
import { CAMERA_PRESETS } from '../config/constants.js';

export class CameraController {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.isTransitioning = false;
    this.goalPos = new THREE.Vector3();
    this.goalTarget = new THREE.Vector3();

    this.controls.addEventListener('start', () => {
      this.isTransitioning = false;
    });
  }

  goTo(presetKey, instant = false) {
    const preset = CAMERA_PRESETS[presetKey];
    if (!preset) return;

    this.goalPos.set(...preset.position);
    this.goalTarget.set(...preset.target);

    if (instant) {
      this.camera.position.copy(this.goalPos);
      this.controls.target.copy(this.goalTarget);
      this.controls.update();
      this.isTransitioning = false;
    } else {
      this.isTransitioning = true;
    }
  }

  update(delta) {
    if (!this.isTransitioning) return;
    const alpha = 1 - Math.exp(-5.5 * delta);
    this.camera.position.lerp(this.goalPos, alpha);
    this.controls.target.lerp(this.goalTarget, alpha);

    if (
      this.camera.position.distanceTo(this.goalPos) < 0.008 &&
      this.controls.target.distanceTo(this.goalTarget) < 0.008
    ) {
      this.isTransitioning = false;
    }
  }
}
