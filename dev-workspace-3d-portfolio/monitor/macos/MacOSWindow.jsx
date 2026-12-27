export default function MacOSWindow({
  title,
  isMaximized,
  onClose,
  onMinimize,
  onToggleMaximize,
  statusText,
  children,
}) {
  return (
    <div
      data-testid="macos-finder-window"
      role="region"
      aria-label="Portfolio Finder window"
      className={[
        "pointer-events-auto absolute flex flex-col overflow-hidden rounded-xl border border-[#231934]/20 bg-[#FDF2F0] shadow-[0_18px_46px_rgba(35,25,52,0.45)] animate-macosWindowOpen transition-[top,bottom,left,right] duration-200 ease-out",
        isMaximized
          ? "inset-x-1.5 top-[28px] bottom-[52px] sm:bottom-[58px]"
          : "inset-x-2.5 top-[32px] bottom-[54px] sm:inset-x-6 sm:bottom-[60px] md:inset-x-8",
      ].join(" ")}
    >
      {/* macOS Finder Titlebar (Light Lilac + Peach Rose border) */}
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-[#EBD0D8] bg-[#F1DBF7] px-3 select-none">
        {/* Left: Traffic Lights + Mini Folder Title */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="group/lights flex items-center gap-1.5">
            <button
              type="button"
              data-testid="window-close-btn"
              aria-label="Close window"
              title="Close"
              onClick={onClose}
              className="flex h-3 w-3 items-center justify-center rounded-full border border-[#231934]/15 bg-[#FF5F57] text-[9px] font-bold leading-none text-[#4D0000] transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
            >
              <span className="opacity-0 transition-opacity group-hover/lights:opacity-100 group-focus-within/lights:opacity-100">
                ×
              </span>
            </button>

            <button
              type="button"
              data-testid="window-minimize-btn"
              aria-label="Minimize window"
              title="Minimize"
              onClick={onMinimize}
              className="flex h-3 w-3 items-center justify-center rounded-full border border-[#231934]/15 bg-[#FEBC2E] text-[9px] font-bold leading-none text-[#5F3C00] transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
            >
              <span className="opacity-0 transition-opacity group-hover/lights:opacity-100 group-focus-within/lights:opacity-100">
                −
              </span>
            </button>

            <button
              type="button"
              data-testid="window-zoom-btn"
              aria-label="Expand window"
              title={isMaximized ? "Restore window" : "Expand window"}
              onClick={onToggleMaximize}
              className="flex h-3 w-3 items-center justify-center rounded-full border border-[#231934]/15 bg-[#28C840] text-[9px] font-bold leading-none text-[#004D0F] transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A75BA]"
            >
              <span className="opacity-0 transition-opacity group-hover/lights:opacity-100 group-focus-within/lights:opacity-100">
                +
              </span>
            </button>
          </div>

          <div className="flex min-w-0 items-center gap-1.5">
            <svg
              viewBox="0 0 20 16"
              fill="none"
              aria-hidden="true"
              className="h-3.5 w-4 shrink-0"
            >
              <path
                d="M1.5 3C1.5 1.89543 2.39543 1 3.5 1H7.4C7.95 1 8.47 1.26 8.8 1.7L9.6 2.7H16.5C17.6046 2.7 18.5 3.59543 18.5 4.7V13C18.5 14.1046 17.6046 15 16.5 15H3.5C2.39543 15 1.5 14.1046 1.5 13V3Z"
                fill="#9A75BA"
              />
              <rect x="1.5" y="4.2" width="17" height="10.8" rx="2" fill="#D7B8EC" />
            </svg>
            <span className="truncate text-xs font-semibold tracking-tight text-[#231934]">
              {title}
            </span>
          </div>
        </div>

        {/* Right: Subtle Status Indicator */}
        {statusText && (
          <span className="hidden shrink-0 font-mono text-[10px] font-medium text-[#AF95B5] sm:inline">
            {statusText}
          </span>
        )}
      </div>

      {/* Window Content Container */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#FDF2F0]">
        {children}
      </div>
    </div>
  );
}
