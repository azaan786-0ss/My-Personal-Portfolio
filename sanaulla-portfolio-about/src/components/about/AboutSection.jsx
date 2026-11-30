import { useCallback, useState } from "react";
import { DEFAULT_VIEW_PRESET } from "../../constants/keyboardConfig";
import { useKeyboardInput } from "../../hooks/useKeyboardInput";
import Keyboard3DCanvas from "../three/Keyboard3DCanvas";
import KeyboardControls from "./KeyboardControls";
import MonitorDisplay from "./MonitorDisplay";

export default function AboutSection() {
  const [activePreset, setActivePreset] = useState(DEFAULT_VIEW_PRESET);
  const [pressedKeys, setPressedKeys] = useState(() => new Set());
  const [lastPressedKey, setLastPressedKey] = useState("");

  const handleKeyPress = useCallback((letter) => {
    setLastPressedKey(letter);
    setPressedKeys((prev) => {
      const next = new Set(prev);
      next.add(letter);
      return next;
    });
  }, []);

  const handleKeyRelease = useCallback((letter) => {
    setPressedKeys((prev) => {
      if (!prev.has(letter)) return prev;
      const next = new Set(prev);
      next.delete(letter);
      return next;
    });
  }, []);

  const handleVirtualKeyPress = useCallback(
    (letter) => {
      handleKeyPress(letter);
      setTimeout(() => handleKeyRelease(letter), 150);
    },
    [handleKeyPress, handleKeyRelease]
  );

  useKeyboardInput({
    onKeyPress: handleKeyPress,
    onKeyRelease: handleKeyRelease,
  });

  return (
    <section
      id="about"
      className="flex min-h-screen w-full flex-col items-center justify-center bg-dust-grey px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Enlarged Navbar-Free Monitor */}
      <MonitorDisplay lastPressedKey={lastPressedKey} />

      {/* Enlarged Interactive 3D Keyboard (Defaults to Top View) */}
      <div className="mx-auto mt-2 w-full max-w-6xl xl:max-w-7xl">
        <Keyboard3DCanvas
          activePreset={activePreset}
          pressedKeys={pressedKeys}
          onVirtualKeyPress={handleVirtualKeyPress}
        />

        <div className="mt-2 flex flex-col items-center gap-2">
          <KeyboardControls
            activePreset={activePreset}
            onSelectPreset={setActivePreset}
          />
          <p className="font-mono text-xs text-pine-teal/65">
            Drag to rotate 360° · Click any keycap or type on your keyboard
          </p>
        </div>
      </div>
    </section>
  );
}
