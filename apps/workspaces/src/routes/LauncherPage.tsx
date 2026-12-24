import { IS_MRDN, PRODUCT_NAME, MRDN_ORIGIN, HRZN_ORIGIN, MRDN_NATIVE_URL } from "@/core/product";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoHeight from "embla-carousel-auto-height";
import { AppShell } from "@/app/app-shell";
import { ShellHeaderActiveProvider, ShellHeaderLeft } from "@/app/shell-header";
import { WORKSPACE_PAGES, type WorkspacePageDef } from "@/config/workspacePages";
import {
  getUnifiedWorkspaces,
  getUnifiedWorkspaceById,
} from "@/core/unifiedTaxonomy";
import { getRaw, setRaw } from "@/core/rawStorage";
import { useDockStore } from "@/hooks/useDockState";
import { useFavorites } from "@/hooks/useFavorites";
import {
  ICON_BOOK_HISTORY_KEY,
  LAUNCHER_SLIDE_HISTORY_KEY,
  LauncherBookHostProvider,
  useLauncherViewMode,
} from "@/hooks/useLauncherViewMode";
import { LauncherViewModePill } from "@/components/common/LauncherViewModePill";
import { LauncherBookTocPage } from "@/components/common/LauncherBookTocPage";
import {
  getLastLauncherPage,
  setLastLauncherPage,
} from "@/utils/launcherCategoryMapper";
import { lazyNamed } from "@/core/lazyRoute";
import { ModeSectionView, getGradient } from "@/features/launcher/ModeSectionView";
import { AnimatePresence, motion } from "framer-motion";

const ValueTreatedSection = lazyNamed(
  () => import("@/features/launcher/ValueTreatedSection"),
  "ValueTreatedSection",
);
const FinancialWealthSection = lazyNamed(
  () => import("@/features/launcher/FinancialWealthSection"),
  "FinancialWealthSection",
);
const BusinessOperationsCustomersPage = lazyNamed(
  () => import("@/features/business-operations/BusinessOperationsCustomersPage"),
  "BusinessOperationsCustomersPage",
);
const WorkProductivityPage = lazyNamed(
  () => import("@/features/work-productivity/WorkProductivityPage"),
  "WorkProductivityPage",
);
const CreativeWorkspaceMediaPage = lazyNamed(
  () => import("@/features/creative-workspace/CreativeWorkspaceMediaPage"),
  "CreativeWorkspaceMediaPage",
);
const ResearchFrameworksPage = lazyNamed(
  () => import("@/features/research-frameworks/ResearchFrameworksPage"),
  "ResearchFrameworksPage",
);
const IslamicPrinciplesShariaValuesPage = lazyNamed(
  () => import("@/features/syariah/IslamicPrinciplesShariaValuesPage"),
  "IslamicPrinciplesShariaValuesPage",
);
const PersonalLifePage = lazyNamed(
  () => import("@/features/personal-life/PersonalLifePage"),
  "PersonalLifePage",
);
const PublicRelationsPolicyAffairsPage = lazyNamed(
  () => import("@/features/public-affairs/PublicRelationsPolicyAffairsPage"),
  "PublicRelationsPolicyAffairsPage",
);
const ContactDirectoryNetworksPage = lazyNamed(
  () => import("@/features/social-networks/ContactDirectoryNetworksPage"),
  "ContactDirectoryNetworksPage",
);
const PhaseSidePage = lazyNamed(
  () => import("@/features/phase-side/PhaseSidePage"),
  "PhaseSidePage",
);
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

const SWITCHER_EXTRA_DELAY_MS = 2000;
const SEARCH_LETTERS = ["S", "e", "a", "r", "c", "h"] as const;

function resolveWorkspaceIndexFromInput(raw?: string | null): number {
  if (!raw) return -1;
  const normalized = raw.trim().toLowerCase();
  return WORKSPACE_PAGES.findIndex(
    (w) =>
      w.id.toLowerCase() === normalized ||
      w.modeId.toLowerCase() === normalized,
  );
}

const VALUE_TREATED_ALIASES = new Set([
  "valuetreated",
  "value-treated",
  "value_treated",
  "disiplin",
  "applied-value-framework",
  "applied-value",
  "applied_value_framework",
  "applied",
]);

