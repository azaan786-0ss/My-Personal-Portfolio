import * as THREE from 'three';
import './styles/main.css';
import { SceneManager } from './core/SceneManager.js';
import { CameraController } from './core/CameraController.js';
import { CinematicController } from './core/CinematicController.js';
import { LightingManager } from './lighting/LightingManager.js';
import { createRoomBox } from './components/RoomBox.js';
import { createMainFurniture } from './components/MainFurniture.js';
import { createDesktopHardware } from './components/DesktopHardware.js';
import { createWallFeatures } from './components/WallFeatures.js';
import { createPlantsAndAccents } from './components/PlantsAndAccents.js';
// Old procedural developer character commented out:
// import { createDeveloperCharacter } from './components/DeveloperCharacter.js';
import { createStylizedCharacter } from './components/StylizedCharacter.js';
import { mountControlsPanel } from './ui/ControlsPanel.js';
import { mountCinematicOverlays } from './ui/CinematicOverlays.js';
import { mountMonitorOverlay } from './ui/MonitorOverlay.jsx';
import { mountAct2MonitorScreen } from './ui/Act2MonitorScreen.jsx';

function bootstrap() {
  const container = document.getElementById('canvas-container');
  const uiRoot = document.getElementById('ui-root');
  if (container) container.innerHTML = '';
  if (uiRoot) uiRoot.innerHTML = '';

  const sceneManager = new SceneManager(container);
  const cameraController = new CameraController(sceneManager.camera, sceneManager.controls);

  // Assemble All Environment Stages, Right-Wall Skill Exhibition & Developer Avatar
  const roomBox = createRoomBox();
  const furniture = createMainFurniture();
  const hardware = createDesktopHardware(sceneManager.renderer.capabilities.getMaxAnisotropy());
  const wallFeatures = createWallFeatures();
  const skillWall = null;
  const plants = createPlantsAndAccents();
  // Old procedural developer character commented out:
  // const character = createDeveloperCharacter(sceneManager.scene, () => furniture.getChairYaw());
  const character = null;
  const companion = createStylizedCharacter({
    scene: sceneManager.scene,
    getChairYaw: () => furniture.getChairYaw(),
    onChairZChange: (z) => furniture.setChairZ(z),
    onLoaded: () => sceneManager.requestShadowUpdate(),
    url: './character.glb',
    position: [-1.38, 0.018, -0.58],
    rotationY: 0.52,
    initialPose: 'Wave',
    initialExpression: 'smile',
    initialSeated: true
  });

  sceneManager.scene.add(
    roomBox.group,
    furniture.group,
    hardware.group,
    wallFeatures.group,
    plants.group,
    // character.root, // Old procedural developer character commented out
    companion.root
  );

  const allLedMaterials = [
    ...roomBox.ledMaterials,
    ...furniture.ledMaterials,
    ...wallFeatures.ledMaterials
  ];

  const lighting = new LightingManager(sceneManager.scene, sceneManager.renderer, allLedMaterials);

  // Scene references & interaction state
  let controlsUI = null;

  // Mount Cinematic Overlays & Hero Reveal
  const overlays = mountCinematicOverlays(uiRoot, {
    onExitToFreeOrbit: () => {
      cinematic.exitToFreeOrbit();
      controlsUI.setCinematicActive(false);
      cameraController.goTo('studio', false);
    },
    onContinueJourney: () => {
      cinematic.resumeJourney();
    },
    onSelectSkillCategory: (idx) => {
      skillWall?.setActiveCategory(idx);
    }
  });

  // Mount Full-Screen Interactive macOS Website Overlay for Act II
  let cinematic = null;
  const act2MonitorScreen = mountAct2MonitorScreen({
    onBackToStudio: () => cinematic?.exitMonitorWebsite(false),
    onContinueToSkills: () => cinematic?.exitMonitorWebsite(true),
    onEnterNow: () => cinematic?.triggerMonitorEntryNow()
  });
  overlays.updateMonitorScreen = (alpha, interactive) => act2MonitorScreen.setVisibility(alpha, interactive);
  overlays.updateMonitorEntryCue = (visible, progress) => act2MonitorScreen.setEntryCue(visible, progress);

  // Mount 3-Act Cinematic Controller (starts in Cinematic Mode)
  cinematic = new CinematicController({
    sceneManager,
    character,
    companion,
    hardware,
    skillWall,
    furniture,
    overlays
  });

  const domEl = sceneManager.renderer.domElement;
  let prevControlsEnabled = false;

  const monitorOverlay = mountMonitorOverlay({
    onOpenChange: (isOpen) => {
      cinematic.setInteractionLocked(isOpen);
      if (isOpen) {
        prevControlsEnabled = sceneManager.controls.enabled;
        sceneManager.controls.enabled = false;
        domEl.style.cursor = 'default';
      } else {
        sceneManager.controls.enabled = !cinematic.active ? true : prevControlsEnabled;
      }
    }
  });

  // Mount Collapsible Studio Controls HUD
  controlsUI = mountControlsPanel(uiRoot, {
    onOpenMacMonitor: () => monitorOverlay.open(),
    onToggleCinematic: () => {
      if (cinematic.active) {
        cinematic.exitToFreeOrbit();
        controlsUI.setCinematicActive(false);
        cameraController.goTo('studio', false);
      } else {
        // Default is Daytime: keep indoor desk lamp OFF until Night mode or manual toggle
  hardware.setDeskLamp(false);

  cinematic.enterCinematic(true);
        controlsUI.setCinematicActive(true);
      }
    },
    onCameraSelect: (key) => {
      if (cinematic.active) {
        cinematic.exitToFreeOrbit();
        controlsUI.setCinematicActive(false);
      }
      cameraController.goTo(
        key,
        false,
        key === 'companion'
          ? companion.root.position
          : key === 'avatar'
            ? (character ? character.root.position : companion.root.position)
            : null
      );
    },
    onMoodSelect: (mood) => {
      const isNight = mood === 'night';
      lighting.setMood(mood);
      const windowMoodMap = { day: 'day', night: 'night' };
      roomBox.circularWindow?.setMood(windowMoodMap[mood] || 'day');
      roomBox.clockWall?.setMood(mood);
      hardware.setDeskLamp(isNight);
      controlsUI.setDeskLampState(isNight);
      sceneManager.requestShadowUpdate();
    },
    onLedStrength: (val) => {
      lighting.setLedIntensity(val);
      roomBox.circularWindow?.setLedIntensity(val);
      roomBox.clockWall?.setLedIntensity(val);
    },
    onChairSwivel: (deg) => {
      furniture.setChairSwivel(deg);
      sceneManager.requestShadowUpdate();
    },
    onCharacterTurn: (deg) => {
      companion.setTurnDegrees(deg);
      sceneManager.requestShadowUpdate();
    },
    onWalkPace: (pace) => companion.setWalkPace(pace),
    onWalkMode: (mode) => {
      if (cinematic.active) {
        cinematic.exitToFreeOrbit();
        controlsUI.setCinematicActive(false);
      }
      companion.setMode(mode);
    },
    onToggleSit: () => {
      if (cinematic.active) {
        cinematic.exitToFreeOrbit();
        controlsUI.setCinematicActive(false);
      }
      companion.toggleSit();
    },
    onShowCompanion: (v) => {
      companion.setVisible(v);
      sceneManager.requestShadowUpdate();
    },
    onCompanionPose: (pose) => companion.setPose(pose),
    onCompanionExpression: (expr) => companion.setExpression(expr),
    onPCPower: (isOn) => {
      hardware.setDisplayPower(isOn);
    },
    onDeskLamp: (isOn) => hardware.setDeskLamp(isOn)
  });

  // Default is Daytime: keep indoor desk lamp OFF until Night mode or manual toggle
  hardware.setDeskLamp(false);

  cinematic.enterCinematic(true);
  controlsUI.setCinematicActive(true);
  controlsUI.setSitButtonState(true);

  // =========================================================================
  // 3D Raycasting: Interactive Skill Wall Hover/Click + Free-Orbit Floor/Chair
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointerNDC(e) {
    const rect = domEl.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function canInteractWithMonitors() {
    if (monitorOverlay.isOpen()) return false;
    return !cinematic.active || cinematic.currentProgress < 0.74;
  }

  domEl.addEventListener('pointermove', (e) => {
    // Skip raycasting while orbiting/dragging so camera motion stays silky smooth
    if (e.buttons !== 0) return;
    if (monitorOverlay.isOpen()) {
      domEl.style.cursor = 'default';
      return;
    }

    updatePointerNDC(e);
    companion.setPointerNDC(pointer.x, pointer.y);
    roomBox.circularWindow?.setPointerNDC(pointer.x, pointer.y);
    raycaster.setFromCamera(pointer, sceneManager.camera);

    // 1. Ultrawide monitor clickable cursor (no hover pill or glow effect)
    if (canInteractWithMonitors()) {
      const ultrawideHits = raycaster.intersectObjects(hardware.ultrawideHitMeshes, false);
      if (ultrawideHits.length > 0) {
        domEl.style.cursor = 'pointer';
        return;
      }
    }

    // 2. Skill Display Wall hover (disabled when skill board removed)
    if (!skillWall || !cinematic.isSkillWallInteractive()) {
      domEl.style.cursor = 'default';
      return;
    }
    const hits = raycaster.intersectObject(skillWall.displayMesh, false);
    if (hits.length > 0 && hits[0].uv) {
      const hit = skillWall.handleHoverUV(hits[0].uv);
      domEl.style.cursor = hit ? 'pointer' : 'default';
      if (cinematic.active && hit) {
        overlays.showSkillInspector(true, hit.category, hit.item || null);
      }
    } else {
      skillWall.clearHover();
      domEl.style.cursor = 'default';
    }
  });

  domEl.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  domEl.addEventListener('pointerup', (e) => {
    if (monitorOverlay.isOpen()) return;
    const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (moved > 6) return;

    updatePointerNDC(e);
    companion.setPointerNDC(pointer.x, pointer.y);
    roomBox.circularWindow?.setPointerNDC(pointer.x, pointer.y);
    raycaster.setFromCamera(pointer, sceneManager.camera);

    // 0. Click on the ultrawide monitor -> smoothly glide into website (Act II) or open overlay (Free Orbit)
    if (canInteractWithMonitors()) {
      const monitorHits = raycaster.intersectObjects(hardware.ultrawideHitMeshes, false);
      if (monitorHits.length > 0) {
        if (cinematic.active && cinematic.currentProgress >= 0.48 && cinematic.currentProgress <= 0.74) {
          cinematic.triggerMonitorEntryNow();
        } else {
          monitorOverlay.open();
        }
        return;
      }
    }

    // 1. Skill Display Wall clicks (disabled when skill board removed)
    if (skillWall && cinematic.isSkillWallInteractive()) {
      const skillHits = raycaster.intersectObject(skillWall.displayMesh, false);
      if (skillHits.length > 0 && skillHits[0].uv) {
        const res = skillWall.handleClickUV(skillHits[0].uv);
        if (res && cinematic.active) {
          overlays.showSkillInspector(true, res.category, res.item || null);
        }
        return;
      }
    }

    if (cinematic.active) return;

    // 2. Direct 3D Click on Ergonomic Chair -> Sit / Stand
    const chairHits = raycaster.intersectObject(furniture.chairRoot, true);
    if (chairHits.length > 0) {
      companion.toggleSit();
      return;
    }

    // 3. Click-to-Walk on Studio Floor / Rug
    const floorHits = raycaster.intersectObjects(roomBox.walkableMeshes, false);
    if (floorHits.length > 0) {
      companion.setManualDestination(floorHits[0].point);
    }
  });

  // WASD / Arrow Keys for Free-Orbit Avatar Steering
  const keyMap = {
    KeyW: 'w',
    ArrowUp: 'w',
    KeyS: 's',
    ArrowDown: 's',
    KeyA: 'a',
    ArrowLeft: 'a',
    KeyD: 'd',
    ArrowRight: 'd'
  };

  const onKeyDown = (e) => {
    if (cinematic.active || monitorOverlay.isOpen()) return;
    if (e.code in keyMap) {
      companion.setKey(keyMap[e.code], true);
    }
  };

  const onKeyUp = (e) => {
    if (e.code in keyMap) {
      companion.setKey(keyMap[e.code], false);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // =========================================================================
  // Master Frame Loop
  // =========================================================================
  let frameCount = 0;
  let lastCompanionVis = companion.root.visible;
  sceneManager.registerUpdatable((delta, elapsed) => {
    frameCount++;
    cinematic.update(delta);
    cameraController.update(delta);
    lighting.update(elapsed);

    // Pause hidden 3D background animations while the opaque full-screen Act II website covers the canvas
    if (cinematic.monitorEntryState !== 'inside') {
      roomBox.circularWindow?.update(elapsed, delta, sceneManager.camera);
      roomBox.clockWall?.update();
    }
    // Old procedural developer character commented out:
    // character.update(delta, elapsed, (isSeated) => {
    //   controlsUI.setSitButtonState(isSeated);
    // });
    companion.update(delta, elapsed, (isSeated) => {
      controlsUI.setSitButtonState(isSeated);
    });

    // Smart shadow updates: every frame while walking/sitting/standing, every 4th frame during subtle idle typing
    const visChanged = companion.root.visible !== lastCompanionVis;
    lastCompanionVis = companion.root.visible;
    const isMovingOrTransitioning = companion.state.speed > 0.02 || companion.state.sitPhase === 'walking_to_chair' || companion.state.sitPhase === 'turning' || companion.state.sitPhase === 'sitting_down' || companion.state.sitPhase === 'standing_up';
    if (visChanged || isMovingOrTransitioning || (companion.root.visible && cinematic.monitorEntryState !== 'inside' && frameCount % 4 === 0)) {
      sceneManager.requestShadowUpdate();
    }
  });

  sceneManager.start();

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    cinematic.dispose();
    act2MonitorScreen.dispose();
    monitorOverlay.dispose();
    sceneManager.dispose();
    roomBox.clockWall?.dispose();
    if (container) container.innerHTML = '';
    if (uiRoot) uiRoot.innerHTML = '';
  };
}

// Guard against duplicate WebGL canvases, animation loops, and listeners during Vite HMR
if (typeof window.__portfolioCleanup === 'function') {
  window.__portfolioCleanup();
}
window.__portfolioCleanup = bootstrap();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (typeof window.__portfolioCleanup === 'function') {
      window.__portfolioCleanup();
      window.__portfolioCleanup = null;
    }
  });
}
