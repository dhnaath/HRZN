import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  Calculator,
  CheckSquare,
  Compass,
  Copy,
  Database,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Gauge,
  GitBranch,
  KeyRound,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LineChart,
  ListChecks,
  PieChart,
  Puzzle,
  Repeat,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Table2,
  TrendingUp,
  Wand2,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  HeaderNavPills,
  ShellHeader,
  type HeaderNavPillItem,
} from "@/app/shell-header";
import {
  SUB_COMPONENT_TABS,
  type SubComponentKey,
} from "@/core/unifiedTaxonomy";
import type {
  LauncherBookTocItem,
  LauncherIconBookData,
} from "@/hooks/useLauncherViewMode";
import { LauncherIconTile } from "./LauncherIconTile";

type ComponentFilterId = "all" | SubComponentKey;

const COMPONENT_GRADIENTS: Record<SubComponentKey, readonly string[]> = {
  dashboards: [
    "bg-linear-to-br from-blue-500 to-indigo-700",
    "bg-linear-to-br from-sky-500 to-blue-700",
    "bg-linear-to-br from-indigo-500 to-blue-700",
  ],
  features: [
    "bg-linear-to-br from-violet-500 to-purple-700",
    "bg-linear-to-br from-indigo-500 to-violet-700",
    "bg-linear-to-br from-purple-500 to-fuchsia-700",
    "bg-linear-to-br from-blue-500 to-violet-700",
  ],
  tools: [
    "bg-linear-to-br from-amber-500 to-orange-700",
    "bg-linear-to-br from-orange-500 to-red-700",
    "bg-linear-to-br from-yellow-500 to-amber-700",
  ],
  workflows: [
    "bg-linear-to-br from-emerald-500 to-teal-700",
    "bg-linear-to-br from-green-500 to-emerald-700",
    "bg-linear-to-br from-teal-500 to-cyan-700",
  ],
  automations: [
    "bg-linear-to-br from-rose-500 to-pink-700",
    "bg-linear-to-br from-pink-500 to-rose-700",
    "bg-linear-to-br from-fuchsia-500 to-rose-700",
  ],
  analytics: [
    "bg-linear-to-br from-cyan-500 to-blue-700",
    "bg-linear-to-br from-sky-500 to-cyan-700",
    "bg-linear-to-br from-teal-500 to-blue-700",
  ],
  templates: [
    "bg-linear-to-br from-fuchsia-500 to-purple-700",
    "bg-linear-to-br from-purple-500 to-indigo-700",
    "bg-linear-to-br from-pink-500 to-fuchsia-700",
  ],
  records: [
    "bg-linear-to-br from-slate-600 to-indigo-800",
    "bg-linear-to-br from-blue-600 to-slate-800",
    "bg-linear-to-br from-indigo-600 to-slate-800",
  ],
  guides: [
    "bg-linear-to-br from-teal-500 to-emerald-700",
    "bg-linear-to-br from-emerald-600 to-cyan-800",
    "bg-linear-to-br from-cyan-600 to-teal-800",
  ],
  settings: [
    "bg-linear-to-br from-zinc-600 to-slate-800",
    "bg-linear-to-br from-slate-600 to-zinc-800",
    "bg-linear-to-br from-neutral-600 to-slate-800",
  ],
};

const COMPONENT_ICON_POOLS: Record<SubComponentKey, readonly LucideIcon[]> = {
  dashboards: [LayoutDashboard, Gauge, Activity, LayoutGrid],
  features: [Sparkles, Puzzle, Layers, CheckSquare],
  tools: [Wrench, Calculator, Wand2, SlidersHorizontal],
  workflows: [GitBranch, Workflow, FolderKanban, ListChecks],
  automations: [Zap, Bot, Repeat, Activity],
  analytics: [BarChart3, TrendingUp, LineChart, PieChart],
  templates: [FileCode2, Copy, FileSpreadsheet, FileText],
  records: [Database, Table2, FileText, Layers],
  guides: [BookOpen, BookMarked, Compass, FileText],
  settings: [Settings, SlidersHorizontal, KeyRound, Wrench],
};

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = input.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function resolveItemVisual(
  key: SubComponentKey,
  title: string,
  idx: number,
): { icon: LucideIcon; gradient: string } {
  const gradients = COMPONENT_GRADIENTS[key];
  const icons = COMPONENT_ICON_POOLS[key];
  const h = hashString(title);
  return {
    icon: icons[(idx + h) % icons.length],
    gradient: gradients[(idx + h) % gradients.length],
  };
}

function parseRouteTarget(to?: string): {
  pathname: string;
  search?: Record<string, string>;
} {
  if (!to) return { pathname: "" };
  const [pathname, rawSearch] = to.split("?");
  const search = rawSearch
    ? Object.fromEntries(new URLSearchParams(rawSearch))
    : undefined;
  return { pathname, search };
}

interface FlatComponentIconEntry {
  key: string;
  componentKey: SubComponentKey;
  componentLabel: string;
  item: LauncherBookTocItem;
  icon: LucideIcon;
  gradient: string;
}

