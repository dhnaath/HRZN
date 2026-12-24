import { useState, useMemo } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { lazyNamed } from "@/core/lazyRoute";
import type { WealthSuretyTab } from "@/features/financial-wealth-modules/WealthSuretySuiteApp";
import type { WealthFlowCashflowTab } from "@/features/financial-wealth-modules/WealthFlowCashflowApp";
import type { WealthFlowTaxAutoTab } from "@/features/financial-wealth-modules/WealthFlowTaxAutomationApp";
import type { WealthBuildCapitalPortfolioTab } from "@/features/financial-wealth-modules/WealthBuildCapitalPortfolioApp";
import type { WealthBuildNetWorthBooksTab } from "@/features/financial-wealth-modules/WealthBuildNetWorthBooksApp";
import type { WealthGrowProfileAllocTab } from "@/features/financial-wealth-modules/WealthGrowProfileAllocationApp";
import type { WealthGrowEffRebalanceTab } from "@/features/financial-wealth-modules/WealthGrowEfficiencyRebalanceApp";
import type { WealthLegacyGovGivingTab } from "@/features/financial-wealth-modules/WealthLegacyGovernanceGivingApp";
import type { WealthLegacyEstateTransferTab } from "@/features/financial-wealth-modules/WealthLegacyEstateTransferApp";

const WealthSuretySuiteApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthSuretySuiteApp"),
  "WealthSuretySuiteApp",
);
const WealthFlowCashflowApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthFlowCashflowApp"),
  "WealthFlowCashflowApp",
);
const WealthFlowTaxAutomationApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthFlowTaxAutomationApp"),
  "WealthFlowTaxAutomationApp",
);
const WealthBuildCapitalPortfolioApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthBuildCapitalPortfolioApp"),
  "WealthBuildCapitalPortfolioApp",
);
const WealthBuildNetWorthBooksApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthBuildNetWorthBooksApp"),
  "WealthBuildNetWorthBooksApp",
);
const WealthGrowProfileAllocationApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthGrowProfileAllocationApp"),
  "WealthGrowProfileAllocationApp",
);
const WealthGrowEfficiencyRebalanceApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthGrowEfficiencyRebalanceApp"),
  "WealthGrowEfficiencyRebalanceApp",
);
const WealthLegacyGovernanceGivingApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthLegacyGovernanceGivingApp"),
  "WealthLegacyGovernanceGivingApp",
);
const WealthLegacyEstateTransferApp = lazyNamed(
  () => import("@/features/financial-wealth-modules/WealthLegacyEstateTransferApp"),
  "WealthLegacyEstateTransferApp",
);
import {
  Scale,
  Globe,
  Umbrella,
  Vault,
  Lock,
  CreditCard,
  ArrowRightLeft,
  Banknote,
  Receipt,
  Activity,
  Brain,
  Network,
  Briefcase,
  Landmark,
  BookOpen,
  PieChart,
  Zap,
  TrendingUp,
  RefreshCw,
  GraduationCap,
  Building,
  HeartHandshake,
  ReceiptText,
  Gift,
  Coins,
  DollarSign,
  ShoppingCart,
  Wallet,
  Home,
  ScrollText,
  Binary,
  Lightbulb,
  HeartPulse,
  LineChart,
  Package,
  Calculator,
  Key,
  Users,
  Layers,
  ShieldCheck,
  Heart,
  Shield,
  Sprout,
  FileText,
  CalendarDays,
  Settings,
  CheckSquare,
  type LucideIcon,
} from "lucide-react";
import { type NavItem } from "@/config/nav";
import { HeaderNavPills, ShellHeader } from "@/app/shell-header";
import {
  MBACard,
  buildModuleCategoryGroups,
  type ModuleComponentCategory,
} from "@/components/common/MBACard";
import { MovedCardsSection } from "@/components/common/MovedCardsGridItems";
import {
  LauncherPageProvider,
  adjustCategoryTabsCount,
  syncLauncherPageBadge,
  useCardPageMover,
  useCurrentLauncherPage,
} from "@/hooks/useCardPageMover";
import { usePinnedCards, sortCardsWithPinned } from "@/hooks/usePinnedCards";
import { useLanguage, type Language } from "@/features/finance/hooks/useLanguage";


import {
  STANDALONE_FINANCIAL_APPS,
  FIN_CATEGORY_TABS,
  FIN_TOTAL_BADGE,
  type FinancialStandaloneFeature,
  type StandaloneFinancialAppDef,
  type FinancialCategoryTab,
} from "./financialWealth.catalog";
export {
  STANDALONE_FINANCIAL_APPS,
  FIN_CATEGORY_TABS,
  FIN_TOTAL_MODULES,
  FIN_TOOLS_COUNT,
  FIN_FEATURES_COUNT,
  FIN_TOTAL_BADGE,
  FIN_SUMMARY_DESC,
  type FinancialStandaloneFeature,
  type StandaloneFinancialAppDef,
  type FinancialCategoryTab,
} from "./financialWealth.catalog";

