import { useState } from "react";
import { playKeyClickSound } from "../../utils/sound";

/**
 * Ceramic tabletop plant pot with layered botanical leaves and gentle click sway.
 */
export default function PottedPlant() {
  const [swaying, setSwaying] = useState(false);

  const handleClick = () => {
    playKeyClickSound(false);
    setSwaying(true);
    setTimeout(() => setSwaying(false), 320);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-testid="desk-potted-plant"
      aria-label="Tabletop potted plant"
      title="Desk plant"
      className={[
        "group relative cursor-pointer select-none transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] rounded-2xl",
        swaying ? "rotate-2 scale-95" : "hover:-translate-y-0.5",
      ].join(" ")}
    >
      {/* Desk Contact Shadow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1 left-1/2 h-3 w-16 -translate-x-1/2 rounded-full bg-[#231934]/18 blur-[4px]"
      />

      <svg
        viewBox="0 0 110 132"
        fill="none"
        className="relative h-24 w-20 xl:h-28 xl:w-24"
      >
        <defs>
          <linearGradient id="deskPotGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EBD0D8" />
            <stop offset="45%" stopColor="#FDF2F0" />
            <stop offset="100%" stopColor="#D6B8C5" />
          </linearGradient>
          <linearGradient id="deskLeafDark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6D8E5E" />
            <stop offset="100%" stopColor="#46633D" />
          </linearGradient>
          <linearGradient id="deskLeafLight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94B582" />
            <stop offset="100%" stopColor="#5E8051" />
          </linearGradient>
        </defs>

        {/* Stems */}
        <path d="M55 72C53 54 46 38 36 24" stroke="#4E6D43" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M55 72C56 50 58 32 58 14" stroke="#5E8051" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M56 72C64 56 74 42 84 28" stroke="#4E6D43" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M50 74C38 62 24 54 16 44" stroke="#5E8051" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M60 74C74 64 86 58 94 50" stroke="#4E6D43" strokeWidth="1.9" strokeLinecap="round" />

        {/* Foliage Leaves */}
        <path d="M58 12C48 22 48 36 58 44C68 36 68 22 58 12Z" fill="url(#deskLeafLight)" />
        <path d="M34 20C24 30 28 44 40 48C48 38 44 24 34 20Z" fill="url(#deskLeafDark)" />
        <path d="M84 24C72 28 68 42 76 50C86 44 90 32 84 24Z" fill="url(#deskLeafLight)" />
        <path d="M14 42C12 54 22 64 34 62C36 50 26 42 14 42Z" fill="url(#deskLeafLight)" />
        <path d="M96 48C84 48 76 58 80 68C92 66 98 58 96 48Z" fill="url(#deskLeafDark)" />
        <path d="M46 46C36 50 34 64 44 70C54 64 54 52 46 46Z" fill="url(#deskLeafDark)" />
        <path d="M66 48C56 54 56 66 66 72C76 66 76 54 66 48Z" fill="url(#deskLeafLight)" />

        {/* Ceramic Pot */}
        <path
          d="M27 72H83L78 116C77.4 120.5 73.6 124 69 124H41C36.4 124 32.6 120.5 32 116L27 72Z"
          fill="url(#deskPotGrad)"
          stroke="#AF95B5"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        {/* Rim & Soil */}
        <ellipse
          cx="55"
          cy="72"
          rx="28"
          ry="4.2"
          fill="#EBD0D8"
          stroke="#FDF2F0"
          strokeWidth="1"
        />
        <ellipse cx="55" cy="72" rx="23.5" ry="2.6" fill="#231934" fillOpacity="0.24" />
      </svg>
    </button>
  );
}
