# Monitor Copy (from `sanaulla-portfolio-about`)

Self-contained copy of the iMac-style monitor frame and full macOS desktop / Finder window functionality from `sanaulla-portfolio-about`.

## Contents

- `MonitorDisplay.jsx` — Monitor bezel, screen container, chin, tapered stand, and window state (`isWindowOpen`, `isWindowMaximized`, `activeTab`, `openAboutSignal`, `lastPressedKey`).
- `macos/MacOSDesktop.jsx` — Pastel aurora wallpaper, top menu bar with live clock and key indicator, desktop folders (`Portfolio`, `About Me`, `Resume.pdf`), pointer cue, frosted dock, and glass sheen overlay.
- `macos/MacOSWindow.jsx` — Finder window shell with close / minimize / maximize traffic lights, titlebar, and status text.
- `macos/PortfolioWindowContent.jsx` — Responsive sidebar navigation, Overview tab (bio card, What I Do, stats), and About Me tab (typewriter biography, CTAs).
- `TypewriterParagraphs.jsx` — Letter-by-letter typing stream with Skip and Replay controls.
- `data/aboutData.js` & `data/aboutData.json` — Portfolio profile content, stats, socials, and resume link.
- `monitor.css` — Theme CSS variables, macOS keyframe animations, reduced-motion handling, and `.macos-scrollbar` styles.

## Requirements (when integrating later)

These components are React + Tailwind CSS (copied as-is from `sanaulla-portfolio-about`):
- `react` & `react-dom`
- `lucide-react`
- Tailwind CSS (plus importing `monitor.css`)
- Optional public assets referenced in `data/aboutData.json`: `/profile.jpg` (falls back to initials) and `/resume.pdf`.

## Import Path Updates

Only the two relative imports to `aboutData` were updated so this folder is self-contained:
- `MonitorDisplay.jsx`: `../../data/aboutData` → `./data/aboutData`
- `macos/PortfolioWindowContent.jsx`: `../../../data/aboutData` → `../data/aboutData`
