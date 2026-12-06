/**
 * Top-right minimalist Warm Pastel framed wall artwork casting a soft drop shadow.
 */
export default function WallArtFrame() {
  return (
    <div
      aria-hidden="true"
      data-testid="desk-wall-art"
      className="pointer-events-none absolute right-6 top-6 z-[1] hidden will-change-transform xl:block 2xl:right-12"
      style={{
        opacity: "clamp(0, calc(1 - var(--p, 0) * 1.65), 1)",
        transform: "translateX(calc(var(--p, 0) * 32px))",
      }}
    >
      {/* Frame Outer Housing (Light Wood / Peach Rose border + realistic wall shadow) */}
      <div className="relative w-32 rounded-sm border-[6px] border-[#EBD0D8] bg-[#FDF2F0] p-3 shadow-[10px_16px_26px_rgba(35,25,52,0.16),0_2px_6px_rgba(35,25,52,0.1)] 2xl:w-36 2xl:p-3.5">
        {/* Inner Mat Bevel */}
        <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#AF95B5]/25 bg-[#F1DBF7]">
          {/* Abstract Pastel Horizon Artwork */}
          <svg
            viewBox="0 0 120 160"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="artSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDF2F0" />
                <stop offset="60%" stopColor="#F1DBF7" />
                <stop offset="100%" stopColor="#D7B8EC" />
              </linearGradient>
              <linearGradient id="artWave1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBCEBE" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#EBD0D8" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="artWave2" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#D7B8EC" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#9A75BA" stopOpacity="0.85" />
              </linearGradient>
            </defs>

            <rect width="120" height="160" fill="url(#artSky)" />

            {/* Soft pastel sun */}
            <circle cx="84" cy="46" r="16" fill="#FBCEBE" fillOpacity="0.85" />

            {/* Organic sweeping pastel hills */}
            <path
              d="M0 96 C 32 76, 72 108, 120 84 L 120 160 L 0 160 Z"
              fill="url(#artWave1)"
            />
            <path
              d="M0 118 C 40 134, 82 104, 120 122 L 120 160 L 0 160 Z"
              fill="url(#artWave2)"
            />
          </svg>

          {/* Subtle Diagonal Glass Reflection */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(128deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.05) 38%, transparent 55%)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
