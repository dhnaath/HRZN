import { Droplets } from "lucide-react";
import { useLiquidGlassSetting, type LiquidGlassMode } from "@/hooks/useLiquidGlassSetting";

export function LiquidGlassSettingControl() {
  const { config, updateConfig } = useLiquidGlassSetting();

  const modes: { id: LiquidGlassMode; label: string; desc: string }[] = [
    { id: "liquid", label: "Liquid", desc: "Refraction" },
    { id: "frosted", label: "Frosted", desc: "Clean Blur" },
    { id: "solid", label: "Solid", desc: "Minimal" },
  ];

  return (
    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200 dark:border-slate-800 mt-0.5 text-slate-900 dark:text-slate-100 select-none">
      {/* Header label */}
      <div className="flex items-center gap-1.5 min-w-0">
        <Droplets className="size-3.5 text-primary shrink-0" />
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap truncate">
          Glassmorphism
        </span>
      </div>

      {/* Inline mode pills (when enabled) + toggle */}
      <div className="flex items-center gap-1.5 shrink-0">
        {config.enabled && (
          <div
            role="group"
            aria-label="Mode Glassmorphism"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700"
          >
            {modes.map((m) => {
              const isSelected = config.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  title={`${m.label} (${m.desc})`}
                  onClick={() => updateConfig({ mode: m.id })}
                  className={`px-1.5 py-1 rounded-full text-[10px] leading-none font-medium transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-primary text-white shadow-2xs font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-700/80"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => updateConfig({ enabled: !config.enabled })}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            config.enabled ? "bg-primary" : "bg-slate-300 dark:bg-slate-700"
          }`}
          title="Toggle Liquid Glass pada Tombol"
          aria-label="Toggle Liquid Glass pada Tombol"
        >
          <span
            className={`pointer-events-none inline-block size-4 rounded-full bg-white shadow-md transform ring-0 transition duration-200 ease-in-out ${
              config.enabled ? "translate-x-4" : "translate-x-0"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
