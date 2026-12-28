import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { X } from 'lucide-react';
import MonitorDisplay from '../../monitor/MonitorDisplay.jsx';
import '../../monitor/monitor.css';

function MonitorOverlayApp({ isOpen, onClose, initialTabSignal }) {
  const [lastPressedKey, setLastPressedKey] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setLastPressedKey(e.key.toUpperCase());
      } else if (e.key === 'Enter' || e.key === 'Backspace' || e.key === ' ') {
        setLastPressedKey(e.key === ' ' ? 'SPACE' : e.key.toUpperCase());
      }
    };

    const handleWheel = (e) => {
      // Prevent wheel events inside the interactive Finder window from scrubbing the 3D scene
      e.stopPropagation();
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('wheel', handleWheel, { capture: true, passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('wheel', handleWheel, { capture: true });
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="monitor-overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive macOS Portfolio Monitor"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#0d0e12]/75 p-4 backdrop-blur-md sm:p-6 animate-macosWindowOpen"
    >
      {/* Top Floating Bar */}
      <div className="mb-3 flex w-full max-w-4xl items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141923]/88 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg">
          <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
          <span>macOS Portfolio Monitor</span>
          <span className="hidden text-white/65 sm:inline">· Press Esc or click outside to return to studio</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close macOS Monitor"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#141923]/92 px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-[#1E293B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Close</span>
        </button>
      </div>

      {/* Interactive Copied MonitorDisplay Component */}
      <div
        className="w-full max-w-4xl"
        style={{ '--max-scale': 1, '--p': 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <MonitorDisplay
          lastPressedKey={lastPressedKey}
          isVisible={true}
          openAboutSignal={initialTabSignal}
        />
      </div>
    </div>
  );
}

export function mountMonitorOverlay({ onOpenChange } = {}) {
  let host = document.getElementById('monitor-overlay-root');
  if (!host) {
    host = document.createElement('div');
    host.id = 'monitor-overlay-root';
    document.body.appendChild(host);
  }

  let mountEl = document.getElementById('monitor-modal-mount');
  if (!mountEl) {
    mountEl = document.createElement('div');
    mountEl.id = 'monitor-modal-mount';
    host.appendChild(mountEl);
  }

  const root = createRoot(mountEl);
  let openState = false;
  let signalCounter = 0;

  const notify = (next) => {
    openState = next;
    if (onOpenChange) onOpenChange(next);
    render();
  };

  const render = () => {
    root.render(
      <MonitorOverlayApp
        isOpen={openState}
        initialTabSignal={signalCounter}
        onClose={() => notify(false)}
      />
    );
  };

  render();

  return {
    open({ openAbout = false } = {}) {
      if (openAbout) signalCounter += 1;
      notify(true);
    },
    close() {
      notify(false);
    },
    isOpen() {
      return openState;
    },
    dispose() {
      root.unmount();
      mountEl.remove();
    }
  };
}
