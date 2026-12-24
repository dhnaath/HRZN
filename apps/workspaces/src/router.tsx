import { IS_MRDN, PRODUCT_NAME, ownsProductRoute, switchDestination, MRDN_NATIVE_URL } from "@/core/product";
import React from "react";
import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Link,
  useRouterState,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import { AppShell } from "@/app/app-shell";
import { getCurrentSession } from "@/core/session";
import { resolveAccess } from "@/core/routeAccess";
import { getHierarchyPage } from "@/core/hierarchyRegistry";
import { lazyDefault, lazyNamed } from "@/core/lazyRoute";
import {
  resolveAkadId,
  resolveProhibitedId,
} from "@/features/syariah/syariahRouteIds";
import { useFavorites } from "@/hooks/useFavorites";
import { getGradient } from "@/features/launcher/ModeSectionView";

// Keep home launcher eager so "/" renders immediately without a loading flash
import { LauncherPage } from "./routes/LauncherPage";

// Core portals & unified 4-level hierarchy funnel (lazy)
const AccessDeniedPage = lazyNamed(() => import("./routes/CorePortals"), "AccessDeniedPage");
const ExecutiveDashboardPage = lazyNamed(() => import("./routes/CorePortals"), "HomeDashboardPage");
const HomeDashboardPage = lazyNamed(() => import("@/features/home/HomeDashboardPage"), "HomeDashboardPage");
const PartnerWorkspacePage = lazyNamed(() => import("./routes/CorePortals"), "PartnerWorkspacePage");
const PortalWorkspacePage = lazyNamed(() => import("./routes/CorePortals"), "PortalWorkspacePage");

const HierarchyDirectoryPage = lazyNamed(
  () => import("@/features/hierarchy/HierarchyPages"),
  "HierarchyDirectoryPage",
);
const HierarchyCategoryPage = lazyNamed(
  () => import("@/features/hierarchy/HierarchyPages"),
  "HierarchyCategoryPage",
);
const HierarchyModulePage = lazyNamed(
  () => import("@/features/hierarchy/HierarchyPages"),
  "HierarchyModulePage",
);

// Parameterized route views (keep curriculum & framework catalogs out of entry chunk)
const KurasiChapterRouteContent = lazyNamed(
  () => import("./routes/LazyParamRouteViews"),
  "KurasiChapterRouteContent",
);
const FrameworkSlugRouteContent = lazyNamed(
  () => import("./routes/LazyParamRouteViews"),
  "FrameworkSlugRouteContent",
);

// Pre-wrapped AppShell Views from NonWhiteAppRenderer (lazy)
const loadNonWhiteApps = () => import("@/features/nonWhiteApps/NonWhiteAppRenderer");
const CatatanView = lazyNamed(loadNonWhiteApps, "CatatanView");
const CommodityView = lazyNamed(loadNonWhiteApps, "CommodityView");
const FrameworkByNameView = lazyNamed(loadNonWhiteApps, "FrameworkByNameView");
const IncotermsView = lazyNamed(loadNonWhiteApps, "IncotermsView");
const InvestmentAppView = lazyNamed(loadNonWhiteApps, "InvestmentAppView");
const KlienWorkspaceView = lazyNamed(loadNonWhiteApps, "KlienWorkspaceView");
const LainnyaView = lazyNamed(loadNonWhiteApps, "LainnyaView");
const MatrixAssetView = lazyNamed(loadNonWhiteApps, "MatrixAssetView");
const MatrixEarningView = lazyNamed(loadNonWhiteApps, "MatrixEarningView");
const MatrixExpenseView = lazyNamed(loadNonWhiteApps, "MatrixExpenseView");
const MatrixFinancialHealthView = lazyNamed(loadNonWhiteApps, "MatrixFinancialHealthView");
const MatrixLiabilityView = lazyNamed(loadNonWhiteApps, "MatrixLiabilityView");
const MatrixSwotView = lazyNamed(loadNonWhiteApps, "MatrixSwotView");
const MatrixTowsView = lazyNamed(loadNonWhiteApps, "MatrixTowsView");
const ShariaAkadView = lazyNamed(loadNonWhiteApps, "ShariaAkadView");
const ShariaTerlarangView = lazyNamed(loadNonWhiteApps, "ShariaTerlarangView");
const SocietyView = lazyNamed(loadNonWhiteApps, "SocietyView");
const SpectrumStageView = lazyNamed(loadNonWhiteApps, "SpectrumStageView");
const TaxAppView = lazyNamed(loadNonWhiteApps, "TaxAppView");
const ValuationView = lazyNamed(loadNonWhiteApps, "ValuationView");
const WaterView = lazyNamed(loadNonWhiteApps, "WaterView");
const WorkspaceModuleView = lazyNamed(loadNonWhiteApps, "WorkspaceModuleView");
const ZakatAppView = lazyNamed(loadNonWhiteApps, "ZakatAppView");

const LainnyaWorkspace = lazyNamed(
  () => import("@/features/standalone/LainnyaWorkspace"),
  "LainnyaWorkspace",
);
const ValueTreatedPage = lazyNamed(
  () => import("@/features/value-treated/ValueTreatedPage"),
  "ValueTreatedPage",
);

