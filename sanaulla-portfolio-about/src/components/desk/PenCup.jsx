import { useState } from "react";
import { playKeyClickSound } from "../../utils/sound";

/**
 * Speckled pastel ceramic pen cup holding three Warm Pastel pens/pencils.
 */
export default function PenCup() {
  const [wiggle, setWiggle] = useState(false);

  const handleClick = () => {
    playKeyClickSound(false);
    setWiggle(true);
    setTimeout(() => setWiggle(false), 260);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-testid="desk-pen-cup"
      aria-label="Pastel pen holder"
      title="Desk pen cup"
      className={[
        "group relative cursor-pointer select-none transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] rounded-xl",
        wiggle ? "-rotate-3 scale-95" : "hover:-translate-y-0.5",
      ].join(" ")}
    >
      {/* Contact Shadow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1 left-1/2 h-2.5 w-12 -translate-x-1/2 rounded-full bg-[#231934]/18 blur-[3px]"
      />

      <svg
        viewBox="0 0 74 96"
        fill="none"
        className="relative h-24 w-[76px] xl:h-28 xl:w-[86px]"
      >
        <defs>
          <linearGradient id="cupBodyGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EBD0D8" />
            <stop offset="45%" stopColor="#FDF2F0" />
            <stop offset="100%" stopColor="#D8BCC8" />
          </linearGradient>
        </defs>

        {/* Pen 1 (Left — Purple) */}
        <g transform="rotate(-14 26 42)">
          <rect x="23" y="10" width="6" height="44" rx="2.5" fill="#9A75BA" />
          <rect x="24" y="12" width="1.8" height="14" rx="0.9" fill="#F1DBF7" fillOpacity="0.65" />
          <path d="M23 10L26 3L29 10H23Z" fill="#231934" />
        </g>

        {/* Pen 2 (Middle — Soft Lavender) */}
        <g transform="rotate(4 37 42)">
          <rect x="34" y="6" width="6.5" height="48" rx="2.5" fill="#D7B8EC" />
          <rect x="34" y="6" width="6.5" height="8" rx="2" fill="#231934" fillOpacity="0.75" />
          <rect x="35.2" y="16" width="1.6" height="18" rx="0.8" fill="#FDF2F0" fillOpacity="0.65" />
        </g>

        {/* Pen 3 (Right — Peach) */}
        <g transform="rotate(16 48 44)">
          <rect x="45" y="12" width="6" height="44" rx="2.5" fill="#FBCEBE" />
          <rect x="46" y="14" width="1.5" height="16" rx="0.75" fill="#FDF2F0" fillOpacity="0.75" />
          <path d="M45 12L48 5L51 12H45Z" fill="#EBD0D8" />
        </g>

        {/* Ceramic Cup Body */}
        <path
          d="M15 36H59L55 82C54.6 85.4 51.8 88 48.4 88H25.6C22.2 88 19.4 85.4 19 82L15 36Z"
          fill="url(#cupBodyGrad)"
          stroke="#AF95B5"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        {/* Cup Rim */}
        <ellipse
          cx="37"
          cy="36"
          rx="22"
          ry="3.6"
          fill="#EBD0D8"
          stroke="#FDF2F0"
          strokeWidth="1"
        />
        <ellipse cx="37" cy="36" rx="18.5" ry="2.2" fill="#231934" fillOpacity="0.18" />

        {/* Subtle Ceramic Terrazzo Speckles */}
        <circle cx="24" cy="52" r="1.3" fill="#9A75BA" fillOpacity="0.45" />
        <circle cx="34" cy="64" r="1.1" fill="#231934" fillOpacity="0.32" />
        <circle cx="47" cy="56" r="1.4" fill="#AF95B5" fillOpacity="0.55" />
        <circle cx="29" cy="74" r="1.2" fill="#9A75BA" fillOpacity="0.4" />
        <circle cx="44" cy="72" r="1" fill="#231934" fillOpacity="0.3" />
        <circle cx="39" cy="48" r="1.1" fill="#FBCEBE" />
      </svg>
    </button>
  );
}
