import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getAppMetaByRoute } from "@/utils/appLookup";
import { getRaw, setRaw } from "../core/rawStorage";
import {
  LAUNCHER_PAGE_OPTIONS,
  getLauncherPageOption,
  renderFormattedLauncherPageTitle,
  syncLauncherPageBadge,
  type LauncherPageOption,
} from "@/config/launcherPageOptions";

export {
  LAUNCHER_PAGE_OPTIONS,
  getLauncherPageOption,
  renderFormattedLauncherPageTitle,
  syncLauncherPageBadge,
  type LauncherPageOption,
};

const MOVED_CARDS_STORAGE_KEY = "aio_moved_cards_v1";

export interface MovedCardFeatureSnapshot {
  title: string;
  to: string;
  desc?: string;
  inverted?: boolean;
}

export interface MovedCardCategoryGroupSnapshot {
  id: number;
  categoryNumber: number;
  name: string;
  items: MovedCardFeatureSnapshot[];
}

export interface MovedCardRecord {
  cardKey: string;
  originPageId: string;
  targetPageId: string;
  title: string;
  to: string;
  badge?: string;
  shortDesc?: string;
  gradient?: string;
  accentGradient?: string;
  icon?: any;
  features?: MovedCardFeatureSnapshot[];
  tools?: MovedCardFeatureSnapshot[];
  categoryGroups?: MovedCardCategoryGroupSnapshot[];
  movedAt: number;
}

export interface MoveCardInput {
  cardKey?: string;
  originPageId: string;
  title: string;
  to: string;
  badge?: string;
  shortDesc?: string;
  gradient?: string;
  accentGradient?: string;
  icon?: React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
  features?: MovedCardFeatureSnapshot[];
  tools?: MovedCardFeatureSnapshot[];
  categoryGroups?: MovedCardCategoryGroupSnapshot[];
}

// Session-level icon cache so exact card icons persist immediately on move
const sessionCardIconCache = new Map<
  string,
  React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>
>();

export function registerCardIcon(
  cardKey: string,
  icon?: React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>
) {
  if (cardKey && icon) {
    sessionCardIconCache.set(cardKey, icon);
  }
}

export function resolveMovedCardIcon(
  record: MovedCardRecord
): React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }> {
  const cached = sessionCardIconCache.get(record.cardKey);
  if (cached) return cached;
  return getAppMetaByRoute(record.to).icon;
}

export function makeMovedCardKey(originPageId: string, to: string, title: string): string {
  return `${originPageId}::${to.trim()}::${title.trim()}`;
}

const LauncherPageContext = createContext<string | null>(null);

export function LauncherPageProvider({
  pageId,
  children,
}: {
  pageId: string;
  children: React.ReactNode;
}) {
  return (
    <LauncherPageContext.Provider value={pageId}>
      {children}
    </LauncherPageContext.Provider>
  );
}

export function useCurrentLauncherPage(fallbackPageId?: string): string | null {
  const ctxPageId = useContext(LauncherPageContext);
  return ctxPageId ?? fallbackPageId ?? null;
}

function normalizePageId(pageId: string): string {
  if (pageId === "tools") return "mode_business";
  if (pageId === "mode_family") return "mode_personal";
  return pageId;
}

function sanitizeMovedFeatures(
  items?: MovedCardFeatureSnapshot[]
): MovedCardFeatureSnapshot[] | undefined {
  if (!items) return undefined;
  return items.filter((item) => Boolean(item.to) && !item.inverted);
}

function sanitizeMovedCategoryGroups(
  groups?: MovedCardCategoryGroupSnapshot[]
): MovedCardCategoryGroupSnapshot[] | undefined {
  if (!groups) return undefined;
  const filtered = groups
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => Boolean(item.to) && !item.inverted),
    }))
    .filter((g) => g.items.length > 0);
  return filtered.length > 0 ? filtered : undefined;
}

function readStoredMovedCards(): MovedCardRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = getRaw(MOVED_CARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (item) =>
            item &&
            typeof item.cardKey === "string" &&
            typeof item.originPageId === "string" &&
            typeof item.targetPageId === "string" &&
            typeof item.title === "string" &&
            typeof item.to === "string"
        )
        .map((item) => {
          const originPageId = normalizePageId(item.originPageId);
          const targetPageId = normalizePageId(item.targetPageId);
          const cardKey =
            originPageId !== item.originPageId
              ? makeMovedCardKey(originPageId, item.to, item.title)
              : item.cardKey;
          return {
            ...item,
            cardKey,
            originPageId,
            targetPageId,
            features: sanitizeMovedFeatures(item.features),
            tools: sanitizeMovedFeatures(item.tools),
            categoryGroups: sanitizeMovedCategoryGroups(item.categoryGroups),
          };
        })
        .filter((item) => item.originPageId !== item.targetPageId);
    }
  } catch {}
  return [];
}

function notifyMovedCardsChanged(next: MovedCardRecord[], toastMessage?: string) {
  try {
    setRaw(MOVED_CARDS_STORAGE_KEY, JSON.stringify(next));
  } catch {}

  setTimeout(() => {
    window.dispatchEvent(
      new CustomEvent("aio_moved_cards_changed", { detail: next })
    );
    window.dispatchEvent(new Event("resize"));
    if (toastMessage) {
      window.dispatchEvent(
        new CustomEvent("aio_toast", { detail: toastMessage })
      );
    }
  }, 0);
}

export function navigateToLauncherPage(targetPageId: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("aio_navigate_launcher_page", { detail: targetPageId })
  );
}

