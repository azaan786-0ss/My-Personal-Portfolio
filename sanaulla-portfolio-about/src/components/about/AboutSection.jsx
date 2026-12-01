import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { DEFAULT_VIEW_PRESET } from "../../constants/keyboardConfig";
import { useKeyboardInput } from "../../hooks/useKeyboardInput";
import Keyboard3DCanvas from "../three/Keyboard3DCanvas";
import KeyboardControls from "./KeyboardControls";
import MonitorDisplay from "./MonitorDisplay";

export default function AboutSection({
  isVisible = true,
  isInteractive = true,
}) {
  const [activePreset, setActivePreset] = useState(DEFAULT_VIEW_PRESET);
  const [pressedKeys, setPressedKeys] = useState(() => new Set());
  const [lastPressedKey, setLastPressedKey] = useState("");
  const [isMaximized, setIsMaximized] = useState(false);

  const trackRef = useRef(null);
  const stageRef = useRef(null);

  const handleKeyPress = useCallback(
    (letter) => {
      if (!isInteractive) return;
      setLastPressedKey(letter);
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.add(letter);
        return next;
      });
    },
    [isInteractive]
  );

  const handleKeyRelease = useCallback(
    (letter) => {
      if (!isInteractive) return;
      setPressedKeys((prev) => {
        if (!prev.has(letter)) return prev;
        const next = new Set(prev);
        next.delete(letter);
        return next;
      });
    },
    [isInteractive]
  );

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
    enabled: isInteractive,
  });

  // Smooth inertia-damped scroll progress (0 = Desk view, 1 = Monitor maximized)
  useEffect(() => {
    let targetP = 0;
    let currentP = 0;
    let rafId = null;

    const updateTarget = () => {
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const rect = track.getBoundingClientRect();
      const scrolled = Math.max(0, -rect.top);
      targetP = Math.min(1, Math.max(0, scrolled / maxScroll));
    };

    const tick = () => {
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.0008) {
        currentP = targetP;
      }

      if (stageRef.current) {
        stageRef.current.style.setProperty("--p", currentP.toFixed(4));
      }

      setIsMaximized((prev) => {
        const next = currentP > 0.55;
        return prev === next ? prev : next;
      });

      if (Math.abs(targetP - currentP) >= 0.0008) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onScroll = () => {
      updateTarget();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    updateTarget();
    if (stageRef.current) {
      stageRef.current.style.setProperty("--p", targetP.toFixed(4));
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToFocus = () => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: isMaximized ? 0 : track.offsetTop + maxScroll,
      behavior: "smooth",
    });
  };

  return (
    <div ref={trackRef} className="relative h-[200dvh] w-full">
      <section
        ref={stageRef}
        id="about"
        style={{ "--p": 0 }}
        className={[
          "sticky top-0 flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-dust-grey px-4 py-3 sm:px-6 sm:py-4 lg:px-8 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isVisible
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-6 scale-[0.985] pointer-events-none",
        ].join(" ")}
      >
        {/* iMac Monitor (Smoothly maximizes on scroll) */}
        <MonitorDisplay lastPressedKey={lastPressedKey} />

        {/* Interactive 3D Keyboard (Smoothly recedes on scroll without triggering WebGL resize) */}
        <div
          className={[
            "mx-auto mt-1 w-full max-w-4xl origin-top will-change-transform",
            isMaximized ? "pointer-events-none" : "",
          ].join(" ")}
          style={{
            opacity: "clamp(0, calc(1 - var(--p, 0) * 1.85), 1)",
            transform:
              "translateY(calc(var(--p, 0) * 56px)) scale(calc(1 - var(--p, 0) * 0.08))",
            marginBottom: "calc(-265px * var(--p, 0))",
          }}
        >
          <Keyboard3DCanvas
            activePreset={activePreset}
            pressedKeys={pressedKeys}
            onVirtualKeyPress={handleVirtualKeyPress}
          />

          <div className="mt-1 flex flex-col items-center gap-1.5">
            <KeyboardControls
              activePreset={activePreset}
              onSelectPreset={setActivePreset}
            />
            <p className="font-mono text-xs text-pine-teal/65">
              Drag to rotate 360° · Click any keycap or type on your keyboard
            </p>
          </div>
        </div>

        {/* Subtle Scroll Focus Cue */}
        <button
          type="button"
          onClick={scrollToFocus}
          className="mt-2 inline-flex items-center gap-1 rounded-full border border-pine-teal/15 bg-screen-bg/70 px-3 py-1 font-mono text-[11px] font-medium text-pine-teal/70 transition-colors hover:border-fern hover:text-fern focus:outline-none focus-visible:ring-2 focus-visible:ring-pine-teal"
        >
          {isMaximized ? (
            <>
              <ChevronUp className="h-3.5 w-3.5 text-fern" />
              <span>Scroll up for 3D keyboard</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5 text-fern" />
              <span>Scroll to focus monitor</span>
            </>
          )}
        </button>
      </section>
    </div>
  );
}