// Master workspace pages (lazy)
const BusinessOperationsCustomersPage = lazyNamed(
  () => import("@/features/business-operations/BusinessOperationsCustomersPage"),
  "BusinessOperationsCustomersPage",
);
const WorkProductivityPage = lazyNamed(
  () => import("@/features/work-productivity/WorkProductivityPage"),
  "WorkProductivityPage",
);
const CreativeWorkspaceMediaPage = lazyNamed(
  () => import("@/features/creative-workspace/CreativeWorkspaceMediaPage"),
  "CreativeWorkspaceMediaPage",
);
const ResearchFrameworksPage = lazyNamed(
  () => import("@/features/research-frameworks/ResearchFrameworksPage"),
  "ResearchFrameworksPage",
);
const IslamicPrinciplesShariaValuesPage = lazyNamed(
  () => import("@/features/syariah/IslamicPrinciplesShariaValuesPage"),
  "IslamicPrinciplesShariaValuesPage",
);
const PersonalLifePage = lazyNamed(
  () => import("@/features/personal-life/PersonalLifePage"),
  "PersonalLifePage",
);
const PublicRelationsPolicyAffairsPage = lazyNamed(
  () => import("@/features/public-affairs/PublicRelationsPolicyAffairsPage"),
  "PublicRelationsPolicyAffairsPage",
);
const ContactDirectoryNetworksPage = lazyNamed(
  () => import("@/features/social-networks/ContactDirectoryNetworksPage"),
  "ContactDirectoryNetworksPage",
);
const PhaseSidePage = lazyNamed(
  () => import("@/features/phase-side/PhaseSidePage"),
  "PhaseSidePage",
);
const FamilyCommunityPage = lazyNamed(
  () => import("@/features/family-community/FamilyCommunityPage"),
  "FamilyCommunityPage",
);
const HomeLeisurePage = lazyNamed(
  () => import("@/features/home-leisure/HomeLeisurePage"),
  "HomeLeisurePage",
);
const KnowledgeAndLearningPage = lazyNamed(
  () => import("@/features/knowledge-learning/KnowledgeAndLearningPage"),
  "KnowledgeAndLearningPage",
);

const FinancialWealthSection = lazyNamed(
  () => import("@/features/launcher/FinancialWealthSection"),
  "FinancialWealthSection",
);

// Curated, Credit, Product (lazy)
const CuratedApp = lazyDefault(() => import("@/features/curated/App"), "CuratedApp");
const CreditApp = lazyDefault(() => import("@/features/credit/App"), "CreditApp");
const ProductApp = lazyDefault(() => import("@/features/product/App"), "ProductApp");

// Standalone feature modules (lazy)
const ApprovalManagerApp = lazyNamed(() => import("@/features/approval-manager/ApprovalManagerApp"), "ApprovalManagerApp");
const AssetManagerApp = lazyNamed(() => import("@/features/asset-manager/AssetManagerApp"), "AssetManagerApp");
const BookmarkManagerApp = lazyNamed(() => import("@/features/bookmark-manager/BookmarkManagerApp"), "BookmarkManagerApp");
const CalendarApp = lazyNamed(() => import("@/features/calendar/CalendarApp"), "CalendarApp");
const CollaborationApp = lazyNamed(() => import("@/features/collaboration/CollaborationApp"), "CollaborationApp");
const CountdownApp = lazyNamed(() => import("@/features/countdown/CountdownApp"), "CountdownApp");
const DatabaseApp = lazyNamed(() => import("@/features/database/DatabaseApp"), "DatabaseApp");
const DeliverableManagerApp = lazyNamed(() => import("@/features/deliverable-manager/DeliverableManagerApp"), "DeliverableManagerApp");
const DocumentsApp = lazyNamed(() => import("@/features/documents/DocumentsApp"), "DocumentsApp");
const EisenhowerApp = lazyNamed(() => import("@/features/eisenhower/EisenhowerApp"), "EisenhowerApp");
const ExpenseTrackerApp = lazyNamed(() => import("@/features/expense-tracker/ExpenseTrackerApp"), "ExpenseTrackerApp");
const FocusTimerApp = lazyNamed(() => import("@/features/focus-timer/FocusTimerApp"), "FocusTimerApp");
const FormsApp = lazyNamed(() => import("@/features/forms/FormsApp"), "FormsApp");
const GoalManagerApp = lazyNamed(() => import("@/features/goal-manager/GoalManagerApp"), "GoalManagerApp");
const HabitTrackerApp = lazyNamed(() => import("@/features/habit-tracker/HabitTrackerApp"), "HabitTrackerApp");
const InteractionManagerApp = lazyNamed(() => import("@/features/interaction-manager/InteractionManagerApp"), "InteractionManagerApp");
const KanbanApp = lazyNamed(() => import("@/features/kanban/KanbanApp"), "KanbanApp");
const KnowledgeBaseApp = lazyNamed(() => import("@/features/knowledge-base/KnowledgeBaseApp"), "KnowledgeBaseApp");
const MeetingManagerApp = lazyNamed(() => import("@/features/meeting-manager/MeetingManagerApp"), "MeetingManagerApp");
const MilestoneManagerApp = lazyNamed(() => import("@/features/milestone-manager/MilestoneManagerApp"), "MilestoneManagerApp");
const NotesApp = lazyNamed(() => import("@/features/notes/NotesApp"), "NotesApp");
const NotificationCenterApp = lazyNamed(() => import("@/features/notification-center/NotificationCenterApp"), "NotificationCenterApp");
const PeopleManagerApp = lazyNamed(() => import("@/features/people-manager/PeopleManagerApp"), "PeopleManagerApp");
const PlannerApp = lazyNamed(() => import("@/features/planner/PlannerApp"), "PlannerApp");
const ProjectExecutionUnifiedPage = lazyNamed(
  () => import("@/features/project-manager/ProjectExecutionUnifiedModule"),
  "ProjectExecutionUnifiedPage",
);
const ReminderManagerApp = lazyNamed(() => import("@/features/reminder-manager/ReminderManagerApp"), "ReminderManagerApp");
const ResearchManagerApp = lazyNamed(() => import("@/features/research-manager/ResearchManagerApp"), "ResearchManagerApp");
const ResourceManagerApp = lazyNamed(() => import("@/features/resource-manager/ResourceManagerApp"), "ResourceManagerApp");
const ScheduleManagerApp = lazyNamed(() => import("@/features/schedule-manager/ScheduleManagerApp"), "ScheduleManagerApp");
const SearchManagerApp = lazyNamed(() => import("@/features/search-manager/SearchManagerApp"), "SearchManagerApp");
const StatisticsApp = lazyNamed(() => import("@/features/statistics/StatisticsApp"), "StatisticsApp");
const SubscriptionManagerApp = lazyNamed(() => import("@/features/subscription-manager/SubscriptionManagerApp"), "SubscriptionManagerApp");
const TaskManagerApp = lazyNamed(() => import("@/features/task-manager/TaskManagerApp"), "TaskManagerApp");
const TemplateManagerApp = lazyNamed(() => import("@/features/template-manager/TemplateManagerApp"), "TemplateManagerApp");
const TimeTrackerApp = lazyNamed(() => import("@/features/time-tracker/TimeTrackerApp"), "TimeTrackerApp");
const TimelineApp = lazyNamed(() => import("@/features/timeline/TimelineApp"), "TimelineApp");
const WebClipperApp = lazyNamed(() => import("@/features/web-clipper/WebClipperApp"), "WebClipperApp");
const WikiApp = lazyNamed(() => import("@/features/wiki/WikiApp"), "WikiApp");
const WorkflowManagerApp = lazyNamed(() => import("@/features/workflow-manager/WorkflowManagerApp"), "WorkflowManagerApp");