export function useCardPageMover() {
  const [movedCards, setMovedCards] = useState<MovedCardRecord[]>(() =>
    readStoredMovedCards()
  );

  useEffect(() => {
    const handleSync = (e?: any) => {
      if (e?.detail && Array.isArray(e.detail)) {
        setMovedCards(e.detail);
        return;
      }
      setMovedCards(readStoredMovedCards());
    };

    window.addEventListener("aio_moved_cards_changed", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("aio_moved_cards_changed", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const moveCardToPage = useCallback(
    (input: MoveCardInput, targetPageId: string, openTargetPage = false) => {
      const cardKey =
        input.cardKey ||
        makeMovedCardKey(input.originPageId, input.to, input.title);

      if (input.icon) {
        registerCardIcon(cardKey, input.icon);
      }

      const targetMeta = getLauncherPageOption(targetPageId);
      const targetName = targetMeta?.shortLabel || targetPageId;

      setMovedCards((prev) => {
        const existing = prev.find((c) => c.cardKey === cardKey);
        const trueOriginPageId = existing?.originPageId || input.originPageId;

        let next: MovedCardRecord[];
        let message: string;

        if (targetPageId === trueOriginPageId) {
          next = prev.filter((c) => c.cardKey !== cardKey);
          const originMeta = getLauncherPageOption(trueOriginPageId);
          message = `"${input.title}" dikembalikan ke page asal (${originMeta?.shortLabel || trueOriginPageId}).`;
        } else {
          const record: MovedCardRecord = {
            cardKey,
            originPageId: trueOriginPageId,
            targetPageId,
            title: input.title,
            to: input.to,
            badge: input.badge ?? existing?.badge,
            shortDesc: input.shortDesc ?? existing?.shortDesc,
            gradient: input.gradient ?? existing?.gradient,
            accentGradient: input.accentGradient ?? existing?.accentGradient,
            features: sanitizeMovedFeatures(input.features ?? existing?.features) ?? [],
            tools: sanitizeMovedFeatures(input.tools ?? existing?.tools),
            categoryGroups: sanitizeMovedCategoryGroups(
              input.categoryGroups ?? existing?.categoryGroups
            ),
            movedAt: Date.now(),
          };
          next = [...prev.filter((c) => c.cardKey !== cardKey), record];
          message = `"${input.title}" dipindahkan ke ${targetName}.`;
        }

        notifyMovedCardsChanged(next, message);
        return next;
      });

      if (openTargetPage) {
        setTimeout(() => {
          navigateToLauncherPage(targetPageId);
        }, 40);
      }
    },
    []
  );

  const restoreCardToOrigin = useCallback((cardKey: string, title?: string) => {
    setMovedCards((prev) => {
      const existing = prev.find((c) => c.cardKey === cardKey);
      if (!existing) return prev;
      const originMeta = getLauncherPageOption(existing.originPageId);
      const next = prev.filter((c) => c.cardKey !== cardKey);
      notifyMovedCardsChanged(
        next,
        `"${title || existing.title}" dikembalikan ke ${originMeta?.shortLabel || "page asal"}.`
      );
      return next;
    });
  }, []);

  const resetAllMovedCards = useCallback(() => {
    setMovedCards([]);
    notifyMovedCardsChanged([], "Seluruh susunan kotak menu dikembalikan ke page asal.");
  }, []);

  const isCardMovedOut = useCallback(
    (originPageId: string | null | undefined, to: string, title: string) => {
      if (!originPageId) return false;
      const key = makeMovedCardKey(originPageId, to, title);
      return movedCards.some(
        (c) => c.cardKey === key && c.targetPageId !== originPageId
      );
    },
    [movedCards]
  );

  const getMovedRecord = useCallback(
    (cardKey?: string | null) => {
      if (!cardKey) return undefined;
      return movedCards.find((c) => c.cardKey === cardKey);
    },
    [movedCards]
  );

  const getCardsMovedIntoPage = useCallback(
    (pageId: string | null | undefined) => {
      if (!pageId) return [];
      return movedCards.filter(
        (c) => c.targetPageId === pageId && c.originPageId !== pageId
      );
    },
    [movedCards]
  );

  const getPageCountDelta = useCallback(
    (pageId: string | null | undefined) => {
      if (!pageId) return 0;
      const movedIn = movedCards.filter(
        (c) => c.targetPageId === pageId && c.originPageId !== pageId
      ).length;
      const movedOut = movedCards.filter(
        (c) => c.originPageId === pageId && c.targetPageId !== pageId
      ).length;
      return movedIn - movedOut;
    },
    [movedCards]
  );

  return useMemo(
    () => ({
      movedCards,
      moveCardToPage,
      restoreCardToOrigin,
      resetAllMovedCards,
      isCardMovedOut,
      getMovedRecord,
      getCardsMovedIntoPage,
      getPageCountDelta,
    }),
    [
      movedCards,
      moveCardToPage,
      restoreCardToOrigin,
      resetAllMovedCards,
      isCardMovedOut,
      getMovedRecord,
      getCardsMovedIntoPage,
      getPageCountDelta,
    ]
  );
}

export function adjustCategoryTabsCount<
  T extends { id: any; label: string; count: number }
>(tabs: readonly T[], delta: number): T[] {
  if (delta === 0) return [...tabs];
  return tabs.map((tab) =>
    tab.id === "all"
      ? { ...tab, count: Math.max(0, tab.count + delta) }
      : tab
  );
}
