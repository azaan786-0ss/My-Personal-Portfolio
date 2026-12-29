import { useEffect, useState } from "react";
import {
  FileText,
  Github,
  Keyboard,
  Linkedin,
  Mail,
  Search,
  User,
  Wifi,
} from "lucide-react";

const DOCK_SOCIAL_STYLES = {
  github: {
    Icon: Github,
    bg: "bg-gradient-to-b from-[#30363D] to-[#161B22] text-white border-white/25",
  },
  linkedin: {
    Icon: Linkedin,
    bg: "bg-gradient-to-b from-[#0A84FF] to-[#0A66C2] text-white border-white/30",
  },
  email: {
    Icon: Mail,
    bg: "bg-gradient-to-b from-[#5AC8FA] to-[#007AFF] text-white border-white/30",
  },
};

function formatMenuBarDate(date) {
  try {
    const dayPart = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(date);
    const timePart = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
    return {
      full: `${dayPart.replace(",", "")}  ${timePart}`,
      compact: timePart,
    };
  } catch {
    return { full: "Sun Dec 27  8:15 PM", compact: "8:15 PM" };
  }
}

function MacFolderIcon({ badge = null, className = "h-9 w-11 sm:h-10 sm:w-12" }) {
  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      aria-hidden="true"
      className={`${className} drop-shadow-[0_4px_10px_rgba(0,0,0,0.48)]`}
    >
      <defs>
        <linearGradient id="macFolderBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4BA9F0" />
          <stop offset="100%" stopColor="#1D6FC4" />
        </linearGradient>
        <linearGradient id="macFolderFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7FD6FB" />
          <stop offset="28%" stopColor="#45A8EE" />
          <stop offset="100%" stopColor="#1E73CE" />
        </linearGradient>
      </defs>
      {/* Back Tab + Plate */}
      <path
        d="M4 9C4 5.68629 6.68629 3 10 3H22.5C24.3 3 25.95 3.85 27 5.2L29.2 8H54C57.3137 8 60 10.6863 60 14V42C60 45.3137 57.3137 48 54 48H10C6.68629 48 4 45.3137 4 42V9Z"
        fill="url(#macFolderBack)"
      />
      {/* Subtle Paper Edge Inside Folder */}
      <rect
        x="8"
        y="11"
        width="48"
        height="8"
        rx="2"
        fill="#FFFFFF"
        fillOpacity="0.86"
      />
      {/* Front Plate */}
      <rect
        x="3"
        y="13"
        width="58"
        height="36"
        rx="6"
        fill="url(#macFolderFront)"
      />
      {/* Top Rim Highlight */}
      <path
        d="M8 14H56"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {badge === "about" && (
        <g opacity="0.85">
          <circle cx="32" cy="28" r="4" fill="#0B3B73" fillOpacity="0.62" />
          <path
            d="M24.5 39C25.6 35.4 28.5 33.8 32 33.8C35.5 33.8 38.4 35.4 39.5 39"
            stroke="#0B3B73"
            strokeOpacity="0.62"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

function MacPdfFileIcon({ className = "h-9 w-8 sm:h-10 sm:w-9" }) {
  return (
    <svg
      viewBox="0 0 48 56"
      fill="none"
      aria-hidden="true"
      className={`${className} drop-shadow-[0_4px_10px_rgba(0,0,0,0.48)]`}
    >
      <path
        d="M6 6C6 3.79086 7.79086 2 10 2H30L42 14V50C42 52.2091 40.2091 54 38 54H10C7.79086 54 6 52.2091 6 50V6Z"
        fill="#FFFFFF"
      />
      <path d="M30 2L42 14H33C31.3431 14 30 12.6569 30 11V2Z" fill="#E5E7EB" />
      <rect x="11" y="20" width="26" height="2.5" rx="1.25" fill="#9CA3AF" />
      <rect x="11" y="26" width="20" height="2.5" rx="1.25" fill="#D1D5DB" />
      <rect x="11" y="32" width="24" height="2.5" rx="1.25" fill="#D1D5DB" />
      <rect x="10" y="39" width="28" height="10" rx="3" fill="#E53935" />
      <text
        x="24"
        y="46.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="7"
        fontWeight="700"
        fontFamily="-apple-system, BlinkMacSystemFont, system-ui, sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

export default function MacOSDesktop({
  isWindowOpen,
  activeTab,
  isFolderHighlighted,
  lastPressedKey,
  socials = [],
  resumeUrl,
  onOpenPortfolio,
  onOpenAbout,
  onToggleDockPortfolio,
  children,
}) {
  const [clockText, setClockText] = useState(() =>
    formatMenuBarDate(new Date())
  );

  useEffect(() => {
    const updateClock = () => setClockText(formatMenuBarDate(new Date()));
    updateClock();
    const intervalId = setInterval(updateClock, 30000);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div
      data-testid="macos-desktop"
      className="relative flex-1 w-full h-full overflow-hidden select-none bg-[#DCE4E5]"
    >
      {/* LAYER 0: Realistic macOS Daylight Coastal-Sage Wallpaper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        style={{
          background: [
            "radial-gradient(62% 58% at 72% 44%, rgba(255, 250, 238, 0.76) 0%, rgba(242, 232, 214, 0.42) 38%, transparent 72%)",
            "radial-gradient(60% 52% at 22% 16%, rgba(255, 255, 255, 0.48) 0%, transparent 66%)",
            "linear-gradient(155deg, #9DBED8 0%, #BED4E4 28%, #DCE4E5 56%, #E8E3D9 82%, #C8D1C7 100%)",
          ].join(", "),
        }}
      >
        <svg
          viewBox="0 0 900 450"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="coastalRidge1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94ADBA" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#748C98" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="coastalRidge2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6C8186" stopOpacity="0.84" />
              <stop offset="100%" stopColor="#526568" stopOpacity="0.94" />
            </linearGradient>
            <linearGradient id="coastalRidge3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4A5956" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#34423E" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <path
            d="M0 215 Q130 155, 280 198 Q460 140, 620 180 Q760 132, 900 175 L900 450 L0 450 Z"
            fill="url(#coastalRidge1)"
          />
          <path
            d="M0 278 Q155 220, 330 266 Q510 205, 690 256 Q810 216, 900 250 L900 450 L0 450 Z"
            fill="url(#coastalRidge2)"
          />
          <path
            d="M0 338 Q175 292, 360 328 Q560 282, 740 322 Q835 295, 900 318 L900 450 L0 450 Z"
            fill="url(#coastalRidge3)"
          />
        </svg>
      </div>

      {/* LAYER 1: Desktop Surface & Right-Side macOS Icons */}
      <div className="absolute right-2.5 top-8 z-10 flex flex-col items-center gap-2 sm:right-3.5 sm:top-9 sm:gap-2.5">
        <div className="relative flex items-center">
          {isFolderHighlighted && (
            <button
              type="button"
              onClick={onOpenPortfolio}
              aria-label="Click Portfolio folder to open"
              data-testid="folder-open-pointer"
              className="animate-macosPointerNudge absolute right-full mr-2.5 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-[#111827]/85 px-2.5 py-1 text-[11px] font-medium text-white shadow-[0_6px_18px_rgba(0,0,0,0.48)] backdrop-blur-md transition-colors hover:bg-[#111827] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
            >
              <span>Click to open</span>
              <svg
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#5AC8FA]"
              >
                <path
                  d="M3.5 9H14.5M14.5 9L10 4.5M14.5 9L10 13.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          <button
            type="button"
            data-testid="desktop-folder-portfolio"
            aria-label="Open Portfolio folder"
            onClick={onOpenPortfolio}
            className={[
              "group relative flex w-[68px] flex-col items-center rounded-lg px-1.5 py-1 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]",
              isFolderHighlighted
                ? "bg-white/15 ring-1 ring-white/45 shadow-[0_0_14px_rgba(90,200,250,0.28)]"
                : "hover:bg-white/15 active:bg-white/25",
            ].join(" ")}
          >
            <MacFolderIcon />
            <span
              className={[
                "mt-0.5 rounded px-1.5 text-center text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]",
                isFolderHighlighted ? "bg-[#0A84FF]" : "",
              ].join(" ")}
            >
              Portfolio
            </span>

            {isFolderHighlighted && (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 -right-1 h-5 w-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
              >
                <path
                  d="M5 3L19 11.5L12.5 13.2L9.5 19.5L5 3Z"
                  fill="#111111"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>

        <button
          type="button"
          data-testid="desktop-folder-about"
          aria-label="Open About Me folder"
          onClick={onOpenAbout}
          className="group flex w-[68px] flex-col items-center rounded-lg px-1.5 py-1 transition-all duration-150 hover:bg-white/15 active:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
        >
          <MacFolderIcon badge="about" />
          <span className="mt-0.5 text-center text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            About Me
          </span>
        </button>

        {resumeUrl && (
          <a
            href={resumeUrl}
            download
            data-testid="desktop-file-resume"
            aria-label="Download Resume.pdf"
            className="group flex w-[68px] flex-col items-center rounded-lg px-1.5 py-1 transition-all duration-150 hover:bg-white/15 active:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
          >
            <MacPdfFileIcon />
            <span className="mt-0.5 text-center text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              Resume.pdf
            </span>
          </a>
        )}
      </div>

      {/* LAYER 2: Finder Window Workspace */}
      <div className="pointer-events-none absolute inset-0 z-20">{children}</div>

      {/* LAYER 3A: Realistic macOS Light Frosted Top Menu Bar */}
      <header
        data-testid="macos-menubar"
        className="absolute inset-x-0 top-0 z-30 flex h-6 items-center justify-between gap-2 whitespace-nowrap border-b border-black/10 bg-[#F8F9FB]/80 px-2.5 text-[11px] text-[#1D1D1F] backdrop-blur-md"
      >
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <svg
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
            className="h-3 w-3 shrink-0 text-[#1D1D1F]"
          >
            <path d="M10.4 2.1c.2-.8-.3-1.5-1.1-1.6-.7-.1-1.5.4-1.7 1.2-.2.7.3 1.4 1.1 1.5.7.1 1.5-.4 1.7-1.1ZM12.5 8.5c0-1.6 1.3-2.4 1.4-2.5-.8-1.1-2-1.3-2.4-1.3-1-.1-2 .6-2.5.6-.5 0-1.3-.6-2.2-.6-1.1 0-2.2.7-2.8 1.7-1.2 2-.3 5 .8 6.6.5.8 1.2 1.7 2.1 1.6.8 0 1.2-.5 2.2-.5 1 0 1.3.5 2.2.5.9 0 1.5-.8 2-1.6.6-.9.9-1.8.9-1.9-.1 0-1.7-.7-1.7-2.6Z" />
          </svg>
          <span className="font-semibold tracking-tight">Finder</span>
          <nav
            aria-label="macOS Finder menu"
            className="hidden items-center gap-2.5 text-[#1D1D1F]/80 sm:flex"
          >
            <span>File</span>
            <span>Edit</span>
            <span>View</span>
            <span>Go</span>
            <span>Window</span>
            <span>Help</span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-[#1D1D1F]/85">
          {lastPressedKey ? (
            <span className="rounded bg-[#0A84FF]/85 px-1.5 py-[1px] font-mono text-[10px] font-semibold text-white">
              KEY: {lastPressedKey}
            </span>
          ) : (
            <Keyboard aria-hidden="true" className="h-3 w-3 text-[#1D1D1F]/70" />
          )}
          <Wifi aria-hidden="true" className="h-3 w-3 text-[#1D1D1F]/85" />
          <Search
            aria-hidden="true"
            className="hidden h-3 w-3 text-[#1D1D1F]/85 sm:block"
          />
          <span className="font-medium tabular-nums sm:hidden">
            {clockText.compact}
          </span>
          <span className="hidden font-medium tabular-nums sm:inline">
            {clockText.full}
          </span>
        </div>
      </header>

      {/* LAYER 3B: Realistic Frosted Glass macOS Dock */}
      <div
        data-testid="macos-dock"
        role="toolbar"
        aria-label="macOS Dock"
        className="absolute bottom-1.5 left-1/2 z-30 flex max-w-[calc(100%-16px)] -translate-x-1/2 items-center gap-1.5 rounded-2xl border border-white/70 bg-white/50 px-2 py-1 shadow-[0_8px_24px_rgba(0,0,0,0.2)] backdrop-blur-xl sm:bottom-2 sm:gap-2 sm:px-2.5"
      >
        {/* Dock: Finder */}
        <button
          type="button"
          data-testid="dock-portfolio-btn"
          aria-label="Portfolio"
          title="Finder — Portfolio"
          onClick={onToggleDockPortfolio}
          className="relative flex flex-col items-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/35 bg-gradient-to-b from-[#5AC8FA] to-[#007AFF] text-white shadow-sm sm:h-8 sm:w-8">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <rect
                x="3"
                y="4"
                width="18"
                height="16"
                rx="4"
                fill="currentColor"
                fillOpacity="0.16"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M12 4V20M9 10V11M15 10V11M8.5 15.2C9.5 16.4 10.7 16.9 12 16.9C13.3 16.9 14.5 16.4 15.5 15.2"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span
            aria-hidden="true"
            className={[
              "mt-[2px] h-[3px] w-[3px] rounded-full transition-opacity duration-150",
              isWindowOpen ? "bg-white opacity-100" : "opacity-0",
            ].join(" ")}
          />
        </button>

        {/* Dock: About Me */}
        <button
          type="button"
          aria-label="About Me"
          title="About Me"
          onClick={onOpenAbout}
          className="relative flex flex-col items-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/35 bg-gradient-to-b from-[#34C759] to-[#248A3D] text-white shadow-sm sm:h-8 sm:w-8">
            <User className="h-4 w-4" />
          </span>
          <span
            aria-hidden="true"
            className={[
              "mt-[2px] h-[3px] w-[3px] rounded-full transition-opacity duration-150",
              isWindowOpen && activeTab === "about"
                ? "bg-white opacity-100"
                : "opacity-0",
            ].join(" ")}
          />
        </button>

        <span
          aria-hidden="true"
          className="mx-0.5 mb-[5px] h-5 w-px bg-white/30"
        />

        {/* Dock: Social Links */}
        {socials.map(({ id, label, href }) => {
          const style = DOCK_SOCIAL_STYLES[id];
          if (!style) return null;
          const Icon = style.Icon;
          return (
            <a
              key={id}
              href={href}
              target={id === "email" ? undefined : "_blank"}
              rel={id === "email" ? undefined : "noreferrer"}
              aria-label={label}
              title={label}
              className="relative flex flex-col items-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg border shadow-sm sm:h-8 sm:w-8 ${style.bg}`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
              <span
                aria-hidden="true"
                className="mt-[2px] h-[3px] w-[3px] opacity-0"
              />
            </a>
          );
        })}

        {/* Dock: Resume.pdf */}
        {resumeUrl && (
          <a
            href={resumeUrl}
            download
            aria-label="Download Resume"
            title="Download Resume.pdf"
            className="relative flex flex-col items-center rounded-xl transition-transform duration-150 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 bg-gradient-to-b from-white to-[#F3F4F6] text-[#E53935] shadow-sm sm:h-8 sm:w-8">
              <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span
              aria-hidden="true"
              className="mt-[2px] h-[3px] w-[3px] opacity-0"
            />
          </a>
        )}
      </div>

      {/* LAYER 4: Subtle Display Glass Reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-40"
        style={{
          background:
            "linear-gradient(125deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 30%, transparent 50%)",
        }}
      />
    </div>
  );
}