// Domain record views (lazy)
const loadDomainRecords = () => import("@/features/workspace-records/DomainRecordViews");
const BudgetRecordView = lazyNamed(loadDomainRecords, "BudgetRecordView");
const DocumentsRecordView = lazyNamed(loadDomainRecords, "DocumentsRecordView");
const InnovationsHubRecordView = lazyNamed(loadDomainRecords, "InnovationsHubRecordView");
const InsuranceRecordView = lazyNamed(loadDomainRecords, "InsuranceRecordView");
const SubscriptionsRecordView = lazyNamed(loadDomainRecords, "SubscriptionsRecordView");
const VaultRecordView = lazyNamed(loadDomainRecords, "VaultRecordView");

// Personal & household suite views (lazy)
const loadPersonalSuite = () => import("@/features/personal-life/PersonalSuiteViews");
const PersonalAssetsSuiteView = lazyNamed(loadPersonalSuite, "PersonalAssetsSuiteView");
const BudgetTrackerSuiteView = lazyNamed(loadPersonalSuite, "BudgetTrackerSuiteView");
const CertificateSuiteView = lazyNamed(loadPersonalSuite, "CertificateSuiteView");
const PersonalContactsSuiteView = lazyNamed(loadPersonalSuite, "PersonalContactsSuiteView");
const DoctorConsultationSuiteView = lazyNamed(loadPersonalSuite, "DoctorConsultationSuiteView");
const FinanceOSSuiteView = lazyNamed(loadPersonalSuite, "FinanceOSSuiteView");
const GrocerySuiteView = lazyNamed(loadPersonalSuite, "GrocerySuiteView");
const PersonalHabitsSuiteView = lazyNamed(loadPersonalSuite, "PersonalHabitsSuiteView");
const HouseholdSuiteView = lazyNamed(loadPersonalSuite, "HouseholdSuiteView");
const PersonalJournalSuiteView = lazyNamed(loadPersonalSuite, "PersonalJournalSuiteView");
const MovieTrackerSuiteView = lazyNamed(loadPersonalSuite, "MovieTrackerSuiteView");
const PersonalNotesSuiteView = lazyNamed(loadPersonalSuite, "PersonalNotesSuiteView");
const PersonalPlannerSuiteView = lazyNamed(loadPersonalSuite, "PersonalPlannerSuiteView");
const RecipeBookSuiteView = lazyNamed(loadPersonalSuite, "RecipeBookSuiteView");
const SimpleFinanceSuiteView = lazyNamed(loadPersonalSuite, "SimpleFinanceSuiteView");
const PersonalSubscriptionsSuiteView = lazyNamed(loadPersonalSuite, "PersonalSubscriptionsSuiteView");
const TravelBackpackSuiteView = lazyNamed(loadPersonalSuite, "TravelBackpackSuiteView");
const WeightTrackerSuiteView = lazyNamed(loadPersonalSuite, "WeightTrackerSuiteView");
const WishlistSuiteView = lazyNamed(loadPersonalSuite, "WishlistSuiteView");

const PROJECT_UNIFIED_TITLE = "Project & Engagement Management";
const PROJECT_UNIFIED_SUBTITLE =
  "Manajemen siklus penuh proyek konsultasi, kanban, deliverable, timesheet, dan persetujuan klien.";

function throwRouteRedirect(
  to: string,
  options?: { params?: Record<string, string>; search?: Record<string, string>; replace?: boolean },
): never {
  throw redirect({
    to: to as never,
    ...(options?.params ? { params: options.params as never } : {}),
    ...(options?.search ? { search: options.search as never } : {}),
    ...(options?.replace !== undefined ? { replace: options.replace } : {}),
  });
}

function shellWrap<TProps extends object = Record<string, never>>(
  title: string,
  subtitle: string,
  Component: React.ComponentType<TProps>,
  props?: TProps,
): React.FC {
  return function WrappedShellRoute() {
    return (
      <AppShell title={title} subtitle={subtitle}>
        <div className="w-full max-w-[1815px] mx-auto px-4 sm:px-6 pb-8 pt-2">
          {React.createElement(Component, (props ?? {}) as TProps)}
        </div>
      </AppShell>
    );
  };
}

function StandaloneFinancialPage() {
  const { favorites, toggleFavorite } = useFavorites();
  return (
    <AppShell
      title="Spectrum: Finance and Wealth"
      subtitle="Spektrum lengkap Surety, Flow, Build, Grow, dan Legacy"
    >
      <div className="w-full max-w-[1815px] mx-auto px-4 sm:px-6 pb-8 pt-2">
        <FinancialWealthSection
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          getGradient={getGradient}
        />
      </div>
    </AppShell>
  );
}

function NotFoundView() {
  return (
    <AppShell title="Halaman Tidak Ditemukan" subtitle="Rute belum tersedia">
      <div className="max-w-lg mx-auto my-12 p-6 rounded-2xl border border-border bg-card text-center space-y-3">
        <h2 className="text-lg font-bold text-foreground">404 — Modul Tidak Ditemukan</h2>
        <p className="text-xs text-muted-foreground">
          Alamat yang Anda akses tidak terdaftar di peta rute aplikasi.
        </p>
        <Link
          to="/"
          className="inline-block px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold"
        >
          Kembali ke Launcher Utama
        </Link>
      </div>
    </AppShell>
  );
}

