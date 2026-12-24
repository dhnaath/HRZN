import React, { createContext, useContext } from "react";
import { create } from "zustand";
import { getRaw, setRaw } from "@/core/rawStorage";
import { SUB_COMPONENT_KEYS, type SubComponentKey } from "@/core/unifiedTaxonomy";

export type LauncherViewMode = "icons" | "apps";

export interface LauncherBookTocItem {
  title: string;
  to: string;
  desc?: string;
  inverted?: boolean;
}

export interface LauncherIconBookData {
  title: string;
  subtitle?: string;
  shortDesc?: string;
  to: string;
  icon: React.ComponentType<{
    className?: string;
    size?: number;
    strokeWidth?: number;
  }>;
  customImageSrc?: string | null;
  iconBg: {
    className: string;
    style?: React.CSSProperties;
  };
  components: Record<SubComponentKey, LauncherBookTocItem[]>;
}

const STORAGE_KEY = "aio_launcher_view_mode";

function readInitialViewMode(): LauncherViewMode {
  try {
    const saved = getRaw(STORAGE_KEY);
    if (saved === "icons" || saved === "apps") {
      return saved;
    }
  } catch {}
  return "apps";
}

function normalizeToSubComponentKey(raw?: string | null): SubComponentKey {
  const normalized = (raw || "").trim().toLowerCase();
  switch (normalized) {
    case "dashboard":
    case "dashboards":
      return "dashboards";
    case "feature":
    case "features":
      return "features";
    case "tool":
    case "tools":
      return "tools";
    case "workflow":
    case "workflows":
      return "workflows";
    case "automation":
    case "automations":
      return "automations";
    case "analytic":
    case "analytics":
      return "analytics";
    case "template":
    case "templates":
      return "templates";
    case "record":
    case "records":
      return "records";
    case "guide":
    case "guides":
      return "guides";
    case "setting":
    case "settings":
      return "settings";
    default:
      return "features";
  }
}

export function buildLauncherBookComponents(input: {
  categoryGroups?: Array<{
    name: string;
    items: Array<{
      title: string;
      to: string;
      desc?: string;
      inverted?: boolean;
    }>;
  }>;
  features?: Array<{
    title: string;
    to: string;
    desc?: string;
    inverted?: boolean;
  }>;
  tools?: Array<{
    title: string;
    to: string;
    desc?: string;
    inverted?: boolean;
  }>;
  featureLabel?: string;
  fallbackTo?: string;
}): Record<SubComponentKey, LauncherBookTocItem[]> {
  const buckets = {} as Record<SubComponentKey, LauncherBookTocItem[]>;
  for (const key of SUB_COMPONENT_KEYS) {
    buckets[key] = [];
  }

  const pushUnique = (
    key: SubComponentKey,
    item: { title: string; to: string; desc?: string; inverted?: boolean },
  ) => {
    const title = (item.title || "").trim();
    const resolvedTo = item.inverted ? "" : item.to || input.fallbackTo || "";
    if (!title || !resolvedTo) return;
    const list = buckets[key];
    if (list.some((existing) => existing.title.toLowerCase() === title.toLowerCase())) {
      return;
    }
    list.push({
      title,
      to: resolvedTo,
      desc: item.desc,
    });
  };

  if (input.categoryGroups && input.categoryGroups.length > 0) {
    for (const group of input.categoryGroups) {
      const key = normalizeToSubComponentKey(group.name);
      for (const item of group.items) {
        pushUnique(key, item);
      }
    }
  } else {
    if (input.features && input.features.length > 0) {
      const key = normalizeToSubComponentKey(input.featureLabel || "features");
      for (const item of input.features) {
        pushUnique(key, item);
      }
    }
    if (input.tools && input.tools.length > 0) {
      for (const item of input.tools) {
        pushUnique("tools", item);
      }
    }
  }

  return buckets;
}

export const ICON_BOOK_HISTORY_KEY = "__aioIconBookKey";
export const LAUNCHER_SLIDE_HISTORY_KEY = "__aioLauncherSlideIdx";

