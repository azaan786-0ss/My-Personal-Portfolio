import { useState } from "react";
import { playKeyClickSound } from "../../utils/sound";

/**
 * Cute pastel mini astronaut figurine standing on a Soft Lavender pedestal.
 * Clicking triggers a cheerful micro-hop animation.
 */
export default function AstronautFigurine() {
  const [hopping, setHopping] = useState(false);

  const handleClick = () => {
    playKeyClickSound(true);
    setHopping(true);
    setTimeout(() => setHopping(false), 300);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-testid="desk-astronaut"
      aria-label="Pastel astronaut figurine"
      title="Space buddy — Click to hop!"
      className={[
        "group relative cursor-pointer select-none transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] rounded-2xl",
        hopping ? "-translate-y-2.5 scale-105" : "hover:-translate-y-1",
      ].join(" ")}
    >
      {/* Pedestal Shadow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1 left-1/2 h-2.5 w-14 -translate-x-1/2 rounded-full bg-[#231934]/22 blur-[3px]"
      />

      <svg
        viewBox="0 0 80 100"
        fill="none"
        className="relative h-20 w-16 xl:h-[88px] xl:w-[70px]"
      >
        <defs>
          <linearGradient id="astroSuitGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#FDF2F0" />
            <stop offset="100%" stopColor="#EBD0D8" />
          </linearGradient>
          <linearGradient id="astroVisorGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B2A54" />
            <stop offset="55%" stopColor="#231934" />
            <stop offset="100%" stopColor="#160E24" />
          </linearGradient>
          <linearGradient id="astroBaseGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B894D6" />
            <stop offset="50%" stopColor="#D7B8EC" />
            <stop offset="100%" stopColor="#9A75BA" />
          </linearGradient>
        </defs>

        {/* Soft Lavender Pedestal */}
        <ellipse cx="40" cy="91" rx="22" ry="5" fill="#9A75BA" />
        <rect x="18" y="85" width="44" height="6" rx="3" fill="url(#astroBaseGrad)" />
        <ellipse cx="40" cy="85" rx="22" ry="4.5" fill="#F1DBF7" stroke="#FDF2F0" strokeWidth="0.8" />

        {/* Backpack Hint */}
        <rect x="20" y="47" width="40" height="22" rx="8" fill="#D7B8EC" />

        {/* Legs & Boots */}
        <rect x="28" y="68" width="9" height="16" rx="4.5" fill="url(#astroSuitGrad)" />
        <rect x="43" y="68" width="9" height="16" rx="4.5" fill="url(#astroSuitGrad)" />
        <rect x="27" y="79" width="11" height="6" rx="3" fill="#9A75BA" />
        <rect x="42" y="79" width="11" height="6" rx="3" fill="#9A75BA" />

        {/* Torso */}
        <rect
          x="24"
          y="46"
          width="32"
          height="26"
          rx="11"
          fill="url(#astroSuitGrad)"
          stroke="#EBD0D8"
          strokeWidth="1"
        />
        {/* Chest Control Patch */}
        <rect x="33" y="53" width="14" height="9" rx="3" fill="#F1DBF7" stroke="#D7B8EC" strokeWidth="0.8" />
        <circle cx="37" cy="57.5" r="1.5" fill="#9A75BA" />
        <circle cx="42.5" cy="57.5" r="1.5" fill="#FBCEBE" />

        {/* Arms */}
        <rect
          x="16"
          y="48"
          width="9"
          height="19"
          rx="4.5"
          transform="rotate(14 20 50)"
          fill="url(#astroSuitGrad)"
          stroke="#EBD0D8"
          strokeWidth="0.8"
        />
        <rect
          x="55"
          y="46"
          width="9"
          height="19"
          rx="4.5"
          transform="rotate(-18 59 50)"
          fill="url(#astroSuitGrad)"
          stroke="#EBD0D8"
          strokeWidth="0.8"
        />

        {/* Helmet */}
        <circle
          cx="40"
          cy="30"
          r="19"
          fill="url(#astroSuitGrad)"
          stroke="#EBD0D8"
          strokeWidth="1.1"
        />
        {/* Ear Comms */}
        <rect x="19" y="26" width="4" height="8" rx="2" fill="#D7B8EC" />
        <rect x="57" y="26" width="4" height="8" rx="2" fill="#D7B8EC" />

        {/* Glossy Deep Plum Visor */}
        <rect
          x="25"
          y="20"
          width="30"
          height="20"
          rx="10"
          fill="url(#astroVisorGrad)"
          stroke="#D7B8EC"
          strokeWidth="1.2"
        />
        {/* Visor Pastel Reflections */}
        <path
          d="M30 25C33 22.8 38 22.5 42 23.2"
          stroke="#F1DBF7"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="48" cy="27" r="1.6" fill="#FBCEBE" fillOpacity="0.6" />
      </svg>
    </button>
  );
}
