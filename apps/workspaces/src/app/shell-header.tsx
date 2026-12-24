import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  useRef,
  useCallback,
  type ComponentType,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Maximize2, Minimize2 } from "lucide-react";
import { getRaw, setRaw } from "@/core/rawStorage";

export interface ActivePageTemplateInfo {
  breadcrumb?: string;
  templateCode: string;
  title: string;
  subtitle?: string;
}

type ShellHeaderCtxValue = {
  setHasAppHeader: (has: boolean) => void;
  setHeaderCategories?: (cats: readonly HeaderNavPillItem<any>[]) => void;
  setHeaderActiveCategory?: (activeCategory: string) => void;
  setPageTemplateInfo?: (info: ActivePageTemplateInfo | null) => void;
};

const ShellHeaderCtx = createContext<ShellHeaderCtxValue | null>(null);

export const ShellHeaderProvider = ShellHeaderCtx.Provider;

const ShellHeaderActiveCtx = createContext<boolean>(true);
export const ShellHeaderActiveProvider = ShellHeaderActiveCtx.Provider;

/**
 * Registers the active page/feature template spec (e.g. T01, T03, T08, T29)
 * with AppShell so the Info modal (`i`) reflects the exact active module & pillbar tab live.
 */
export function useRegisterPageTemplateInfo(info: ActivePageTemplateInfo | null) {
  const ctx = useContext(ShellHeaderCtx);
  const isActive = useContext(ShellHeaderActiveCtx);
  const breadcrumb = info?.breadcrumb;
  const templateCode = info?.templateCode;
  const title = info?.title;
  const subtitle = info?.subtitle;

  useEffect(() => {
    if (!isActive || !ctx?.setPageTemplateInfo) return;
    if (!templateCode && !title) {
      ctx.setPageTemplateInfo(null);
      return;
    }
    ctx.setPageTemplateInfo({
      breadcrumb,
      templateCode: templateCode || "",
      title: title || "",
      subtitle,
    });
    return () => {
      ctx.setPageTemplateInfo?.(null);
    };
  }, [ctx, isActive, breadcrumb, templateCode, title, subtitle]);
}

/**
 * Registers active header presence with AppShell without taking over portal rendering.
 */
export function useShellHeaderPresence(active = true) {
  const ctx = useContext(ShellHeaderCtx);
  const isActive = useContext(ShellHeaderActiveCtx);
  useEffect(() => {
    if (!active || !isActive) return;
    ctx?.setHasAppHeader(true);
    return () => {
      ctx?.setHasAppHeader(false);
    };
  }, [ctx, active, isActive]);
}

/**
 * ShellHeaderLeft — Portals left-aligned header pills (e.g. Launcher Icons/Windows toggle)
 * into the top-left slot of the main AppShell header, mirroring the right-side category pillbar.
 */
export function ShellHeaderLeft({ children }: { children: ReactNode }) {
  const isActive = useContext(ShellHeaderActiveCtx);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!isActive) return;

    const checkTarget = () => {
      const target = document.getElementById("app-header-left-portal");
      if (target) setPortalTarget(target);
    };

    checkTarget();
    const timer = setTimeout(checkTarget, 50);
    return () => clearTimeout(timer);
  }, [isActive]);

  if (!isActive || !portalTarget) {
    return null;
  }

  return createPortal(children, portalTarget);
}

/**
 * ShellHeader — Portals interactive actions, view switchers, tabs, and toolbars
 * directly into the main application header (in AppShell), completely removing
 * any duplicate headers or toolbars from the app body.
 */
export function ShellHeader({ children }: { children: ReactNode }) {
  const ctx = useContext(ShellHeaderCtx);
  const isActive = useContext(ShellHeaderActiveCtx);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    ctx?.setHasAppHeader(true);

    const checkTarget = () => {
      const target = document.getElementById("app-header-actions-portal");
      if (target) {
        setPortalTarget(target);
      }
    };

    checkTarget();
    const timer = setTimeout(checkTarget, 50);

    return () => {
      clearTimeout(timer);
      ctx?.setHasAppHeader(false);
    };
  }, [ctx, isActive]);

  if (!isActive || !portalTarget) {
    return null;
  }

  return createPortal(
    <div className="flex items-center justify-end gap-1.5 shrink-0 shell-header-portal-actions h-full overflow-visible">
      {children}
    </div>,
    portalTarget
  );
}

