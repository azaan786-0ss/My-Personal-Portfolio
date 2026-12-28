import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ABOUT_DATA } from '../../monitor/data/aboutData.js';
import MacOSDesktop from '../../monitor/macos/MacOSDesktop.jsx';
import MacOSWindow from '../../monitor/macos/MacOSWindow.jsx';
import PortfolioWindowContent from '../../monitor/macos/PortfolioWindowContent.jsx';
import '../../monitor/monitor.css';

function Act2MonitorScreenApp({ controllerRef, onBackToStudio, onContinueToSkills, onEnterNow }) {
  const hostRef = useRef(null);
  const cueRef = useRef(null);
  const progressBarRef = useRef(null);

  const [isWindowOpen, setIsWindowOpen] = useState(true);
  const [isWindowMaximized, setIsWindowMaximized] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [lastPressedKey, setLastPressedKey] = useState('');

  useEffect(() => {
    controllerRef.current = {
      getHost: () => hostRef.current,
      getCue: () => cueRef.current,
      getProgressBar: () => progressBarRef.current
    };
    return () => {
      controllerRef.current = null;
    };
  }, [controllerRef]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!document.body.classList.contains('act2-monitor-active')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (onBackToStudio) onBackToStudio();
        return;
      }
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setLastPressedKey(e.key.toUpperCase());
      } else if (e.key === 'Enter' || e.key === 'Backspace' || e.key === ' ') {
        setLastPressedKey(e.key === ' ' ? 'SPACE' : e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onBackToStudio]);

  const handleOpenPortfolio = useCallback(() => {
    setActiveTab('overview');
    setIsWindowOpen(true);
  }, []);

  const handleOpenAbout = useCallback(() => {
    setActiveTab('about');
    setIsWindowOpen(true);
  }, []);

  const handleToggleDockPortfolio = useCallback(() => {
    setIsWindowOpen((prev) => !prev);
  }, []);

  const handleWheel = useCallback((e) => {
    // Once inside the full-screen website, keep scroll behaving like a normal webpage
    if (document.body.classList.contains('act2-monitor-active')) {
      e.stopPropagation();
      e.nativeEvent.stopPropagation();
    }
  }, []);

  const windowTitle = activeTab === 'about' ? 'Portfolio — About Me' : 'Portfolio — Overview';
  const statusText = lastPressedKey ? `KEY: ${lastPressedKey}` : 'Finder';

  return (
    <>
      {/* Subtle 2-second hold indicator while centered on the 3D monitor */}
      <button
        type="button"
        ref={cueRef}
        onClick={() => onEnterNow?.()}
        style={{ opacity: 0, pointerEvents: 'none', transform: 'translate(-50%, 6px)' }}
        className="fixed bottom-16 left-1/2 z-[17] flex flex-col items-center gap-1.5 rounded-full border border-white/20 bg-[#111827]/85 px-4 py-2 text-[11px] font-semibold tracking-wide text-white shadow-[0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-md transition-[opacity,transform] duration-200 hover:bg-[#1E293B]"
      >
        <span className="flex items-center gap-2 whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
          <span>Entering portfolio…</span>
          <span className="text-[#7DD3FC]">Click to enter now →</span>
        </span>
        <span className="h-[2.5px] w-36 overflow-hidden rounded-full bg-white/15">
          <span
            ref={progressBarRef}
            className="block h-full w-0 rounded-full bg-[#38BDF8]"
          />
        </span>
      </button>

      {/* Frameless Edge-to-Edge Full-Screen Interactive macOS Website */}
      <div
        ref={hostRef}
        id="act2-monitor-screen"
        onWheel={handleWheel}
        style={{
          display: 'none',
          opacity: 0,
          transform: 'scale(0.95)',
          pointerEvents: 'none',
          willChange: 'opacity, transform'
        }}
        className="fixed inset-0 z-[24] flex h-screen w-screen flex-col overflow-hidden bg-[#07111E]"
      >
        <MacOSDesktop
          isWindowOpen={isWindowOpen}
          activeTab={activeTab}
          isFolderHighlighted={!isWindowOpen}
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
              onClose={() => setIsWindowOpen(false)}
              onMinimize={() => setIsWindowOpen(false)}
              onToggleMaximize={() => setIsWindowMaximized((prev) => !prev)}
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

        {/* Subtle Bottom Navigation Pills (Clear of Centered Dock) */}
        <button
          type="button"
          onClick={() => onBackToStudio?.()}
          aria-label="Back to 3D Studio"
          className="fixed bottom-3 left-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#111827]/78 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#1E293B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] sm:bottom-3.5 sm:left-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Studio</span>
        </button>

        <button
          type="button"
          onClick={() => onContinueToSkills?.()}
          aria-label="Continue to Skills Wall"
          className="fixed bottom-3 right-3 z-50 inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/45 bg-[#0A84FF]/88 px-3 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#0066D6] focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:bottom-3.5 sm:right-4"
        >
          <span>Continue to Skills</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}

export function mountAct2MonitorScreen({ onBackToStudio, onContinueToSkills, onEnterNow } = {}) {
  let rootHost = document.getElementById('monitor-overlay-root');
  if (!rootHost) {
    rootHost = document.createElement('div');
    rootHost.id = 'monitor-overlay-root';
    document.body.appendChild(rootHost);
  }

  let mountEl = document.getElementById('act2-screen-mount');
  if (!mountEl) {
    mountEl = document.createElement('div');
    mountEl.id = 'act2-screen-mount';
    rootHost.appendChild(mountEl);
  }
  const reactRoot = createRoot(mountEl);

  const controllerRef = { current: null };
  let lastAlpha = -1;
  let lastInteractive = null;
  let lastCueVisible = null;

  reactRoot.render(
    <Act2MonitorScreenApp
      controllerRef={controllerRef}
      onBackToStudio={onBackToStudio}
      onContinueToSkills={onContinueToSkills}
      onEnterNow={onEnterNow}
    />
  );

  return {
    setVisibility(alpha, interactive = false) {
      const node = controllerRef.current?.getHost();
      const clamped = Math.max(0, Math.min(1, alpha));
      if (!node) return;
      if (Math.abs(clamped - lastAlpha) < 0.001 && interactive === lastInteractive) return;
      lastAlpha = clamped;
      lastInteractive = interactive;

      const isActive = interactive || clamped > 0.92;
      document.body.classList.toggle('act2-monitor-active', isActive);

      node.style.display = clamped > 0.001 || isActive ? 'flex' : 'none';
      node.style.opacity = clamped.toFixed(3);
      node.style.transform = `scale(${(0.95 + 0.05 * clamped).toFixed(4)})`;
      node.style.pointerEvents = isActive ? 'auto' : 'none';
    },
    setEntryCue(visible, progress = 0) {
      const cueNode = controllerRef.current?.getCue();
      if (!cueNode) return;
      if (visible !== lastCueVisible) {
        lastCueVisible = visible;
        cueNode.style.opacity = visible ? '1' : '0';
        cueNode.style.pointerEvents = visible ? 'auto' : 'none';
        cueNode.style.transform = visible ? 'translate(-50%, 0)' : 'translate(-50%, 6px)';
      }
      const bar = controllerRef.current?.getProgressBar();
      if (bar) {
        bar.style.width = `${Math.round(Math.max(0, Math.min(1, progress)) * 100)}%`;
      }
    },
    dispose() {
      document.body.classList.remove('act2-monitor-active');
      reactRoot.unmount();
      mountEl.remove();
    }
  };
}
