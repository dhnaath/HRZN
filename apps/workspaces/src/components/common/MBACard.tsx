import React, { useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  RotateCcw,
  Pin,
  LayoutGrid,
  Zap,
  TrendingUp,
  Settings,
  Workflow,
  Copy,
  Database,
  BookOpen,
  Puzzle,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useKembaliButtonClass } from "@/hooks/useKembaliButtonClass";
import { usePinnedCards } from "@/hooks/usePinnedCards";
import { CardMoreMenu, CardExpandButton } from "./CardMoreMenu";
import { ExpandedCardFloatingModal } from "./ExpandedCardFloatingModal";
import { LauncherIconTile } from "./LauncherIconTile";
import { useCardIconColor, resolveIconBg } from "@/hooks/useCardIconColor";
import { useCardIconImage } from "@/hooks/useCardIconImage";
import { useSquareCardExpand } from "@/hooks/useSquareCardExpand";
import {
  buildLauncherBookComponents,
  useIsLauncherBookHost,
  useLauncherViewMode,
} from "@/hooks/useLauncherViewMode";
import {
  makeMovedCardKey,
  useCardPageMover,
  useCurrentLauncherPage,
  type MovedCardRecord,
} from "@/hooks/useCardPageMover";
import {
  useCardComponentFilter,
  isCardComponentVisible,
  isCardComponentHidden,
} from "@/hooks/useCardComponentFilter";
import { SUB_COMPONENT_TAB_MAP } from "@/core/unifiedTaxonomy";
import {
  getFeaturePillClassName,
  getFeaturePillTitle,
  isMvpRoute,
} from "@/core/mvpStandard";

export type ModuleComponentCategory =
  | "Features"
  | "Tools"
  | "Dashboards"
  | "Workflows"
  | "Automations"
  | "Templates"
  | "Analytics"
  | "Records"
  | "Settings"
  | "Guides";

export const MODULE_COMPONENT_CATEGORIES: readonly ModuleComponentCategory[] = [
  "Features",
  "Tools",
  "Dashboards",
  "Workflows",
  "Automations",
  "Templates",
  "Analytics",
  "Records",
  "Settings",
  "Guides",
];

export const MODULE_COMPONENT_CATEGORY_ICONS: Record<ModuleComponentCategory, LucideIcon> = {
  Dashboards: LayoutGrid,
  Automations: Zap,
  Analytics: TrendingUp,
  Settings: Settings,
  Workflows: Workflow,
  Templates: Copy,
  Records: Database,
  Guides: BookOpen,
  Features: Puzzle,
  Tools: Wrench,
};

export function getComponentCategoryIcon(name?: string): LucideIcon | undefined {
  if (!name) return undefined;
  const exact = MODULE_COMPONENT_CATEGORY_ICONS[name as ModuleComponentCategory];
  if (exact) return exact;
  const normalized = name.trim().toLowerCase();
  const match = MODULE_COMPONENT_CATEGORIES.find(
    (cat) => cat.toLowerCase() === normalized
  );
  return match ? MODULE_COMPONENT_CATEGORY_ICONS[match] : undefined;
}

export interface CategorizableModuleItem {
  title?: string;
  label?: string;
  to?: string;
  desc?: string;
  inverted?: boolean;
  disabled?: boolean;
  componentCategory?: ModuleComponentCategory;
}

export function buildModuleCategoryGroups(
  items: CategorizableModuleItem[] | undefined,
  fallbackTo: string
): MBACardCategoryGroup[] | undefined {
  if (!items || items.length === 0) return undefined;
  const buckets = new Map<ModuleComponentCategory, MBACardFeatureItem[]>();
  for (const cat of MODULE_COMPONENT_CATEGORIES) {
    buckets.set(cat, []);
  }
  for (const item of items) {
    const resolvedTo =
      item.inverted || item.disabled
        ? ""
        : item.to !== undefined
          ? item.to
          : fallbackTo;
    if (!resolvedTo && !item.disabled) continue;
    const cat = item.componentCategory || "Features";
    const title = item.title || item.label || "";
    buckets.get(cat)!.push({
      title,
      to: resolvedTo,
      desc: item.desc,
      disabled: item.disabled,
    });
  }
  const groups: MBACardCategoryGroup[] = [];
  let idx = 1;
  for (const cat of MODULE_COMPONENT_CATEGORIES) {
    const groupItems = buckets.get(cat)!;
    if (groupItems.length > 0) {
      groups.push({
        id: idx,
        categoryNumber: idx,
        name: cat,
        items: groupItems,
      });
      idx += 1;
    }
  }
  return groups.length > 0 ? groups : undefined;
}

