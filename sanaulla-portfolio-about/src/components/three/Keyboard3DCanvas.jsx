import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CAMERA_PRESETS, HIGHLIGHTED_KEYS } from "../../constants/keyboardConfig";
import { buildKeyboardGroup } from "../../three/buildKeyboardScene";
import { playKeyClickSound } from "../../utils/sound";

export default function Keyboard3DCanvas({
  activePreset,
  pressedKeys,
  onVirtualKeyPress,
}) {
  const containerRef = useRef(null);
  const keyMapRef = useRef(new Map());
  const targetRotationRef = useRef({
    x: CAMERA_PRESETS[activePreset].rotX,
    y: CAMERA_PRESETS[activePreset].rotY,
  });

  // Sync camera preset changes smoothly
  useEffect(() => {
    const preset = CAMERA_PRESETS[activePreset];
    if (preset) {
      targetRotationRef.current = { x: preset.rotX, y: preset.rotY };
    }
  }, [activePreset]);

  // Sync pressedKeys state into 3D keycap target heights
  useEffect(() => {
    keyMapRef.current.forEach((mesh, letter) => {
      const isPressed = pressedKeys.has(letter);
      mesh.userData.targetY = isPressed
        ? mesh.userData.restY - 0.14
        : mesh.userData.restY;
    });
  }, [pressedKeys]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Lighting matching Warm Pastel (Warm Ivory / Soft Lavender / Deep Plum) aesthetic
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.38);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7f5, 1.5);
    keyLight.position.set(6, 12, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd7b8ec, 0.85);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    const { rootGroup, keyMap, interactiveMeshes, dispose } =
      buildKeyboardGroup();
    rootGroup.rotation.x = targetRotationRef.current.x;
    rootGroup.rotation.y = targetRotationRef.current.y;
    scene.add(rootGroup);
    keyMapRef.current = keyMap;

    // Responsive camera framing so the enlarged keyboard never clips
    const updateCameraDistance = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      const aspect = width / height;
      camera.aspect = aspect;

      // Keep keyboard sleekly framed inside the lavender desk mat across viewports
      const baseDistance = Math.max(10.6, 22.5 / Math.max(aspect, 0.5));
      camera.position.set(0, 0.35, baseDistance);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    updateCameraDistance();

    // Pointer drag-to-orbit + click-to-press raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointerPos = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPointerPos = { x: e.clientX, y: e.clientY };
      container.style.cursor = "grabbing";
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerPos.x;
      const dy = e.clientY - lastPointerPos.y;
      lastPointerPos = { x: e.clientX, y: e.clientY };

      targetRotationRef.current.y += dx * 0.008;
      targetRotationRef.current.x = Math.max(
        -1.65,
        Math.min(1.65, targetRotationRef.current.x + dy * 0.008)
      );
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      container.style.cursor = "grab";

      const moved = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );

      // Treat as a key click if the pointer barely moved
      if (moved < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        if (hits.length > 0) {
          const { letter } = hits[0].object.userData;
          playKeyClickSound(HIGHLIGHTED_KEYS.has(letter));
          onVirtualKeyPress?.(letter);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver(updateCameraDistance);
    resizeObserver.observe(container);

    // Animation loop
    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);

      // Smooth rotation damping
      rootGroup.rotation.x +=
        (targetRotationRef.current.x - rootGroup.rotation.x) * 0.1;
      rootGroup.rotation.y +=
        (targetRotationRef.current.y - rootGroup.rotation.y) * 0.1;

      // Smooth keycap depression physics
      keyMap.forEach((mesh) => {
        mesh.position.y += (mesh.userData.targetY - mesh.position.y) * 0.28;
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onVirtualKeyPress]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Interactive 3D Keyboard highlighting FRONTEND keys"
      className="h-[175px] w-full cursor-grab touch-none sm:h-[195px] md:h-[clamp(165px,22dvh,220px)]"
    />
  );
}
