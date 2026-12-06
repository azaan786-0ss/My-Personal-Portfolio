/**
 * Top-left floating wooden shelf with stacked pastel books, warm glowing orb,
 * under-shelf LED light, and lush cascading trailing vine plant.
 */
export default function FloatingShelf() {
  return (
    <div
      aria-hidden="true"
      data-testid="desk-floating-shelf"
      className="pointer-events-none absolute left-0 top-0 z-[1] hidden w-48 will-change-transform xl:block 2xl:w-56"
      style={{
        opacity: "clamp(0, calc(1 - var(--p, 0) * 1.65), 1)",
        transform: "translateX(calc(var(--p, 0) * -32px))",
      }}
    >
      <div className="relative pt-8 2xl:pt-10">
        {/* Stacked Books & Glowing Orb Resting on Shelf */}
        <div className="relative flex items-end justify-between pl-4 pr-3">
          {/* Stack of Pastel Books */}
          <div className="relative flex flex-col items-start">
            {/* Potted Trailing Vine Plant Sitting on Top of Books */}
            <div className="relative -mb-1.5 ml-1">
              <svg
                viewBox="0 0 130 220"
                fill="none"
                className="h-44 w-28 overflow-visible drop-shadow-[0_6px_14px_rgba(35,25,52,0.16)] 2xl:h-48 2xl:w-32"
              >
                <defs>
                  <linearGradient id="shelfPotGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDF2F0" />
                    <stop offset="100%" stopColor="#EBD0D8" />
                  </linearGradient>
                  <linearGradient id="vineLeafDark" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#6D8E5E" />
                    <stop offset="100%" stopColor="#425E39" />
                  </linearGradient>
                  <linearGradient id="vineLeafLight" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#94B582" />
                    <stop offset="100%" stopColor="#5D7E50" />
                  </linearGradient>
                </defs>

                {/* Lush upper foliage crown */}
                <path d="M44 48C30 30 30 12 46 6C58 14 58 32 44 48Z" fill="url(#vineLeafDark)" />
                <path d="M52 46C50 24 62 10 76 12C76 28 66 40 52 46Z" fill="url(#vineLeafLight)" />
                <path d="M32 52C12 42 6 26 16 16C30 22 38 38 32 52Z" fill="url(#vineLeafLight)" />
                <path d="M62 50C78 34 94 26 100 36C92 50 76 54 62 50Z" fill="url(#vineLeafDark)" />
                <path d="M22 44C4 34 -4 18 6 10C18 16 26 32 22 44Z" fill="url(#vineLeafDark)" />

                {/* Ceramic Pot */}
                <path
                  d="M24 46H74L68 78C67.3 82 63.8 85 59.8 85H38.2C34.2 85 30.7 82 30 78L24 46Z"
                  fill="url(#shelfPotGrad)"
                  stroke="#EBD0D8"
                  strokeWidth="1"
                />
                <ellipse cx="49" cy="46" rx="25" ry="3.6" fill="#EBD0D8" />

                {/* Cascading Vines Hanging Past Shelf */}
                <path
                  d="M64 52C78 76 74 114 84 152C88 168 92 184 88 202"
                  stroke="#4A6940"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <path
                  d="M44 54C52 88 46 132 52 174C54 188 50 202 52 212"
                  stroke="#5E8052"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <path
                  d="M30 52C20 82 22 114 14 144"
                  stroke="#4A6940"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                {/* Lush Trailing Leaves */}
                <path d="M70 72C84 68 92 78 82 88C72 86 68 78 70 72Z" fill="url(#vineLeafLight)" />
                <path d="M76 102C92 100 98 112 86 120C76 116 74 108 76 102Z" fill="url(#vineLeafDark)" />
                <path d="M80 134C96 134 100 146 88 154C78 150 78 140 80 134Z" fill="url(#vineLeafLight)" />
                <path d="M86 168C100 170 102 182 90 188C80 182 82 174 86 168Z" fill="url(#vineLeafDark)" />
                <path d="M86 196C98 200 96 212 86 214C78 208 82 200 86 196Z" fill="url(#vineLeafLight)" />

                <path d="M46 86C32 84 28 96 38 104C48 100 50 90 46 86Z" fill="url(#vineLeafDark)" />
                <path d="M48 118C62 116 66 128 54 136C44 132 44 124 48 118Z" fill="url(#vineLeafLight)" />
                <path d="M50 150C36 150 32 162 44 170C52 164 52 156 50 150Z" fill="url(#vineLeafDark)" />
                <path d="M50 182C62 184 64 196 52 202C44 196 46 188 50 182Z" fill="url(#vineLeafLight)" />

                <path d="M22 76C8 76 6 88 18 96C26 90 26 82 22 76Z" fill="url(#vineLeafLight)" />
                <path d="M18 110C6 112 6 124 18 130C24 122 24 116 18 110Z" fill="url(#vineLeafDark)" />
                <path d="M14 138C2 142 4 154 14 156C20 150 18 142 14 138Z" fill="url(#vineLeafLight)" />
              </svg>
            </div>

            {/* Top Book (Soft Lavender) */}
            <div className="h-4 w-28 rounded-r-sm border border-[#9A75BA]/25 bg-gradient-to-r from-[#D7B8EC] to-[#EBD0D8] shadow-xs">
              <div className="ml-1 mt-0.5 h-2.5 w-24 rounded-r-sm bg-[#FDF2F0]/75" />
            </div>
            {/* Bottom Book (Warm Ivory / Peach Rose) */}
            <div className="h-[18px] w-32 rounded-r-sm border border-[#AF95B5]/30 bg-gradient-to-r from-[#EBD0D8] to-[#FBCEBE] shadow-sm">
              <div className="ml-1 mt-0.5 h-3 w-28 rounded-r-sm bg-[#FDF2F0]/85" />
            </div>
          </div>

          {/* Warm Glowing Desk Orb */}
          <div className="relative mb-0.5 mr-1">
            <div className="absolute -inset-4 rounded-full bg-[#FBCEBE]/75 blur-lg" />
            <div
              className="relative h-10 w-10 rounded-full shadow-sm"
              style={{
                background:
                  "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #FDF2F0 40%, #FBCEBE 88%, #EBD0D8 100%)",
              }}
            />
          </div>
        </div>

        {/* Floating Shelf Board */}
        <div className="relative z-10 h-3.5 w-full rounded-r-md border-t border-[#FDF2F0]/85 bg-gradient-to-b from-[#FBCEBE] via-[#EBD0D8] to-[#D6B4BE] shadow-[0_10px_20px_rgba(35,25,52,0.18)]" />

        {/* Under-Shelf Warm LED Strip Glow */}
        <div className="ml-2 h-5 w-[90%] rounded-full bg-[#FBCEBE]/75 blur-md" />
      </div>
    </div>
  );
}