function ProductBoundaryView() {
  const location = useRouterState({ select: (state) => state.location });
  const route = new URLSearchParams(location.searchStr).get("path") || "/";
  return (
    <AppShell title="Ruang kerja terpisah">
      <section className="max-w-lg mx-auto my-12 p-6 rounded-2xl border border-border bg-card space-y-4">
        <h1 className="text-xl font-semibold">Modul ini berada di produk lain</h1>
        <p className="text-sm text-muted-foreground">{PRODUCT_NAME} menjaga data konsultasi dan ruang pribadi tetap terpisah. Tidak ada data yang dipindahkan saat membuka produk lain.</p>
        <div className="flex gap-3 flex-wrap">
          <a href={switchDestination(route)} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium">Buka modul tujuan</a>
          {IS_MRDN && <a href={MRDN_NATIVE_URL} className="px-4 py-2 rounded-xl border border-border text-sm">Studio MRDN</a>}
          <Link to="/" className="px-4 py-2 rounded-xl border border-border text-sm">Beranda</Link>
        </div>
      </section>
    </AppShell>
  );
}

const rootRoute = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: ({ location }) => {
    const pathname = location.pathname;
    if (pathname === "/akses-ditolak") return;
    const session = getCurrentSession();
    const decision = resolveAccess(session, pathname);
    if (!decision.allow && decision.redirectTo !== pathname) {
      throwRouteRedirect(decision.redirectTo);
    }
    if ((IS_MRDN || session?.role === "konsultan") && !ownsProductRoute(pathname + (location.searchStr || ""))) {
      throwRouteRedirect("/product-boundary", { search: { path: pathname + (location.searchStr || "") }, replace: true });
    }
  },
  component: () => <Outlet />,
  notFoundComponent: NotFoundView,
});

function r(path: string, component: React.FC) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path,
    component,
  });
}

// Param routes
const partnerChildRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/partner/$",
  component: PartnerWorkspacePage,
});

const portalChildRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/portal/$",
  component: () => <PortalWorkspacePage defaultTab="overview" />,
});

const kurasiChapterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/kurasi/$chapter",
  component: function KurasiChapterPage() {
    const { chapter } = kurasiChapterRoute.useParams();
    return <KurasiChapterRouteContent chapter={chapter} />;
  },
});

const frameworkSlugRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/framework/$slug",
  component: function FrameworkSlugPage() {
    const { slug } = frameworkSlugRoute.useParams();
    return <FrameworkSlugRouteContent slug={slug} />;
  },
});

function redirectRoute(fromPath: string, toPath: string) {
  return createRoute({
    getParentRoute: () => rootRoute,
    path: fromPath,
    beforeLoad: () => {
      throwRouteRedirect(toPath);
    },
    component: () => null,
  });
}

// Legacy /w/* redirect routes -> Rute kanonik /:pageSlug/:categorySlug/:moduleSlug/:componentSlug
const legacyWPageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/w/$pageSlug",
  beforeLoad: ({ params }) => {
    const resolvedSlug = getHierarchyPage(params.pageSlug)?.slug || params.pageSlug;
    throwRouteRedirect("/$pageSlug", { params: { pageSlug: resolvedSlug } });
  },
  component: () => null,
});

const legacyWCategoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/w/$pageSlug/$categorySlug",
  beforeLoad: ({ params }) => {
    const resolvedSlug = getHierarchyPage(params.pageSlug)?.slug || params.pageSlug;
    throwRouteRedirect("/$pageSlug/$categorySlug", {
      params: { pageSlug: resolvedSlug, categorySlug: params.categorySlug },
    });
  },
  component: () => null,
});

const legacyWModuleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/w/$pageSlug/$categorySlug/$moduleSlug",
  beforeLoad: ({ params }) => {
    const resolvedSlug = getHierarchyPage(params.pageSlug)?.slug || params.pageSlug;
    throwRouteRedirect("/$pageSlug/$categorySlug/$moduleSlug", {
      params: {
        pageSlug: resolvedSlug,
        categorySlug: params.categorySlug,
        moduleSlug: params.moduleSlug,
      },
    });
  },
  component: () => null,
});

const legacyWComponentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/w/$pageSlug/$categorySlug/$moduleSlug/$componentSlug",
  beforeLoad: ({ params }) => {
    const resolvedSlug = getHierarchyPage(params.pageSlug)?.slug || params.pageSlug;
    throwRouteRedirect("/$pageSlug/$categorySlug/$moduleSlug/$componentSlug", {
      params: {
        pageSlug: resolvedSlug,
        categorySlug: params.categorySlug,
        moduleSlug: params.moduleSlug,
        componentSlug: params.componentSlug,
      },
    });
  },
  component: () => null,
});

const HOUSEHOLD_TO_MM_MODULES = new Set([
  "household-chores",
  "home-maintenance",
  "home-utilities",
  "vehicle-maintenance",
  "mobility-planning",
  "emergency-preparedness",
]);

const HOUSEHOLD_TO_ES_MODULES = new Set([
  "family-members",
  "family-coordination",
  "family-heritage",
  "family-safety",
]);

const legacyHouseholdRedirectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/household-planning-and-family-records",
  beforeLoad: ({ location }) => {
    const rawSearch =
      typeof location.searchStr === "string"
        ? location.searchStr
        : typeof window !== "undefined"
          ? window.location.search
          : "";
    const params = new URLSearchParams(rawSearch);
    const modParam = (params.get("module") || "").trim().toLowerCase();
    const searchObj: Record<string, string> = {};
    params.forEach((value, key) => {
      searchObj[key] = value;
    });
    const targetPath = HOUSEHOLD_TO_MM_MODULES.has(modParam)
      ? "/productivity-workspace-and-workflow-systems"
      : HOUSEHOLD_TO_ES_MODULES.has(modParam)
        ? "/contact-directory-and-social-networks"
        : "/personal-life-management";
    throwRouteRedirect(targetPath, {
      ...(Object.keys(searchObj).length > 0 ? { search: searchObj } : {}),
      replace: true,
    });
  },
  component: () => null,
});

