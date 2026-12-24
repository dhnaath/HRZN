import type React from "react";
import type { ModuleComponentCategory } from "@/components/common/MBACard";
import {
  Palette,
  Film,
  PenTool,
  Radio,
  Camera,
  Gamepad2,
} from "lucide-react";

export type CreativeCategory = "all" | "design" | "publishing" | "production" | "interactive";

export interface CreativeSubMenu {
  id: string;
  label: string;
  to: string;
  inverted?: boolean;
  componentCategory: ModuleComponentCategory;
}

export interface CreativeAppItem {
  id: string;
  name: string;
  category: "design" | "publishing" | "production" | "interactive";
  categoryLabel: string;
  shortDesc: string;
  to: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  badge: string;
  accentGradient: string;
  accentBorder: string;
  badgeBg: string;
  badgeText: string;
  subMenus: CreativeSubMenu[];
}

export const CREATIVE_APPS: CreativeAppItem[] = [
  {
    id: "design-studio",
    name: "Design Management",
    category: "design",
    categoryLabel: "Design",
    shortDesc:
      "Kanvas perancangan grafis visual, inkubasi papan ide kreatif, serta repositori palet warna, tipografi, dan aset branding.",
    to: "/design",
    icon: Palette,
    badge: "Design Management",
    accentGradient: "from-pink-500 to-rose-600",
    accentBorder: "border-pink-500/30 hover:border-pink-500/60",
    badgeBg: "bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30",
    badgeText: "Design",
    subMenus: [
      { id: "design-canvas", label: "Design Workspace", to: "/design", componentCategory: "Features" },
      { id: "ideas-board", label: "Creative Ideas", to: "/ideas", componentCategory: "Tools" },
    ],
  },
  {
    id: "film-video-production",
    name: "Video Production",
    category: "production",
    categoryLabel: "Production",
    shortDesc:
      "Manajemen pra-produksi video, naskah skenario, storyboard sinematik, dan kurasi katalog film referensi.",
    to: "/movies",
    icon: Film,
    badge: "Video Production",
    accentGradient: "from-purple-500 to-indigo-600",
    accentBorder: "border-purple-500/30 hover:border-purple-500/60",
    badgeBg: "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30",
    badgeText: "Production",
    subMenus: [
      { id: "film-catalog", label: "Film Library", to: "/movies", componentCategory: "Records" },
    ],
  },
  {
    id: "writing-editorial",
    name: "Writing and Publishing",
    category: "publishing",
    categoryLabel: "Publishing",
    shortDesc:
      "Editor penulisan esai, artikel publikasi editorial bebas distraksi, dan draft naskah konten digital second brain.",
    to: "/writing",
    icon: PenTool,
    badge: "Writing & Publishing",
    accentGradient: "from-amber-500 to-orange-600",
    accentBorder: "border-amber-500/30 hover:border-amber-500/60",
    badgeBg: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    badgeText: "Publishing",
    subMenus: [
      { id: "writing-editor", label: "Writing Workspace", to: "/writing", componentCategory: "Features" },
      { id: "quick-notes", label: "Quick Notes", to: "/catatan", inverted: false, componentCategory: "Records" },
      { id: "editorial-drafts", label: "Document Manager", to: "/documents", componentCategory: "Records" },
    ],
  },
  {
    id: "audio-podcast-studio",
    name: "Audio Production",
    category: "production",
    categoryLabel: "Production",
    shortDesc:
      "Perencanaan episode podcast, produksi rekaman audio & wawancara, serta manajemen trek musik pengiring.",
    to: "/podcasts",
    icon: Radio,
    badge: "Audio Production",
    accentGradient: "from-teal-500 to-emerald-600",
    accentBorder: "border-teal-500/30 hover:border-teal-500/60",
    badgeBg: "bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30",
    badgeText: "Production",
    subMenus: [
      { id: "podcast-episodes", label: "Podcast Library", to: "/podcasts", componentCategory: "Records" },
      { id: "music-library", label: "Music Library", to: "/music", componentCategory: "Records" },
    ],
  },
  {
    id: "photography-gallery",
    name: "Photography and Media",
    category: "production",
    categoryLabel: "Production",
    shortDesc:
      "Manajemen album fotografi, kurasi visual moodboard, dan katalog arsip resolusi tinggi untuk kebutuhan produksi.",
    to: "/photography",
    icon: Camera,
    badge: "Photography & Media",
    accentGradient: "from-cyan-500 to-blue-600",
    accentBorder: "border-cyan-500/30 hover:border-cyan-500/60",
    badgeBg: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
    badgeText: "Production",
    subMenus: [
      { id: "photo-gallery", label: "Photo Gallery", to: "/photography", componentCategory: "Records" },
    ],
  },
  {
    id: "games-interactive",
    name: "Interactive Media",
    category: "interactive",
    categoryLabel: "Interactive",
    shortDesc:
      "Simulasi logika interaktif, konsep mekanika permainan gamifikasi, dan repositori aset media interaktif.",
    to: "/games",
    icon: Gamepad2,
    badge: "Interactive Media",
    accentGradient: "from-indigo-500 to-violet-600",
    accentBorder: "border-indigo-500/30 hover:border-indigo-500/60",
    badgeBg: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
    badgeText: "Interactive",
    subMenus: [
      { id: "interactive-games", label: "Interactive Games", to: "/games", componentCategory: "Features" },
      { id: "interactive-sims", label: "Innovations Hub", to: "/records/innovations-hub", componentCategory: "Features" },
    ],
  },
];

export const CREATIVE_CATEGORY_TABS: {
  id: CreativeCategory;
  label: string;
  count: number;
}[] = [
  { id: "all", label: "Semua", count: CREATIVE_APPS.length },
  { id: "design", label: "Design", count: CREATIVE_APPS.filter((a) => a.category === "design").length },
  { id: "publishing", label: "Publishing", count: CREATIVE_APPS.filter((a) => a.category === "publishing").length },
  { id: "production", label: "Production", count: CREATIVE_APPS.filter((a) => a.category === "production").length },
  { id: "interactive", label: "Interactive", count: CREATIVE_APPS.filter((a) => a.category === "interactive").length },
];

export const CREATIVE_TOTAL_MODULES = CREATIVE_APPS.length;
export const CREATIVE_TOOLS_COUNT = CREATIVE_APPS.reduce(
  (sum, app) => sum + app.subMenus.filter((s) => s.componentCategory === "Tools").length,
  0
);
export const CREATIVE_FEATURES_COUNT = CREATIVE_APPS.reduce(
  (sum, app) => sum + app.subMenus.filter((s) => s.componentCategory !== "Tools").length,
  0
);
export const CREATIVE_TOTAL_BADGE = `${CREATIVE_TOTAL_MODULES} Modul • ${CREATIVE_FEATURES_COUNT} Features • ${CREATIVE_TOOLS_COUNT} Tools`;
export const CREATIVE_SUMMARY_DESC = CREATIVE_CATEGORY_TABS.map(
  (t) => `${t.label} (${t.count})`
).join(" · ");
