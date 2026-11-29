import { CAMERA_PRESETS } from "../../constants/keyboardConfig";

export default function KeyboardControls({ activePreset, onSelectPreset }) {
  return (
    <div
      role="group"
      aria-label="3D Keyboard camera angle presets"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      {Object.values(CAMERA_PRESETS).map(({ id, label }) => {
        const isActive = activePreset === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectPreset(id)}
            className={[
              "rounded-full px-4 py-1.5 font-mono text-xs font-medium transition-colors duration-200",
              isActive
                ? "bg-pine-teal text-screen-bg"
                : "border border-pine-teal/25 bg-screen-bg/70 text-pine-teal hover:border-fern hover:text-fern",
            ].join(" ")}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