// Hierarchical Funnel Routes (Kanonik Full UI/UX):
// Halaman -> Kategori -> Modul -> 10 Jenis Komponen
const hierarchyPageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/$pageSlug",
  beforeLoad: ({ params, location }) => {
    const page = getHierarchyPage(params.pageSlug);
    if (!page) return;
    const rawSearch =
      typeof location.searchStr === "string"
        ? location.searchStr
        : typeof window !== "undefined"
          ? window.location.search
          : "";
    if (rawSearch && page.id !== "mode_research") {
      const modParam = new URLSearchParams(rawSearch).get("module");
      if (modParam) {
        const needle = modParam.trim().toLowerCase();
        for (const cat of page.categories) {
          const found = cat.modules.find(
            (m) => m.id.toLowerCase() === needle || m.slug === needle,
          );
          if (found) {
            throwRouteRedirect("/$pageSlug/$categorySlug/$moduleSlug/$componentSlug", {
              params: {
                pageSlug: page.slug,
                categorySlug: cat.slug,
                moduleSlug: found.slug,
                componentSlug: found.defaultComponentKey,
              },
            });
          }
        }
      }
    }
    if (page.slug !== params.pageSlug) {
      throwRouteRedirect("/$pageSlug", { params: { pageSlug: page.slug } });
    }
  },
  component: function HierarchyPageRouteView() {
    const { pageSlug } = hierarchyPageRoute.useParams();
    const page = getHierarchyPage(pageSlug);
    if (!page) return <NotFoundView />;

    if (page.id === "financial") {
      return <StandaloneFinancialPage />;
    }

    const renderPageContent = () => {
      switch (page.id) {
        case "mode_business":
          return <BusinessOperationsCustomersPage />;
        case "mode_employment":
          return <WorkProductivityPage />;
        case "mode_creative":
          return <CreativeWorkspaceMediaPage />;
        case "mode_research":
          return <ResearchFrameworksPage />;
        case "mode_sharia":
          return <IslamicPrinciplesShariaValuesPage />;
        case "mode_personal":
          return <PersonalLifePage />;
        case "mode_public_affairs":
          return <PublicRelationsPolicyAffairsPage />;
        case "mode_networks":
          return <ContactDirectoryNetworksPage />;
        case "mode_phase_side":
          return <PhaseSidePage />;
        default:
          return null;
      }
    };

    const content = renderPageContent();
    if (!content) return <NotFoundView />;

    return (
      <AppShell title={page.label} subtitle={page.desc}>
        <div className="w-full max-w-[1815px] mx-auto px-4 sm:px-6 pb-8 pt-2">
          {content}
        </div>
      </AppShell>
    );
  },
});

const hierarchyCategoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/$pageSlug/$categorySlug",
  beforeLoad: ({ params }) => {
    const page = getHierarchyPage(params.pageSlug);
    if (page && page.slug !== params.pageSlug) {
      throwRouteRedirect("/$pageSlug/$categorySlug", {
        params: { pageSlug: page.slug, categorySlug: params.categorySlug },
      });
    }
  },
  component: function HierarchyCategoryRouteView() {
    const { pageSlug, categorySlug } = hierarchyCategoryRoute.useParams();
    const page = getHierarchyPage(pageSlug);
    if (!page) return <NotFoundView />;
    return (
      <HierarchyCategoryPage pageSlug={page.slug} categorySlug={categorySlug} />
    );
  },
});

const hierarchyModuleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/$pageSlug/$categorySlug/$moduleSlug",
  beforeLoad: ({ params }) => {
    const page = getHierarchyPage(params.pageSlug);
    if (page && page.slug !== params.pageSlug) {
      throwRouteRedirect("/$pageSlug/$categorySlug/$moduleSlug", {
        params: {
          pageSlug: page.slug,
          categorySlug: params.categorySlug,
          moduleSlug: params.moduleSlug,
        },
      });
    }
  },
  component: function HierarchyModuleRouteView() {
    const { pageSlug, categorySlug, moduleSlug } = hierarchyModuleRoute.useParams();
    const page = getHierarchyPage(pageSlug);
    if (!page) return <NotFoundView />;
    return (
      <HierarchyModulePage
        pageSlug={page.slug}
        categorySlug={categorySlug}
        moduleSlug={moduleSlug}
      />
    );
  },
});

const hierarchyComponentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/$pageSlug/$categorySlug/$moduleSlug/$componentSlug",
  beforeLoad: ({ params }) => {
    const page = getHierarchyPage(params.pageSlug);
    if (page && page.slug !== params.pageSlug) {
      throwRouteRedirect("/$pageSlug/$categorySlug/$moduleSlug/$componentSlug", {
        params: {
          pageSlug: page.slug,
          categorySlug: params.categorySlug,
          moduleSlug: params.moduleSlug,
          componentSlug: params.componentSlug,
        },
      });
    }
  },
  component: function HierarchyComponentRouteView() {
    const { pageSlug, categorySlug, moduleSlug, componentSlug } =
      hierarchyComponentRoute.useParams();
    const page = getHierarchyPage(pageSlug);
    if (!page) return <NotFoundView />;
    return (
      <HierarchyModulePage
        pageSlug={page.slug}
        categorySlug={categorySlug}
        moduleSlug={moduleSlug}
        componentSlug={componentSlug}
      />
    );
  },
});

const catchAllRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/$",
  component: NotFoundView,
});

