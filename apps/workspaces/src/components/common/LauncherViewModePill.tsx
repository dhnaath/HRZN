import { LayoutGroup, motion } from "framer-motion";
import {
  useLauncherViewMode,
  type LauncherViewMode,
} from "@/hooks/useLauncherViewMode";

function IconsGridGlyph({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <circle cx="3" cy="3" r="1.45" />
      <circle cx="8" cy="3" r="1.45" />
      <circle cx="13" cy="3" r="1.45" />
      <circle cx="3" cy="8" r="1.45" />
      <circle cx="8" cy="8" r="1.45" />
      <circle cx="13" cy="8" r="1.45" />
      <circle cx="3" cy="13" r="1.45" />
      <circle cx="8" cy="13" r="1.45" />
      <circle cx="13" cy="13" r="1.45" />
    </svg>
  );
}

function AppsLayoutGlyph({ className = "size-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="1.5" y="1.5" width="13" height="13" rx="2.6" />
      <circle cx="5.2" cy="5.2" r="1.25" fill="currentColor" stroke="none" />
      <line x1="4.6" y1="8.7" x2="11.4" y2="8.7" />
      <line x1="4.6" y1="11.4" x2="11.4" y2="11.4" />
    </svg>
  );
}

const VIEW_MODES: ReadonlyArray<{
  id: LauncherViewMode;
  label: string;
  title: string;
}> = [
  { id: "icons", label: "Icons", title: "Tampilan Ikon Ringkas" },
  { id: "apps", label: "Windows", title: "Tampilan Windows" },
];

export function LauncherViewModePill() {
  const viewMode = useLauncherViewMode((s) => s.viewMode);
  const setViewMode = useLauncherViewMode((s) => s.setViewMode);

  return (
    <LayoutGroup id="launcher-view-mode-pill">
      <div
        role="tablist"
        aria-label="Mode Tampilan Launcher"
        className="pointer-events-auto relative inline-flex items-center h-[46px] min-h-[46px] p-1 rounded-full liquid-glass-header-pill bg-white/85 dark:bg-slate-900/82 backdrop-blur-xl border border-white/65 dark:border-white/12 shadow-[0_4px_14px_-3px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_16px_-3px_rgba(0,0,0,0.35)] shrink-0 select-none overflow-hidden"
      >
        <div className="relative z-10 inline-flex items-center gap-[3px] h-full">
          {VIEW_MODES.map((item) => {
            const isActive = viewMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={item.label}
                title={item.title}
                onClick={() => setViewMode(item.id)}
                className={`relative inline-flex items-center justify-center gap-1.5 h-9 px-3 max-sm:w-9 max-sm:px-0 max-sm:gap-0 rounded-full text-xs font-semibold tracking-tight transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "z-20 text-primary-foreground"
                    : "z-10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="launcher-view-mode-active-bg"
                    transition={{
                      type: "spring",
                      stiffness: 430,
                      damping: 32,
                      mass: 0.72,
                    }}
                    className="absolute inset-0 z-0 rounded-full bg-primary shadow-[0_1px_3px_hsl(var(--primary)/0.35)] pointer-events-none"
                  />
                )}
                <span className="relative z-10 inline-flex items-center justify-center shrink-0">
                  {item.id === "icons" ? (
                    <IconsGridGlyph className="size-3.5 max-sm:size-4 shrink-0" />
                  ) : (
                    <AppsLayoutGlyph className="size-3.5 max-sm:size-4 shrink-0" />
                  )}
                </span>
                <span className="relative z-10 max-sm:hidden">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
}
