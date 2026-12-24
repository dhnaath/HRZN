import { IS_MRDN, ownsProductWorkspace } from "@/core/product";
import React from "react";
import {
  Briefcase,
  Coins,
  Compass,
  GraduationCap,
  Heart,
  Landmark,
  Palette,
  Scale,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface LauncherPageOption {
  id: string;
  pageNumber: number;
  label: string;
  shortLabel: string;
  badge: string;
  icon: LucideIcon;
  to?: string;
}

const ALL_LAUNCHER_PAGE_OPTIONS: LauncherPageOption[] = [
  {
    id: "mode_phase_side",
    pageNumber: 1,
    label: "Phase: Self-Mutual-Organization",
    shortLabel: "Phase: Self-Mutual",
    badge: "12 Modules, 8 Analytics, 8 Records, +20 Others",
    icon: Compass,
    to: "/phase-mutual-self-organization",
  },
  {
    id: "financial",
    pageNumber: 2,
    label: "Spectrum: Finance and Wealth",
    shortLabel: "Spectrum: Finance",
    badge: "25 Modules, 22 Analytics, 22 Records, +56 Others",
    icon: Coins,
    to: "/financial-planning-and-wealth-management",
  },
  {
    id: "mode_business",
    pageNumber: 3,
    label: "M.B.A. (Master of Business Administration)",
    shortLabel: "M.B.A. (Business Admin)",
    badge: "27 Modul • Strategic Business Frameworks",
    icon: Store,
    to: "/business-administration-and-operations-management",
  },
  {
    id: "mode_public_affairs",
    pageNumber: 4,
    label: "M.P.A. (Master of Public Administration)",
    shortLabel: "M.P.A. (Public Admin)",
    badge: "10 Modul • Public Policy & Relations",
    icon: Landmark,
    to: "/policy-affairs-and-public-relations",
  },
  {
    id: "mode_employment",
    pageNumber: 5,
    label: "M.M. (Master of Management)",
    shortLabel: "M.M. (Master of Management)",
    badge: "19 Modules, 18 Features, 16 Tools, +42 Others",
    icon: Briefcase,
    to: "/productivity-workspace-and-workflow-systems",
  },
  {
    id: "mode_creative",
    pageNumber: 6,
    label: "M.A. (Master of Arts)",
    shortLabel: "M.A. (Master of Arts)",
    badge: "6 Modules, 4 Records, 3 Features, +11 Others",
    icon: Palette,
    to: "/creative-workspace-and-media-production",
  },
  {
    id: "mode_research",
    pageNumber: 7,
    label: "M.Ed. (Master of Education)",
    shortLabel: "M.Ed. (Master of Education)",
    badge: "12 Modules, 13 Tools, 13 Analytics, +46 Others",
    icon: GraduationCap,
    to: "/research-foundations-and-reference-frameworks",
  },
  {
    id: "mode_personal",
    pageNumber: 8,
    label: "PA: Personal Assistant",
    shortLabel: "PA: Personal Assistant",
    badge: "14 Modules, 29 Records, 12 Tools, +49 Others",
    icon: Heart,
    to: "/personal-life-management",
  },
  {
    id: "mode_networks",
    pageNumber: 9,
    label: "ES: Executive Secretary",
    shortLabel: "ES: Executive Secretary",
    badge: "8 Modules, 23 Records, 9 Workflows, +14 Others",
    icon: Users,
    to: "/contact-directory-and-social-networks",
  },
  {
    id: "mode_sharia",
    pageNumber: 10,
    label: "Islam: Principles, Sharia, and Ethics",
    shortLabel: "Islam: Sharia & Ethics",
    badge: "10 Modules, 19 Records, 17 Tools, +33 Others",
    icon: Scale,
    to: "/islamic-principles-and-sharia-values",
  },
];

export const LAUNCHER_PAGE_OPTIONS = ALL_LAUNCHER_PAGE_OPTIONS
  .filter((page) => ownsProductWorkspace(page.id))
  .map((page, index) => ({ ...page, pageNumber: index + 1,
    ...(IS_MRDN && page.id === "mode_employment" ? { label: "Household Operations", shortLabel: "Household Operations" } : {})
  }));

export function renderFormattedLauncherPageTitle(
  pageId: string,
  fallbackLabel: string
): React.ReactNode {
  if (IS_MRDN && pageId === "mode_employment") return "Household Operations";
  switch (pageId) {
    case "mode_phase_side":
      return (
        <>
          <span className="font-normal">Phase:</span> Self
          <span className="font-normal">-</span>Mutual
          <span className="font-normal">-</span>Organization
        </>
      );
    case "financial":
      return (
        <>
          <span className="font-normal">Spectrum:</span> Finance{" "}
          <span className="font-normal">and</span> Wealth
        </>
      );
    case "mode_business":
      return (
        <>
          <span className="font-normal">M.B.A. (Master of</span> Business{" "}
          <span className="font-normal">Administration)</span>
        </>
      );
    case "mode_public_affairs":
      return (
        <>
          <span className="font-normal">M.P.A. (Master of</span> Public{" "}
          <span className="font-normal">Administration)</span>
        </>
      );
    case "mode_employment":
      return (
        <>
          <span className="font-normal">M.M. (Master of</span> Management
          <span className="font-normal">)</span>
        </>
      );
    case "mode_creative":
      return (
        <>
          <span className="font-normal">M.A. (Master of</span> Arts
          <span className="font-normal">)</span>
        </>
      );
    case "mode_research":
      return (
        <>
          <span className="font-normal">M.Ed. (Master of</span> Education
          <span className="font-normal">)</span>
        </>
      );
    case "mode_personal":
      return (
        <>
          <span className="font-normal">PA: Personal</span> Assistant
        </>
      );
    case "mode_networks":
      return (
        <>
          <span className="font-normal">ES: Executive</span> Secretary
        </>
      );
    case "mode_sharia":
      return (
        <>
          <span className="font-normal">Islam:</span> Principles
          <span className="font-normal">,</span> Sharia
          <span className="font-normal">, and</span> Ethics
        </>
      );
    default:
      return fallbackLabel;
  }
}

const authoritativeBadgePages = new Set<string>();

export function syncLauncherPageBadge(
  pageId: string,
  badge: string,
  authoritative = false
): void {
  const option = LAUNCHER_PAGE_OPTIONS.find((p) => p.id === pageId);
  if (!option || !badge) return;
  if (!authoritative && authoritativeBadgePages.has(pageId)) return;
  if (authoritative) {
    authoritativeBadgePages.add(pageId);
  }
  option.badge = badge;
}

export function getLauncherPageOption(
  pageId?: string | null
): LauncherPageOption | undefined {
  if (!pageId) return undefined;
  return LAUNCHER_PAGE_OPTIONS.find((p) => p.id === pageId || p.to === pageId);
}
