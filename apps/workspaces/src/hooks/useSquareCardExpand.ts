import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type React from "react";

const isMobileViewport = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(max-width: 639px)").matches;

/**
 * Manages launcher module card dimensions (1:1 square on desktop/tablet,
 * 1:1.4 vertical rectangle on mobile <640px) and floating full-view overlay toggle state.
 */
export function useSquareCardExpand(deps: readonly unknown[] = []) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(isMobileViewport);
  const [squareSize, setSquareSize] = useState<number | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    const mobile = isMobileViewport();
    setIsMobile((prev) => (prev === mobile ? prev : mobile));

    const cardEl = cardRef.current;
    if (cardEl && !cardEl.hasAttribute("data-launcher-icon-tile")) {
      const rectWidth = cardEl.getBoundingClientRect().width;
      const layoutWidth = cardEl.offsetWidth;
      const rawWidth = rectWidth > 0 ? rectWidth : layoutWidth;
      const heightRatio = mobile ? 1.4 : 1;
      const targetHeight = Math.round(rawWidth * heightRatio * 100) / 100;
      if (targetHeight > 0) {
        setSquareSize((prev) => (prev === targetHeight ? prev : targetHeight));
      }
    }

    const contentEl = contentRef.current;
    if (contentEl) {
      const overflowing = contentEl.scrollHeight > contentEl.clientHeight + 2;
      setIsOverflowing((prev) => (prev === overflowing ? prev : overflowing));
    }
  }, []);

  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, ...deps]);

  useEffect(() => {
    measure();
    const rafId =
      typeof requestAnimationFrame !== "undefined"
        ? requestAnimationFrame(measure)
        : null;
    const timeoutId =
      typeof window !== "undefined" ? window.setTimeout(measure, 150) : null;

    if (typeof window !== "undefined") {
      window.addEventListener("resize", measure);
    }

    if (typeof ResizeObserver === "undefined") {
      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId);
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        if (typeof window !== "undefined") {
          window.removeEventListener("resize", measure);
        }
      };
    }

    const observer = new ResizeObserver(() => {
      measure();
    });

    const cardEl = cardRef.current;
    const contentEl = contentRef.current;
    if (cardEl) observer.observe(cardEl);
    if (contentEl) {
      observer.observe(contentEl);
      if (contentEl.firstElementChild) {
        observer.observe(contentEl.firstElementChild);
      }
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", measure);
      }
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, ...deps]);

  const toggleExpand = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const closeExpand = useCallback(() => {
    setIsExpanded(false);
  }, []);

  // Lock height explicitly in pixels (1:1 square on desktop, 1:1.4 vertical
  // rectangle on mobile <640px) with pure-CSS paddingTop fallback before first measurement.
  const outerCardStyle: React.CSSProperties = squareSize
    ? {
        height: `${squareSize}px`,
        minHeight: `${squareSize}px`,
        maxHeight: `${squareSize}px`,
        aspectRatio: isMobile ? "1 / 1.4" : "1 / 1",
      }
    : {
        height: 0,
        paddingTop: isMobile ? "140%" : "100%",
      };

  const innerCardStyle: React.CSSProperties | undefined = squareSize
    ? { height: `${squareSize}px` }
    : undefined;

  return {
    isExpanded,
    setIsExpanded,
    toggleExpand,
    closeExpand,
    squareSize,
    isOverflowing,
    cardRef,
    contentRef,
    outerCardStyle,
    innerCardStyle,
  };
}