interface FinancialWealthSectionProps {
  isActive?: boolean;
  page?: {
    title: string;
    subCategories: { title: string; rawItems: NavItem[] }[];
  };
  favorites: string[];
  toggleFavorite: (to: string) => void;
  setActiveFolder?: (folder: any) => void;
  getGradient: (name: string) => string;
  FolderTile?: any;
}



import {
  WEALTH_STAGE_MAIN_BOXES,
  WEALTH_STAGE_PRINCIPLES_I18N,
  type StageFeatureItem,
  type WealthStageMainBoxDef,
} from "./wealthStages.catalog";
export {
  WEALTH_STAGE_MAIN_BOXES,
  WEALTH_STAGE_PRINCIPLES_I18N,
  type StageFeatureItem,
  type WealthStageMainBoxDef,
} from "./wealthStages.catalog";

interface CategorySectionViewProps {
  stage: WealthStageMainBoxDef;
  apps: StandaloneFinancialAppDef[];
  favorites: string[];
  toggleFavorite: (to: string) => void;
  getGradient?: (title: string) => string;
}

function CategorySectionView({
  stage,
  apps,
  favorites,
  toggleFavorite,
  getGradient,
}: CategorySectionViewProps) {
  return (
    <section id={`category-${stage.id}`} className="w-full">
      {/* Grid Kotak-Kotak Modul (Gaya Seperti di Page Lain dengan MBACard) */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4.5 sm:gap-5">
        {apps.map((app) => (
          <MBACard
            key={app.id}
            title={app.title}
            to={app.to}
            icon={app.icon}
            badge={app.categoryLabel}
            shortDesc={app.subtitle}
            gradient={getGradient ? getGradient(app.title) : undefined}
            categoryGroups={buildModuleCategoryGroups(app.features, app.to)}
            features={app.features?.map((f) => ({
              title: f.title,
              to: f.to,
              icon: f.icon,
              inverted: f.inverted,
            }))}
            isFav={favorites.includes(app.to)}
            toggleFavorite={toggleFavorite}
          />
        ))}
      </div>
    </section>
  );
}

syncLauncherPageBadge("financial", FIN_TOTAL_BADGE);

export function FinancialWealthSection({
  favorites,
  toggleFavorite,
  getGradient,
}: FinancialWealthSectionProps) {
  const navigate = useNavigate();
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const [selectedTab, setSelectedTab] = useState<FinancialCategoryTab>("all");
  const lang = useLanguage();
  const pageId = useCurrentLauncherPage("financial") || "financial";
  const { getPageCountDelta } = useCardPageMover();
  const { pinnedList } = usePinnedCards(pageId);

  const { activeModule, activeTabParam } = useMemo(() => {
    const params = new URLSearchParams(searchStr || "");
    return {
      activeModule: (params.get("module") || "").trim().toLowerCase(),
      activeTabParam: (params.get("tab") || "").trim().toLowerCase(),
    };
  }, [searchStr]);

  const goBackToFinancialHub = () => {
    navigate({ to: "/financial-planning-and-wealth-management" } as any);
  };

  const openFinancialModuleTab = (mod: string, nextTab: string) => {
    navigate({
      to: "",
      search: { module: mod, tab: nextTab },
    } as any);
  };

  const displayedStages = useMemo(() => {
    if (selectedTab === "all" || selectedTab === "spectrum") {
      return WEALTH_STAGE_MAIN_BOXES;
    }
    return WEALTH_STAGE_MAIN_BOXES.filter((s) => s.id === selectedTab);
  }, [selectedTab]);

  const allLabel = lang === "en" ? "All" : lang === "zh" ? "全部" : "Semua";
  const localizedTabs = useMemo(
    () =>
      FIN_CATEGORY_TABS.map((t) =>
        t.id === "all" ? { ...t, label: allLabel } : t
      ),
    [allLabel]
  );

  // Suite 1: Wealth Surety (7 tabs)
  if (activeModule === "wealth-surety") {
    const validTabs: WealthSuretyTab[] = [
      "compliance-records",
      "benefit-coverage-audit",
      "public-claims-records",
      "policy-records",
      "coverage-assessment",
      "claims-management",
      "reserve-analysis",
    ];
    const resolvedTab: WealthSuretyTab = validTabs.includes(
      activeTabParam as WealthSuretyTab
    )
      ? (activeTabParam as WealthSuretyTab)
      : "compliance-records";
    return (
      <WealthSuretySuiteApp
        activeTab={resolvedTab}
        onChangeTab={(t) => openFinancialModuleTab("wealth-surety", t)}
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 2: Wealth Flow Cashflow & Liquidity (7 tabs)
  if (activeModule === "wealth-flow-cashflow") {
    const validTabs: WealthFlowCashflowTab[] = [
      "liability-records",
      "budget-analysis",
      "income-forecast",
      "account-records",
      "cashflow-dashboard",
      "liquidity-analysis",
      "liquidity-forecast",
    ];
    const resolvedTab: WealthFlowCashflowTab = validTabs.includes(
      activeTabParam as WealthFlowCashflowTab
    )
      ? (activeTabParam as WealthFlowCashflowTab)
      : "liability-records";
    return (
      <WealthFlowCashflowApp
        activeTab={resolvedTab}
        onChangeTab={(t) => openFinancialModuleTab("wealth-flow-cashflow", t)}
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 3: Wealth Flow Tax & Automation (5 tabs)
  if (activeModule === "wealth-flow-tax-auto") {
    const validTabs: WealthFlowTaxAutoTab[] = [
      "tax-records",
      "tax-analysis",
      "tax-guide",
      "payment-schedule",
      "savings-automation",
    ];
    const resolvedTab: WealthFlowTaxAutoTab = validTabs.includes(
      activeTabParam as WealthFlowTaxAutoTab
    )
      ? (activeTabParam as WealthFlowTaxAutoTab)
      : "tax-records";
    return (
      <WealthFlowTaxAutomationApp
        activeTab={resolvedTab}
        onChangeTab={(t) => openFinancialModuleTab("wealth-flow-tax-auto", t)}
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 4: Wealth Build Capital & Portfolio (6 tabs)
  if (activeModule === "wealth-build-capital-portfolio") {
    const validTabs: WealthBuildCapitalPortfolioTab[] = [
      "capital-assessment",
      "advisor-records",
      "advisor-assessment",
      "portfolio-dashboard",
      "portfolio-analysis",
      "asset-valuation",
    ];
    const resolvedTab: WealthBuildCapitalPortfolioTab = validTabs.includes(
      activeTabParam as WealthBuildCapitalPortfolioTab
    )
      ? (activeTabParam as WealthBuildCapitalPortfolioTab)
      : "capital-assessment";
    return (
      <WealthBuildCapitalPortfolioApp
        activeTab={resolvedTab}
        onChangeTab={(t) =>
          openFinancialModuleTab("wealth-build-capital-portfolio", t)
        }
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 5: Wealth Build Net Worth & Book Entry (4 tabs)
  if (activeModule === "wealth-build-networth-books") {
    const validTabs: WealthBuildNetWorthBooksTab[] = [
      "net-worth-calculator",
      "net-worth-records",
      "ledger-records",
      "reconciliation-tools",
    ];
    const resolvedTab: WealthBuildNetWorthBooksTab = validTabs.includes(
      activeTabParam as WealthBuildNetWorthBooksTab
    )
      ? (activeTabParam as WealthBuildNetWorthBooksTab)
      : "net-worth-calculator";
    return (
      <WealthBuildNetWorthBooksApp
        activeTab={resolvedTab}
        onChangeTab={(t) =>
          openFinancialModuleTab("wealth-build-networth-books", t)
        }
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 6: Wealth Grow Risk Profile & Allocation (6 tabs)
  if (activeModule === "wealth-grow-profile-alloc") {
    const validTabs: WealthGrowProfileAllocTab[] = [
      "risk-capacity-calculator",
      "investor-profile",
      "suitability-report-template",
      "allocation-planner",
      "allocation-analysis",
      "allocation-settings",
    ];
    const resolvedTab: WealthGrowProfileAllocTab = validTabs.includes(
      activeTabParam as WealthGrowProfileAllocTab
    )
      ? (activeTabParam as WealthGrowProfileAllocTab)
      : "risk-capacity-calculator";
    return (
      <WealthGrowProfileAllocationApp
        activeTab={resolvedTab}
        onChangeTab={(t) =>
          openFinancialModuleTab("wealth-grow-profile-alloc", t)
        }
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 7: Wealth Grow Efficiency & Rebalancing (4 tabs)
  if (activeModule === "wealth-grow-eff-rebalance") {
    const validTabs: WealthGrowEffRebalanceTab[] = [
      "fee-calculator",
      "product-comparison",
      "rebalancing-calculator",
      "rebalancing-workflow",
    ];
    const resolvedTab: WealthGrowEffRebalanceTab = validTabs.includes(
      activeTabParam as WealthGrowEffRebalanceTab
    )
      ? (activeTabParam as WealthGrowEffRebalanceTab)
      : "fee-calculator";
    return (
      <WealthGrowEfficiencyRebalanceApp
        activeTab={resolvedTab}
        onChangeTab={(t) =>
          openFinancialModuleTab("wealth-grow-eff-rebalance", t)
        }
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 8: Wealth Legacy Governance & Giving (7 tabs)
  if (activeModule === "wealth-legacy-gov-giving") {
    const validTabs: WealthLegacyGovGivingTab[] = [
      "learning-plan",
      "learning-records",
      "family-asset-registry",
      "governance-framework",
      "governance-workflow",
      "giving-analysis",
      "giving-planner",
    ];
    const resolvedTab: WealthLegacyGovGivingTab = validTabs.includes(
      activeTabParam as WealthLegacyGovGivingTab
    )
      ? (activeTabParam as WealthLegacyGovGivingTab)
      : "learning-plan";
    return (
      <WealthLegacyGovernanceGivingApp
        activeTab={resolvedTab}
        onChangeTab={(t) =>
          openFinancialModuleTab("wealth-legacy-gov-giving", t)
        }
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  // Suite 9: Wealth Legacy Estate & Transfer (7 tabs)
  if (activeModule === "wealth-legacy-estate-transfer") {
    const validTabs: WealthLegacyEstateTransferTab[] = [
      "settlement-records",
      "settlement-checklist",
      "beneficiary-registry",
      "estate-calculator",
      "estate-guide",
      "transfer-records",
      "distribution-planner",
    ];
    const resolvedTab: WealthLegacyEstateTransferTab = validTabs.includes(
      activeTabParam as WealthLegacyEstateTransferTab
    )
      ? (activeTabParam as WealthLegacyEstateTransferTab)
      : "settlement-records";
    return (
      <WealthLegacyEstateTransferApp
        activeTab={resolvedTab}
        onChangeTab={(t) =>
          openFinancialModuleTab("wealth-legacy-estate-transfer", t)
        }
        onBackToHub={goBackToFinancialHub}
      />
    );
  }

  return (
    <LauncherPageProvider pageId={pageId}>
    <div className="w-full flex flex-col">
      {/* Portaled ShellHeader: Clean Category Selector di Top Right Bar */}
      <ShellHeader>
        <HeaderNavPills
          items={adjustCategoryTabsCount(localizedTabs, getPageCountDelta(pageId))}
          activeId={selectedTab}
          onSelect={(id) => setSelectedTab(id)}
        />
      </ShellHeader>

      <div className="w-full mx-auto pt-3 sm:pt-4 space-y-8 sm:space-y-9">
        {/* Title */}
        <div className="text-center">
          <h3 className="text-2xl sm:text-3xl font-bold text-foreground/90 tracking-tight flex items-center justify-center gap-2">
            <span><span className="font-normal">Spectrum:</span> Finance <span className="font-normal">and</span> Wealth</span>
          </h3>
        </div>

        {selectedTab === "all" && (
          <MovedCardsSection pageId={pageId} className="mb-8" />
        )}

        {/* Konten Kategori: Menyatukan Semua Modul dalam 1 Grid 3-Kolom Bersih Tanpa Pembeda */}
        {selectedTab === "all" ? (
          <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4.5 sm:gap-5">
            {sortCardsWithPinned(
              STANDALONE_FINANCIAL_APPS,
              (a) => a.to || a.title,
              pinnedList
            ).map((app) => (
              <MBACard
                key={app.id}
                title={app.title}
                to={app.to}
                icon={app.icon}
                badge={app.categoryLabel}
                shortDesc={app.subtitle}
                gradient={getGradient ? getGradient(app.title) : undefined}
                categoryGroups={buildModuleCategoryGroups(app.features, app.to)}
                features={app.features?.map((f) => ({
                  title: f.title,
                  to: f.to,
                  icon: f.icon,
                  inverted: f.inverted,
                }))}
                isFav={favorites.includes(app.to)}
                toggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className="w-full space-y-10 sm:space-y-12">
            {displayedStages.map((stage) => {
              const stageApps = sortCardsWithPinned(
                STANDALONE_FINANCIAL_APPS.filter(
                  (app) => app.category === stage.id
                ),
                (a) => a.to || a.title,
                pinnedList
              );
              return (
                <CategorySectionView
                  key={stage.id}
                  stage={stage}
                  apps={stageApps}
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                  getGradient={getGradient}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
    </LauncherPageProvider>
  );
}
