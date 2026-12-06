import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTimeBasedGreeting } from "../../utils/greeting";

const HOLD_DURATION_MS = 2300;
const EXIT_DURATION_MS = 750;

export default function GreetingIntro({ onStartReveal, onComplete }) {
  const { greeting, quote } = useMemo(() => getTimeBasedGreeting(), []);

  const [phase, setPhase] = useState("enter"); // "enter" | "visible" | "exiting"
  const exitedRef = useRef(false);
  const timersRef = useRef([]);

  const triggerExit = useCallback(() => {
    if (exitedRef.current) return;
    exitedRef.current = true;

    timersRef.current.forEach((id) => clearTimeout(id));
    setPhase("exiting");
    onStartReveal?.();

    const completeTimer = setTimeout(() => {
      onComplete?.();
    }, EXIT_DURATION_MS);
    timersRef.current.push(completeTimer);
  }, [onStartReveal, onComplete]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const rafId = requestAnimationFrame(() => {
      setPhase("visible");
    });

    const holdTimer = setTimeout(
      triggerExit,
      prefersReducedMotion ? 900 : HOLD_DURATION_MS
    );
    timersRef.current.push(holdTimer);

    const handleKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      timersRef.current.forEach((id) => clearTimeout(id));
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [triggerExit]);

  const isVisible = phase === "visible";
  const isExiting = phase === "exiting";

  return (
    <div
      role="dialog"
      aria-label={`${greeting} welcome screen`}
      className={[
        "fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#FDF2F0] px-6 text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isExiting
          ? "pointer-events-none opacity-0 -translate-y-4 scale-[1.02]"
          : "opacity-100 translate-y-0 scale-100",
      ].join(" ")}
    >
      {/* Subtle Warm Pastel Ambient Glows (Soft Lavender + Peach) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -translate-x-16 -translate-y-8 h-[380px] w-[380px] rounded-full bg-[#D7B8EC]/45 blur-3xl transition-transform duration-1000"
        style={{
          transform: isVisible ? "scale(1)" : "scale(0.85)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute translate-x-20 translate-y-12 h-[320px] w-[320px] rounded-full bg-[#FBCEBE]/45 blur-3xl transition-transform duration-1000"
        style={{
          transform: isVisible ? "scale(1)" : "scale(0.85)",
        }}
      />

      <div className="relative flex max-w-2xl flex-col items-center">
        {/* Main Time-Based Greeting */}
        <h1
          className={[
            "text-4xl font-bold tracking-tight text-[#231934] transition-all delay-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-6xl lg:text-7xl",
            isVisible
              ? "opacity-100 translate-y-0 blur-0"
              : isExiting
              ? "opacity-0 -translate-y-3"
              : "opacity-0 translate-y-5 blur-[2px]",
          ].join(" ")}
        >
          {greeting}
          <span className="text-[#9A75BA]">.</span>
        </h1>

        {/* Developer Quote Placeholder */}
        <p
          className={[
            "mt-4 font-mono text-sm italic text-[#AF95B5] transition-all delay-200 duration-700 ease-out sm:text-base",
            isVisible
              ? "opacity-100 translate-y-0"
              : isExiting
              ? "opacity-0 -translate-y-2"
              : "opacity-0 translate-y-4",
          ].join(" ")}
        >
          {quote}
        </p>

        {/* Smooth Progress Indicator */}
        <div
          className={[
            "mt-8 flex flex-col items-center transition-opacity delay-300 duration-500",
            isVisible ? "opacity-100" : "opacity-0",
          ].join(" ")}
        >
          <div className="h-1 w-44 overflow-hidden rounded-full bg-[#EBD0D8]">
            <div
              className="h-full origin-left rounded-full bg-[#9A75BA] animate-greetingProgress"
              style={{ animationDuration: `${HOLD_DURATION_MS}ms` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
