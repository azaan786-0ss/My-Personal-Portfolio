/**
 * Warm light-wood / peach-rose desk surface with front desk edge bevel
 * and glowing lavender/purple under-desk ambient LED lighting.
 */
export default function DeskSurface() {
  return (
    <div
      aria-hidden="true"
      data-testid="desk-surface"
      className="pointer-events-none absolute inset-x-0 bottom-0 top-[60%] z-[2] overflow-hidden will-change-transform sm:top-[61%]"
      style={{
        opacity: "clamp(0, calc(1 - var(--p, 0) * 1.65), 1)",
        transform: "translateY(calc(var(--p, 0) * 48px))",
      }}
    >
      {/* Back Desk Horizon Shadow Seam */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#AF95B5]/45 to-transparent" />

      {/* Main Wooden Tabletop Surface */}
      <div
        className="relative h-[calc(100%-3.25rem)] w-full sm:h-[calc(100%-3.75rem)]"
        style={{
          background: [
            "radial-gradient(60% 70% at 50% 15%, rgba(253, 242, 240, 0.72) 0%, transparent 72%)",
            "radial-gradient(45% 65% at 15% 45%, rgba(251, 206, 190, 0.52) 0%, transparent 70%)",
            "radial-gradient(45% 65% at 85% 40%, rgba(215, 184, 236, 0.42) 0%, transparent 70%)",
            "linear-gradient(180deg, #F6E5E4 0%, #EED6DC 52%, #E5C7D3 100%)",
          ].join(", "),
        }}
      >
        {/* Subtle Horizontal Wood-Grain Texture Lines */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-20"
        >
          <path
            d="M0 32 Q 360 28 720 34 T 1440 30"
            stroke="#AF95B5"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M0 78 Q 420 84 880 76 T 1440 80"
            stroke="#9A75BA"
            strokeOpacity="0.4"
            strokeWidth="0.9"
            fill="none"
          />
          <path
            d="M0 128 Q 320 122 760 130 T 1440 125"
            stroke="#AF95B5"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M0 176 Q 520 182 960 174 T 1440 178"
            stroke="#9A75BA"
            strokeOpacity="0.35"
            strokeWidth="0.8"
            fill="none"
          />
        </svg>

        {/* Soft iMac Base Contact Shadow on Desk */}
        <div className="mx-auto h-5 w-64 rounded-full bg-[#231934]/12 blur-md sm:w-80" />
      </div>

      {/* Front Desk Bevel Edge */}
      <div className="relative z-10 h-3 w-full border-t border-[#FDF2F0]/80 bg-gradient-to-b from-[#F5E0E5] via-[#EBD0D8] to-[#D4B3C3] shadow-[0_6px_16px_rgba(35,25,52,0.22)] sm:h-3.5" />

      {/* Under-Desk Space + Purple/Lavender Ambient LED Glow */}
      <div className="relative h-10 w-full bg-gradient-to-b from-[#2E2142] to-[#231934] sm:h-11">
        {/* Main Under-Desk LED Strip Wash */}
        <div
          className="absolute inset-x-[6%] -top-1 h-7 rounded-full blur-xl"
          style={{
            background:
              "linear-gradient(90deg, rgba(154,117,186,0.25) 0%, rgba(215,184,236,0.85) 35%, rgba(154,117,186,0.92) 50%, rgba(215,184,236,0.85) 65%, rgba(154,117,186,0.25) 100%)",
          }}
        />
        {/* Crisp LED Highlight Line Directly Under Desk Lip */}
        <div className="mx-auto h-[3px] w-[78%] rounded-full bg-gradient-to-r from-transparent via-[#F1DBF7]/80 to-transparent blur-[1px]" />
      </div>
    </div>
  );
}
