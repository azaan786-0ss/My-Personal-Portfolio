import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_VIEW_PRESET } from "../../constants/keyboardConfig";
import { useKeyboardInput } from "../../hooks/useKeyboardInput";
import DeskMatAndMouse from "../desk/DeskMatAndMouse";
import DeskSceneLayout from "../desk/DeskSceneLayout";
import Keyboard3DCanvas from "../three/Keyboard3DCanvas";
import MonitorDisplay from "./MonitorDisplay";

export default function AboutSection({
  isVisible = true,
  isInteractive = true,
}) {
  const [pressedKeys, setPressedKeys] = useState(() => new Set());
  const [lastPressedKey, setLastPressedKey] = useState("");
  const [isMaximized, setIsMaximized] = useState(false);
  const [openAboutSignal, setOpenAboutSignal] = useState(0);

  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const monitorRef = useRef(null);
  const keyboardWrapRef = useRef(null);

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

    const updateMaxScale = () => {
      const stage = stageRef.current;
      const monitor = monitorRef.current;
      if (!stage || !monitor) return;

      const w = monitor.offsetWidth || 896;
      const h = monitor.offsetHeight || 460;
      const safeW = Math.max(1, (window.innerWidth - 48) / w);
      const safeH = Math.max(1, (window.innerHeight - 96) / h);
      const maxScale = Math.min(1.18, safeW, safeH);
      stage.style.setProperty("--max-scale", maxScale.toFixed(3));

      if (keyboardWrapRef.current) {
        const kbH = keyboardWrapRef.current.offsetHeight + 4;
        stage.style.setProperty("--kb-h", `${kbH}px`);
      }
    };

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

    const onResize = () => {
      updateMaxScale();
      onScroll();
    };

    updateMaxScale();
    updateTarget();
    if (stageRef.current) {
      stageRef.current.style.setProperty("--p", targetP.toFixed(4));
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={trackRef} className="relative h-[200dvh] w-full">
      <section
        ref={stageRef}
        id="about"
        style={{ "--p": 0, "--px": 0, "--py": 0 }}
        className={[
          "sticky top-0 flex h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#FDF2F0] px-4 py-3 sm:px-6 sm:py-4 lg:px-8 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isVisible
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-6 scale-[0.985] pointer-events-none",
        ].join(" ")}
      >
        <DeskSceneLayout
          stageRef={stageRef}
          isMaximized={isMaximized}
          onOpenNotes={() => setOpenAboutSignal((n) => n + 1)}
        >
          {/* iMac Monitor (Smoothly scales entire unit into focus on scroll) */}
          <div className="relative z-10 w-full">
            <MonitorDisplay
              ref={monitorRef}
              lastPressedKey={lastPressedKey}
              isVisible={isVisible}
              openAboutSignal={openAboutSignal}
            />
          </div>

          {/* Interactive 3D Keyboard + Lavender Desk Mat & Mouse */}
          <div
            ref={keyboardWrapRef}
            className={[
              "relative z-10 mx-auto mt-1 w-full max-w-4xl origin-top will-change-transform",
              isMaximized ? "pointer-events-none" : "",
            ].join(" ")}
            style={{
              opacity: "clamp(0, calc(1 - var(--p, 0) * 1.85), 1)",
              transform:
                "translateY(calc(var(--p, 0) * 56px)) scale(calc(1 - var(--p, 0) * 0.08))",
              marginBottom: "calc(-1 * var(--kb-h, 215px) * var(--p, 0))",
            }}
          >
            <DeskMatAndMouse />
            <div className="relative z-10">
              <Keyboard3DCanvas
                activePreset={DEFAULT_VIEW_PRESET}
                pressedKeys={pressedKeys}
                onVirtualKeyPress={handleVirtualKeyPress}
              />
            </div>
          </div>
        </DeskSceneLayout>
      </section>
    </div>
  );
}