const routeTree = rootRoute.addChildren([
  // Core portals & launcher
  r("/", LauncherPage),
  r("/home", HomeDashboardPage),
  r("/executive-dashboard", ExecutiveDashboardPage),
  r("/partner", PartnerWorkspacePage),
  partnerChildRoute,
  r("/portal", () => <PortalWorkspacePage defaultTab="overview" />),
  r("/portal/pesan", () => <PortalWorkspacePage defaultTab="messages" />),
  portalChildRoute,
  r("/akses-ditolak", AccessDeniedPage),
  r("/product-boundary", ProductBoundaryView),
  r("/klien", KlienWorkspaceView),
  r("/client-hub", KlienWorkspaceView),
  r("/catatan", CatatanView),
  r("/lainnya", LainnyaView),

  // Unified 4-Level Funnel Routes (Halaman -> Kategori -> Modul -> 10 Komponen)
  r("/workspace-directory", HierarchyDirectoryPage),
  redirectRoute("/w", "/workspace-directory"),
  legacyWPageRoute,
  legacyWCategoryRoute,
  legacyWModuleRoute,
  legacyWComponentRoute,
  legacyHouseholdRedirectRoute,
  hierarchyPageRoute,
  hierarchyCategoryRoute,
  hierarchyModuleRoute,
  hierarchyComponentRoute,

  // Redirect Rute Singkat Lama -> Rute Kanonik Full UI/UX
  redirectRoute("/financial-planning", "/financial-planning-and-wealth-management"),
  redirectRoute("/financial-wealth", "/financial-planning-and-wealth-management"),
  redirectRoute("/business-operations", "/business-administration-and-operations-management"),
  redirectRoute("/work-productivity", "/productivity-workspace-and-workflow-systems"),
  redirectRoute("/creative-workspace", "/creative-workspace-and-media-production"),
  redirectRoute("/research-frameworks", "/research-foundations-and-reference-frameworks"),
  redirectRoute("/islamic-principles", "/islamic-principles-and-sharia-values"),
  redirectRoute("/sharia-values", "/islamic-principles-and-sharia-values"),
  redirectRoute("/personal-life", "/personal-life-management"),
  redirectRoute("/family-records", "/personal-life-management"),
  redirectRoute("/public-affairs", "/policy-affairs-and-public-relations"),
  redirectRoute("/contact-directory", "/contact-directory-and-social-networks"),
  redirectRoute("/social-networks", "/contact-directory-and-social-networks"),
  redirectRoute("/phase-side", "/phase-mutual-self-organization"),

  // Hub Tambahan
  r("/knowledge-and-learning", shellWrap("Knowledge and Learning", "Pusat literasi, wiki, riset, dan kurasi pengetahuan", KnowledgeAndLearningPage)),
  r("/family-and-community", shellWrap("Family and Community", "Jejaring keluarga, warga, dan aktivitas komunitas", FamilyCommunityPage)),
  r("/family-community", shellWrap("Family and Community", "Jejaring keluarga, warga, dan aktivitas komunitas", FamilyCommunityPage)),
  r("/home-and-leisure", shellWrap("Home and Leisure", "Hunian, hobi, gaya hidup, dan rencana perjalanan", HomeLeisurePage)),
  r("/home-leisure", shellWrap("Home and Leisure", "Hunian, hobi, gaya hidup, dan rencana perjalanan", HomeLeisurePage)),

  // Strategic Tools, Curated & Commodity
  r("/value-treated", ValueTreatedPage),
  r("/applied-value", ValueTreatedPage),
  r("/valuetreated", ValueTreatedPage),
  r("/kurasi-wealth", ValueTreatedPage),
  r("/kurasi", shellWrap("Kurasi Pengetahuan Bisnis", "10 Bidang Disiplin Ilmu Manajemen, Ekonomi & Keuangan", CuratedApp)),
  kurasiChapterRoute,
  r("/100-komoditas", CommodityView),
  r("/10-indeks", CommodityView),
  r("/physical-commodities", CommodityView),
  r("/valuasi", ValuationView),
  r("/incoterms", IncotermsView),
  r("/water", WaterView),
  r("/zakat", ZakatAppView),
  r("/pajak", TaxAppView),
  r("/investasi", InvestmentAppView),
  r("/syariah", shellWrap("Akad & Prinsip Syariah", "Referensi syariah dan kalkulator muamalah", IslamicPrinciplesShariaValuesPage)),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/syariah/akad",
    beforeLoad: ({ location }) => {
      const rawSearch =
        typeof location.searchStr === "string"
          ? location.searchStr
          : typeof window !== "undefined"
            ? window.location.search
            : "";
      const appParam = rawSearch ? new URLSearchParams(rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch).get("app") ?? undefined : undefined;
      if (!resolveAkadId(appParam)) {
        throwRouteRedirect("/islamic-principles-and-sharia-values", { replace: true });
      }
    },
    component: () => <ShariaAkadView />,
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/syariah/terlarang",
    beforeLoad: ({ location }) => {
      const rawSearch =
        typeof location.searchStr === "string"
          ? location.searchStr
          : typeof window !== "undefined"
            ? window.location.search
            : "";
      const appParam = rawSearch ? new URLSearchParams(rawSearch.startsWith("?") ? rawSearch.slice(1) : rawSearch).get("app") ?? undefined : undefined;
      if (!resolveProhibitedId(appParam)) {
        throwRouteRedirect("/islamic-principles-and-sharia-values", { replace: true });
      }
    },
    component: () => <ShariaTerlarangView />,
  }),
  redirectRoute("/syariah/asuransi", "/islamic-principles-and-sharia-values"),
  r("/kredit", shellWrap("Kartu Kredit & Kewajiban", "Pengelolaan kartu kredit dan cicilan terstruktur", CreditApp)),
  r("/katalog-produk", shellWrap("Katalog Produk", "Daftar produk, SKU, harga, dan ketersediaan", ProductApp)),

  // Matrix & Wealth Spectrum Stages
  r("/asset", MatrixAssetView),
  r("/earning", MatrixEarningView),
  r("/liability", MatrixLiabilityView),
  r("/expense", MatrixExpenseView),
  r("/financial-health", MatrixFinancialHealthView),
  r("/swot", MatrixSwotView),
  r("/tows", MatrixTowsView),
  r("/surety", () => <SpectrumStageView stage="surety" />),
  r("/flow", () => <SpectrumStageView stage="flow" />),
  r("/build", () => <SpectrumStageView stage="build" />),
  r("/grow", () => <SpectrumStageView stage="grow" />),
  r("/legacy", () => <SpectrumStageView stage="legacy" />),

  // Society & Phase Side
  r("/development", () => <SocietyView type="development" />),
  r("/improvement", () => <SocietyView type="improvement" />),
  r("/reliance", () => <SocietyView type="reliance" />),
  r("/sufficient", () => <SocietyView type="sufficient" />),
  r("/interact", () => <SocietyView type="interact" />),
  r("/interdependence", () => <SocietyView type="interdependence" />),
  r("/interest", () => <SocietyView type="interest" />),
  r("/intersect", () => <SocietyView type="intersect" />),
  r("/insider", () => <SocietyView type="insider" />),
  r("/outward", () => <SocietyView type="outward" />),

  // Dedicated Framework Paths & Dynamic Slug
  frameworkSlugRoute,
  r("/pestel", () => <FrameworkByNameView name="PESTEL Analysis" />),
  r("/porter", () => <FrameworkByNameView name="Porter's Five Forces" />),
  r("/vrio", () => <FrameworkByNameView name="VRIO Framework" />),
  r("/value-chain", () => <FrameworkByNameView name="Value Chain Analysis" />),
  r("/bcg", () => <FrameworkByNameView name="BCG Matrix" />),
  r("/ge-mckinsey", () => <FrameworkByNameView name="GE-McKinsey Matrix" />),
  r("/ansoff", () => <FrameworkByNameView name="Ansoff Matrix" />),
  r("/blue-ocean", () => <FrameworkByNameView name="Blue Ocean Strategy (ERRC)" />),
  r("/value-disciplines", () => <FrameworkByNameView name="Value Disciplines Model" />),
  r("/bmc", () => <FrameworkByNameView name="Business Model Canvas (BMC)" />),
  r("/lean-canvas", () => <FrameworkByNameView name="Lean Canvas" />),
  r("/value-proposition-canvas", () => <FrameworkByNameView name="Value Proposition Canvas" />),
  r("/empathy-map", () => <FrameworkByNameView name="Empathy Map" />),
  r("/stp", () => <FrameworkByNameView name="STP Framework" />),
  r("/marketing-mix", () => <FrameworkByNameView name="4P/7P Marketing Mix" />),
  r("/customer-journey-map", () => <FrameworkByNameView name="Customer Journey Map (CJM)" />),
  r("/kano-model", () => <FrameworkByNameView name="Kano Feature Prioritization" />),
  r("/product-life-cycle", () => <FrameworkByNameView name="Product Life Cycle (PLC)" />),

  // Workspace module views
  r("/code", () => <WorkspaceModuleView type="code" />),
  r("/contacts", () => <WorkspaceModuleView type="contacts" />),
  r("/courses", () => <WorkspaceModuleView type="courses" />),
  r("/design", () => <WorkspaceModuleView type="design" />),
  r("/exams", () => <WorkspaceModuleView type="exams" />),
  r("/flashcards", () => <WorkspaceModuleView type="flashcards" />),
  r("/games", () => <WorkspaceModuleView type="games" />),
  r("/health", () => <WorkspaceModuleView type="health" />),
  r("/ideas", () => <WorkspaceModuleView type="ideas" />),
  r("/journal", () => <WorkspaceModuleView type="journal" />),
  r("/kalkulator", () => <WorkspaceModuleView type="kalkulator" />),
  r("/languages", () => <WorkspaceModuleView type="languages" />),
  r("/movies", () => <WorkspaceModuleView type="movies" />),
  r("/music", () => <WorkspaceModuleView type="music" />),
  r("/passwords", () => <WorkspaceModuleView type="passwords" />),
  r("/photography", () => <WorkspaceModuleView type="photography" />),
  r("/podcasts", () => <WorkspaceModuleView type="podcasts" />),
  r("/reading", () => <WorkspaceModuleView type="reading" />),
  r("/recipes", () => <WorkspaceModuleView type="recipes" />),
  r("/shopping", () => <WorkspaceModuleView type="shopping" />),
  r("/trips", () => <WorkspaceModuleView type="trips" />),
  r("/workouts", () => <WorkspaceModuleView type="workouts" />),
  r("/writing", () => <WorkspaceModuleView type="writing" />),

  // Standalone SaaS & Productivity Modules
  r("/approval-manager", shellWrap("Approval Manager", "Manajemen alur persetujuan dokumen dan pengadaan", ApprovalManagerApp)),
  r("/asset-manager", shellWrap("Asset Manager", "Inventarisasi aset perusahaan dan pelacakan lokasi", AssetManagerApp)),
  r("/bookmarks", shellWrap("Bookmark Manager", "Koleksi tautan dan referensi terorganisir", BookmarkManagerApp)),
  r("/calendar", shellWrap("Kalender", "Penjadwalan agenda dan pertemuan", CalendarApp)),
  r("/kalender", shellWrap("Kalender", "Penjadwalan agenda dan pertemuan", CalendarApp)),
  r("/collaboration", shellWrap("Collaboration Hub", "Ruang kolaborasi tim lintas divisi", CollaborationApp)),
  r("/countdown", shellWrap("Countdown", "Hitung mundur tenggat waktu penting", CountdownApp)),
  r("/database", shellWrap("Database Manager", "Basis data terstruktur dan tabel dinamis", DatabaseApp)),
  r("/deliverable-manager", shellWrap("Deliverable Manager", "Pelacakan serah terima deliverable proyek", DeliverableManagerApp)),
  r("/documents", shellWrap("Documents", "Pusat dokumen dan arsip digital", DocumentsApp)),
  r("/eisenhower", shellWrap("Eisenhower Matrix", "Prioritisasi tugas berdasarkan urgensi dan kepentingan", EisenhowerApp)),
  r("/expense-tracker", shellWrap("Expense Tracker", "Pencatatan pengeluaran harian dan operasional", ExpenseTrackerApp)),
  r("/pomodoro", shellWrap("Focus Timer", "Timer Pomodoro untuk sesi deep work", FocusTimerApp)),
  r("/forms", shellWrap("Forms Builder", "Pembuat formulir dan survei digital", FormsApp)),
  r("/goal-manager", shellWrap("Goal Manager", "Penetapan OKR, sasaran, dan milestone terukur", GoalManagerApp)),
  r("/habit-tracker", shellWrap("Habit Tracker", "Pelacak kebiasaan produktif harian", HabitTrackerApp)),
  r("/interaction-manager", shellWrap("Interaction Manager", "Riwayat interaksi dan relasi stakeholder", InteractionManagerApp)),
  r("/kanban", shellWrap("Kanban Board", "Papan visual alur kerja tugas", KanbanApp)),
  r("/knowledge-base", shellWrap("Knowledge Base", "Dokumentasi SOP dan basis pengetahuan tim", KnowledgeBaseApp)),
  r("/meeting-manager", shellWrap("Meeting Manager", "Agenda, notulensi, dan tindak lanjut rapat", MeetingManagerApp)),
  r("/milestone-manager", shellWrap("Milestone Manager", "Pemantauan pencapaian fase proyek", MilestoneManagerApp)),
  r("/notes", shellWrap("Notes", "Catatan cepat dan dokumentasi kerja", NotesApp)),
  r("/notification-center", shellWrap("Notification Center", "Pusat pemberitahuan dan pembaruan aktivitas", NotificationCenterApp)),
  r("/people-manager", shellWrap("People Manager", "Direktori anggota, peran, dan struktur tim", PeopleManagerApp)),
  r("/planner", shellWrap("Planner", "Perencanaan harian dan alokasi jadwal", PlannerApp)),
  r("/proyek", shellWrap(PROJECT_UNIFIED_TITLE, PROJECT_UNIFIED_SUBTITLE, ProjectExecutionUnifiedPage)),
  r("/reminder-manager", shellWrap("Reminder Manager", "Pengingat tenggat waktu dan tindak lanjut", ReminderManagerApp)),
  r("/research-manager", shellWrap("Research Manager", "Pengelolaan riset pasar dan referensi industri", ResearchManagerApp)),
  r("/resource-manager", shellWrap("Resource Manager", "Alokasi kapasitas sumber daya dan tim", ResourceManagerApp)),
  r("/schedule-manager", shellWrap("Schedule Manager", "Pengaturan jadwal publikasi dan operasional", ScheduleManagerApp)),
  r("/search-manager", shellWrap("Search Manager", "Pencarian lintas modul dan arsip terpadu", SearchManagerApp)),
  r("/statistics", shellWrap("Statistics", "Statistik performa dan metrik operasional", StatisticsApp)),
  r("/subscription-manager", shellWrap("Subscription Manager", "Pemantauan layanan langganan dan tagihan berulang", SubscriptionManagerApp)),
  r("/task-manager", shellWrap("Task Manager", "Pengelolaan daftar tugas dan tenggat kerja", TaskManagerApp)),
  r("/template-manager", shellWrap("Template Manager", "Pustaka template dokumen kerja standar", TemplateManagerApp)),
  r("/time-tracker", shellWrap("Time Tracker", "Pencatatan jam kerja dan alokasi waktu proyek", TimeTrackerApp)),
  r("/timeline", shellWrap("Timeline", "Linimasa visual jadwal dan milestone", TimelineApp)),
  r("/web-clipper", shellWrap("Web Clipper", "Arsip artikel dan referensi web", WebClipperApp)),
  r("/wiki", shellWrap("Wiki", "Ensiklopedia internal dan panduan tim", WikiApp)),
  r("/workflow-manager", shellWrap("Workflow Manager", "Desain dan otomasi alur kerja", WorkflowManagerApp)),

  // Special Drawer, Registry, & Alias routes
  r("/decision-log", () => <LainnyaWorkspace initialAppId="minutes" />),
  r("/pouch", TravelBackpackSuiteView),
  r("/vault", VaultRecordView),
  r("/trunk", HouseholdSuiteView),

  // Domain Record Routes (Custom MVP only)
  r("/records/innovations-hub", InnovationsHubRecordView),
  r("/records/vault", VaultRecordView),
  r("/records/documents", DocumentsRecordView),
  r("/records/subscriptions", SubscriptionsRecordView),
  r("/records/budget", BudgetRecordView),
  r("/records/insurance", InsuranceRecordView),

  // Personal Suite Routes
  r("/personal/life-planner", PersonalPlannerSuiteView),
  r("/personal/finance-os", FinanceOSSuiteView),
  r("/personal/simple-finance", SimpleFinanceSuiteView),
  r("/personal/budget-tracker", BudgetTrackerSuiteView),
  r("/personal/weight-tracker", WeightTrackerSuiteView),
  r("/personal/doctor-consultation", DoctorConsultationSuiteView),
  r("/personal/household-tracker", HouseholdSuiteView),
  r("/personal/wishlist", WishlistSuiteView),
  r("/personal/grocery-list", GrocerySuiteView),
  r("/personal/movie-tracker", MovieTrackerSuiteView),
  r("/personal/recipe-book", RecipeBookSuiteView),
  r("/personal/certificate-tracker", CertificateSuiteView),
  r("/personal/travel-backpack", TravelBackpackSuiteView),
  r("/personal/notes", PersonalNotesSuiteView),
  r("/personal/journal", PersonalJournalSuiteView),
  r("/personal/habits", PersonalHabitsSuiteView),
  r("/personal/contacts", PersonalContactsSuiteView),
  r("/personal/subscriptions", PersonalSubscriptionsSuiteView),
  r("/personal/assets", PersonalAssetsSuiteView),

  catchAllRoute,
]);

export function getRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
  });
}
