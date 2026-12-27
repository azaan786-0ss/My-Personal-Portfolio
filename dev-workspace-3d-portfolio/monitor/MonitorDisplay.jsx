import { forwardRef, useCallback, useEffect, useState } from "react";
import { ABOUT_DATA } from "./data/aboutData";
import MacOSDesktop from "./macos/MacOSDesktop";
import MacOSWindow from "./macos/MacOSWindow";
import PortfolioWindowContent from "./macos/PortfolioWindowContent";

const MonitorDisplay = forwardRef(function MonitorDisplay(
  { lastPressedKey, isVisible = true, openAboutSignal = 0 },
  ref
) {
  const [isWindowOpen, setIsWindowOpen] = useState(false);
  const [isWindowMaximized, setIsWindowMaximized] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "about"

  useEffect(() => {
    if (openAboutSignal > 0) {
      setActiveTab("about");
      setIsWindowOpen(true);
    }
  }, [openAboutSignal]);

  const handleOpenPortfolio = useCallback(() => {
    setActiveTab("overview");
    setIsWindowOpen(true);
  }, []);

  const handleOpenAbout = useCallback(() => {
    setActiveTab("about");
    setIsWindowOpen(true);
  }, []);

  const handleToggleDockPortfolio = useCallback(() => {
    setIsWindowOpen((prev) => !prev);
  }, []);

  const handleCloseWindow = useCallback(() => {
    setIsWindowOpen(false);
  }, []);

  const handleMinimizeWindow = useCallback(() => {
    setIsWindowOpen(false);
  }, []);

  const handleToggleMaximize = useCallback(() => {
    setIsWindowMaximized((prev) => !prev);
  }, []);

  const showFolderPointer = isVisible && !isWindowOpen;

  const windowTitle =
    activeTab === "about" ? "Portfolio — About Me" : "Portfolio — Overview";

  const statusText = lastPressedKey ? `KEY: ${lastPressedKey}` : "Finder";

  return (
    <div
      ref={ref}
      className="relative mx-auto w-full max-w-4xl origin-center will-change-transform"
      style={{
        transform:
          "scale(calc(1 + (var(--max-scale, 1.18) - 1) * var(--p, 0)))",
      }}
    >
      {/* Realistic Anodized Dark Aluminum Studio Display Frame */}
      <div className="relative flex flex-col rounded-[20px] border border-white/15 bg-[#1C1C1E] p-2 pb-0 shadow-[0_32px_80px_rgba(0,0,0,0.68)] sm:rounded-[24px] sm:p-2.5 sm:pb-0">
        {/* Subtle Top Bezel Camera */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[3.5px] sm:top-[4.5px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#3A3A3C] ring-1 ring-black/60"
        />

        {/* Inner Display Glass Panel */}
        <div
          data-testid="imac-monitor-screen"
          className="relative flex h-[350px] flex-col overflow-hidden rounded-[13px] bg-[#07111E] p-0 sm:h-[385px] sm:rounded-[16px] md:h-[clamp(360px,52dvh,470px)]"
          style={{
            boxShadow:
              "inset 0 1px 10px rgba(0, 0, 0, 0.65), inset 0 0 0 1px rgba(255, 255, 255, 0.08)",
          }}
        >
          <MacOSDesktop
            isWindowOpen={isWindowOpen}
            activeTab={activeTab}
            isFolderHighlighted={showFolderPointer}
            lastPressedKey={lastPressedKey}
            socials={ABOUT_DATA.socials}
            resumeUrl={ABOUT_DATA.personal.resumeUrl}
            onOpenPortfolio={handleOpenPortfolio}
            onOpenAbout={handleOpenAbout}
            onToggleDockPortfolio={handleToggleDockPortfolio}
          >
            {isWindowOpen && (
              <MacOSWindow
                title={windowTitle}
                isMaximized={isWindowMaximized}
                onClose={handleCloseWindow}
                onMinimize={handleMinimizeWindow}
                onToggleMaximize={handleToggleMaximize}
                statusText={statusText}
              >
                <PortfolioWindowContent
                  activeTab={activeTab}
                  onSelectTab={setActiveTab}
                  lastPressedKey={lastPressedKey}
                  data={ABOUT_DATA}
                />
              </MacOSWindow>
            )}
          </MacOSDesktop>
        </div>

        {/* Minimal Dark Aluminum Lower Chin */}
        <div
          aria-hidden="true"
          className="flex h-6 items-center justify-end px-4 sm:h-7"
        >
          <span className="h-1 w-1 rounded-full bg-white/25" />
        </div>
      </div>

      {/* Machined Aluminum Stand Neck, Foot & Shadow */}
      <div className="mx-auto flex flex-col items-center">
        <div
          className="h-7 w-28 bg-gradient-to-b from-[#2C2C2E] via-[#48484A] to-[#232325] sm:h-8 sm:w-32"
          style={{ clipPath: "polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)" }}
        />
        <div className="h-1.5 w-44 rounded-full border-t border-white/25 bg-[#1C1C1E] shadow-sm sm:w-48" />
        <div className="mt-0.5 h-2 w-52 rounded-full bg-black/35 blur-[3px]" />
      </div>
    </div>
  );
});

export default MonitorDisplay;
