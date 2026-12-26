# 3D Developer Workspace Portfolio

An interactive, modular Three.js 3D developer studio portfolio built with Vite and ES Modules.

## Architecture Overview

```text
dev-workspace-3d-portfolio/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.js                        # App entry point & module orchestration
    ├── config/
    │   └── constants.js               # Room dimensions, color palette, camera presets & lighting moods
    ├── core/
    │   ├── SceneManager.js            # WebGLRenderer, Scene, Camera, OrbitControls, resize & render loop
    │   └── CameraController.js        # Smooth damped camera transitions between views
    ├── textures/
    │   └── ProceduralTextures.js      # Canvas-generated PBR & emissive textures (zero external asset deps)
    ├── components/
    │   ├── RoomBox.js                 # Stage 01: Hardwood floor, charcoal walls, baseboard LED, window & blinds, rug
    │   ├── Bookshelf.js               # Stage 01 & 05: Industrial shelf, LED strips, books, glowing globe, trinkets, pothos
    │   ├── MainFurniture.js           # Stage 02: Walnut desk, ergonomic mesh chair, 3-drawer cabinet, ATX PC tower
    │   ├── DesktopHardware.js         # Stage 03: Curved 38" ultrawide monitor, webcam, keyboard, mouse, lamp, mug, headphones
    │   ├── WallFeatures.js            # Stage 04: Floating shelf (pothos, books, figurine, camera), pegboard, </> neon frame
    │   └── PlantsAndAccents.js        # Stage 05: Tall Areca palm, desk succulents, right broadleaf floor plant
    ├── lighting/
    │   └── LightingManager.js         # Stage 06: Sun + PCFSoftShadowMap, volumetric sunbeams, dust motes, mood presets
    ├── ui/
    │   └── ControlsPanel.js           # Minimalist collapsible interactive studio HUD
    └── styles/
        └── main.css                   # Clean studio UI styling
```

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build
```

## Interactive Features
- **Camera Views:** Full Studio, Desktop Setup, Office Chair, PC Tower, Wall Decor, and Bookshelf.
- **Lighting Moods:** Golden Hour, Daylight, and Night Coding presets.
- **Live Controls:** Venetian blinds slat tilt (updates sunbeams in real time), Warm LED strip dimmer, ergonomic chair swivel, and independent toggles for PC & Monitor power, Architect Desk Lamp, and the `</>` Neon Wall Sign.
