# Sanaulla S — Portfolio About Section (React + Tailwind CSS + Three.js)

A modular, production-ready **About Section** featuring an enlarged navbar-free monitor UI and an interactive **Three.js 3D Keyboard** defaulting to Top View with `F-R-O-N-T-E-N-D` keys highlighted.

## Architecture Overview

```text
sanaulla-portfolio-about/
├── public/                      # Static assets (place profile.jpg & resume.pdf here)
├── src/
│   ├── components/
│   │   ├── about/
│   │   │   ├── AboutSection.jsx     # State orchestrator for Monitor + 3D Keyboard
│   │   │   ├── MonitorDisplay.jsx   # Enlarged navbar-free monitor bezel & bio layout
│   │   │   ├── SocialRail.jsx       # Isolated vertical social links rail
│   │   │   └── KeyboardControls.jsx # 3D camera angle preset switcher
│   │   └── three/
│   │       └── Keyboard3DCanvas.jsx # WebGL lifecycle, raycasting, orbit drag, cleanup
│   ├── constants/
│   │   ├── theme.js                 # 5-color palette tokens
│   │   └── keyboardConfig.js        # 26-letter QWERTY rows, FRONTEND set, camera presets
│   ├── data/
│   │   └── aboutData.js             # Separated copy, links, and media paths
│   ├── hooks/
│   │   └── useKeyboardInput.js      # Physical keyboard event listener hook
│   ├── three/
│   │   ├── buildKeyboardScene.js    # Procedural 3D chassis, rubber feet, & keycap meshes
│   │   └── keycapTexture.js         # High-DPI CanvasTexture generator for key legends
│   ├── utils/
│   │   └── sound.js                 # Web Audio API tactile key click synthesizer
│   ├── styles/
│   │   └── index.css                # Tailwind directives & CSS custom properties
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Quick Start

```bash
npm install
npm run dev
```

## Customization
1. **Portrait & Resume:** Add your `profile.jpg` and `resume.pdf` into the `public/` folder (or update paths in `src/data/aboutData.js`).
2. **Social Links & Bio:** Edit `src/data/aboutData.js`.
3. **Color Palette:** All 5 colors (`#DAD7CD`, `#A3B18A`, `#588157`, `#3A5A40`, `#344E41`) are centralized in `tailwind.config.js` and `src/constants/theme.js`.