export interface MBACardFeatureItem {
  title: string;
  to: string;
  icon?: React.ComponentType<{ className?: string; size?: number }>;
  desc?: string;
  inverted?: boolean;
  disabled?: boolean;
}

export interface MBACardCategoryGroup {
  id: number;
  categoryNumber: number;
  name: string;
  items: MBACardFeatureItem[];
}

export interface MBACardProps {
  id?: string;
  title: string;
  to: string;
  icon: React.ComponentType<{ className?: string; size?: number; strokeWidth?: number }>;
  badge?: string;
  featureLabel?: string;
  shortDesc?: string;
  features?: MBACardFeatureItem[];
  tools?: MBACardFeatureItem[];
  categoryGroups?: MBACardCategoryGroup[];
  categoryOnlyMode?: boolean;
  isFav: boolean;
  toggleFavorite: (to: string) => void;
  gradient?: string;
  accentGradient?: string;
  maxFeatureCols?: 2 | 3 | 4 | 5;
  cardHeightClass?: string;
  showFeatureIcons?: boolean;
  movedRecord?: MovedCardRecord;
}

const GRADIENT_PALETTES = [
  "bg-linear-to-br from-blue-500 to-indigo-700",
  "bg-linear-to-br from-indigo-500 to-purple-700",
  "bg-linear-to-br from-purple-500 to-pink-700",
  "bg-linear-to-br from-rose-500 to-red-700",
  "bg-linear-to-br from-amber-500 to-orange-700",
  "bg-linear-to-br from-emerald-500 to-teal-700",
  "bg-linear-to-br from-cyan-500 to-blue-700",
  "bg-linear-to-br from-violet-500 to-fuchsia-700",
  "bg-linear-to-br from-fuchsia-500 to-rose-700",
  "bg-linear-to-br from-sky-500 to-blue-700",
  "bg-linear-to-br from-teal-500 to-emerald-700",
];

function getHashGradient(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % GRADIENT_PALETTES.length;
  return GRADIENT_PALETTES[idx];
}

