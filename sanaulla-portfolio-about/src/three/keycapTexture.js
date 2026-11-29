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

  // Background fill
  ctx.fillStyle = isHighlighted ? PALETTE.fern : PALETTE.screenBg;
  ctx.fillRect(0, 0, size, size);

  // Subtle top-surface inner highlight
  ctx.strokeStyle = isHighlighted
    ? "rgba(239, 236, 230, 0.18)"
    : "rgba(52, 78, 65, 0.08)";
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, size - 28, size - 28);

  // Keycap Legend
  ctx.fillStyle = isHighlighted ? PALETTE.screenBg : PALETTE.pineTeal;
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
