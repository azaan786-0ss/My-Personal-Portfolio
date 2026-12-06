import { playKeyClickSound } from "../../utils/sound";

/**
 * Interactive frosted-glass desk lamp with warm peach glow.
 * Clicking toggles the desk lamp light and room ambiance.
 */
export default function DeskLamp({ isOn = true, onToggle }) {
  const handleClick = () => {
    playKeyClickSound(isOn);
    onToggle?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-testid="desk-lamp"
      aria-label={isOn ? "Turn off desk lamp" : "Turn on desk lamp"}
      aria-pressed={isOn}
      title={isOn ? "Lamp ON — Click to dim" : "Lamp OFF — Click to turn on"}
      className="group relative cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] rounded-2xl"
    >
      {/* Ambient Warm Peach Desk & Wall Halo */}
      <div
        aria-hidden="true"
        className={[
          "pointer-events-none absolute -inset-6 rounded-full blur-2xl transition-opacity duration-500",
          isOn ? "opacity-90" : "opacity-0",
        ].join(" ")}
        style={{
          background:
            "radial-gradient(circle, rgba(255, 245, 232, 0.9) 0%, rgba(251, 206, 190, 0.58) 45%, transparent 75%)",
        }}
      />

      {/* Contact Shadow on Tabletop */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1 left-1/2 h-3 w-20 -translate-x-1/2 rounded-full bg-[#231934]/18 blur-[4px]"
      />

      {/* Frosted Dome Lamp SVG */}
      <svg
        viewBox="0 0 110 120"
        fill="none"
        className="relative h-28 w-[104px] transition-transform duration-200 group-hover:-translate-y-0.5 xl:h-32 xl:w-[118px]"
      >
        <defs>
          <radialGradient id="lampGlowDome" cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor={isOn ? "#FFFFFF" : "#FDF2F0"} />
            <stop offset="52%" stopColor={isOn ? "#FFE8D9" : "#EBD0D8"} />
            <stop offset="100%" stopColor={isOn ? "#FBCEBE" : "#D5BAC7"} />
          </radialGradient>
          <linearGradient id="lampBaseGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EBD0D8" />
            <stop offset="45%" stopColor="#FDF2F0" />
            <stop offset="100%" stopColor="#CBB1C2" />
          </linearGradient>
        </defs>

        {/* Lamp Base Cylinder */}
        <path
          d="M28 84H82L78 106C77.5 109.5 74.2 112 70.5 112H39.5C35.8 112 32.5 109.5 32 106L28 84Z"
          fill="url(#lampBaseGrad)"
          stroke="#AF95B5"
          strokeOpacity="0.28"
          strokeWidth="1"
        />

        {/* Subtle Inner Light Core */}
        {isOn && (
          <ellipse
            cx="55"
            cy="52"
            rx="24"
            ry="20"
            fill="#FFFFFF"
            fillOpacity="0.65"
          />
        )}

        {/* Frosted Glass Shade Dome */}
        <path
          d="M14 56C14 31 30 16 55 16C80 16 96 31 96 56C96 71 88 83 78 86C70 88.5 40 88.5 32 86C22 83 14 71 14 56Z"
          fill="url(#lampGlowDome)"
          stroke={isOn ? "#FFF9F5" : "#EBD0D8"}
          strokeWidth="1.2"
        />

        {/* Soft Specular Glass Highlight */}
        <path
          d="M26 36C31 27 40 23 50 22"
          stroke="#FFFFFF"
          strokeOpacity={isOn ? "0.8" : "0.45"}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
