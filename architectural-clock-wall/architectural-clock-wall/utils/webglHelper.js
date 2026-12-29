import * as THREE from 'three';

/**
 * Silently probes WebGL2/WebGL1 availability on a detached canvas before
 * constructing THREE.WebGLRenderer so Three.js never emits console errors
 * in restricted or headless preview environments.
 */
export function createSafeWebGLRenderer(container) {
  if (typeof document === 'undefined' || !container) return null;

  const profiles = [
    { type: 'webgl2', attrs: { antialias: true, alpha: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false } },
    { type: 'webgl', attrs: { antialias: true, alpha: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false } },
    { type: 'webgl', attrs: { antialias: false, alpha: false, failIfMajorPerformanceCaveat: false } },
    { type: 'experimental-webgl', attrs: { antialias: false, alpha: false, failIfMajorPerformanceCaveat: false } },
  ];

  for (const profile of profiles) {
    const canvas = document.createElement('canvas');
    let gl = null;
    try {
      gl = canvas.getContext(profile.type, profile.attrs);
    } catch {
      gl = null;
    }

    if (gl && typeof gl.isContextLost === 'function' && !gl.isContextLost()) {
      try {
        const renderer = new THREE.WebGLRenderer({
          canvas,
          context: gl,
          antialias: profile.attrs.antialias,
          alpha: false,
          powerPreference: 'default',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(container.clientWidth || 800, container.clientHeight || 500);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        return renderer;
      } catch {
        try {
          const loseExt = gl.getExtension('WEBGL_lose_context');
          if (loseExt) loseExt.loseContext();
        } catch {
          // ignore cleanup failure
        }
      }
    }
  }

  return null;
}

export function disposeWebGLRenderer(renderer) {
  if (!renderer) return;
  try {
    renderer.dispose();
    if (typeof renderer.forceContextLoss === 'function') {
      renderer.forceContextLoss();
    }
  } catch {
    // ignore context loss errors on teardown
  }
}
