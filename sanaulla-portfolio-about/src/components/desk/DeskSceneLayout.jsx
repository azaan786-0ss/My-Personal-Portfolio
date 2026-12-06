import { useCallback, useEffect, useState } from "react";
import { playKeyClickSound, setSoundMuted } from "../../utils/sound";
import AstronautFigurine from "./AstronautFigurine";
import DeskLamp from "./DeskLamp";
import DeskNotebook from "./DeskNotebook";
import DeskRoomBackdrop from "./DeskRoomBackdrop";
import DeskSurface from "./DeskSurface";
import FloatingShelf from "./FloatingShelf";
import HeadphonesStand from "./HeadphonesStand";
import PenCup from "./PenCup";
import PottedPlant from "./PottedPlant";
import WallArtFrame from "./WallArtFrame";

/**
 * Orchestrates all Warm Pastel desk environment layers (Room backdrop,
 * floating shelf, wall art, tabletop + LED under-glow, and left/right interactive props)
 * with subtle mouse parallax and scroll-driven recession.
 */
export default function DeskSceneLayout({
  stageRef,
  isMaximized = false,
  onOpenNotes,
  children,
}) {
  const [isLampOn, setIsLampOn] = useState(true);
  const [isSoundMuted, setIsSoundMuted] = useState(false);

  const handleToggleSound = useCallback(() => {
    setIsSoundMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      if (!next) {
        playKeyClickSound(true);
      }
      return next;
    });
  }, []);

  // Subtle inertia-smoothed mouse parallax (--px, --py) for atmospheric depth
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return undefined;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      if (stageRef?.current) {
        stageRef.current.style.setProperty("--px", currentX.toFixed(4));
        stageRef.current.style.setProperty("--py", currentY.toFixed(4));
      }

      if (
        Math.abs(targetX - currentX) > 0.002 ||
        Math.abs(targetY - currentY) > 0.002
      ) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handlePointerMove = (e) => {
      if (isMaximized) {
        targetX = 0;
        targetY = 0;
      } else {
        targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [stageRef, isMaximized]);

  return (
    <>
      {/* Layer 1: Room & Backdrop (Sunlit Wall, Floating Shelf, Wall Art) */}
      <DeskRoomBackdrop isLampOn={isLampOn} />

      <div
        className="pointer-events-none absolute inset-0 z-[1] will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--px, 0) * -6px), calc(var(--py, 0) * -4px), 0)",
        }}
      >
        <FloatingShelf />
        <WallArtFrame />
      </div>

      {/* Layer 2: Desk Surface & Under-Glow */}
      <DeskSurface />

      {/* Layer 3: Left Desk Props (Lamp, Pen Cup, Interactive Notebook) */}
      <div
        className="pointer-events-none absolute bottom-[12%] left-4 z-[15] hidden origin-bottom-left flex-col items-start gap-2 will-change-transform xl:flex xl:scale-[0.9] 2xl:left-12 2xl:scale-100"
        style={{
          opacity: "clamp(0, calc(1 - var(--p, 0) * 1.85), 1)",
          transform:
            "translate3d(calc(var(--p, 0) * -40px + var(--px, 0) * 5px), calc(var(--p, 0) * 32px + var(--py, 0) * 3px), 0)",
        }}
      >
        <div
          className={[
            "flex items-end gap-2 xl:gap-3",
            isMaximized ? "pointer-events-none" : "pointer-events-auto",
          ].join(" ")}
        >
          <DeskLamp
            isOn={isLampOn}
            onToggle={() => setIsLampOn((prev) => !prev)}
          />
          <PenCup />
        </div>
        <div
          className={[
            "ml-2 xl:ml-4",
            isMaximized ? "pointer-events-none" : "pointer-events-auto",
          ].join(" ")}
        >
          <DeskNotebook onOpenNotes={onOpenNotes} />
        </div>
      </div>

      {/* Layer 4: Right Desk Props (Potted Plant, Astronaut Figurine, Headphones Stand) */}
      <div
        className="pointer-events-none absolute bottom-[12%] right-4 z-[15] hidden origin-bottom-right items-end gap-2 will-change-transform xl:flex xl:scale-[0.86] 2xl:right-12 2xl:scale-100"
        style={{
          opacity: "clamp(0, calc(1 - var(--p, 0) * 1.85), 1)",
          transform:
            "translate3d(calc(var(--p, 0) * 40px + var(--px, 0) * 5px), calc(var(--p, 0) * 32px + var(--py, 0) * 3px), 0)",
        }}
      >
        <div
          className={[
            "flex items-end gap-1 xl:gap-2",
            isMaximized ? "pointer-events-none" : "pointer-events-auto",
          ].join(" ")}
        >
          <PottedPlant />
          <AstronautFigurine />
          <HeadphonesStand
            isMuted={isSoundMuted}
            onToggleMute={handleToggleSound}
          />
        </div>
      </div>

      {/* Foreground Center Workstation (Monitor + Mat + 3D Keyboard) */}
      {children}
    </>
  );
}