export function MBACard({
  title,
  to,
  icon: Icon,
  badge,
  featureLabel,
  shortDesc,
  features: rawFeatures = [],
  tools: rawTools,
  categoryGroups: rawCategoryGroups,
  categoryOnlyMode = true,
  isFav,
  toggleFavorite,
  gradient,
  accentGradient,
  maxFeatureCols = 3,
  cardHeightClass = "min-h-[300px]",
  showFeatureIcons = true,
  movedRecord,
}: MBACardProps) {
  const disabledItems = useMemo(() => {
    const seen = new Set<string>();
    const out: MBACardFeatureItem[] = [];
    const pushIfDisabled = (item: MBACardFeatureItem) => {
      if (!item.disabled || item.inverted) return;
      const key = item.title.trim().toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      out.push(item);
    };
    rawFeatures.forEach(pushIfDisabled);
    rawTools?.forEach(pushIfDisabled);
    rawCategoryGroups?.forEach((g) => g.items.forEach(pushIfDisabled));
    return out;
  }, [rawFeatures, rawTools, rawCategoryGroups]);

  const features = useMemo(
    () => rawFeatures.filter((f) => Boolean(f.to) && !f.inverted && !f.disabled),
    [rawFeatures]
  );
  const tools = useMemo(() => {
    if (!rawTools) return undefined;
    const filtered = rawTools.filter((t) => Boolean(t.to) && !t.inverted && !t.disabled);
    return filtered.length > 0 ? filtered : undefined;
  }, [rawTools]);
  const categoryGroups = useMemo(() => {
    if (!rawCategoryGroups) return undefined;
    const filtered = rawCategoryGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => Boolean(item.to) && !item.inverted && !item.disabled),
      }))
      .filter((g) => g.items.length > 0);
    return filtered.length > 0 ? filtered : undefined;
  }, [rawCategoryGroups]);

  const [isFlipped, setIsFlipped] = useState(false);
  const kembaliBtnClass = useKembaliButtonClass();
  const currentPageId = useCurrentLauncherPage();
  const { isCardMovedOut } = useCardPageMover();
  const { isPinned, togglePin } = usePinnedCards(currentPageId);
  const isCardPinned = isPinned(to || title, currentPageId);

  const [interactionConfig, setInteractionConfig] = useState(() => ({
    axis: Math.random() > 0.5 ? "x" : "y",
    dir: Math.random() > 0.5 ? 1 : -1,
  }));
  const wasFlippedRef = useRef(false);
  const { customColor } = useCardIconColor(title, to);
  const { customPresetIcon, customImageSrc } = useCardIconImage(title, to);
  const DisplayIcon = customPresetIcon || Icon;
  const {
    selectedComponent,
    hiddenComponents,
    resetComponentFilter,
    toggleHideComponent,
    unhideAllComponents,
  } = useCardComponentFilter(title, to);
  const launcherViewMode = useLauncherViewMode((s) => s.viewMode);
  const openIconBook = useLauncherViewMode((s) => s.openIconBook);
  const isBookHost = useIsLauncherBookHost();
  const {
    isExpanded,
    toggleExpand,
    closeExpand,
    isOverflowing,
    cardRef,
    contentRef,
    outerCardStyle,
    innerCardStyle,
  } = useSquareCardExpand([
    launcherViewMode,
    selectedComponent,
    hiddenComponents.length,
    features.length,
    tools?.length || 0,
    categoryGroups?.length || 0,
  ]);

  // Hide native card if user moved it to a different Launcher page
  if (!movedRecord && currentPageId && isCardMovedOut(currentPageId, to, title)) {
    return null;
  }

  const handleFlip = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFlipped((prev) => {
      if (!prev) {
        wasFlippedRef.current = true;
      }
      return !prev;
    });
  };

  const cardGradient =
    gradient ||
    (accentGradient
      ? accentGradient.startsWith("bg-")
        ? accentGradient
        : `bg-gradient-to-br ${accentGradient}`
      : getHashGradient(title));

  const iconBg = resolveIconBg(customColor, cardGradient);

  const mainPath = to.split("?")[0];
  const mainSearch = to.includes("?")
    ? Object.fromEntries(new URLSearchParams(to.split("?")[1]))
    : undefined;

  const moveData = currentPageId
    ? {
        cardKey:
          movedRecord?.cardKey ||
          makeMovedCardKey(currentPageId, to, title),
        originPageId: movedRecord?.originPageId || currentPageId,
        currentPageId,
        to,
        badge,
        shortDesc,
        gradient,
        accentGradient,
        icon: Icon,
        features: features.map((f) => ({
          title: f.title,
          to: f.to,
          desc: f.desc,
          inverted: f.inverted,
        })),
        tools: tools?.map((t) => ({
          title: t.title,
          to: t.to,
          desc: t.desc,
          inverted: t.inverted,
        })),
        categoryGroups: categoryGroups?.map((g) => ({
          id: g.id,
          categoryNumber: g.categoryNumber,
          name: g.name,
          items: g.items.map((item) => ({
            title: item.title,
            to: item.to,
            desc: item.desc,
            inverted: item.inverted,
          })),
        })),
      }
    : undefined;

  const renderFeatureChips = (items: MBACardFeatureItem[], onLinkClick?: () => void) => {
    const is2x2 = items.length === 4 || maxFeatureCols === 2;
    return (
      <div
        className={
          is2x2
            ? "flex flex-wrap justify-center content-start gap-2 w-full"
            : "flex flex-wrap justify-center content-start gap-1.5 w-full"
        }
      >
        {items
          .filter((feat) => Boolean(feat.to) && !feat.inverted && !feat.disabled)
          .map((feat, idx) => {
            const featPath = feat.to.split("?")[0];
            const featSearch = feat.to.includes("?")
              ? Object.fromEntries(new URLSearchParams(feat.to.split("?")[1]))
              : undefined;

            return (
              <Link
                key={idx}
                to={featPath as any}
                search={featSearch as any}
                onClick={onLinkClick}
                data-non-mvp-pill={isMvpRoute(feat.to) ? undefined : "true"}
                title={getFeaturePillTitle(feat.title, feat.desc, feat.to)}
                className={getFeaturePillClassName(feat.to)}
              >
                <span className="module-chip-label whitespace-normal">
                  {feat.title}
                </span>
              </Link>
            );
          })}
      </div>
    );
  };

  const componentGroupsProp =
    categoryGroups && categoryGroups.length > 0
      ? categoryGroups.map((g) => ({
          name: g.name,
          count: g.items.length,
        }))
      : features.length > 0 && tools && tools.length > 0
        ? [
            { name: "Features", count: features.length },
            { name: "Tools", count: tools.length },
          ]
        : tools && tools.length > 0
          ? [{ name: "Tools", count: tools.length }]
          : features.length > 0
            ? [{ name: featureLabel || "Features", count: features.length }]
            : undefined;

  const renderCornerMenu = (variant: "corner" | "button" = "corner") => (
    <CardMoreMenu
      title={title}
      isFav={isFav}
      onToggleFavorite={() => toggleFavorite(to)}
      moveData={moveData}
      to={to}
      icon={Icon}
      defaultGradient={cardGradient}
      componentGroups={componentGroupsProp}
      showExpandButton={false}
      variant={variant}
    />
  );

  const renderCardHeader = (inFloatingModal = false) => (
    <div
      data-window-card-header={inFloatingModal ? undefined : "true"}
      className="flex items-start justify-between gap-2.5 pr-2 shrink-0"
    >
      {mainPath ? (
        <Link
          to={mainPath as any}
          search={mainSearch as any}
          onClick={inFloatingModal ? closeExpand : undefined}
          className="flex items-center gap-3.5 group/header min-w-0 flex-1 outline-none"
        >
          <div
            data-window-card-avatar={inFloatingModal ? undefined : "true"}
            className={`h-12 w-12 rounded-full overflow-hidden flex items-center justify-center text-white shadow-xs shrink-0 ${iconBg.className} group-hover/header:scale-105 transition-all`}
            style={iconBg.style}
          >
            {customImageSrc ? (
              <img src={customImageSrc} alt={title} className="h-full w-full object-cover" />
            ) : (
              <DisplayIcon className="h-6 w-6 opacity-90 drop-shadow-sm" strokeWidth={1.75} />
            )}
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-base text-foreground group-hover/header:text-primary transition-colors truncate">
              {title}
            </h4>
            {badge && (
              <span className="text-[11px] text-muted-foreground truncate block mt-0.5">
                {badge}
              </span>
            )}
          </div>
        </Link>
      ) : (
        <div className="flex items-center gap-3.5 min-w-0 flex-1 select-none">
          <div
            data-window-card-avatar={inFloatingModal ? undefined : "true"}
            className={`h-12 w-12 rounded-full overflow-hidden flex items-center justify-center text-white shadow-xs shrink-0 ${iconBg.className}`}
            style={iconBg.style}
          >
            {customImageSrc ? (
              <img src={customImageSrc} alt={title} className="h-full w-full object-cover" />
            ) : (
              <DisplayIcon className="h-6 w-6 opacity-90 drop-shadow-sm" strokeWidth={1.75} />
            )}
          </div>
          <div className="min-w-0">
            <h4 className="font-bold text-base text-foreground truncate">
              {title}
            </h4>
            {badge && (
              <span className="text-[11px] text-muted-foreground truncate block mt-0.5">
                {badge}
              </span>
            )}
          </div>
        </div>
      )}

      {isCardPinned && (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              togglePin(to || title, currentPageId);
            }}
            className="p-1.5 rounded-xl border border-primary/25 bg-primary/15 text-primary hover:bg-primary/20 hover:border-primary/40 transition-all cursor-pointer active:scale-95 shrink-0 flex items-center justify-center shadow-2xs"
            title="Lepas pin dari bagian atas halaman"
            aria-label="Lepas pin kartu"
          >
            <Pin size={14} className="fill-primary rotate-45" />
          </button>
        </div>
      )}
    </div>
  );

  const renderCardFooter = (inFloatingModal = false) => (
    <div
      data-window-card-footer={inFloatingModal ? undefined : "true"}
      className="pt-2 flex items-center justify-between gap-1.5 text-xs shrink-0"
    >
      <button
        type="button"
        onClick={(e) => {
          if (inFloatingModal) {
            closeExpand();
          }
          handleFlip(e);
        }}
        className="size-[27px] rounded-[11px] border border-border/60 hover:border-border hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-all cursor-pointer active:scale-95 shrink-0 flex items-center justify-center group/btn"
        title="Lihat Related"
        aria-label="Lihat Related"
      >
        <ArrowRight className="size-[14.5px] group-hover/btn:translate-x-0.5 transition-transform" strokeWidth={1.75} />
      </button>
      <CardExpandButton
        title={title}
        isExpanded={inFloatingModal ? true : isExpanded}
        onToggleExpand={inFloatingModal ? closeExpand : toggleExpand}
        hasOverflow={isOverflowing}
      />
    </div>
  );

  const renderCardBody = (inFloatingModal = false) => {
    const onLinkClick = inFloatingModal ? closeExpand : undefined;
    const selectedKey = selectedComponent !== "all" ? selectedComponent : null;
    const activeCompLabel = selectedKey
      ? SUB_COMPONENT_TAB_MAP[selectedKey]?.label || selectedKey
      : null;
    const isSelectedHidden = Boolean(
      selectedKey && hiddenComponents.includes(selectedKey)
    );

    const renderEmptyFilterState = (allHiddenOnly = false) => (
      <div className="mt-3 pt-3 flex flex-col flex-1 items-center justify-center text-center gap-2">
        <p className="text-[11px] text-muted-foreground">
          {isSelectedHidden ? (
            <>
              Komponen{" "}
              <span className="font-semibold text-foreground">{activeCompLabel}</span> sedang disembunyikan.
            </>
          ) : allHiddenOnly ? (
            "Semua komponen di modul ini sedang disembunyikan."
          ) : (
            <>
              Belum ada komponen{" "}
              <span className="font-semibold text-foreground">{activeCompLabel}</span> di modul ini.
            </>
          )}
        </p>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (selectedKey && isSelectedHidden) {
              toggleHideComponent(selectedKey);
            } else if (allHiddenOnly) {
              unhideAllComponents();
            } else {
              resetComponentFilter();
            }
          }}
          className="inline-flex items-center justify-center h-7 px-3 rounded-[28px] text-[11px] font-medium bg-primary text-primary-foreground cursor-pointer hover:opacity-90 transition-opacity"
        >
          {isSelectedHidden ? "Tampilkan Kembali" : "Tampilkan Semua"}
        </button>
      </div>
    );

    const renderInlineReset = () =>
      selectedComponent !== "all" ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            resetComponentFilter();
          }}
          className="ml-1.5 text-[10px] font-semibold text-primary hover:underline cursor-pointer"
          title="Tampilkan semua komponen"
        >
          (Semua)
        </button>
      ) : null;

    const renderHiddenFooter = (hiddenCount: number) =>
      hiddenCount > 0 ? (
        <div className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              unhideAllComponents();
            }}
            className="text-[10px] text-muted-foreground hover:text-primary hover:underline cursor-pointer transition-colors"
            title="Tampilkan kembali komponen yang disembunyikan"
          >
            {hiddenCount} komponen disembunyikan · Tampilkan
          </button>
        </div>
      ) : null;

    if (categoryGroups && categoryGroups.length > 0) {
      const visibleGroups = categoryGroups.filter((group) =>
        isCardComponentVisible(group.name, selectedComponent, hiddenComponents)
      );
      const hiddenOnCardCount = categoryGroups.filter((group) =>
        isCardComponentHidden(group.name, hiddenComponents)
      ).length;
      if (visibleGroups.length === 0) {
        return renderEmptyFilterState(selectedComponent === "all" && hiddenOnCardCount > 0);
      }
      const useTwoCols = inFloatingModal && visibleGroups.length > 1;
      const renderGroupBlock = (group: MBACardCategoryGroup) => {
        const CategoryIcon = getComponentCategoryIcon(group.name);
        return (
          <div key={group.id} className="flex flex-col min-w-0">
            <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-1.5 text-center shrink-0">
              {CategoryIcon && <CategoryIcon size={11} className="shrink-0" />}
              <span>{group.name} ({group.items.length}):</span>
              {renderInlineReset()}
            </span>
            {renderFeatureChips(group.items, onLinkClick)}
          </div>
        );
      };

      if (useTwoCols) {
        const sections: Array<{ type: "full" | "pair"; groups: MBACardCategoryGroup[] }> = [];
        for (const group of visibleGroups) {
          if (group.items.length >= 5) {
            sections.push({ type: "full", groups: [group] });
          } else {
            const last = sections[sections.length - 1];
            if (last && last.type === "pair") {
              last.groups.push(group);
            } else {
              sections.push({ type: "pair", groups: [group] });
            }
          }
        }
        return (
          <div className="mt-3 pt-1 flex flex-col flex-1 space-y-4">
            {sections.map((section, sIdx) =>
              section.type === "pair" && section.groups.length > 1 ? (
                <div
                  key={`pair-${sIdx}`}
                  className="w-full max-w-[320px] mx-auto grid grid-cols-2 gap-x-2 gap-y-4 items-start"
                >
                  {section.groups.map(renderGroupBlock)}
                </div>
              ) : (
                <React.Fragment key={`single-${sIdx}`}>
                  {section.groups.map(renderGroupBlock)}
                </React.Fragment>
              )
            )}
            {renderHiddenFooter(hiddenOnCardCount)}
          </div>
        );
      }

      return (
        <div className="mt-3 pt-1 flex flex-col flex-1 space-y-4">
          {visibleGroups.map(renderGroupBlock)}
          {renderHiddenFooter(hiddenOnCardCount)}
        </div>
      );
    }

    if (features.length > 0 && tools && tools.length > 0) {
      const showFeatures = isCardComponentVisible("Features", selectedComponent, hiddenComponents);
      const showTools = isCardComponentVisible("Tools", selectedComponent, hiddenComponents);
      const hiddenOnCardCount =
        (isCardComponentHidden("Features", hiddenComponents) ? 1 : 0) +
        (isCardComponentHidden("Tools", hiddenComponents) ? 1 : 0);
      if (!showFeatures && !showTools) {
        return renderEmptyFilterState(selectedComponent === "all" && hiddenOnCardCount > 0);
      }
      const useTwoCols =
        inFloatingModal && showFeatures && showTools && features.length <= 4 && tools.length <= 4;
      if (useTwoCols) {
        return (
          <div className="mt-3 pt-1 flex flex-col flex-1 space-y-4">
            <div className="w-full max-w-[320px] mx-auto grid grid-cols-2 gap-x-2 gap-y-4 items-start">
              <div className="flex flex-col min-w-0">
                <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-2 text-center shrink-0">
                  <Puzzle size={11} className="shrink-0" />
                  <span>Features ({features.length}):</span>
                  {renderInlineReset()}
                </span>
                {renderFeatureChips(features, onLinkClick)}
              </div>

              <div className="flex flex-col min-w-0">
                <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-2 text-center shrink-0">
                  <Wrench size={11} className="shrink-0" />
                  <span>Tools ({tools.length}):</span>
                  {renderInlineReset()}
                </span>
                {renderFeatureChips(tools, onLinkClick)}
              </div>
            </div>
            {renderHiddenFooter(hiddenOnCardCount)}
          </div>
        );
      }
      return (
        <div className="mt-3 pt-1 flex flex-col flex-1 space-y-8">
          {showFeatures && (
            <div className="flex flex-col min-w-0">
              <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-2 text-center shrink-0">
                <Puzzle size={11} className="shrink-0" />
                <span>Features ({features.length}):</span>
                {renderInlineReset()}
              </span>
              {renderFeatureChips(features, onLinkClick)}
            </div>
          )}

          {showTools && (
            <div className="flex flex-col min-w-0">
              <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-2 text-center shrink-0">
                <Wrench size={11} className="shrink-0" />
                <span>Tools ({tools.length}):</span>
                {renderInlineReset()}
              </span>
              {renderFeatureChips(tools, onLinkClick)}
            </div>
          )}
          {renderHiddenFooter(hiddenOnCardCount)}
        </div>
      );
    }

    if (tools && tools.length > 0) {
      const isHiddenTools = isCardComponentHidden("Tools", hiddenComponents);
      if (!isCardComponentVisible("Tools", selectedComponent, hiddenComponents)) {
        return renderEmptyFilterState(selectedComponent === "all" && isHiddenTools);
      }
      return (
        <div className="mt-3 pt-1 flex flex-col flex-1">
          <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-2 text-center shrink-0">
            <Wrench size={11} className="shrink-0" />
            <span>Tools ({tools.length}):</span>
            {renderInlineReset()}
          </span>
          {renderFeatureChips(tools, onLinkClick)}
        </div>
      );
    }

    if (!categoryGroups && features.length === 0 && (!tools || tools.length === 0) && shortDesc) {
      if (selectedComponent !== "all") {
        return renderEmptyFilterState(false);
      }
      return (
        <div className="mt-3 pt-1 flex flex-col flex-1 justify-center">
          <p className={`text-xs text-muted-foreground leading-relaxed ${inFloatingModal ? "" : "line-clamp-4"}`}>
            {shortDesc}
          </p>
        </div>
      );
    }

    const effectiveLabel = featureLabel || "Features";
    const isHiddenEffective = isCardComponentHidden(effectiveLabel, hiddenComponents);
    if (!isCardComponentVisible(effectiveLabel, selectedComponent, hiddenComponents)) {
      return renderEmptyFilterState(selectedComponent === "all" && isHiddenEffective);
    }
    const LabelIcon = getComponentCategoryIcon(effectiveLabel) || Puzzle;
    return (
      <div className="mt-3 pt-1 flex flex-col flex-1">
        <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-2 text-center shrink-0">
          <LabelIcon size={11} className="shrink-0" />
          <span>
            {featureLabel ? `${featureLabel} (${features.length}):` : `Features (${features.length}):`}
          </span>
          {renderInlineReset()}
        </span>
        {renderFeatureChips(features, onLinkClick)}
      </div>
    );
  };

  if (launcherViewMode === "icons") {
    return (
      <>
        <LauncherIconTile
          cardRef={cardRef}
          title={title}
          subtitle={badge}
          to={to}
          icon={DisplayIcon}
          customImageSrc={customImageSrc}
          iconBg={iconBg}
          isPinned={isCardPinned}
          onUnpin={() => togglePin(to || title, currentPageId)}
          onOpenBook={
            isBookHost
              ? () =>
                  openIconBook({
                    title,
                    subtitle: badge,
                    shortDesc,
                    to,
                    icon: DisplayIcon,
                    customImageSrc,
                    iconBg,
                    components: buildLauncherBookComponents({
                      categoryGroups,
                      features,
                      tools,
                      featureLabel,
                      fallbackTo: to,
                    }),
                  })
              : undefined
          }
          onFallbackClick={toggleExpand}
          cornerMenu={renderCornerMenu("button")}
        />

        <ExpandedCardFloatingModal
          isOpen={isExpanded}
          onClose={closeExpand}
          anchorRef={cardRef}
          cardClassName="p-5 gap-4"
          topRightAction={renderCornerMenu()}
          header={renderCardHeader(true)}
          footer={renderCardFooter(true)}
        >
          {renderCardBody(true)}
        </ExpandedCardFloatingModal>
      </>
    );
  }

  return (
    <>
      <div
        ref={cardRef}
        data-launcher-window-card="true"
        className="relative w-full self-start [perspective:1000px]"
        style={outerCardStyle}
      >
        <motion.div
          className="absolute inset-0 w-full h-full [transform-style:preserve-3d]"
          style={innerCardStyle}
          animate={{
            rotateX: isFlipped && interactionConfig.axis === "x" ? 180 * interactionConfig.dir : 0,
            rotateY: isFlipped && interactionConfig.axis === "y" ? 180 * interactionConfig.dir : 0,
          }}
          transition={{ duration: 0.6, type: "spring", stiffness: 80, damping: 15 }}
          onAnimationComplete={() => {
            if (!isFlipped && wasFlippedRef.current) {
              wasFlippedRef.current = false;
              setInteractionConfig((prev) => {
                let nextAxis = prev.axis;
                let nextDir = prev.dir;
                while (nextAxis === prev.axis && nextDir === prev.dir) {
                  nextAxis = Math.random() > 0.5 ? "x" : "y";
                  nextDir = Math.random() > 0.5 ? 1 : -1;
                }
                return { axis: nextAxis, dir: nextDir };
              });
            }
          }}
        >
          {/* Front Face (Gaya Kotak Tools 100 MBA) */}
          <div
            data-window-card-face="front"
            data-sphere-surface="card"
            className={`absolute inset-0 w-full h-full overflow-hidden rounded-[28px] rounded-tr-[11px] border border-border bg-card p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4 group ${
              isFlipped ? "pointer-events-none" : ""
            }`}
            style={{
              ...innerCardStyle,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(0deg)",
            }}
          >
            {renderCornerMenu()}

            <div className="flex flex-col flex-1 min-h-0">
              {renderCardHeader(false)}

              <div
                ref={contentRef}
                data-window-card-body="true"
                className="relative flex flex-col flex-1 min-h-0 overflow-hidden"
              >
                {renderCardBody(false)}
                {isOverflowing && (
                  <div
                    aria-hidden="true"
                    data-window-card-fade="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-linear-to-t from-card via-card/85 to-transparent"
                  />
                )}
              </div>
            </div>

            {renderCardFooter(false)}
          </div>

          {/* Back Face (Warna icon app + pill nonaktif putih bila ada + tombol kembali di ujung bawah kanan) */}
          <div
            data-window-card-face="back"
            className={`absolute inset-0 w-full h-full rounded-[28px] ${iconBg.className} p-4 shadow-lg border border-white/20 flex flex-col overflow-hidden ${
              disabledItems.length > 0
                ? "justify-between items-stretch"
                : "justify-end items-end"
            } ${isFlipped ? "pointer-events-auto" : "pointer-events-none"}`}
            style={{
              ...iconBg.style,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform:
                interactionConfig.axis === "x"
                  ? `rotateX(${180 * interactionConfig.dir}deg)`
                  : `rotateY(${180 * interactionConfig.dir}deg)`,
            }}
          >
            {disabledItems.length > 0 && (
              <div className="flex-1 min-h-0 flex flex-col justify-center items-center overflow-y-auto px-1">
                <div className="flex flex-wrap justify-center content-center gap-1.5 w-full">
                  {disabledItems.map((item, idx) => (
                    <span
                      key={idx}
                      aria-disabled="true"
                      data-disabled-back-pill="true"
                      title={`${item.title} · Dinonaktifkan`}
                      className="module-chip inline-flex items-center justify-center rounded-full border border-white/80 bg-white text-zinc-900 px-2.5 py-1 text-[11px] font-medium leading-tight cursor-not-allowed select-none pointer-events-none shadow-xs"
                    >
                      <span className="module-chip-label whitespace-normal">
                        {item.title}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className={disabledItems.length > 0 ? "flex justify-end shrink-0 pt-2" : undefined}>
              <button
                type="button"
                onClick={handleFlip}
                className={`${kembaliBtnClass} group/btn`}
                title="Kembali"
                aria-label="Kembali"
              >
                <RotateCcw className="size-[14.5px] shrink-0 group-hover/btn:-rotate-45 transition-transform" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      <ExpandedCardFloatingModal
        isOpen={isExpanded}
        onClose={closeExpand}
        anchorRef={cardRef}
        cardClassName="p-5 gap-4"
        topRightAction={renderCornerMenu()}
        header={renderCardHeader(true)}
        footer={renderCardFooter(true)}
      >
        {renderCardBody(true)}
      </ExpandedCardFloatingModal>
    </>
  );
}
