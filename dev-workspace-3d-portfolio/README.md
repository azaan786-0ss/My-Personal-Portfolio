# 3D Developer Workspace Portfolio (v2)

A production-ready, modular Three.js + Vite interactive 3D developer portfolio featuring a seamless three-act cinematic scroll experience, a rigged stylized developer avatar with 360-degree chair-sitting and walking locomotion, and an interactive scroll-paused Skill Wall exhibition.

## Industry-Standard Project Structure

```text
dev-workspace-3d-portfolio/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── README.md
└── src/
    ├── main.js                           # App entry point, raycasting & state wiring
    ├── config/
    │   ├── constants.js                  # Room/desk dimensions, camera presets, moods & timeline keys
    │   └── skillsData.js                 # 5-category Skill Wall & Proficiency datasets
    ├── core/
    │   ├── SceneManager.js               # WebGLRenderer, EffectComposer (Bokeh DOF), Camera & OrbitControls
    │   ├── CameraController.js           # Smooth damped camera transitions (Free Orbit mode)
    │   └── CinematicController.js        # 3-Act scroll timeline + 4-state Skill Wall interactive pause
    ├── textures/
    │   └── ProceduralTextures.js         # Zero-asset-dependency procedural PBR, IDE, portal & Skill Wall canvases
    ├── components/
    │   ├── RoomBox.js                    # Stage 01: Hardwood floor, charcoal walls, baseboard LED, window & blinds, rug
    │   ├── MainFurniture.js              # Stage 02: Walnut desk, ergonomic swivel chair, 3-drawer cabinet, ATX PC tower
    │   ├── DesktopHardware.js            # Stage 03: Curved 38" ultrawide + portal layer, webcam, peripherals, lamp, mug
    │   ├── WallFeatures.js               # Stage 04: Floating shelf (pothos, books, figurine, camera), pegboard, </> neon
    │   ├── SkillDisplayWall.js           # Right-Wall Interactive 5-Category Skill Display & Proficiency Exhibition
    │   ├── PlantsAndAccents.js           # Stage 05: Tall Areca palm, desk succulents, broadleaf floor plant
    │   └── DeveloperCharacter.js         # Stage 07: Tailored blazer/dress-shirt avatar, Patrol/Manual/WASD & 360° Chair Sit
    ├── lighting/
    │   └── LightingManager.js            # Stage 06: 2048x2048 PCFSoftShadowMap sun, volumetric beams, dust motes, moods
    ├── ui/
    │   ├── ControlsPanel.js              # Collapsible Free Orbit & Studio Tuning HUD
    │   └── CinematicOverlays.js          # Hero reveal, scroll progress HUD, skill inspection card, invite & mobile sheet
    └── styles/
        └── main.css                      # Charcoal, warm off-white & restrained amber design system
```

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run local dev server
npm run dev

# 3. Build for production
npm run build
```

## Key Features
- **Act 1 — Cinematic Opening (`0% → 44%`):** Wide 35mm symmetrical rear shot lowering to eye level and dollying behind the developer's left shoulder (`50mm` feel) with subtle depth of field while he types and prepares posture.
- **Act 2 — Seamless Monitor Entry & Hero Reveal (`44% → 74%`):** Continuous three-quarter left sweep into the center of the ultrawide display until bezels leave frame, transitioning seamlessly into the staggered **Sanaulla** hero introduction.
- **Act 3 — Interactive Skill Wall Exhibition (`74% → 100%`):** Pulls back from the monitor and dollies rightward as the developer subtly turns his head toward the right wall. Pauses at the exhibition (`APPROACH_SKILL_WALL` → `SKILL_WALL_INTERACTIVE_PAUSE` → `CONTINUE_INVITATION` → `RESUME_JOURNEY`), unlocks 3D hover/click inspection across all 5 categories, displays the minimal *"Skills are just the beginning."* continuation invitation, and resumes from the exact saved progress—with a dedicated touch-friendly mobile sheet below `768px`.
- **Free Orbit Exploration & 360° Avatar Locomotion:** Switch to **Free Orbit** at any time to explore the studio, adjust Venetian blinds/LEDs/moods, walk the avatar via **Patrol**, **Click-to-Walk**, or **WASD/Arrow Keys**, and trigger **Sit on Chair** from any swivel angle (`-180°` to `+180°`).