function isValueTreatedAlias(raw?: string | null): boolean {
  if (IS_MRDN || !raw) return false;
  return VALUE_TREATED_ALIASES.has(raw.trim().toLowerCase());
}

function getInitialSlideState(): {
  initialIdx: number;
  isValueTreated: boolean;
} {
  if (typeof window !== "undefined") {
    try {
      const params = new URLSearchParams(window.location.search);
      const rawParam =
        params.get("page") ||
        params.get("mode") ||
        params.get("tab") ||
        params.get("workspace");
      if (rawParam) {
        if (isValueTreatedAlias(rawParam)) {
          return { initialIdx: 0, isValueTreated: true };
        }
        const paramIdx = resolveWorkspaceIndexFromInput(rawParam);
        if (paramIdx >= 0) {
          return { initialIdx: paramIdx, isValueTreated: false };
        }
      }

      const historySlideIdx = window.history.state?.[LAUNCHER_SLIDE_HISTORY_KEY];
      if (
        typeof historySlideIdx === "number" &&
        Number.isInteger(historySlideIdx) &&
        historySlideIdx >= 0 &&
        historySlideIdx < WORKSPACE_PAGES.length
      ) {
        return { initialIdx: historySlideIdx, isValueTreated: false };
      }
    } catch {}
  }

  const rawMode =
    getRaw("aio_active_mode") || getRaw("client_os_active_mode");
  const modeIdx = resolveWorkspaceIndexFromInput(rawMode);
  if (modeIdx >= 0) {
    return { initialIdx: modeIdx, isValueTreated: false };
  }

  const lastIdx = getLastLauncherPage(WORKSPACE_PAGES.length);
  return {
    initialIdx: lastIdx >= 0 && lastIdx < WORKSPACE_PAGES.length ? lastIdx : 0,
    isValueTreated: false,
  };
}

