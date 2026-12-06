import { forwardRef, useCallback, useEffect, useState } from "react";
import { ABOUT_DATA } from "../../data/aboutData";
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
      {/* iMac-Style Unibody Monitor Frame (No Brand Logo) */}
      <div className="relative flex flex-col rounded-[22px] sm:rounded-[26px] bg-[#231934] p-2 pb-0 shadow-2xl sm:p-2.5 sm:pb-0">
        {/* Subtle Top Bezel Webcam Indicator */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[3px] sm:top-[4px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#D7B8EC]/55"
        />

        {/* Inner Display Glass Panel - Warm Pastel macOS Desktop Display */}
        <div
          data-testid="imac-monitor-screen"
          className="relative flex h-[350px] flex-col overflow-hidden rounded-[15px] bg-[#231934] p-0 sm:h-[370px] sm:rounded-[18px] md:h-[clamp(340px,47dvh,425px)]"
          style={{
            boxShadow:
              "inset 0 2px 12px rgba(35, 25, 52, 0.55), inset 0 0 0 1px rgba(241, 219, 247, 0.2)",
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

        {/* Signature iMac Lower Chin (Clean, No Brand Logo) */}
        <div
          aria-hidden="true"
          className="flex h-7 items-center justify-end px-4 sm:h-8"
        >
          <span className="h-1 w-1 rounded-full bg-[#D7B8EC]/50" />
        </div>
      </div>

      {/* iMac Tapered Stand Neck, Flat Foot & Soft Shadow */}
      <div className="mx-auto flex flex-col items-center">
        <div
          className="h-7 w-28 bg-gradient-to-b from-[#231934] via-[#3B2A54] to-[#231934] sm:h-8 sm:w-32"
          style={{ clipPath: "polygon(14% 0%, 86% 0%, 100% 100%, 0% 100%)" }}
        />
        <div className="h-1.5 w-44 rounded-full border-t border-[#D7B8EC]/40 bg-[#231934] shadow-sm sm:w-48" />
        <div className="mt-0.5 h-2 w-52 rounded-full bg-[#231934]/20 blur-[2px]" />
      </div>
    </div>
  );
});

export default MonitorDisplay;
