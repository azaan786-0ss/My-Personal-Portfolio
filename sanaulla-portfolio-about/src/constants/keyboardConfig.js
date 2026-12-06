export const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

// Letters that spell "FRONTEND"
export const HIGHLIGHTED_KEYS = new Set(["F", "R", "O", "N", "T", "E", "D"]);

export const CAMERA_PRESETS = {
  top: {
    id: "top",
    label: "Top View",
    rotX: 1.48,
    rotY: 0,
  },
  perspective: {
    id: "perspective",
    label: "Perspective",
    rotX: 0.82,
    rotY: 0,
  },
  side: {
    id: "side",
    label: "Side View",
    rotX: 0.16,
    rotY: 1.38,
  },
  back: {
    id: "back",
    label: "Back / Feet",
    rotX: -1.42,
    rotY: 0.18,
  },
};

export const DEFAULT_VIEW_PRESET = "perspective";
