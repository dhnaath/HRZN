import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const LEAVE_IDLE_MS = 1800;
const CLICK_IDLE_MS = 4500;

// Exact same spring physics as the bottom dock (app-dock.tsx) for unified tactile feel
const pillSpring = {
  type: "spring" as const,
  stiffness: 350,
  damping: 26,
  mass: 0.8,
};

const barSpring = {
  type: "spring" as const,
  stiffness: 380,
  damping: 28,
  mass: 0.7,
};

const COLLAPSED_STACK_WIDTH = 16;
const COLLAPSED_SINGLE_WIDTH = 14;

interface CollapsibleHeaderGroupProps {
  side: "left" | "right";
  /** Keep the 2-icon dot pill expanded (e.g., while its sidebar is open) */
  forceShortExpanded?: boolean;
  /** Keep the 3-icon bar pill expanded (e.g., while info/settings panel is open) */
  forceLongExpanded?: boolean;
  /** Optional data-* attribute forwarded to the outer container */
  dataAttr?: Record<string, string>;
  /** 2-icon pill (Sidebar Kiri + Home / Bintang + Sidebar Kanan) — morphs 1:1 from the dot */
  shortPill: React.ReactNode;
  /** 3-icon pill (Undo/Refresh/Redo / Info/Sortir/Setting) — morphs 1:1 from the vertical bar */
  longPill: React.ReactNode;
}

/**
 * CollapsibleHeaderGroup
 *
 * When minimized, both indicators stand vertically stacked (`•` above vertical `┃`)
 * at the very outer left/right edges of the header row—before the icons/windows switcher
 * on the left and after the category pillbar on the right.
 */
