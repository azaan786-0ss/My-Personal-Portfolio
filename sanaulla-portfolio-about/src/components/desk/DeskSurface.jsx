/**
 * Warm light-wood / peach-rose desk surface with horizon seam aligned
 * behind the iMac stand, front desk edge bevel, purple under-desk LED glow,
 * and subtle foreground chair silhouette.
 */
export default function DeskSurface() {
  return (
    <div
      aria-hidden="true"
      data-testid="desk-surface"
      className="pointer-events-none absolute inset-x-0 bottom-0 top-[57%] z-[2] overflow-hidden will-change-transform sm:top-[58%]"
      style={{
        opacity: "clamp(0, calc(1 - var(--p, 0) * 1.65), 1)",
        transform: "translateY(calc(var(--p, 0) * 48px))",
      }}
    >
      {/* Back Desk Horizon Shadow Seam (Behind iMac Stand & Side Props) */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#AF95B5]/20 via-[#AF95B5]/50 to-[#AF95B5]/20" />

      {/* Main Wooden Tabletop Surface */}
      <div
        className="relative h-[calc(100%-3.75rem)] w-full sm:h-[calc(100%-4.25rem)]"
        style={{
          background: [
            "radial-gradient(58% 68% at 50% 18%, rgba(253, 242, 240, 0.78) 0%, transparent 72%)",
            "radial-gradient(45% 65% at 14% 38%, rgba(251, 206, 190, 0.58) 0%, transparent 70%)",
            "radial-gradient(45% 65% at 86% 36%, rgba(215, 184, 236, 0.44) 0%, transparent 70%)",
            "linear-gradient(180deg, #F6E6E4 0%, #EED5DB 55%, #E3C2CF 100%)",
          ].join(", "),
        }}
      >
        {/* Subtle Perspective Wood-Grain Texture Lines */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-22"
        >
          <path
            d="M0 24 Q 360 20 720 26 T 1440 22"
            stroke="#AF95B5"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M0 68 Q 420 74 880 66 T 1440 70"
            stroke="#9A75BA"
            strokeOpacity="0.4"
            strokeWidth="0.9"
            fill="none"
          />
          <path
            d="M0 118 Q 320 112 760 120 T 1440 115"
            stroke="#AF95B5"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M0 168 Q 520 174 960 166 T 1440 170"
            stroke="#9A75BA"
            strokeOpacity="0.35"
            strokeWidth="0.8"
            fill="none"
          />
        </svg>

        {/* Soft iMac Base Contact Shadow on Desk */}
        <div className="mx-auto mt-3 h-6 w-64 rounded-full bg-[#231934]/14 blur-md sm:w-80" />
      </div>

      {/* Front Desk Bevel Edge */}
      <div className="relative z-10 h-3.5 w-full border-t border-[#FDF2F0]/85 bg-gradient-to-b from-[#F5E1E6] via-[#EBD0D8] to-[#D1AFBF] shadow-[0_8px_18px_rgba(35,25,52,0.24)] sm:h-4" />

      {/* Under-Desk Space + Desk Legs + Purple LED Glow + Subtle Foreground Chair Curve */}
      <div className="relative h-12 w-full bg-gradient-to-b from-[#302344] to-[#231934] sm:h-14">
        {/* Left & Right Under-Desk Frame Pillars */}
        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#EBD0D8]/35 via-[#AF95B5]/20 to-transparent sm:w-28" />
        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#EBD0D8]/35 via-[#AF95B5]/20 to-transparent sm:w-28" />

        {/* Main Under-Desk LED Strip Wash */}
        <div
          className="absolute inset-x-[6%] -top-1 h-8 rounded-full blur-xl"
          style={{
            background:
              "linear-gradient(90deg, rgba(154,117,186,0.28) 0%, rgba(215,184,236,0.88) 32%, rgba(154,117,186,0.95) 50%, rgba(215,184,236,0.88) 68%, rgba(154,117,186,0.28) 100%)",
          }}
        />
        {/* Crisp LED Highlight Line Directly Under Desk Lip */}
        <div className="mx-auto h-[3px] w-[82%] rounded-full bg-gradient-to-r from-transparent via-[#F1DBF7]/85 to-transparent blur-[1px]" />

        {/* Subtle Foreground Chair Back Top Silhouette */}
        <div className="absolute -bottom-1 left-1/2 h-9 w-56 -translate-x-1/2 rounded-t-[48px] border-t border-[#D7B8EC]/30 bg-gradient-to-b from-[#8A6D8F] to-[#4E3A59] shadow-[0_-4px_14px_rgba(35,25,52,0.28)] sm:h-10 sm:w-72" />
      </div>
    </div>
  );
}
