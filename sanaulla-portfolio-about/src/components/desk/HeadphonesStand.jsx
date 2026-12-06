import { Volume2, VolumeX } from "lucide-react";

/**
 * Pastel purple/lavender over-ear headphones resting on a metallic desk stand.
 * Clicking toggles keyboard & desk audio mute/unmute.
 */
export default function HeadphonesStand({ isMuted = false, onToggleMute }) {
  return (
    <button
      type="button"
      onClick={onToggleMute}
      data-testid="desk-headphones"
      aria-label={isMuted ? "Unmute keyboard sound" : "Mute keyboard sound"}
      aria-pressed={isMuted}
      title={
        isMuted
          ? "Sound Muted — Click to enable key clicks"
          : "Sound ON — Click to mute key clicks"
      }
      className="group relative cursor-pointer select-none transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] rounded-2xl"
    >
      {/* Stand Base Shadow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1 left-1/2 h-3 w-20 -translate-x-1/2 rounded-full bg-[#231934]/20 blur-[4px]"
      />

      {/* Audio State Pill Badge (shows on hover or when muted) */}
      <span
        aria-hidden="true"
        className={[
          "absolute top-1 right-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border shadow-xs transition-all duration-200",
          isMuted
            ? "border-[#EBD0D8] bg-[#FDF2F0] text-[#AF95B5] opacity-95"
            : "border-[#D7B8EC] bg-[#9A75BA] text-[#FDF2F0] opacity-0 group-hover:opacity-100",
        ].join(" ")}
      >
        {isMuted ? (
          <VolumeX className="h-3 w-3" />
        ) : (
          <Volume2 className="h-3 w-3" />
        )}
      </span>

      <svg
        viewBox="0 0 116 144"
        fill="none"
        className="relative h-32 w-28 xl:h-36 xl:w-32"
      >
        <defs>
          <linearGradient id="standRodGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#AF95B5" />
            <stop offset="45%" stopColor="#FDF2F0" />
            <stop offset="100%" stopColor="#8E7597" />
          </linearGradient>
          <linearGradient id="standFootGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D8BCC8" />
            <stop offset="50%" stopColor="#FDF2F0" />
            <stop offset="100%" stopColor="#AF95B5" />
          </linearGradient>
          <linearGradient id="cupShellGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F1DBF7" />
            <stop offset="55%" stopColor="#D7B8EC" />
            <stop offset="100%" stopColor="#9A75BA" />
          </linearGradient>
          <linearGradient id="cupPadGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EBD0D8" />
            <stop offset="100%" stopColor="#AF95B5" />
          </linearGradient>
        </defs>

        {/* Weighted Circular Stand Base */}
        <ellipse cx="58" cy="133" rx="28" ry="6" fill="#231934" fillOpacity="0.16" />
        <path
          d="M30 128C30 124.7 42.5 122 58 122C73.5 122 86 124.7 86 128V132C86 135.3 73.5 138 58 138C42.5 138 30 135.3 30 132V128Z"
          fill="url(#standFootGrad)"
        />
        <ellipse cx="58" cy="128" rx="28" ry="5.5" fill="#FDF2F0" stroke="#EBD0D8" strokeWidth="1" />

        {/* Vertical Stand Rod */}
        <rect x="55" y="34" width="6" height="94" rx="3" fill="url(#standRodGrad)" />
        {/* Top Saddle */}
        <rect x="44" y="31" width="28" height="5" rx="2.5" fill="url(#standRodGrad)" />

        {/* Headband Arch */}
        <path
          d="M24 72C24 41 37 22 58 22C79 22 92 41 92 72"
          stroke="#9A75BA"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M28 66C29 40 40 24 58 24C76 24 87 40 88 66"
          stroke="#F1DBF7"
          strokeOpacity="0.65"
          strokeWidth="3.5"
          strokeLinecap="round"
        />

        {/* Soft Inner Headband Cushion */}
        <path
          d="M36 28C43 24.5 73 24.5 80 28"
          stroke="#EBD0D8"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Left Earcup Cushion + Outer Shell */}
        <rect
          x="26"
          y="66"
          width="14"
          height="36"
          rx="7"
          fill="url(#cupPadGrad)"
        />
        <rect
          x="14"
          y="64"
          width="20"
          height="40"
          rx="10"
          fill="url(#cupShellGrad)"
          stroke="#FDF2F0"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <ellipse cx="22" cy="84" rx="5" ry="11" fill="#F1DBF7" fillOpacity="0.45" />

        {/* Right Earcup Cushion + Outer Shell */}
        <rect
          x="76"
          y="66"
          width="14"
          height="36"
          rx="7"
          fill="url(#cupPadGrad)"
        />
        <rect
          x="82"
          y="64"
          width="20"
          height="40"
          rx="10"
          fill="url(#cupShellGrad)"
          stroke="#FDF2F0"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <ellipse cx="94" cy="84" rx="5" ry="11" fill="#F1DBF7" fillOpacity="0.45" />
      </svg>
    </button>
  );
}
