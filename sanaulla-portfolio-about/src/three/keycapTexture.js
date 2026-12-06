import * as THREE from "three";
import { PALETTE } from "../constants/theme";

/**
 * Generates a crisp high-DPI CanvasTexture for a single keycap top face.
 */
export function createKeycapTexture(label, isHighlighted) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  // Background fill (Purple for highlighted FRONTEND keys, Warm Ivory for normal keys)
  ctx.fillStyle = isHighlighted ? PALETTE.purple : PALETTE.warmIvory;
  ctx.fillRect(0, 0, size, size);

  // Subtle top-surface inner highlight
  ctx.strokeStyle = isHighlighted
    ? "rgba(253, 242, 240, 0.24)"
    : "rgba(175, 149, 181, 0.24)";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, size - 28, size - 28);

  // Keycap Legend (Warm Ivory on Purple, Deep Plum on Warm Ivory)
  ctx.fillStyle = isHighlighted ? PALETTE.warmIvory : PALETTE.deepPlum;
  ctx.font = "700 112px 'JetBrains Mono', ui-monospace, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, size / 2, size / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
