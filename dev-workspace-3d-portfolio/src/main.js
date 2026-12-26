import './styles/main.css';
import { SceneManager } from './core/SceneManager.js';
import { CameraController } from './core/CameraController.js';
import { LightingManager } from './lighting/LightingManager.js';
import { createRoomBox } from './components/RoomBox.js';
import { createBookshelf } from './components/Bookshelf.js';
import { createMainFurniture } from './components/MainFurniture.js';
import { createDesktopHardware } from './components/DesktopHardware.js';
import { createWallFeatures } from './components/WallFeatures.js';
import { createPlantsAndAccents } from './components/PlantsAndAccents.js';
import { mountControlsPanel } from './ui/ControlsPanel.js';

function bootstrap() {
  const container = document.getElementById('canvas-container');
  const uiRoot = document.getElementById('ui-root');

  const sceneManager = new SceneManager(container);
  const cameraController = new CameraController(sceneManager.camera, sceneManager.controls);

  // Assemble all 6 architectural & studio stages
  const roomBox = createRoomBox();
  const bookshelf = createBookshelf();
  const furniture = createMainFurniture();
  const hardware = createDesktopHardware();
  const wallFeatures = createWallFeatures();
  const plants = createPlantsAndAccents();

  sceneManager.scene.add(
    roomBox.group,
    bookshelf.group,
    furniture.group,
    hardware.group,
    wallFeatures.group,
    plants.group
  );

  const allLedMaterials = [
    ...roomBox.ledMaterials,
    ...bookshelf.ledMaterials,
    ...furniture.ledMaterials,
    ...wallFeatures.ledMaterials
  ];

  const lighting = new LightingManager(sceneManager.scene, sceneManager.renderer, allLedMaterials);

  let pcPowerOn = true;

  // Set default camera view
  cameraController.goTo('studio', true);

  // Mount interactive HUD
  mountControlsPanel(uiRoot, {
    onCameraSelect: (key) => cameraController.goTo(key),
    onMoodSelect: (mood) => lighting.setMood(mood),
    onBlindsTilt: (deg) => {
      roomBox.setBlindsTilt(deg);
      lighting.setBlindsTiltFactor(deg);
    },
    onLedStrength: (val) => lighting.setLedIntensity(val),
    onChairSwivel: (deg) => furniture.setChairSwivel(deg),
    onPCPower: (isOn) => {
      pcPowerOn = isOn;
      furniture.setPCPower(isOn);
      hardware.setDisplayPower(isOn);
    },
    onDeskLamp: (isOn) => hardware.setDeskLamp(isOn),
    onNeonSign: (isOn) => wallFeatures.setNeonSign(isOn)
  });

  // Register frame updates
  sceneManager.registerUpdatable((delta, elapsed) => {
    cameraController.update(delta);
    furniture.update(delta, pcPowerOn);
    lighting.update(elapsed);
  });

  sceneManager.start();
}

bootstrap();
