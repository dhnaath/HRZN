import { Layers } from "lucide-react";
import { useProgressiveBlurSetting, type ProgressiveBlurIntensity } from "@/hooks/useProgressiveBlurSetting";

export function ProgressiveBlurSettingControl() {
  const { config, updateConfig } = useProgressiveBlurSetting();

  const presets: { id: ProgressiveBlurIntensity; label: string; desc: string; maxPx: number }[] = [
    { id: "subtle", label: "Subtle", desc: "16px", maxPx: 16 },
    { id: "planes", label: "Planes", desc: "32px", maxPx: 32 },
    { id: "deep", label: "Deep", desc: "48px", maxPx: 48 },
  ];

  return (
    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200 dark:border-slate-800 mt-0.5 text-slate-900 dark:text-slate-100 select-none">
      {/* Header label */}
      <div className="flex items-center gap-1.5 min-w-0">
        <Layers className="size-3.5 text-primary shrink-0" />
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap truncate">
          Progressive Blur
        </span>
      </div>

      {/* Inline preset pills (when enabled) + toggle */}
      <div className="flex items-center gap-1.5 shrink-0">
        {config.enabled && (
          <div
            role="group"
            aria-label="Intensitas Progressive Blur"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700"
          >
            {presets.map((p) => {
              const isSelected = config.intensity === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  title={`${p.label} (${p.desc})`}
                  onClick={() => updateConfig({ intensity: p.id })}
                  className={`px-1.5 py-1 rounded-full text-[10px] leading-none font-medium transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-primary text-white shadow-2xs font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-700/80"
                  }`}
                >
                  {p.label}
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
          title="Toggle Progressive Blur"
          aria-label="Toggle Progressive Blur"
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
