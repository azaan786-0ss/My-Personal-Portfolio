/**
 * Top-left floating wooden shelf with stacked pastel books, warm glowing orb,
 * under-shelf LED light, and trailing potted vine plant.
 */
export default function FloatingShelf() {
  return (
    <div
      aria-hidden="true"
      data-testid="desk-floating-shelf"
      className="pointer-events-none absolute left-0 top-4 z-[1] hidden w-44 will-change-transform xl:block 2xl:w-52"
      style={{
        opacity: "clamp(0, calc(1 - var(--p, 0) * 1.65), 1)",
        transform: "translateX(calc(var(--p, 0) * -32px))",
      }}
    >
      <div className="relative pt-14">
        {/* Stacked Books & Glowing Orb Resting on Shelf */}
        <div className="relative flex items-end justify-between pl-4 pr-3">
          {/* Stack of 2 Pastel Books */}
          <div className="relative flex flex-col items-start">
            {/* Potted Trailing Vine Plant Sitting on Top of Books */}
            <div className="relative -mb-1 ml-2">
              <svg
                viewBox="0 0 110 155"
                fill="none"
                className="h-32 w-24 overflow-visible drop-shadow-[0_6px_12px_rgba(35,25,52,0.14)]"
              >
                <defs>
                  <linearGradient id="shelfPotGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDF2F0" />
                    <stop offset="100%" stopColor="#EBD0D8" />
                  </linearGradient>
                  <linearGradient id="vineLeafDark" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#6D8E5E" />
                    <stop offset="100%" stopColor="#46633D" />
                  </linearGradient>
                  <linearGradient id="vineLeafLight" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#8FB07D" />
                    <stop offset="100%" stopColor="#5D7E50" />
                  </linearGradient>
                </defs>

                {/* Upper foliage crown */}
                <path
                  d="M36 42C24 28 24 14 36 10C48 16 48 30 36 42Z"
                  fill="url(#vineLeafDark)"
                />
                <path
                  d="M44 40C42 22 52 10 64 12C64 25 56 36 44 40Z"
                  fill="url(#vineLeafLight)"
                />
                <path
                  d="M28 46C12 38 6 26 14 18C26 22 32 34 28 46Z"
                  fill="url(#vineLeafLight)"
                />
                <path
                  d="M52 44C66 30 78 24 84 32C78 44 64 48 52 44Z"
                  fill="url(#vineLeafDark)"
                />

                {/* Ceramic Pot */}
                <path
                  d="M20 42H62L57 68C56.4 71.5 53.3 74 49.8 74H32.2C28.7 74 25.6 71.5 25 68L20 42Z"
                  fill="url(#shelfPotGrad)"
                  stroke="#EBD0D8"
                  strokeWidth="1"
                />
                <ellipse cx="41" cy="42" rx="21" ry="3.2" fill="#EBD0D8" />

                {/* Trailing Vines Hanging Past Shelf */}
                <path
                  d="M52 46C64 64 62 92 70 118C73 128 76 138 74 148"
                  stroke="#4E6D43"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M34 48C42 74 36 104 42 132"
                  stroke="#5E8052"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M24 46C16 68 18 90 12 110"
                  stroke="#4E6D43"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Trailing Leaves */}
                <path d="M58 64C70 60 76 68 68 76C60 74 56 68 58 64Z" fill="url(#vineLeafLight)" />
                <path d="M64 88C78 86 82 96 72 102C64 98 62 92 64 88Z" fill="url(#vineLeafDark)" />
                <path d="M68 112C82 112 84 122 74 128C66 124 66 116 68 112Z" fill="url(#vineLeafLight)" />
                <path d="M72 138C82 140 82 150 72 152C66 146 68 140 72 138Z" fill="url(#vineLeafDark)" />

                <path d="M36 74C24 72 20 82 28 88C36 86 38 78 36 74Z" fill="url(#vineLeafDark)" />
                <path d="M38 98C50 96 54 106 44 112C36 108 36 102 38 98Z" fill="url(#vineLeafLight)" />
                <path d="M40 122C28 122 26 132 36 138C42 134 42 126 40 122Z" fill="url(#vineLeafDark)" />

                <path d="M18 66C6 66 4 76 14 82C20 78 20 70 18 66Z" fill="url(#vineLeafLight)" />
                <path d="M14 94C4 96 4 106 14 110C18 104 18 98 14 94Z" fill="url(#vineLeafDark)" />
              </svg>
            </div>

            {/* Top Book (Soft Lavender) */}
            <div className="h-3.5 w-24 rounded-r-sm border border-[#9A75BA]/25 bg-gradient-to-r from-[#D7B8EC] to-[#EBD0D8] shadow-xs">
              <div className="ml-1 mt-0.5 h-2 w-20 rounded-r-sm bg-[#FDF2F0]/70" />
            </div>
            {/* Bottom Book (Warm Ivory / Peach Rose) */}
            <div className="h-4 w-28 rounded-r-sm border border-[#AF95B5]/30 bg-gradient-to-r from-[#EBD0D8] to-[#FBCEBE] shadow-sm">
              <div className="ml-1 mt-0.5 h-2.5 w-24 rounded-r-sm bg-[#FDF2F0]/80" />
            </div>
          </div>

          {/* Warm Glowing Desk Orb */}
          <div className="relative mb-0.5 mr-1">
            <div className="absolute -inset-3 rounded-full bg-[#FBCEBE]/65 blur-md" />
            <div
              className="relative h-8 w-8 rounded-full shadow-sm"
              style={{
                background:
                  "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #FDF2F0 40%, #FBCEBE 88%, #EBD0D8 100%)",
              }}
            />
          </div>
        </div>

        {/* Floating Shelf Board */}
        <div className="relative z-10 h-3 w-full rounded-r-md border-t border-[#FDF2F0]/80 bg-gradient-to-b from-[#FBCEBE] via-[#EBD0D8] to-[#D6B4BE] shadow-[0_8px_18px_rgba(35,25,52,0.16)]" />

        {/* Under-Shelf Warm LED Strip Glow */}
        <div className="ml-2 h-4 w-[88%] rounded-full bg-[#FBCEBE]/65 blur-md" />
      </div>
    </div>
  );
}
