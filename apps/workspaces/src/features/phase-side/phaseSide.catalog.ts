import type { ModuleComponentCategory } from "@/components/common/MBACard";
import {
  CheckCircle2,
  Compass,
  Eye,
  Heart,
  Layers,
  Lightbulb,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Workflow,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

export type PhaseSideCategory =
  | "all"
  | "self-shaping"
  | "mutual-mapping"
  | "organization-optimizing";

export interface PhaseSideSubMenu {
  id: string;
  label: string;
  to: string;
  inverted?: boolean;
  componentCategory: ModuleComponentCategory;
}

export interface PhaseSideAppItem {
  id: string;
  name: string;
  category: Exclude<PhaseSideCategory, "all">;
  categoryLabel: string;
  shortDesc: string;
  to: string;
  icon: LucideIcon;
  badge: string;
  accentGradient: string;
  badgeText: string;
  subMenus: PhaseSideSubMenu[];
}

export const PHASE_SIDE_APPS: PhaseSideAppItem[] = [
  // 1. Self-Shaping (4)
  {
    id: "phase-reliance",
    name: "Reliance",
    category: "self-shaping",
    categoryLabel: "Self-Shaping",
    shortDesc:
      "Self-reliance matrix for mapping single points of failure, critical operational dependencies, and emergency contingency plans.",
    to: "/reliance",
    icon: ShieldCheck,
    badge: "Self-Shaping",
    accentGradient: "from-indigo-500 to-blue-600",
    badgeText: "Self-Shaping",
    subMenus: [],
  },
  {
    id: "phase-sufficient",
    name: "Sufficient",
    category: "self-shaping",
    categoryLabel: "Self-Shaping",
    shortDesc:
      "Baseline resource sufficiency tracking reserve ratios, core capacity coverage, and sustainable operating buffers.",
    to: "/sufficient",
    icon: CheckCircle2,
    badge: "Self-Shaping",
    accentGradient: "from-emerald-500 to-teal-600",
    badgeText: "Self-Shaping",
    subMenus: [],
  },
  {
    id: "phase-improvement",
    name: "Improvement",
    category: "self-shaping",
    categoryLabel: "Self-Shaping",
    shortDesc:
      "Continuous Kaizen improvement engine focused on bottleneck elimination, operational efficiency, and cycle acceleration.",
    to: "/improvement",
    icon: TrendingUp,
    badge: "Self-Shaping",
    accentGradient: "from-sky-500 to-cyan-600",
    badgeText: "Self-Shaping",
    subMenus: [],
  },
  {
    id: "phase-development",
    name: "Development",
    category: "self-shaping",
    categoryLabel: "Self-Shaping",
    shortDesc:
      "Long-term capability evolution roadmap aligning skill mastery, strategic growth programs, and milestone progression.",
    to: "/development",
    icon: Sparkles,
    badge: "Self-Shaping",
    accentGradient: "from-violet-500 to-purple-600",
    badgeText: "Self-Shaping",
    subMenus: [],
  },

  // 2. Mutual-Mapping (4)
  {
    id: "phase-interact",
    name: "Interact",
    category: "mutual-mapping",
    categoryLabel: "Mutual-Mapping",
    shortDesc:
      "Bilateral stakeholder engagement hub logging touchpoints, communication reciprocity, sentiment trends, and next steps.",
    to: "/interact",
    icon: MessagesSquare,
    badge: "Mutual-Mapping",
    accentGradient: "from-blue-500 to-indigo-600",
    badgeText: "Mutual-Mapping",
    subMenus: [],
  },
  {
    id: "phase-interest",
    name: "Interest",
    category: "mutual-mapping",
    categoryLabel: "Mutual-Mapping",
    shortDesc:
      "Shared-interest alignment matrix balancing partner priorities, mutual value drivers, and collaborative incentives.",
    to: "/interest",
    icon: Heart,
    badge: "Mutual-Mapping",
    accentGradient: "from-rose-500 to-pink-600",
    badgeText: "Mutual-Mapping",
    subMenus: [],
  },
  {
    id: "phase-intersect",
    name: "Intersect",
    category: "mutual-mapping",
    categoryLabel: "Mutual-Mapping",
    shortDesc:
      "Cross-disciplinary convergence workspace identifying common ground across domains, teams, and multi-party initiatives.",
    to: "/intersect",
    icon: Layers,
    badge: "Mutual-Mapping",
    accentGradient: "from-amber-500 to-orange-600",
    badgeText: "Mutual-Mapping",
    subMenus: [],
  },
  {
    id: "phase-interdependence",
    name: "Interdependence",
    category: "mutual-mapping",
    categoryLabel: "Mutual-Mapping",
    shortDesc:
      "Mutualistic symbiosis tracker measuring reciprocal reliability, shared ecosystem nodes, and cooperative resilience.",
    to: "/interdependence",
    icon: Workflow,
    badge: "Mutual-Mapping",
    accentGradient: "from-teal-500 to-emerald-600",
    badgeText: "Mutual-Mapping",
    subMenus: [],
  },

  // 3. Organization-Optimizing (4)
  {
    id: "phase-insider",
    name: "Insider",
    category: "organization-optimizing",
    categoryLabel: "Organization-Optimizing",
    shortDesc:
      "Internal governance and organizational intelligence monitoring structural health, operating discipline, and core alignment.",
    to: "/insider",
    icon: Eye,
    badge: "Organization-Optimizing",
    accentGradient: "from-slate-600 to-zinc-800",
    badgeText: "Organization-Optimizing",
    subMenus: [],
  },
  {
    id: "phase-insight",
    name: "Insight",
    category: "organization-optimizing",
    categoryLabel: "Organization-Optimizing",
    shortDesc:
      "Strategic intelligence synthesis transforming operational patterns and cross-functional findings into clear executive briefs.",
    to: "",
    icon: Lightbulb,
    badge: "Organization-Optimizing",
    accentGradient: "from-yellow-500 to-amber-600",
    badgeText: "Organization-Optimizing",
    subMenus: [],
  },
  {
    id: "phase-outward",
    name: "Outward",
    category: "organization-optimizing",
    categoryLabel: "Organization-Optimizing",
    shortDesc:
      "External environment observatory scanning market dynamics, regulatory shifts, competitive moves, and ecosystem signals.",
    to: "/outward",
    icon: Compass,
    badge: "Organization-Optimizing",
    accentGradient: "from-cyan-500 to-blue-600",
    badgeText: "Organization-Optimizing",
    subMenus: [],
  },
  {
    id: "phase-outlook",
    name: "Outlook",
    category: "organization-optimizing",
    categoryLabel: "Organization-Optimizing",
    shortDesc:
      "Forward-looking horizon modeling projecting multi-quarter scenarios, strategic readiness, and future expansion paths.",
    to: "",
    icon: BarChart3,
    badge: "Organization-Optimizing",
    accentGradient: "from-purple-500 to-indigo-600",
    badgeText: "Organization-Optimizing",
    subMenus: [],
  },
];

export const PHASE_SIDE_CATEGORY_TABS: {
  id: PhaseSideCategory;
  label: string;
  count: number;
}[] = [
  { id: "all", label: "All", count: PHASE_SIDE_APPS.length },
  {
    id: "self-shaping",
    label: "Self-Shaping",
    count: PHASE_SIDE_APPS.filter((a) => a.category === "self-shaping").length,
  },
  {
    id: "mutual-mapping",
    label: "Mutual-Mapping",
    count: PHASE_SIDE_APPS.filter((a) => a.category === "mutual-mapping").length,
  },
  {
    id: "organization-optimizing",
    label: "Organization-Optimizing",
    count: PHASE_SIDE_APPS.filter((a) => a.category === "organization-optimizing").length,
  },
];

export const PHASE_SIDE_TOTAL_MODULES = PHASE_SIDE_APPS.length;
export const PHASE_SIDE_TOOLS_COUNT = PHASE_SIDE_APPS.reduce(
  (sum, app) => sum + app.subMenus.filter((s) => s.componentCategory === "Tools").length,
  0
);
export const PHASE_SIDE_FEATURES_COUNT = PHASE_SIDE_APPS.reduce(
  (sum, app) => sum + app.subMenus.filter((s) => s.componentCategory !== "Tools").length,
  0
);
export const PHASE_SIDE_TOTAL_BADGE = `${PHASE_SIDE_TOTAL_MODULES} Modules • ${PHASE_SIDE_FEATURES_COUNT} Features • ${PHASE_SIDE_TOOLS_COUNT} Tools`;
export const PHASE_SIDE_SUMMARY_DESC = PHASE_SIDE_CATEGORY_TABS.filter(
  (t) => t.id !== "all"
)
  .map((t) => `${t.label} (${t.count})`)
  .join(" · ");