export function LauncherPage() {
  const [{ initialIdx, isValueTreated: initialValueTreated }] = useState(
    getInitialSlideState,
  );
  const [activeIndex, setActiveIndex] = useState<number>(initialIdx);
  const [mountedSlides, setMountedSlides] = useState<Set<number>>(() => {
    const total = WORKSPACE_PAGES.length || 1;
    return new Set([
      initialIdx,
      (initialIdx + 1) % total,
      (initialIdx - 1 + total) % total,
    ]);
  });
  const [showValueTreated, setShowValueTreated] = useState<boolean>(
    initialValueTreated,
  );

  useEffect(() => {
    const total = WORKSPACE_PAGES.length || 1;
    const prevIdx = (activeIndex - 1 + total) % total;
    const nextIdx = (activeIndex + 1) % total;
    setMountedSlides((prev) => {
      if (prev.has(activeIndex) && prev.has(prevIdx) && prev.has(nextIdx)) {
        return prev;
      }
      const next = new Set(prev);
      next.add(activeIndex);
      next.add(prevIdx);
      next.add(nextIdx);
      return next;
    });
  }, [activeIndex]);
  const { favorites, toggleFavorite } = useFavorites();
  const isDockMinimized = useDockStore((s) => s.isMinimized);
  const sidebarShift = useDockStore((s) => s.sidebarShift);
  const launcherViewMode = useLauncherViewMode((s) => s.viewMode);
  const activeIconBook = useLauncherViewMode((s) => s.activeIconBook);
  const closeIconBook = useLauncherViewMode((s) => s.closeIconBook);
  const restoreIconBookByKey = useLauncherViewMode((s) => s.restoreIconBookByKey);
  const [isSwitcherMinimized, setIsSwitcherMinimized] = useState(false);

  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeIndexRef = useRef<number>(activeIndex);
  activeIndexRef.current = activeIndex;
  const wheelCooldownRef = useRef<number>(0);
  const isSyncingFromEventRef = useRef<boolean>(false);
  const switcherTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoveringSwitcherRef = useRef<boolean>(false);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      startIndex: initialIdx,
      align: "start",
      loop: true,
      skipSnaps: false,
      dragThreshold: 12,
    },
    [AutoHeight()],
  );

  const activeWorkspace = useMemo(() => {
    return WORKSPACE_PAGES[activeIndex] || WORKSPACE_PAGES[0];
  }, [activeIndex]);

  const activeUnifiedWorkspace = useMemo(
    () => getUnifiedWorkspaceById(activeWorkspace.id),
    [activeWorkspace.id],
  );

  const unifiedWorkspacesMap = useMemo(() => {
    return new Map(getUnifiedWorkspaces().map((ws) => [ws.id, ws]));
  }, []);

  const tagHistorySlideIndex = useCallback((idx: number) => {
    if (typeof window === "undefined" || window.location.pathname !== "/") return;
    try {
      const baseState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      if (baseState[LAUNCHER_SLIDE_HISTORY_KEY] !== idx) {
        window.history.replaceState(
          { ...baseState, [LAUNCHER_SLIDE_HISTORY_KEY]: idx },
          "",
        );
      }
    } catch {}
  }, []);

  const syncWorkspaceState = useCallback(
    (idx: number, broadcast = true) => {
      const ws = WORKSPACE_PAGES[idx];
      if (!ws) return;
      setLastLauncherPage(idx);
      setRaw("aio_active_mode", ws.modeId);
      setRaw("client_os_active_mode", ws.modeId);
      tagHistorySlideIndex(idx);
      if (broadcast && typeof window !== "undefined") {
        isSyncingFromEventRef.current = true;
        window.dispatchEvent(
          new CustomEvent("aio_launcher_page_changed", { detail: ws.id }),
        );
        window.dispatchEvent(
          new CustomEvent("aio_launcher_mode_changed", { detail: ws.modeId }),
        );
        window.dispatchEvent(new Event("aio_mode_changed"));
        setTimeout(() => {
          isSyncingFromEventRef.current = false;
        }, 0);
      }
    },
    [tagHistorySlideIndex],
  );

  // Sync Layer 2 (icon book) & current slide index with browser history entry before paint on mount
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    tagHistorySlideIndex(initialIdx);
    const bookKey = window.history.state?.[ICON_BOOK_HISTORY_KEY];
    if (typeof bookKey === "string" && bookKey) {
      restoreIconBookByKey(bookKey);
    } else if (useLauncherViewMode.getState().activeIconBook) {
      closeIconBook();
    }
  }, [closeIconBook, initialIdx, restoreIconBookByKey, tagHistorySlideIndex]);

  // Listen to Embla slide selection (swipe / drag / scrollTo)
  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      const nextIdx = emblaApi.selectedScrollSnap();
      setShowValueTreated(false);
      setActiveIndex(nextIdx);
      syncWorkspaceState(nextIdx, true);
    };

    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, syncWorkspaceState]);

  // Always synchronize Layer 1 <-> Layer 2 and origin slide on browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      if (typeof window === "undefined" || window.location.pathname !== "/") {
        return;
      }
      const state = window.history.state;
      const bookKey = state?.[ICON_BOOK_HISTORY_KEY];
      if (typeof bookKey === "string" && bookKey) {
        restoreIconBookByKey(bookKey);
        return;
      }

      if (useLauncherViewMode.getState().activeIconBook) {
        closeIconBook();
      }

      const historySlideIdx = state?.[LAUNCHER_SLIDE_HISTORY_KEY];
      const targetIdx =
        typeof historySlideIdx === "number" &&
        Number.isInteger(historySlideIdx) &&
        historySlideIdx >= 0 &&
        historySlideIdx < WORKSPACE_PAGES.length
          ? historySlideIdx
          : activeIndexRef.current;

      if (targetIdx !== activeIndexRef.current) {
        setShowValueTreated(false);
        setActiveIndex(targetIdx);
        setLastLauncherPage(targetIdx);
      }

      if (emblaApi) {
        requestAnimationFrame(() => {
          emblaApi.reInit({ startIndex: targetIdx });
          if (emblaApi.selectedScrollSnap() !== targetIdx) {
            emblaApi.scrollTo(targetIdx, true);
          }
        });
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [closeIconBook, emblaApi, restoreIconBookByKey]);

  // Keep Embla AutoHeight synchronized when active slide height changes (filter pills / card flip / move / view mode)
  useEffect(() => {
    if (!emblaApi || showValueTreated || activeIconBook) return;
    const activeEl = slideRefs.current[activeIndex];
    if (!activeEl || typeof ResizeObserver === "undefined") return;

    let timerId: ReturnType<typeof setTimeout> | null = null;
    const syncHeight = () => {
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => {
        const el = slideRefs.current[activeIndexRef.current];
        if (!el || el.offsetHeight <= 0) return;
        emblaApi.reInit({ startIndex: activeIndexRef.current });
      }, 40);
    };

    const ro = new ResizeObserver(syncHeight);
    ro.observe(activeEl);
    syncHeight();

    return () => {
      if (timerId) clearTimeout(timerId);
      ro.disconnect();
    };
  }, [emblaApi, activeIndex, showValueTreated, launcherViewMode, activeIconBook]);

  const scrollToIndex = useCallback(
    (targetIdx: number) => {
      const total = WORKSPACE_PAGES.length;
      const wrapped = ((targetIdx % total) + total) % total;
      const wasBookOpen = Boolean(useLauncherViewMode.getState().activeIconBook);
      closeIconBook();
      setShowValueTreated(false);
      setActiveIndex(wrapped);
      syncWorkspaceState(wrapped, true);
      if (emblaApi) {
        if (wasBookOpen) {
          requestAnimationFrame(() => {
            emblaApi.reInit({ startIndex: wrapped });
            emblaApi.scrollTo(wrapped, true);
          });
        } else {
          emblaApi.scrollTo(wrapped);
        }
      }
    },
    [closeIconBook, emblaApi, syncWorkspaceState],
  );

  const stepPage = useCallback(
    (delta: -1 | 1) => {
      const total = WORKSPACE_PAGES.length;
      const nextIdx = (((activeIndex + delta) % total) + total) % total;
      const wasBookOpen = Boolean(useLauncherViewMode.getState().activeIconBook);
      closeIconBook();
      setShowValueTreated(false);
      setActiveIndex(nextIdx);
      syncWorkspaceState(nextIdx, true);
      if (emblaApi) {
        if (wasBookOpen) {
          requestAnimationFrame(() => {
            emblaApi.reInit({ startIndex: nextIdx });
            emblaApi.scrollTo(nextIdx, true);
          });
        } else if (delta > 0) {
          emblaApi.scrollNext();
        } else {
          emblaApi.scrollPrev();
        }
      }
    },
    [activeIndex, closeIconBook, emblaApi, syncWorkspaceState],
  );

  const clearSwitcherTimer = useCallback(() => {
    if (switcherTimerRef.current) {
      clearTimeout(switcherTimerRef.current);
      switcherTimerRef.current = null;
    }
  }, []);

  const scheduleSwitcherMinimize = useCallback(() => {
    clearSwitcherTimer();
    if (!isDockMinimized || showValueTreated || isHoveringSwitcherRef.current) {
      return;
    }
    switcherTimerRef.current = setTimeout(() => {
      if (!isHoveringSwitcherRef.current) {
        setIsSwitcherMinimized(true);
      }
    }, SWITCHER_EXTRA_DELAY_MS);
  }, [clearSwitcherTimer, isDockMinimized, showValueTreated]);

  // Minimize switcher 2 seconds (+2s) after the bottom dock minimizes
  useEffect(() => {
    if (!isDockMinimized || showValueTreated) {
      clearSwitcherTimer();
      setIsSwitcherMinimized(false);
      return;
    }

    setIsSwitcherMinimized(false);
    scheduleSwitcherMinimize();
    return clearSwitcherTimer;
  }, [
    isDockMinimized,
    showValueTreated,
    activeIndex,
    clearSwitcherTimer,
    scheduleSwitcherMinimize,
  ]);

  // Respond to external navigation (SidebarPillarsMenu, CardMoreMenu, mode changes)
  useEffect(() => {
    const navigateToTarget = (rawTarget?: string | null) => {
      if (isSyncingFromEventRef.current || !rawTarget) return;
      const normalized = rawTarget.trim().toLowerCase();
      if (isValueTreatedAlias(normalized)) {
        closeIconBook();
        setShowValueTreated(true);
        return;
      }
      const targetIdx = resolveWorkspaceIndexFromInput(normalized);
      if (targetIdx >= 0) {
        closeIconBook();
        setShowValueTreated(false);
        setActiveIndex(targetIdx);
        setLastLauncherPage(targetIdx);
        tagHistorySlideIndex(targetIdx);
        if (emblaApi && emblaApi.selectedScrollSnap() !== targetIdx) {
          emblaApi.scrollTo(targetIdx);
        }
      }
    };

    const onNavigatePage = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      const target =
        typeof detail === "string" ? detail : detail?.id || detail?.modeId;
      navigateToTarget(target);
    };

    const onModeChanged = () => {
      if (isSyncingFromEventRef.current) return;
      const rawMode =
        getRaw("aio_active_mode") || getRaw("client_os_active_mode");
      navigateToTarget(rawMode);
    };

    window.addEventListener("aio_navigate_launcher_page", onNavigatePage);
    window.addEventListener("aio_launcher_mode_changed", onNavigatePage);
    window.addEventListener("aio_active_workspace_changed", onNavigatePage);
    window.addEventListener("aio_mode_changed", onModeChanged);

    return () => {
      window.removeEventListener("aio_navigate_launcher_page", onNavigatePage);
      window.removeEventListener("aio_launcher_mode_changed", onNavigatePage);
      window.removeEventListener("aio_active_workspace_changed", onNavigatePage);
      window.removeEventListener("aio_mode_changed", onModeChanged);
    };
  }, [closeIconBook, emblaApi, tagHistorySlideIndex]);

  // Keyboard ArrowLeft / ArrowRight navigation
  useEffect(() => {
    if (showValueTreated || activeIconBook) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.tagName === "SELECT" ||
          activeEl.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepPage(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepPage(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [stepPage, showValueTreated, activeIconBook]);

  // Trackpad two-finger horizontal wheel swipe (endless loop)
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (showValueTreated || activeIconBook || !emblaApi) return;

      // Skip if wheel originated inside a horizontally scrollable child (e.g., category pill bar)
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-nav-pill-group='true'], .overflow-x-auto")) {
        return;
      }

      if (
        Math.abs(e.deltaX) > 28 &&
        Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.4
      ) {
        const now = Date.now();
        if (now - wheelCooldownRef.current < 550) return;

        if (e.deltaX > 0) {
          wheelCooldownRef.current = now;
          stepPage(1);
        } else if (e.deltaX < 0) {
          wheelCooldownRef.current = now;
          stepPage(-1);
        }
      }
    },
    [emblaApi, stepPage, showValueTreated, activeIconBook],
  );

  const renderSlideBody = (ws: WorkspacePageDef) => {
    switch (ws.id) {
      case "financial":
        return (
          <FinancialWealthSection
            favorites={favorites}
            toggleFavorite={toggleFavorite}
            getGradient={getGradient}
          />
        );
      case "mode_business":
        return <BusinessOperationsCustomersPage isEmbedded={true} />;
      case "mode_employment":
        return <WorkProductivityPage isEmbedded={true} />;
      case "mode_creative":
        return <CreativeWorkspaceMediaPage isEmbedded={true} />;
      case "mode_research":
        return <ResearchFrameworksPage isEmbedded={true} />;
      case "mode_sharia":
        return <IslamicPrinciplesShariaValuesPage isEmbedded={true} />;
      case "mode_personal":
        return <PersonalLifePage isEmbedded={true} />;
      case "mode_public_affairs":
        return <PublicRelationsPolicyAffairsPage isEmbedded={true} />;
      case "mode_networks":
        return <ContactDirectoryNetworksPage isEmbedded={true} />;
      case "mode_phase_side":
        return <PhaseSidePage isEmbedded={true} />;
      default:
        return (
          <ModeSectionView
            modeId={ws.id}
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />
        );
    }
  };

  return (
    <AppShell
      actions={<a href={IS_MRDN ? MRDN_NATIVE_URL : MRDN_ORIGIN} className="px-3 py-1.5 rounded-full border border-border text-xs font-semibold" aria-label={IS_MRDN ? "Buka Studio Produktivitas MRDN" : "Buka MRDN"}>{IS_MRDN ? "Studio" : "MRDN"}</a>}
      title={
        activeIconBook
          ? activeIconBook.title
          : showValueTreated
            ? "Applied Value Framework"
            : activeUnifiedWorkspace?.labelEn || activeWorkspace.label
      }
      subtitle={
        activeIconBook
          ? activeIconBook.shortDesc ||
            activeIconBook.subtitle ||
            "10 Jenis Komponen Modul"
          : showValueTreated
            ? "Pusat Kurasi Nilai Terapan Komprehensif Melintasi 10 Bidang Value & 5 Jenjang SKS"
            : activeUnifiedWorkspace?.description || activeWorkspace.desc
      }
    >
      <LauncherBookHostProvider value={true}>
        <div
          className="w-full max-w-[1815px] mx-auto px-1 sm:px-6 pb-16 pt-2"
          onWheel={handleWheel}
        >
          {activeIconBook && (
            <LauncherBookTocPage
              book={activeIconBook}
              onBack={() => closeIconBook({ syncHistory: true })}
            />
          )}

          {showValueTreated ? (
            <div className={activeIconBook ? "hidden" : "space-y-4"}>
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => scrollToIndex(activeIndex)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full liquid-glass-header-pill bg-white/70 dark:bg-zinc-800/70 border border-border/60 text-xs font-medium text-foreground hover:text-primary transition-colors cursor-pointer"
                >
                  <ChevronLeft className="size-3.5" />
                  <span>
                    Kembali ke Laman Launcher ({activeIndex + 1}/
                    {WORKSPACE_PAGES.length})
                  </span>
                </button>
              </div>
              <ShellHeaderActiveProvider value={!activeIconBook}>
                <ValueTreatedSection
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                />
              </ShellHeaderActiveProvider>
            </div>
          ) : (
            <>
              {/* Horizontal Swipe / Drag Carousel across all 11 Laman */}
              <div
                ref={emblaRef}
                className={
                  activeIconBook ? "hidden" : "overflow-hidden w-full"
                }
              >
                <div className="flex items-start transition-[height] duration-300 ease-out">
                  {WORKSPACE_PAGES.map((ws, idx) => {
                    const isActiveSlide = idx === activeIndex;
                    const shouldMount = isActiveSlide || mountedSlides.has(idx);
                    return (
                      <div
                        key={ws.id}
                        ref={(el) => {
                          slideRefs.current[idx] = el;
                        }}
                        className="flex-[0_0_100%] min-w-0 w-full select-none"
                      >
                        <ShellHeaderActiveProvider
                          value={isActiveSlide && !activeIconBook}
                        >
                          <Suspense fallback={<div className="min-h-[420px]" />}>
                            {shouldMount ? (
                              renderSlideBody(ws)
                            ) : (
                              <div className="min-h-[420px]" />
                            )}
                          </Suspense>
                        </ShellHeaderActiveProvider>
                      </div>
                    );
                  })}
                </div>
              </div>

            {/* Icons / Windows Mode Pill di top-left header (sejajar dengan pillbar kategori di kanan) */}
            <ShellHeaderLeft>
              <LauncherViewModePill />
            </ShellHeaderLeft>

            {/* Slide Indicator & Page Switcher Bar positioned right above the bottom dock */}
            <div
              data-page-switcher=""
              className={`fixed z-30 right-0 flex items-center justify-center gap-2 px-3 pointer-events-none transition-[left,bottom] duration-300 ease-out max-sm:bottom-[82px] ${
                isDockMinimized ? "bottom-10" : "bottom-[92px]"
              }`}
              style={{
                left: sidebarShift ? "75px" : "0px",
              }}
            >
              <motion.div
                layout
                transition={{
                  layout: {
                    type: "spring",
                    stiffness: 360,
                    damping: 28,
                    mass: 0.75,
                  },
                }}
                onMouseEnter={() => {
                  isHoveringSwitcherRef.current = true;
                  clearSwitcherTimer();
                }}
                onMouseLeave={() => {
                  isHoveringSwitcherRef.current = false;
                  if (isDockMinimized && !isSwitcherMinimized && !showValueTreated) {
                    scheduleSwitcherMinimize();
                  }
                }}
                className="pointer-events-auto inline-flex items-center rounded-full liquid-glass-header-pill bg-white/65 dark:bg-zinc-800/65 backdrop-blur-xl border border-white/40 dark:border-white/10 shadow-xs max-w-full overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isSwitcherMinimized ? (
                    <motion.button
                      key="minimized-search"
                      type="button"
                      onClick={() =>
                        window.dispatchEvent(new CustomEvent("aio_open_search"))
                      }
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{
                        opacity: 0,
                        scale: 0.92,
                        transition: { duration: 0.14 },
                      }}
                      transition={{ duration: 0.18 }}
                      title="Pencarian (Cmd/Ctrl+K)"
                      aria-label="Search"
                      className="relative z-10 inline-flex items-center gap-2 px-4 h-9 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer select-none whitespace-nowrap"
                    >
                      <span
                        className="inline-flex items-center tracking-tight"
                        aria-hidden="true"
                      >
                        {SEARCH_LETTERS.map((char, idx) => (
                          <motion.span
                            key={`${char}-${idx}`}
                            initial={{ opacity: 0, maxWidth: 0, x: -2 }}
                            animate={{ opacity: 1, maxWidth: 16, x: 0 }}
                            transition={{
                              delay: 0.06 + idx * 0.065,
                              duration: 0.09,
                              ease: "easeOut",
                            }}
                            className="inline-block overflow-hidden"
                          >
                            {char}
                          </motion.span>
                        ))}
                        <motion.span
                          initial={{ opacity: 0.9, width: 1.5 }}
                          animate={{
                            opacity: [0.9, 0.2, 0.9, 0],
                            width: [1.5, 1.5, 1.5, 0],
                          }}
                          transition={{
                            delay: 0.04,
                            duration: 0.52,
                            times: [0, 0.4, 0.85, 1],
                            ease: "easeOut",
                          }}
                          className="inline-block h-3.5 bg-primary/80 rounded-full ml-0.5 overflow-hidden"
                        />
                      </span>
                      <motion.span
                        initial={{ opacity: 0, scale: 0.35, rotate: -25 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{
                          delay: 0.5,
                          type: "spring",
                          stiffness: 420,
                          damping: 20,
                        }}
                        className="inline-flex items-center justify-center shrink-0"
                      >
                        <Search className="size-3.5 stroke-[2.25]" />
                      </motion.span>
                    </motion.button>
                  ) : (
                    <motion.div
                      key="expanded-dots"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{
                        opacity: 0,
                        scale: 0.92,
                        transition: { duration: 0.16 },
                      }}
                      transition={{ duration: 0.2 }}
                      className="relative z-10 inline-flex items-center gap-1 sm:gap-1.5 px-2 py-1"
                    >
                      <button
                        type="button"
                        onClick={() => stepPage(-1)}
                        title={(() => {
                          const prevIdx =
                            (activeIndex - 1 + WORKSPACE_PAGES.length) %
                            WORKSPACE_PAGES.length;
                          const prevWs = WORKSPACE_PAGES[prevIdx];
                          return `Geser ke ${
                            unifiedWorkspacesMap.get(prevWs.id as any)?.labelEn ||
                            prevWs.label
                          }`;
                        })()}
                        aria-label="Halaman sebelumnya"
                        className="relative z-10 size-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer shrink-0"
                      >
                        <ChevronLeft className="size-4" />
                      </button>

                      <div
                        className="relative z-10 flex items-center gap-1.5 px-1.5 py-2 overflow-x-auto overflow-y-visible no-scrollbar"
                        role="tablist"
                        aria-label="Pilih Halaman Launcher"
                      >
                        {WORKSPACE_PAGES.map((ws, idx) => {
                          const isCurrent = idx === activeIndex;
                          const unified = unifiedWorkspacesMap.get(ws.id as any);
                          const wsLabel = unified?.labelEn || ws.label;
                          return (
                            <button
                              key={ws.id}
                              type="button"
                              role="tab"
                              aria-selected={isCurrent}
                              aria-label={wsLabel}
                              title={unified ? `${unified.code} · ${wsLabel}` : wsLabel}
                              onClick={() => scrollToIndex(idx)}
                              className={`block h-2 rounded-full transition-all duration-200 cursor-pointer shrink-0 ${
                                isCurrent
                                  ? "w-6 bg-primary shadow-2xs"
                                  : "w-2 bg-muted-foreground/35 hover:bg-muted-foreground/70"
                              }`}
                            />
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => stepPage(1)}
                        title={(() => {
                          const nextIdx =
                            (activeIndex + 1) % WORKSPACE_PAGES.length;
                          const nextWs = WORKSPACE_PAGES[nextIdx];
                          return `Geser ke ${
                            unifiedWorkspacesMap.get(nextWs.id as any)?.labelEn ||
                            nextWs.label
                          }`;
                        })()}
                        aria-label="Halaman berikutnya"
                        className="relative z-10 size-7 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer shrink-0"
                      >
                        <ChevronRight className="size-4" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
            </>
          )}
        </div>
      </LauncherBookHostProvider>
    </AppShell>
  );
}

export default LauncherPage;