export function CollapsibleHeaderGroup({
  side,
  forceShortExpanded = false,
  forceLongExpanded = false,
  dataAttr,
  shortPill,
  longPill,
}: CollapsibleHeaderGroupProps) {
  const [isShortExpanded, setIsShortExpanded] = useState<boolean>(forceShortExpanded);
  const [isLongExpanded, setIsLongExpanded] = useState<boolean>(forceLongExpanded);
  const [shortExpandedWidth, setShortExpandedWidth] = useState<number>(88);
  const [longExpandedWidth, setLongExpandedWidth] = useState<number>(132);

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(max-width: 640px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 640px)");
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const groupRef = useRef<HTMLDivElement | null>(null);
  const shortContentRef = useRef<HTMLDivElement | null>(null);
  const longContentRef = useRef<HTMLDivElement | null>(null);

  const shortHoverRef = useRef(false);
  const longHoverRef = useRef(false);
  const forceShortRef = useRef(forceShortExpanded);
  const forceLongRef = useRef(forceLongExpanded);
  forceShortRef.current = forceShortExpanded;
  forceLongRef.current = forceLongExpanded;

  const shortTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearShortTimer = useCallback(() => {
    if (shortTimerRef.current) {
      clearTimeout(shortTimerRef.current);
      shortTimerRef.current = null;
    }
  }, []);

  const clearLongTimer = useCallback(() => {
    if (longTimerRef.current) {
      clearTimeout(longTimerRef.current);
      longTimerRef.current = null;
    }
  }, []);

  const scheduleShortCollapse = useCallback(
    (delayMs: number) => {
      clearShortTimer();
      if (shortHoverRef.current || forceShortRef.current) return;
      shortTimerRef.current = setTimeout(() => {
        if (!shortHoverRef.current && !forceShortRef.current) {
          setIsShortExpanded(false);
        }
      }, delayMs);
    },
    [clearShortTimer]
  );

  const scheduleLongCollapse = useCallback(
    (delayMs: number) => {
      clearLongTimer();
      if (longHoverRef.current || forceLongRef.current) return;
      longTimerRef.current = setTimeout(() => {
        if (!longHoverRef.current && !forceLongRef.current) {
          setIsLongExpanded(false);
        }
      }, delayMs);
    },
    [clearLongTimer]
  );

  useLayoutEffect(() => {
    const measureEl = (
      el: HTMLDivElement | null,
      setter: React.Dispatch<React.SetStateAction<number>>
    ) => {
      if (!el) return undefined;
      const measure = () => {
        const w = Math.ceil(el.offsetWidth);
        if (w > 0) setter(w);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      return () => observer.disconnect();
    };

    const cleanShort = measureEl(shortContentRef.current, setShortExpandedWidth);
    const cleanLong = measureEl(longContentRef.current, setLongExpandedWidth);
    return () => {
      cleanShort?.();
      cleanLong?.();
    };
  }, [shortPill, longPill]);

  useEffect(() => {
    if (forceShortExpanded) {
      clearShortTimer();
      setIsShortExpanded(true);
    } else if (!shortHoverRef.current) {
      scheduleShortCollapse(LEAVE_IDLE_MS);
    }
  }, [forceShortExpanded, clearShortTimer, scheduleShortCollapse]);

  useEffect(() => {
    if (forceLongExpanded) {
      clearLongTimer();
      setIsLongExpanded(true);
    } else if (!longHoverRef.current) {
      scheduleLongCollapse(LEAVE_IDLE_MS);
    }
  }, [forceLongExpanded, clearLongTimer, scheduleLongCollapse]);

  useEffect(() => {
    return () => {
      clearShortTimer();
      clearLongTimer();
    };
  }, [clearShortTimer, clearLongTimer]);

  // Collapse on outside pointer interaction when opened via click/touch
  useEffect(() => {
    if ((!isShortExpanded && !isLongExpanded) || (forceShortExpanded && forceLongExpanded)) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (groupRef.current && !groupRef.current.contains(event.target as Node)) {
        shortHoverRef.current = false;
        longHoverRef.current = false;
        if (!forceShortRef.current) {
          clearShortTimer();
          setIsShortExpanded(false);
        }
        if (!forceLongRef.current) {
          clearLongTimer();
          setIsLongExpanded(false);
        }
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [
    isShortExpanded,
    isLongExpanded,
    forceShortExpanded,
    forceLongExpanded,
    clearShortTimer,
    clearLongTimer,
  ]);

  const handleShortEnter = () => {
    shortHoverRef.current = true;
    clearShortTimer();
    setIsShortExpanded(true);
  };

  const handleShortLeave = () => {
    shortHoverRef.current = false;
    if (forceShortRef.current) return;
    scheduleShortCollapse(LEAVE_IDLE_MS);
  };

  const handleShortClick = () => {
    clearShortTimer();
    setIsShortExpanded(true);
    if (!shortHoverRef.current && !forceShortRef.current) {
      scheduleShortCollapse(CLICK_IDLE_MS);
    }
  };

  const handleLongEnter = () => {
    longHoverRef.current = true;
    clearLongTimer();
    setIsLongExpanded(true);
  };

  const handleLongLeave = () => {
    longHoverRef.current = false;
    if (forceLongRef.current) return;
    scheduleLongCollapse(LEAVE_IDLE_MS);
  };

  const handleLongClick = () => {
    clearLongTimer();
    setIsLongExpanded(true);
    if (!longHoverRef.current && !forceLongRef.current) {
      scheduleLongCollapse(CLICK_IDLE_MS);
    }
  };

  const anyExpanded = isShortExpanded || isLongExpanded;
  const isLeftAnchored = side === "left";

  const shortAriaLabel = isLeftAnchored
    ? "Buka navigasi sidebar kiri dan beranda"
    : "Buka bintang dan sidebar kanan";
  const shortTitle = isLeftAnchored ? "Sidebar Kiri & Home" : "Bintang & Sidebar Kanan";
  const longAriaLabel = isLeftAnchored
    ? "Buka kontrol mundur, muat ulang, dan maju"
    : "Buka kontrol info, sortir, dan pengaturan";
  const longTitle = isLeftAnchored ? "Undo, Refresh & Redo" : "Info, Sortir & Pengaturan";

  // Desktop inline width when any pill is expanded; collapses down to compact 16px vertical stack
  const expandedInlineWidth =
    (isShortExpanded ? shortExpandedWidth : COLLAPSED_SINGLE_WIDTH) +
    8 +
    (isLongExpanded ? longExpandedWidth : COLLAPSED_SINGLE_WIDTH);

  const renderShortSlot = () => (
    <motion.div
      initial={false}
      animate={{ width: isShortExpanded ? shortExpandedWidth : COLLAPSED_SINGLE_WIDTH }}
      transition={pillSpring}
      onMouseEnter={handleShortEnter}
      onMouseLeave={handleShortLeave}
      className="relative pointer-events-auto flex items-center h-[46px] shrink-0 overflow-visible"
    >
      <motion.div
        ref={shortContentRef}
        initial={false}
        animate={
          isShortExpanded
            ? { y: 0, opacity: 1, scale: 1, pointerEvents: "auto" as const }
            : { y: -22, opacity: 0, scale: 0.88, pointerEvents: "none" as const }
        }
        transition={pillSpring}
        aria-hidden={!isShortExpanded}
        style={{
          transformOrigin: isLeftAnchored ? "left center" : "right center",
        }}
        className={`absolute top-0 bottom-0 ${isLeftAnchored ? "left-0" : "right-0"} w-max flex items-center shrink-0`}
      >
        {shortPill}
      </motion.div>

      <motion.button
        type="button"
        initial={false}
        animate={
          isShortExpanded
            ? { y: -12, opacity: 0, scale: 0.5, pointerEvents: "none" as const }
            : { y: 0, opacity: 1, scale: 1, pointerEvents: "auto" as const }
        }
        transition={barSpring}
        onClick={handleShortClick}
        onTouchStart={handleShortClick}
        tabIndex={isShortExpanded ? -1 : 0}
        title={shortTitle}
        aria-label={shortAriaLabel}
        aria-expanded={isShortExpanded}
        className="group absolute inset-0 inline-flex items-center justify-center h-[46px] rounded-full cursor-pointer shrink-0"
      >
        <span
          className="block w-[4px] h-[4px] rounded-full bg-muted-foreground backdrop-blur-md shadow-xs ring-1 ring-black/5 dark:ring-white/10 transition-all duration-300 ease-out group-hover:w-[5px] group-hover:h-[5px] group-hover:bg-foreground group-hover:shadow-[0_0_14px_rgba(0,0,0,0.22)] dark:group-hover:shadow-[0_0_14px_rgba(255,255,255,0.45)] shrink-0"
          aria-hidden="true"
        />
      </motion.button>
    </motion.div>
  );

  const renderLongSlot = () => (
    <motion.div
      initial={false}
      animate={{ width: isLongExpanded ? longExpandedWidth : COLLAPSED_SINGLE_WIDTH }}
      transition={pillSpring}
      onMouseEnter={handleLongEnter}
      onMouseLeave={handleLongLeave}
      className="relative pointer-events-auto flex items-center h-[46px] shrink-0 overflow-visible"
    >
      <motion.div
        ref={longContentRef}
        initial={false}
        animate={
          isLongExpanded
            ? { y: 0, opacity: 1, scale: 1, pointerEvents: "auto" as const }
            : { y: -22, opacity: 0, scale: 0.88, pointerEvents: "none" as const }
        }
        transition={pillSpring}
        aria-hidden={!isLongExpanded}
        style={{
          transformOrigin: isLeftAnchored ? "left center" : "right center",
        }}
        className={`absolute top-0 bottom-0 ${isLeftAnchored ? "left-0" : "right-0"} w-max flex items-center shrink-0`}
      >
        {longPill}
      </motion.div>

      <motion.button
        type="button"
        initial={false}
        animate={
          isLongExpanded
            ? { y: -12, opacity: 0, scaleX: 0.5, scaleY: 0.5, pointerEvents: "none" as const }
            : { y: 0, opacity: 1, scaleX: 1, scaleY: 1, pointerEvents: "auto" as const }
        }
        transition={barSpring}
        onClick={handleLongClick}
        onTouchStart={handleLongClick}
        tabIndex={isLongExpanded ? -1 : 0}
        title={longTitle}
        aria-label={longAriaLabel}
        aria-expanded={isLongExpanded}
        className="group absolute inset-0 inline-flex items-center justify-center h-[46px] rounded-full cursor-pointer shrink-0"
      >
        <span
          className="block w-[4px] h-[22px] rounded-full bg-muted-foreground backdrop-blur-md shadow-xs ring-1 ring-black/5 dark:ring-white/10 transition-all duration-300 ease-out group-hover:w-[5px] group-hover:h-[26px] group-hover:bg-foreground group-hover:shadow-[0_0_14px_rgba(0,0,0,0.22)] dark:group-hover:shadow-[0_0_14px_rgba(255,255,255,0.45)] shrink-0"
          aria-hidden="true"
        />
      </motion.button>
    </motion.div>
  );

  return (
    <motion.div
      ref={groupRef}
      {...dataAttr}
      initial={false}
      animate={{
        width:
          !isMobileViewport && anyExpanded
            ? expandedInlineWidth
            : COLLAPSED_STACK_WIDTH,
      }}
      transition={pillSpring}
      className={`pointer-events-auto relative flex items-center h-[46px] shrink-0 overflow-visible ${
        anyExpanded ? "z-40" : "z-20"
      }`}
    >
      {/* Collapsed Upright Standing Stack (`•` over vertical `┃`) */}
      <motion.div
        initial={false}
        animate={
          anyExpanded
            ? { opacity: 0, scale: 0.7, pointerEvents: "none" as const }
            : { opacity: 1, scale: 1, pointerEvents: "auto" as const }
        }
        transition={barSpring}
        aria-hidden={anyExpanded}
        className={`absolute inset-y-0 ${isLeftAnchored ? "left-0" : "right-0"} w-[16px] flex flex-col items-center justify-center gap-[4px]`}
      >
        <button
          type="button"
          onMouseEnter={handleShortEnter}
          onClick={handleShortClick}
          onTouchStart={handleShortClick}
          tabIndex={anyExpanded ? -1 : 0}
          title={shortTitle}
          aria-label={shortAriaLabel}
          aria-expanded={isShortExpanded}
          className="group w-[16px] h-[12px] inline-flex items-center justify-center rounded-full cursor-pointer shrink-0"
        >
          <span
            className="block w-[4px] h-[4px] rounded-full bg-muted-foreground backdrop-blur-md shadow-xs ring-1 ring-black/5 dark:ring-white/10 transition-all duration-300 ease-out group-hover:w-[5px] group-hover:h-[5px] group-hover:bg-foreground group-hover:shadow-[0_0_14px_rgba(0,0,0,0.22)] dark:group-hover:shadow-[0_0_14px_rgba(255,255,255,0.45)] shrink-0"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onMouseEnter={handleLongEnter}
          onClick={handleLongClick}
          onTouchStart={handleLongClick}
          tabIndex={anyExpanded ? -1 : 0}
          title={longTitle}
          aria-label={longAriaLabel}
          aria-expanded={isLongExpanded}
          className="group w-[16px] h-[24px] inline-flex items-center justify-center rounded-full cursor-pointer shrink-0"
        >
          <span
            className="block w-[4px] h-[20px] rounded-full bg-muted-foreground backdrop-blur-md shadow-xs ring-1 ring-black/5 dark:ring-white/10 transition-all duration-300 ease-out group-hover:w-[5px] group-hover:h-[23px] group-hover:bg-foreground group-hover:shadow-[0_0_14px_rgba(0,0,0,0.22)] dark:group-hover:shadow-[0_0_14px_rgba(255,255,255,0.45)] shrink-0"
            aria-hidden="true"
          />
        </button>
      </motion.div>

      {/* Expanded Row (inline on desktop, floating over outer edge on mobile so center pills never wrap) */}
      <div
        className={`absolute top-0 bottom-0 ${isLeftAnchored ? "left-0" : "right-0"} flex items-center gap-2 h-[46px] ${
          anyExpanded ? "pointer-events-auto" : "pointer-events-none"
        }`}
        style={{
          visibility: anyExpanded ? "visible" : "hidden",
        }}
      >
        {isLeftAnchored ? (
          <>
            {renderShortSlot()}
            {renderLongSlot()}
          </>
        ) : (
          <>
            {renderLongSlot()}
            {renderShortSlot()}
          </>
        )}
      </div>
    </motion.div>
  );
}
