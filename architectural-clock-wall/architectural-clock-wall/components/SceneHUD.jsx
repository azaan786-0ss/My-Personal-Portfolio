import React from 'react';
import { CLOCK_MODES, LIGHTING_PRESETS } from '../constants/sceneConfig.js';

export default function SceneHUD({
  cleanView,
  onToggleCleanView,
  timeString,
  clockMode,
  onChangeClockMode,
  lighting,
  onChangeLighting,
  soundEnabled,
  onToggleSound,
  detachedCount,
  onThrowSphere,
  onDropAll,
  onReassemble,
  onResetCamera,
}) {
  if (cleanView) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex items-start justify-end p-4">
        <button
          type="button"
          onClick={onToggleCleanView}
          className="pointer-events-auto rounded-full border border-white/15 bg-neutral-950/65 px-3.5 py-1.5 text-xs font-medium tracking-wide text-stone-200 backdrop-blur-md transition hover:border-amber-300/40 hover:bg-neutral-900/85"
        >
          Show Controls
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/10 bg-neutral-950/70 px-4 py-2 text-stone-100 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]" />
          <span className="font-mono text-xs tracking-wider text-stone-100">{timeString}</span>
          <span className="h-3.5 w-px bg-white/15" />
          <span className="text-[11px] tracking-wide text-stone-400">
            {detachedCount > 0 ? `${detachedCount} detached` : 'Tap frames, batons or letters'}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="rounded-full border border-white/10 bg-neutral-950/70 px-3 py-1.5 text-xs font-medium text-stone-200 backdrop-blur-md transition hover:border-white/25 hover:bg-neutral-900/85"
          >
            {soundEnabled ? 'Sound On' : 'Muted'}
          </button>
          <button
            type="button"
            onClick={onResetCamera}
            className="rounded-full border border-white/10 bg-neutral-950/70 px-3 py-1.5 text-xs font-medium text-stone-200 backdrop-blur-md transition hover:border-white/25 hover:bg-neutral-900/85"
          >
            Reset View
          </button>
          <button
            type="button"
            onClick={onToggleCleanView}
            className="rounded-full border border-white/10 bg-neutral-950/70 px-3.5 py-1.5 text-xs font-medium text-stone-200 backdrop-blur-md transition hover:border-amber-300/40 hover:bg-neutral-900/85"
          >
            Clean View
          </button>
        </div>
      </div>

      {/* Bottom Dock */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Clock & Lighting Modes */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-neutral-950/75 p-1.5 backdrop-blur-md">
          {[
            { id: CLOCK_MODES.LIVE, label: 'Live Time' },
            { id: CLOCK_MODES.PENDULUM, label: 'Pendulum' },
            { id: CLOCK_MODES.FREE, label: 'Free Spin' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeClockMode(m.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                clockMode === m.id
                  ? 'bg-amber-200/90 text-neutral-950'
                  : 'text-stone-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}

          <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" />

          {Object.values(LIGHTING_PRESETS).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChangeLighting(preset.id)}
              className={`rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
                lighting === preset.id
                  ? 'bg-stone-200/20 text-amber-200 ring-1 ring-amber-200/35'
                  : 'text-stone-400 hover:bg-white/10 hover:text-stone-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Physics Actions */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/10 bg-neutral-950/75 p-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={onThrowSphere}
            className="rounded-xl bg-amber-300/90 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 transition hover:bg-amber-200"
          >
            Throw Sphere
          </button>
          <button
            type="button"
            onClick={onDropAll}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:bg-white/15"
          >
            Drop All
          </button>
          <button
            type="button"
            onClick={onReassemble}
            className="rounded-xl border border-teal-400/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-medium text-teal-200 transition hover:bg-teal-500/25"
          >
            Reassemble
          </button>
        </div>
      </div>
    </div>
  );
}
