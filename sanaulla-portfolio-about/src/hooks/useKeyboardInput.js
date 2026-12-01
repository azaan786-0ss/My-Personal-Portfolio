import { useEffect } from "react";
import { HIGHLIGHTED_KEYS } from "../constants/keyboardConfig";
import { playKeyClickSound } from "../utils/sound";

/**
 * Listens for physical A-Z keyboard presses and syncs them with
 * the 3D keyboard state and monitor readout.
 */
export function useKeyboardInput({ onKeyPress, onKeyRelease, enabled = true }) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event) => {
      if (event.repeat) return;
      const key = event.key.toUpperCase();
      if (!/^[A-Z]$/.test(key)) return;

      playKeyClickSound(HIGHLIGHTED_KEYS.has(key));
      onKeyPress?.(key);
    };

    const handleKeyUp = (event) => {
      const key = event.key.toUpperCase();
      if (!/^[A-Z]$/.test(key)) return;

      onKeyRelease?.(key);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [onKeyPress, onKeyRelease, enabled]);
}
