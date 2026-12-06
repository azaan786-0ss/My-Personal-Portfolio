/**
 * Full-bleed sunlit room wall backdrop with diagonal window shadows
 * and Warm Pastel atmospheric lighting.
 */
export default function DeskRoomBackdrop({ isLampOn = true }) {
  return (
    <div
      aria-hidden="true"
      data-testid="desk-room-backdrop"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Base Warm Ivory -> Soft Lilac plaster wall gradient */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: [
            "radial-gradient(65% 55% at 16% 18%, rgba(251, 206, 190, 0.45) 0%, transparent 65%)",
            "radial-gradient(60% 50% at 84% 22%, rgba(215, 184, 236, 0.34) 0%, transparent 65%)",
            "radial-gradient(80% 50% at 50% 85%, rgba(235, 208, 216, 0.38) 0%, transparent 70%)",
            "linear-gradient(175deg, #FDF2F0 0%, #F9E9EA 48%, #F1DBF7 100%)",
          ].join(", "),
        }}
      />

      {/* Dim Cozy Evening Overlay when Desk Lamp is toggled OFF */}
      <div
        className={[
          "absolute inset-0 bg-[#231934]/12 transition-opacity duration-500",
          isLampOn ? "opacity-0" : "opacity-100",
        ].join(" ")}
      />

      {/* Diagonal Sunlit Window Light Beams & Soft Wall Shadows */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-75"
      >
        <defs>
          <linearGradient id="sunBeamLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF9F5" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#FBCEBE" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FDF2F0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="windowShadowRight" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#AF95B5" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#231934" stopOpacity="0" />
          </linearGradient>
          <filter id="wallRayBlur">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>

        {/* Warm sunlight sweep from upper left */}
        <polygon
          points="0,0 560,0 980,900 220,900"
          fill="url(#sunBeamLeft)"
          filter="url(#wallRayBlur)"
        />

        {/* Soft window-mullion shadow bands on right wall */}
        <polygon
          points="1020,0 1160,0 1440,360 1440,560"
          fill="url(#windowShadowRight)"
          filter="url(#wallRayBlur)"
        />
        <polygon
          points="1240,0 1440,0 1440,220"
          fill="url(#windowShadowRight)"
          filter="url(#wallRayBlur)"
        />
      </svg>

      {/* Subtle Edge Depth Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(85% 85% at 50% 45%, transparent 58%, rgba(35, 25, 52, 0.06) 100%)",
        }}
      />
    </div>
  );
}
