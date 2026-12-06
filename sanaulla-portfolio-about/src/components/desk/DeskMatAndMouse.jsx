import { useState } from "react";
import { playKeyClickSound } from "../../utils/sound";

/**
 * Soft Lavender desk mat sitting directly underneath the 3D keyboard,
 * paired with an interactive Warm Ivory wireless pastel mouse on the right.
 */
export default function DeskMatAndMouse() {
  const [isMouseClicked, setIsMouseClicked] = useState(false);

  const handleMouseClick = () => {
    playKeyClickSound(false);
    setIsMouseClicked(true);
    setTimeout(() => setIsMouseClicked(false), 160);
  };

  return (
    <div
      data-testid="desk-mat-and-mouse"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      {/* Lavender Desk Mat Wrapper (Perspective-matched around the 3D keyboard) */}
      <div className="relative h-[82%] w-[84%] max-w-[680px] sm:h-[80%] sm:w-[78%] md:w-[74%]">
        {/* Perspective Soft Lavender Desk Mat */}
        <div
          className="relative z-0 h-full w-full rounded-[20px] border border-[#F1DBF7]/80 shadow-[0_14px_28px_rgba(35,25,52,0.22),inset_0_1px_0_rgba(253,242,240,0.65)]"
          style={{
            background:
              "linear-gradient(175deg, #DEC3F0 0%, #C6A2E0 48%, #AE86CC 100%)",
            transform: "perspective(700px) rotateX(28deg)",
            transformOrigin: "center center",
          }}
        >
          {/* Subtle Stitched Inner Border */}
          <div className="m-1.5 h-[calc(100%-12px)] w-[calc(100%-12px)] rounded-[14px] border border-dashed border-[#FDF2F0]/38" />
        </div>

        {/* Wireless Pastel Mouse Resting on Right Side of Mat */}
        <button
          type="button"
          onClick={handleMouseClick}
          aria-label="Interactive pastel wireless mouse"
          title="Click mouse"
          className={[
            "pointer-events-auto absolute right-[8%] top-[52%] z-20 hidden -translate-y-1/2 cursor-pointer rounded-full transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] sm:block md:right-[10%]",
            isMouseClicked
              ? "scale-95 translate-y-[calc(-50%+2px)]"
              : "hover:-translate-y-[calc(50%+2px)]",
          ].join(" ")}
          style={{
            transform: isMouseClicked
              ? "translateY(calc(-50% + 2px)) scale(0.95) perspective(400px) rotateX(14deg)"
              : "translateY(-50%) perspective(400px) rotateX(14deg)",
          }}
        >
          {/* Soft Mouse Drop Shadow */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0.5 -bottom-1.5 top-2 rounded-full bg-[#231934]/28 blur-[4px]"
          />

          {/* Sculpted Warm Ivory Mouse Body */}
          <svg
            viewBox="0 0 46 74"
            fill="none"
            className="relative h-12 w-8 drop-shadow-sm md:h-14 md:w-9"
          >
            <defs>
              <linearGradient id="mouseBodyGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="48%" stopColor="#FDF2F0" />
                <stop offset="100%" stopColor="#EBD0D8" />
              </linearGradient>
              <linearGradient id="mouseSideGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#EBD0D8" />
                <stop offset="100%" stopColor="#C9A8BD" />
              </linearGradient>
            </defs>

            {/* Lower Edge Lip */}
            <rect
              x="3"
              y="6"
              width="40"
              height="65"
              rx="20"
              fill="url(#mouseSideGrad)"
            />
            {/* Top Ergonomic Shell */}
            <rect
              x="3"
              y="3"
              width="40"
              height="63"
              rx="20"
              fill="url(#mouseBodyGrad)"
              stroke="#FDF2F0"
              strokeWidth="1"
            />
            {/* Subtle Left/Right Button Seam */}
            <path
              d="M23 5V25"
              stroke="#AF95B5"
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            {/* Pastel Purple Scroll Wheel */}
            <rect
              x="20.5"
              y="12"
              width="5"
              height="10"
              rx="2.5"
              fill="#9A75BA"
            />
            <rect
              x="21.5"
              y="13.5"
              width="1.5"
              height="7"
              rx="0.75"
              fill="#F1DBF7"
              fillOpacity="0.65"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