export interface HeaderNavPillItem<T extends string | number = string> {
  id: T;
  label: string;
  count?: number | string;
  title?: string;
  icon?: ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
}

const DESKTOP_PILLS_MINIMIZED_KEY = "aio_nav_pills_minimized";
const DESKTOP_AUTO_MINIMIZE_MS = 2200;

/**
 * HeaderNavPills —
 * - Desktop (>= 640px): Horizontal pillbar with hover-following active capsule (`layoutId="nav-pill"`),
 *   hover/button sideways expand & minimize, and smooth auto-minimize on mouse leave.
 * - Mobile (< 640px): Compact active category trigger pill that opens vertically (top-to-bottom)
 *   into a right-aligned stack of floating pills.
 */
export function HeaderNavPills<T extends string | number = string>({
  items,
  activeId,
  onSelect,
}: {
  items: readonly HeaderNavPillItem<T>[];
  activeId: string | number;
  onSelect: (id: T) => void;
}) {
  const ctx = useContext(ShellHeaderCtx);
  const groupId = useId();
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const itemsSignature = items
    .map((item) => `${String(item.id)}:${item.label}:${item.count ?? ""}`)
    .join("|");

  useEffect(() => {
    ctx?.setHeaderCategories?.(itemsRef.current);
  }, [ctx, itemsSignature]);

  useEffect(() => {
    return () => {
      ctx?.setHeaderCategories?.([]);
      ctx?.setHeaderActiveCategory?.("all");
    };
  }, [ctx]);

  const activeItem =
    items.find((item) => String(item.id) === String(activeId)) ?? items[0];
  const effectiveActiveId = activeItem ? activeItem.id : activeId;
  const canExpand = items.length > 1;

  // Responsive viewport check (< 640px = mobile vertical stack, >= 640px = desktop horizontal hover pillbar)
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 639px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => {
      setIsMobileViewport(mq.matches);
      if (!mq.matches) {
        setIsOpen(false);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // --- Mobile vertical stack state ---
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const [anchorPos, setAnchorPos] = useState<{
    top: number;
    right: number;
    maxHeight: number;
  } | null>(null);

  // --- Desktop horizontal pillbar state ---
  const [isDesktopMinimized, setIsDesktopMinimized] = useState<boolean>(() => {
    const raw = getRaw(DESKTOP_PILLS_MINIMIZED_KEY);
    return raw === null ? true : raw === "true";
  });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const isDesktopHoveringRef = useRef(false);
  const manualMinimizeLockRef = useRef(false);
  const autoMinimizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoMinimizeTimer = useCallback(() => {
    if (autoMinimizeTimerRef.current) {
      clearTimeout(autoMinimizeTimerRef.current);
      autoMinimizeTimerRef.current = null;
    }
  }, []);

  const scheduleAutoMinimize = useCallback(() => {
    clearAutoMinimizeTimer();
    if (!canExpand || isDesktopHoveringRef.current) return;
    autoMinimizeTimerRef.current = setTimeout(() => {
      if (!isDesktopHoveringRef.current) {
        setIsDesktopMinimized(true);
        setHoveredId(null);
      }
    }, DESKTOP_AUTO_MINIMIZE_MS);
  }, [canExpand, clearAutoMinimizeTimer]);

  useEffect(() => clearAutoMinimizeTimer, [clearAutoMinimizeTimer]);

  const measureAnchor = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    setAnchorPos({
      top: rect.bottom + 10,
      right: Math.max(12, Math.round(window.innerWidth - rect.right)),
      maxHeight: Math.max(180, Math.round(window.innerHeight - rect.bottom - 96)),
    });
  }, []);

  useLayoutEffect(() => {
    if (!isMobileViewport || !isOpen) return;
    measureAnchor();
    const handleReposition = () => measureAnchor();
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isMobileViewport, isOpen, measureAnchor]);

  // Tutup vertical menu di mobile dengan tombol Escape
  useEffect(() => {
    if (!isMobileViewport || !isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileViewport, isOpen]);

  // Sinkronkan kategori aktif dengan sidebar & InfoModal
  useEffect(() => {
    ctx?.setHeaderActiveCategory?.(String(effectiveActiveId));
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("aio_header_category_changed", {
          detail: String(effectiveActiveId),
        }),
      );
    }
  }, [ctx, activeId, effectiveActiveId]);

  // Dukungan sinkronisasi jika kategori dipilih dari sidebar
  useEffect(() => {
    const handleSelectCategory = (e: any) => {
      const targetId = e.detail;
      if (targetId) {
        const found = items.find(
          (it) =>
            String(it.id).toLowerCase() === String(targetId).toLowerCase() ||
            it.label.toLowerCase() === String(targetId).toLowerCase(),
        );
        if (found) {
          onSelect(found.id);
        } else if (
          String(targetId).toLowerCase() === "all" ||
          String(targetId).toLowerCase() === "semua"
        ) {
          const allItem = items.find(
            (it) =>
              String(it.id).toLowerCase() === "all" ||
              it.label.toLowerCase() === "semua",
          );
          if (allItem) onSelect(allItem.id);
        }
      }
    };
    window.addEventListener("aio_select_header_category", handleSelectCategory);
    return () =>
      window.removeEventListener(
        "aio_select_header_category",
        handleSelectCategory,
      );
  }, [items, onSelect]);

  const handleMobileToggle = useCallback(() => {
    if (!canExpand) return;
    setIsOpen((prev) => !prev);
  }, [canExpand]);

  const handleChoose = useCallback(
    (id: T) => {
      onSelect(id);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("aio_header_category_changed", {
            detail: String(id),
          }),
        );
      }
      setIsOpen(false);
    },
    [onSelect],
  );

  const handleDesktopMouseEnter = useCallback(() => {
    isDesktopHoveringRef.current = true;
    clearAutoMinimizeTimer();
    if (canExpand && !manualMinimizeLockRef.current && isDesktopMinimized) {
      setIsDesktopMinimized(false);
    }
  }, [canExpand, clearAutoMinimizeTimer, isDesktopMinimized]);

  const handleDesktopMouseLeave = useCallback(() => {
    isDesktopHoveringRef.current = false;
    manualMinimizeLockRef.current = false;
    setHoveredId(null);
    if (canExpand && !isDesktopMinimized) {
      scheduleAutoMinimize();
    }
  }, [canExpand, isDesktopMinimized, scheduleAutoMinimize]);

  const handleDesktopToggleMinimize = useCallback(() => {
    if (!canExpand) return;
    clearAutoMinimizeTimer();
    setIsDesktopMinimized((prev) => {
      const next = !prev;
      manualMinimizeLockRef.current = next;
      setRaw(DESKTOP_PILLS_MINIMIZED_KEY, String(next));
      if (next) {
        setHoveredId(null);
      }
      return next;
    });
  }, [canExpand, clearAutoMinimizeTimer]);

  if (!activeItem) return null;

  // --- DESKTOP (>= 640px): Horizontal pillbar with sliding hover indicator & sideways expand ---
  if (!isMobileViewport) {
    const visibleItems =
      canExpand && isDesktopMinimized ? [activeItem] : items;

    return (
      <LayoutGroup id={`header-nav-pills-${groupId}`}>
        <div
          data-nav-pill-group="true"
          onMouseEnter={handleDesktopMouseEnter}
          onMouseLeave={handleDesktopMouseLeave}
          className="relative inline-flex items-center justify-end h-[46px] rounded-full liquid-glass-header-pill bg-white/60 dark:bg-zinc-800/60 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-xs p-1 overflow-x-auto overflow-y-visible no-scrollbar max-w-full gap-0.5"
        >
          {visibleItems.map((item) => {
            const itemKey = String(item.id);
            const isSelected = String(effectiveActiveId) === itemKey;
            const isHighlighted =
              (hoveredId ?? String(effectiveActiveId)) === itemKey;
            const ItemIcon = item.icon;

            return (
              <button
                key={itemKey}
                type="button"
                data-nav-pill-btn="true"
                data-nav-selected={isSelected ? "true" : undefined}
                data-pill-highlighted={isHighlighted ? "true" : undefined}
                onMouseEnter={() => setHoveredId(itemKey)}
                onClick={() => {
                  if (canExpand && isDesktopMinimized) {
                    manualMinimizeLockRef.current = false;
                    setIsDesktopMinimized(false);
                    setRaw(DESKTOP_PILLS_MINIMIZED_KEY, "false");
                    return;
                  }
                  handleChoose(item.id);
                }}
                title={
                  item.title ??
                  (item.count !== undefined
                    ? `${item.label} (${item.count})`
                    : item.label)
                }
                className={`relative h-[38px] px-3 rounded-full text-[13px] transition-colors cursor-pointer flex items-center justify-center gap-[8px] select-none shrink-0 z-10 ${
                  isHighlighted
                    ? "text-primary-foreground font-bold"
                    : isSelected
                      ? "text-foreground font-bold"
                      : "text-muted-foreground hover:text-foreground font-medium"
                }`}
              >
                {isHighlighted && (
                  <motion.span
                    layoutId="nav-pill"
                    data-nav-pill-indicator="true"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-full z-0 pointer-events-none bg-primary shadow-[0_1px_4px_hsl(var(--primary)/0.35)] dark:shadow-[0_1px_5px_hsl(var(--primary)/0.45)]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap leading-normal py-0.5">
                  {ItemIcon ? (
                    <ItemIcon
                      className="size-3.5 shrink-0 opacity-100"
                      strokeWidth={2}
                    />
                  ) : null}
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span
                    className={`relative z-10 text-[12px] whitespace-nowrap leading-normal py-0.5 ${
                      isHighlighted
                        ? "text-primary-foreground/90 font-bold"
                        : "text-muted-foreground font-semibold"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          {canExpand && (
            <button
              type="button"
              onClick={handleDesktopToggleMinimize}
              aria-expanded={!isDesktopMinimized}
              aria-label={
                isDesktopMinimized
                  ? "Perluas daftar kategori"
                  : "Kecilkan daftar kategori"
              }
              title={
                isDesktopMinimized
                  ? "Tampilkan semua kategori"
                  : "Kecilkan daftar kategori"
              }
              className={`relative z-10 ml-0.5 h-[38px] w-[34px] shrink-0 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                !isDesktopMinimized
                  ? "text-primary bg-primary/10 hover:bg-primary/15"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
              }`}
            >
              {isDesktopMinimized ? (
                <Maximize2 size={14} strokeWidth={2.2} />
              ) : (
                <Minimize2 size={14} strokeWidth={2.2} />
              )}
            </button>
          )}
        </div>
      </LayoutGroup>
    );
  }

  // --- MOBILE (< 640px): Compact active pill + vertical top-to-bottom floating stack ---
  const ActiveIcon = activeItem.icon;

  return (
    <>
      <div
        ref={triggerRef}
        data-nav-pill-group="true"
        className="relative inline-flex items-center justify-end h-[46px] rounded-full liquid-glass-header-pill bg-white/60 dark:bg-zinc-800/60 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-xs p-1 max-w-full"
      >
        <button
          type="button"
          data-nav-pill-btn="true"
          data-pill-highlighted="true"
          data-nav-selected="true"
          aria-expanded={canExpand ? isOpen : undefined}
          aria-haspopup={canExpand ? "listbox" : undefined}
          onClick={handleMobileToggle}
          title={
            activeItem.title ??
            (activeItem.count !== undefined
              ? `${activeItem.label} (${activeItem.count})`
              : activeItem.label)
          }
          className="relative h-[38px] px-3 rounded-full text-[13px] font-bold cursor-pointer flex items-center justify-center gap-[8px] select-none shrink-0 z-20 text-primary-foreground"
        >
          <span
            data-nav-pill-indicator="true"
            className="absolute inset-0 rounded-full z-0 pointer-events-none bg-primary shadow-[0_1px_4px_hsl(var(--primary)/0.35)] dark:shadow-[0_1px_5px_hsl(var(--primary)/0.45)]"
          />
          <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap leading-normal py-0.5">
            {ActiveIcon ? (
              <ActiveIcon className="size-3.5 shrink-0 opacity-100" strokeWidth={2} />
            ) : null}
            <span>{activeItem.label}</span>
          </span>
          {activeItem.count !== undefined && (
            <span className="relative z-10 text-[12px] whitespace-nowrap leading-normal py-0.5 text-primary-foreground/90 font-bold">
              {activeItem.count}
            </span>
          )}
        </button>

        {canExpand && (
          <button
            type="button"
            onClick={handleMobileToggle}
            aria-expanded={isOpen}
            aria-label={isOpen ? "Tutup daftar kategori" : "Buka daftar kategori"}
            title={isOpen ? "Tutup daftar kategori" : "Pilih kategori"}
            className={`relative z-10 ml-1 h-[38px] w-[34px] shrink-0 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer ${
              isOpen
                ? "text-primary bg-primary/10 hover:bg-primary/15"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
            }`}
          >
            {isOpen ? (
              <Minimize2 size={14} strokeWidth={2.2} />
            ) : (
              <Maximize2 size={14} strokeWidth={2.2} />
            )}
          </button>
        )}
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {isOpen && canExpand && anchorPos && (
              <motion.div
                key="header-category-vertical-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 z-[65] bg-white/60 dark:bg-zinc-950/60 backdrop-blur-sm"
              >
                <div
                  role="listbox"
                  aria-label="Daftar Kategori"
                  onClick={(e) => e.stopPropagation()}
                  className="fixed z-[70] flex flex-col items-end gap-[10px] overflow-y-auto no-scrollbar pb-3"
                  style={{
                    top: `${anchorPos.top}px`,
                    right: `${anchorPos.right}px`,
                    maxHeight: `${anchorPos.maxHeight}px`,
                    maxWidth: "calc(100vw - 24px)",
                  }}
                >
                  {items.map((item, idx) => {
                    const itemKey = String(item.id);
                    const isActive = String(effectiveActiveId) === itemKey;
                    const ItemIcon = item.icon;
                    return (
                      <motion.button
                        key={itemKey}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        initial={{ opacity: 0, y: -6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.96 }}
                        transition={{
                          duration: 0.16,
                          delay: Math.min(idx * 0.018, 0.14),
                          ease: "easeOut",
                        }}
                        onClick={() => handleChoose(item.id)}
                        title={
                          item.title ??
                          (item.count !== undefined
                            ? `${item.label} (${item.count})`
                            : item.label)
                        }
                        className={`w-fit max-w-full h-[36px] px-3.5 text-xs rounded-[28px] border shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer select-none shrink-0 ${
                          isActive
                            ? "bg-primary border-primary text-primary-foreground font-semibold shadow-[0_4px_14px_-2px_hsl(var(--primary)/0.45)]"
                            : "bg-card/95 border-border text-foreground hover:border-primary/60 hover:text-primary font-medium"
                        }`}
                      >
                        {ItemIcon ? (
                          <ItemIcon
                            className="size-3.5 shrink-0"
                            strokeWidth={2}
                          />
                        ) : null}
                        <span className="truncate">{item.label}</span>
                        {item.count !== undefined && (
                          <span
                            className={`text-[11px] shrink-0 ${
                              isActive
                                ? "text-primary-foreground/85 font-semibold"
                                : "text-muted-foreground"
                            }`}
                          >
                            {item.count}
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