const bookHistoryCache = new Map<string, LauncherIconBookData>();

function getIconBookKey(book: LauncherIconBookData): string {
  return `${book.title}::${book.to}`;
}

function clearIconBookHistoryMarker(): void {
  if (typeof window === "undefined") return;
  const state = window.history.state;
  if (state && typeof state === "object" && state[ICON_BOOK_HISTORY_KEY]) {
    try {
      const nextState = { ...state };
      delete nextState[ICON_BOOK_HISTORY_KEY];
      window.history.replaceState(nextState, "");
    } catch {}
  }
}

interface LauncherViewModeState {
  viewMode: LauncherViewMode;
  activeIconBook: LauncherIconBookData | null;
  setViewMode: (mode: LauncherViewMode) => void;
  toggleViewMode: () => void;
  openIconBook: (book: LauncherIconBookData) => void;
  restoreIconBookByKey: (bookKey: string | null | undefined) => void;
  closeIconBook: (options?: { syncHistory?: boolean }) => void;
}

export const useLauncherViewMode = create<LauncherViewModeState>((set, get) => ({
  viewMode: readInitialViewMode(),
  activeIconBook: null,
  setViewMode: (mode) => {
    try {
      setRaw(STORAGE_KEY, mode);
    } catch {}
    clearIconBookHistoryMarker();
    set({
      viewMode: mode,
      activeIconBook: null,
    });
  },
  toggleViewMode: () => {
    const next: LauncherViewMode = get().viewMode === "icons" ? "apps" : "icons";
    try {
      setRaw(STORAGE_KEY, next);
    } catch {}
    if (next === "apps") {
      clearIconBookHistoryMarker();
    }
    set({
      viewMode: next,
      activeIconBook: next === "apps" ? null : get().activeIconBook,
    });
  },
  openIconBook: (book) => {
    const bookKey = getIconBookKey(book);
    bookHistoryCache.set(bookKey, book);
    if (typeof window !== "undefined") {
      try {
        const baseState =
          window.history.state && typeof window.history.state === "object"
            ? { ...window.history.state }
            : {};
        if (baseState[ICON_BOOK_HISTORY_KEY]) {
          window.history.replaceState(
            { ...baseState, [ICON_BOOK_HISTORY_KEY]: bookKey },
            "",
          );
        } else {
          window.history.pushState(
            { ...baseState, [ICON_BOOK_HISTORY_KEY]: bookKey },
            "",
          );
        }
      } catch {}
    }
    set({ activeIconBook: book });
  },
  restoreIconBookByKey: (bookKey) => {
    if (bookKey && bookHistoryCache.has(bookKey)) {
      set({ activeIconBook: bookHistoryCache.get(bookKey)! });
      return;
    }
    clearIconBookHistoryMarker();
    set({ activeIconBook: null });
  },
  closeIconBook: (options) => {
    if (
      options?.syncHistory &&
      typeof window !== "undefined" &&
      window.location.pathname === "/" &&
      window.history.state?.[ICON_BOOK_HISTORY_KEY]
    ) {
      window.history.back();
      return;
    }
    clearIconBookHistoryMarker();
    set({ activeIconBook: null });
  },
}));

/**
 * Shared click handler for navigation links pointing to "/" (Launcher root).
 * Prevents redundant "/" history entries when already on "/" with Layer 2 open.
 */
export function handleLauncherRootLinkClick(e: React.MouseEvent): void {
  const state = useLauncherViewMode.getState();
  if (!state.activeIconBook) return;
  if (typeof window !== "undefined" && window.location.pathname === "/") {
    e.preventDefault();
    state.closeIconBook({ syncHistory: true });
  } else {
    state.closeIconBook();
  }
}

const LauncherBookHostContext = createContext<boolean>(false);

export const LauncherBookHostProvider = LauncherBookHostContext.Provider;

export function useIsLauncherBookHost(): boolean {
  return useContext(LauncherBookHostContext);
}
