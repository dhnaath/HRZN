import React, { useMemo, useState } from "react";
import { useFavorites } from "@/hooks/useFavorites";
import { HeaderNavPills, ShellHeader } from "@/app/shell-header";
import {
  MBACard,
  buildModuleCategoryGroups,
  type ModuleComponentCategory,
} from "@/components/common/MBACard";
import { MovedCardsGridItems } from "@/components/common/MovedCardsGridItems";
import {
  LauncherPageProvider,
  adjustCategoryTabsCount,
  syncLauncherPageBadge,
  useCardPageMover,
  useCurrentLauncherPage,
} from "@/hooks/useCardPageMover";
import { usePinnedCards, sortCardsWithPinned } from "@/hooks/usePinnedCards";
import {
  CheckCircle2,
  Compass,
  Eye,
  Heart,
  Layers,
  Lightbulb,
  MessagesSquare,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Workflow,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

import {
  PHASE_SIDE_APPS,
  PHASE_SIDE_CATEGORY_TABS,
  PHASE_SIDE_TOTAL_BADGE,
  type PhaseSideCategory,
  type PhaseSideSubMenu,
  type PhaseSideAppItem,
} from "./phaseSide.catalog";
export {
  PHASE_SIDE_APPS,
  PHASE_SIDE_CATEGORY_TABS,
  PHASE_SIDE_TOTAL_MODULES,
  PHASE_SIDE_TOOLS_COUNT,
  PHASE_SIDE_FEATURES_COUNT,
  PHASE_SIDE_TOTAL_BADGE,
  PHASE_SIDE_SUMMARY_DESC,
  type PhaseSideCategory,
  type PhaseSideSubMenu,
  type PhaseSideAppItem,
} from "./phaseSide.catalog";

syncLauncherPageBadge("mode_phase_side", PHASE_SIDE_TOTAL_BADGE);

export function PhaseSidePage({
  isEmbedded = false,
}: {
  isEmbedded?: boolean;
} = {}) {
  const [selectedCategory, setSelectedCategory] = useState<PhaseSideCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const { isFavorite, toggleFavorite } = useFavorites();
  const pageId = useCurrentLauncherPage("mode_phase_side") || "mode_phase_side";
  const { getPageCountDelta, getCardsMovedIntoPage } = useCardPageMover();
  const { pinnedList } = usePinnedCards(pageId);

  const filteredApps = useMemo(() => {
    const list = PHASE_SIDE_APPS.filter((app) => {
      const matchCategory =
        selectedCategory === "all" || app.category === selectedCategory;
      const matchSearch =
        searchQuery.trim() === "" ||
        app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.subMenus.some((sub) =>
          sub.label.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return matchCategory && matchSearch;
    });
    return sortCardsWithPinned(list, (app) => app.to || app.name, pinnedList);
  }, [selectedCategory, searchQuery, pinnedList]);

  return (
    <LauncherPageProvider pageId={pageId}>
      <div className="w-full flex-1 flex flex-col font-sans pb-16">
        <ShellHeader>
          <HeaderNavPills
            items={adjustCategoryTabsCount(
              PHASE_SIDE_CATEGORY_TABS,
              getPageCountDelta(pageId)
            )}
            activeId={selectedCategory}
            onSelect={(id) => setSelectedCategory(id as PhaseSideCategory)}
          />
        </ShellHeader>

        <div className="w-full mx-auto pt-3 sm:pt-4 space-y-8 sm:space-y-9">
          <div className="text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground/90 tracking-tight flex items-center justify-center gap-2.5">
              <span><span className="font-normal">Phase:</span> Self<span className="font-normal">-</span>Mutual<span className="font-normal">-</span>Organization</span>
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4.5 sm:gap-5">
            {filteredApps.map((app) => (
              <MBACard
                key={app.id}
                title={app.name}
                to={app.to}
                icon={app.icon}
                badge={app.badgeText}
                shortDesc={app.shortDesc}
                accentGradient={app.accentGradient}
                categoryGroups={buildModuleCategoryGroups(app.subMenus, app.to)}
                features={app.subMenus.map((sub) => ({
                  title: sub.label,
                  to: sub.inverted ? "" : (sub.to || app.to),
                  inverted: sub.inverted,
                }))}
                isFav={isFavorite(app.to)}
                toggleFavorite={toggleFavorite}
              />
            ))}
            {selectedCategory === "all" && (
              <MovedCardsGridItems pageId={pageId} searchQuery={searchQuery} />
            )}
          </div>

          {filteredApps.length === 0 &&
            (selectedCategory !== "all" ||
              getCardsMovedIntoPage(pageId).length === 0) && (
              <div className="text-center py-16 rounded-3xl border border-dashed border-border p-8 bg-card/40">
                <Search className="size-8 text-muted-foreground mx-auto mb-3 opacity-60" />
                <h3 className="text-base font-semibold text-foreground">
                  No modules found
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Try another keyword or switch the selected category filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("all");
                    setSearchQuery("");
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium cursor-pointer"
                >
                  Reset Filter
                </button>
              </div>
            )}
        </div>
      </div>
    </LauncherPageProvider>
  );
}

export default PhaseSidePage;
