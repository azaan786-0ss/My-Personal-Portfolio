import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export class SceneManager {
  constructor(container) {
    this.container = container;
    this.updatables = [];
    this.clock = new THREE.Clock();
    this.usePostProcessing = false;

    this.scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.08, 50);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    // Photorealistic subtle depth-of-field post-processing pipeline
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bokehPass = new BokehPass(this.scene, this.camera, {
      focus: 2.2,
      aperture: 0.0,
      maxblur: 0.005
    });
    this.outputPass = new OutputPass();
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bokehPass);
    this.composer.addPass(this.outputPass);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 0.75;
    this.controls.maxDistance = 5.4;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.minAzimuthAngle = -Math.PI / 2.2;
    this.controls.maxAzimuthAngle = Math.PI / 2.2;

    this._onResize = this._onResize.bind(this);
    this._animate = this._animate.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  setDepthOfField(focus, aperture) {
    if (!this.bokehPass) return;
    this.bokehPass.uniforms.focus.value = focus;
    this.bokehPass.uniforms.aperture.value = aperture;
    this.usePostProcessing = aperture > 0.00001;
  }

  registerUpdatable(fn) {
    this.updatables.push(fn);
  }

  start() {
    this.renderer.setAnimationLoop(this._animate);
  }

  _animate() {
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    for (const fn of this.updatables) {
      fn(delta, elapsed);
    }
    if (this.controls.enabled) {
      this.controls.update();
    }
    if (this.usePostProcessing) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  _onResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.setAnimationLoop(null);
    this.controls.dispose();
    this.composer?.dispose?.();
    this.renderer.dispose();
    this.renderer.domElement?.remove();
  }
}
