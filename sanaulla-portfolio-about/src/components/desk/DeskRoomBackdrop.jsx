/**
 * Full-bleed sunlit room wall backdrop with diagonal window light & shadows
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
            "radial-gradient(62% 52% at 14% 22%, rgba(251, 206, 190, 0.55) 0%, transparent 65%)",
            "radial-gradient(55% 48% at 86% 20%, rgba(215, 184, 236, 0.36) 0%, transparent 65%)",
            "radial-gradient(80% 50% at 50% 80%, rgba(235, 208, 216, 0.42) 0%, transparent 70%)",
            "linear-gradient(175deg, #FDF2F0 0%, #F7E5E7 48%, #F1DBF7 100%)",
          ].join(", "),
        }}
      />

      {/* Dim Cozy Evening Overlay when Desk Lamp is toggled OFF */}
      <div
        className={[
          "absolute inset-0 bg-[#231934]/14 transition-opacity duration-500",
          isLampOn ? "opacity-0" : "opacity-100",
        ].join(" ")}
      />

      {/* Diagonal Sunlit Window Light Beams & Architectural Wall Shadows */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-85"
      >
        <defs>
          <linearGradient id="sunBeamLeft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFBF7" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#FBCEBE" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FDF2F0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="windowShadowRight" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8F7399" stopOpacity="0.24" />
            <stop offset="65%" stopColor="#AF95B5" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#231934" stopOpacity="0" />
          </linearGradient>
          <filter id="wallRayBlur">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>

        {/* Warm sunlight sweep from upper left */}
        <polygon
          points="0,0 540,0 940,900 180,900"
          fill="url(#sunBeamLeft)"
          filter="url(#wallRayBlur)"
        />

        {/* Diagonal window-pane shadow strips on right wall */}
        <polygon
          points="960,0 1090,0 1440,340 1440,480"
          fill="url(#windowShadowRight)"
          filter="url(#wallRayBlur)"
        />
        <polygon
          points="1170,0 1300,0 1440,145 1440,295"
          fill="url(#windowShadowRight)"
          filter="url(#wallRayBlur)"
        />
      </svg>

      {/* Subtle Edge Depth Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(85% 85% at 50% 45%, transparent 56%, rgba(35, 25, 52, 0.08) 100%)",
        }}
      />
    </div>
  );
}