export function LauncherBookTocPage({
  book,
  onBack,
}: {
  book: LauncherIconBookData;
  onBack: () => void;
}) {
  const [activeComponent, setActiveComponent] =
    useState<ComponentFilterId>("all");
  const [headerImgError, setHeaderImgError] = useState(false);

  const DisplayIcon = book.icon;
  const mainTarget = useMemo(() => parseRouteTarget(book.to), [book.to]);

  useEffect(() => {
    setActiveComponent("all");
    setHeaderImgError(false);
  }, [book.title, book.customImageSrc]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (activeComponent !== "all") {
          setActiveComponent("all");
        } else {
          onBack();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeComponent, onBack]);

  useEffect(() => {
    const scroller = document.querySelector("[data-app-page-content='true']");
    if (scroller) {
      scroller.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [book.title, activeComponent]);

  const { populatedGroups, flatEntries, pillItems } = useMemo(() => {
    // Hanya tampilkan jenis komponen yang benar-benar ada di modul ini
    const groups = SUB_COMPONENT_TABS.map((tab) => ({
      tab,
      items: (book.components[tab.key] || []).filter(
        (item) => Boolean(item.to) && !item.inverted
      ),
    })).filter((g) => g.items.length > 0);

    const entries: FlatComponentIconEntry[] = [];
    for (const group of groups) {
      group.items.forEach((item, idx) => {
        const visual = resolveItemVisual(group.tab.key, item.title, idx);
        entries.push({
          key: `${group.tab.key}-${item.title}-${idx}`,
          componentKey: group.tab.key,
          componentLabel: group.tab.shortLabel,
          item,
          icon: visual.icon,
          gradient: visual.gradient,
        });
      });
    }

    const pills: HeaderNavPillItem<ComponentFilterId>[] = [];
    if (groups.length > 1) {
      pills.push({
        id: "all",
        label: "Semua",
        count: entries.length,
        icon: LayoutGrid,
        title: `Tampilkan semua ${entries.length} komponen`,
      });
    }
    for (const g of groups) {
      pills.push({
        id: g.tab.key,
        label: g.tab.shortLabel,
        count: g.items.length,
        icon: g.tab.icon,
        title: `${g.tab.label} — ${g.tab.description}`,
      });
    }

    return {
      populatedGroups: groups,
      flatEntries: entries,
      pillItems: pills,
    };
  }, [book.components]);

  const effectiveActive: ComponentFilterId = useMemo(() => {
    if (activeComponent === "all") {
      if (populatedGroups.length === 1) {
        return populatedGroups[0].tab.key;
      }
      return "all";
    }
    const exists = populatedGroups.some((g) => g.tab.key === activeComponent);
    return exists ? activeComponent : populatedGroups.length === 1 ? populatedGroups[0].tab.key : "all";
  }, [activeComponent, populatedGroups]);

  const visibleEntries = useMemo(() => {
    if (effectiveActive === "all") {
      return flatEntries;
    }
    return flatEntries.filter((entry) => entry.componentKey === effectiveActive);
  }, [effectiveActive, flatEntries]);

  return (
    <>
      {/* Pillbar kategori komponen di ShellHeader dengan ikon — hanya jenis yang ada di modul */}
      {pillItems.length > 0 && (
        <ShellHeader>
          <HeaderNavPills
            items={pillItems}
            activeId={effectiveActive}
            onSelect={(id) => setActiveComponent(id)}
          />
        </ShellHeader>
      )}

      <motion.div
        key={`icon-components-${book.title}`}
        initial={{ opacity: 0, rotateY: -38, y: 8 }}
        animate={{ opacity: 1, rotateY: 0, y: 0 }}
        exit={{ opacity: 0, rotateY: -24, y: 4 }}
        style={{ transformPerspective: 1500, transformOrigin: "left center" }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="w-full mx-auto pt-3 sm:pt-4 pb-16 space-y-8 sm:space-y-9"
      >
        {/* Judul Modul Terpusat */}
        <div className="flex items-center justify-center gap-3 min-w-0">
          <div
            className={`relative size-10 sm:size-11 rounded-full overflow-hidden flex items-center justify-center text-white shrink-0 ${book.iconBg.className} shadow-sm ring-1 ring-inset ring-white/25`}
            style={book.iconBg.style}
          >
            {book.customImageSrc && !headerImgError ? (
              <img
                src={book.customImageSrc}
                alt={book.title}
                referrerPolicy="no-referrer"
                onError={() => setHeaderImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <DisplayIcon
                className="size-5 opacity-95 drop-shadow-xs"
                strokeWidth={1.8}
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-linear-to-b from-white/20 via-transparent to-black/10"
            />
          </div>

          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground truncate leading-tight">
              {book.title}
            </h1>
            {populatedGroups.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <span>{populatedGroups.length} jenis komponen</span>
                <span aria-hidden="true">·</span>
                <span>{flatEntries.length} item</span>
              </div>
            )}
          </div>
        </div>

        {/* Grid Ikon Bersih Flat — 10 kolom selaras dengan tampilan Icons di Launcher */}
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-x-1.5 sm:gap-x-3 2xl:gap-x-4 gap-y-4 sm:gap-y-7">
          {visibleEntries.length > 0 ? (
            visibleEntries.map((entry) => (
              <LauncherIconTile
                key={entry.key}
                title={entry.item.title}
                subtitle={entry.componentLabel}
                to={entry.item.to}
                icon={entry.icon}
                iconBg={{ className: entry.gradient }}
              />
            ))
          ) : (
            <LauncherIconTile
              title={book.title}
              subtitle={book.subtitle || (mainTarget.pathname ? "Buka modul" : "Modul")}
              to={book.to}
              icon={DisplayIcon}
              customImageSrc={book.customImageSrc}
              iconBg={book.iconBg}
              disabled={!mainTarget.pathname}
            />
          )}
        </div>
      </motion.div>
    </>
  );
}
