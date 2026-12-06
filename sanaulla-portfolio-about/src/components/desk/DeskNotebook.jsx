import { playKeyClickSound } from "../../utils/sound";

/**
 * Interactive purple/lavender hardcover desk notebook with elastic strap.
 * Clicking opens the About Me story inside the iMac Finder window.
 */
export default function DeskNotebook({ onOpenNotes }) {
  const handleClick = () => {
    playKeyClickSound(true);
    onOpenNotes?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-testid="desk-notebook"
      aria-label="Open developer notes (About Me)"
      title="Click to read About Me notes"
      className="group relative cursor-pointer select-none transition-transform duration-200 hover:-translate-y-1 hover:rotate-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA] rounded-lg"
    >
      {/* Realistic Desk Drop Shadow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-1.5 left-1 right-1 h-4 rounded-lg bg-[#231934]/22 blur-[5px]"
      />

      <svg
        viewBox="0 0 156 92"
        fill="none"
        className="relative h-16 w-28 drop-shadow-sm xl:h-20 xl:w-36"
      >
        <defs>
          <linearGradient id="bookCoverGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#B894D6" />
            <stop offset="55%" stopColor="#9A75BA" />
            <stop offset="100%" stopColor="#7D589D" />
          </linearGradient>
          <linearGradient id="bookSpineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7D589D" />
            <stop offset="100%" stopColor="#5C3D7A" />
          </linearGradient>
        </defs>

        {/* Bottom Hardcover Lip & Page Block Thickness */}
        <path
          d="M12 72L28 18H146L134 78C133.4 81 130.8 83 127.8 83H17C13.6 83 11.2 79.8 12 76V72Z"
          fill="#231934"
          fillOpacity="0.22"
        />
        {/* Warm Ivory Page Edges */}
        <path
          d="M16 68L28 20H142L131 74C130.5 76.5 128.4 78 125.8 78H21C17.8 78 15.4 75 16 71.8V68Z"
          fill="#FDF2F0"
          stroke="#EBD0D8"
          strokeWidth="1"
        />
        {/* Fine Paper Ruled Edge Lines */}
        <path
          d="M19 72H128"
          stroke="#AF95B5"
          strokeOpacity="0.35"
          strokeWidth="0.9"
        />
        <path
          d="M21 75H127"
          stroke="#AF95B5"
          strokeOpacity="0.25"
          strokeWidth="0.9"
        />

        {/* Top Purple Hardcover */}
        <path
          d="M14 63L28 12C28.8 9.2 31.3 7.2 34.2 7.2H141C144.6 7.2 147.2 10.6 146.3 14.1L133 66.2C132.3 68.9 129.9 70.8 127.1 70.8H20C16.2 70.8 13.1 67.1 14 63Z"
          fill="url(#bookCoverGrad)"
          stroke="#D7B8EC"
          strokeOpacity="0.7"
          strokeWidth="1"
        />

        {/* Spine Crease Groove */}
        <path
          d="M35 8L22 70"
          stroke="url(#bookSpineGrad)"
          strokeOpacity="0.45"
          strokeWidth="1.6"
        />

        {/* Elastic Closure Band */}
        <path
          d="M114 7.2H121L107.5 71H100.5L114 7.2Z"
          fill="#231934"
          fillOpacity="0.58"
        />
        <path
          d="M115 7.2H116.5L103 71H101.5L115 7.2Z"
          fill="#D7B8EC"
          fillOpacity="0.4"
        />

        {/* Subtle Bookmark Ribbon Tail */}
        <path
          d="M52 70.8L48 82L54 79.5L59 83L61 70.8H52Z"
          fill="#FBCEBE"
        />
      </svg>
    </button>
  );
}
