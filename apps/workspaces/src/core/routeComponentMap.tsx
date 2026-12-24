import React from "react";
import { lazyDefault, lazyNamed } from "@/core/lazyRoute";
import {
  resolveAkadId,
  resolveProhibitedId,
} from "@/features/syariah/syariahRouteIds";
import { getGradient } from "@/features/launcher/ModeSectionView";
import { useFavorites } from "@/hooks/useFavorites";

// Lazy-loaded portals
const loadCorePortals = () => import("@/routes/CorePortals");
const HomeDashboardPage = lazyNamed(loadCorePortals, "HomeDashboardPage");
const PartnerWorkspacePage = lazyNamed(loadCorePortals, "PartnerWorkspacePage");
const PortalWorkspacePage = lazyNamed(loadCorePortals, "PortalWorkspacePage");

// Lazy-loaded parameterized route views
const loadParamViews = () => import("@/routes/LazyParamRouteViews");
const FrameworkSlugRouteContent = lazyNamed(loadParamViews, "FrameworkSlugRouteContent");
const KurasiChapterEmbeddedContent = lazyNamed(loadParamViews, "KurasiChapterEmbeddedContent");

// Lazy-loaded NonWhiteAppRenderer views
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
const IslamicPrinciplesShariaValuesPage = lazyNamed(
  () => import("@/features/syariah/IslamicPrinciplesShariaValuesPage"),
  "IslamicPrinciplesShariaValuesPage",
);
const KnowledgeAndLearningPage = lazyNamed(
  () => import("@/features/knowledge-learning/KnowledgeAndLearningPage"),
  "KnowledgeAndLearningPage",
);
const FamilyCommunityPage = lazyNamed(
  () => import("@/features/family-community/FamilyCommunityPage"),
  "FamilyCommunityPage",
);
const HomeLeisurePage = lazyNamed(
  () => import("@/features/home-leisure/HomeLeisurePage"),
  "HomeLeisurePage",
);
const FinancialWealthSection = lazyNamed(
  () => import("@/features/launcher/FinancialWealthSection"),
  "FinancialWealthSection",
);

const CuratedApp = lazyDefault(() => import("@/features/curated/App"), "CuratedApp");
const CreditApp = lazyDefault(() => import("@/features/credit/App"), "CreditApp");
const ProductApp = lazyDefault(() => import("@/features/product/App"), "ProductApp");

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
const ProjectManagerApp = lazyNamed(() => import("@/features/project-manager/ProjectManagerApp"), "ProjectManagerApp");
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

const loadDomainRecords = () => import("@/features/workspace-records/DomainRecordViews");
const BudgetRecordView = lazyNamed(loadDomainRecords, "BudgetRecordView");
const DocumentsRecordView = lazyNamed(loadDomainRecords, "DocumentsRecordView");
const InnovationsHubRecordView = lazyNamed(loadDomainRecords, "InnovationsHubRecordView");
const InsuranceRecordView = lazyNamed(loadDomainRecords, "InsuranceRecordView");
const SubscriptionsRecordView = lazyNamed(loadDomainRecords, "SubscriptionsRecordView");
const VaultRecordView = lazyNamed(loadDomainRecords, "VaultRecordView");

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

function EmbeddedFinancialWealth() {
  const { favorites, toggleFavorite } = useFavorites();
  return (
    <FinancialWealthSection
      favorites={favorites}
      toggleFavorite={toggleFavorite}
      getGradient={getGradient}
    />
  );
}

const STATIC_ROUTE_FACTORIES: Record<string, () => React.ReactNode> = {
  "/home": () => <HomeDashboardPage />,
  "/partner": () => <PartnerWorkspacePage />,
  "/portal": () => <PortalWorkspacePage defaultTab="overview" />,
  "/portal/pesan": () => <PortalWorkspacePage defaultTab="messages" />,
  "/klien": () => <KlienWorkspaceView />,
  "/client-hub": () => <KlienWorkspaceView />,
  "/catatan": () => <CatatanView />,
  "/lainnya": () => <LainnyaView />,

  "/financial-planning-and-wealth-management": () => <EmbeddedFinancialWealth />,
  "/financial-planning": () => <EmbeddedFinancialWealth />,
  "/financial-wealth": () => <EmbeddedFinancialWealth />,
  "/value-treated": () => <ValueTreatedPage />,
  "/applied-value": () => <ValueTreatedPage />,
  "/valuetreated": () => <ValueTreatedPage />,
  "/kurasi-wealth": () => <ValueTreatedPage />,
  "/kurasi": () => <CuratedApp />,
  "/100-komoditas": () => <CommodityView />,
  "/10-indeks": () => <CommodityView />,
  "/physical-commodities": () => <CommodityView />,
  "/valuasi": () => <ValuationView />,
  "/incoterms": () => <IncotermsView />,
  "/water": () => <WaterView />,
  "/zakat": () => <ZakatAppView />,
  "/pajak": () => <TaxAppView />,
  "/investasi": () => <InvestmentAppView />,
  "/syariah": () => <IslamicPrinciplesShariaValuesPage />,
  "/kredit": () => <CreditApp />,
  "/katalog-produk": () => <ProductApp />,
  "/knowledge-and-learning": () => <KnowledgeAndLearningPage />,
  "/family-and-community": () => <FamilyCommunityPage />,
  "/family-community": () => <FamilyCommunityPage />,
  "/home-and-leisure": () => <HomeLeisurePage />,
  "/home-leisure": () => <HomeLeisurePage />,

  // Matrix & Spectrum
  "/asset": () => <MatrixAssetView />,
  "/earning": () => <MatrixEarningView />,
  "/liability": () => <MatrixLiabilityView />,
  "/expense": () => <MatrixExpenseView />,
  "/financial-health": () => <MatrixFinancialHealthView />,
  "/swot": () => <MatrixSwotView />,
  "/tows": () => <MatrixTowsView />,
  "/surety": () => <SpectrumStageView stage="surety" />,
  "/flow": () => <SpectrumStageView stage="flow" />,
  "/build": () => <SpectrumStageView stage="build" />,
  "/grow": () => <SpectrumStageView stage="grow" />,
  "/legacy": () => <SpectrumStageView stage="legacy" />,

  // Society & Phase Side
  "/development": () => <SocietyView type="development" />,
  "/improvement": () => <SocietyView type="improvement" />,
  "/reliance": () => <SocietyView type="reliance" />,
  "/sufficient": () => <SocietyView type="sufficient" />,
  "/interact": () => <SocietyView type="interact" />,
  "/interdependence": () => <SocietyView type="interdependence" />,
  "/interest": () => <SocietyView type="interest" />,
  "/intersect": () => <SocietyView type="intersect" />,
  "/insider": () => <SocietyView type="insider" />,
  "/outward": () => <SocietyView type="outward" />,

  // Dedicated Framework Paths
  "/pestel": () => <FrameworkByNameView name="PESTEL Analysis" />,
  "/porter": () => <FrameworkByNameView name="Porter's Five Forces" />,
  "/vrio": () => <FrameworkByNameView name="VRIO Framework" />,
  "/value-chain": () => <FrameworkByNameView name="Value Chain Analysis" />,
  "/bcg": () => <FrameworkByNameView name="BCG Matrix" />,
  "/ge-mckinsey": () => <FrameworkByNameView name="GE-McKinsey Matrix" />,
  "/ansoff": () => <FrameworkByNameView name="Ansoff Matrix" />,
  "/blue-ocean": () => <FrameworkByNameView name="Blue Ocean Strategy (ERRC)" />,
  "/value-disciplines": () => <FrameworkByNameView name="Value Disciplines Model" />,
  "/bmc": () => <FrameworkByNameView name="Business Model Canvas (BMC)" />,
  "/lean-canvas": () => <FrameworkByNameView name="Lean Canvas" />,
  "/value-proposition-canvas": () => <FrameworkByNameView name="Value Proposition Canvas" />,
  "/empathy-map": () => <FrameworkByNameView name="Empathy Map" />,
  "/stp": () => <FrameworkByNameView name="STP Framework" />,
  "/marketing-mix": () => <FrameworkByNameView name="4P/7P Marketing Mix" />,
  "/customer-journey-map": () => <FrameworkByNameView name="Customer Journey Map (CJM)" />,
  "/kano-model": () => <FrameworkByNameView name="Kano Feature Prioritization" />,
  "/product-life-cycle": () => <FrameworkByNameView name="Product Life Cycle (PLC)" />,

  // Workspace modules
  "/code": () => <WorkspaceModuleView type="code" />,
  "/contacts": () => <WorkspaceModuleView type="contacts" />,
  "/courses": () => <WorkspaceModuleView type="courses" />,
  "/design": () => <WorkspaceModuleView type="design" />,
  "/exams": () => <WorkspaceModuleView type="exams" />,
  "/flashcards": () => <WorkspaceModuleView type="flashcards" />,
  "/games": () => <WorkspaceModuleView type="games" />,
  "/health": () => <WorkspaceModuleView type="health" />,
  "/ideas": () => <WorkspaceModuleView type="ideas" />,
  "/journal": () => <WorkspaceModuleView type="journal" />,
  "/kalkulator": () => <WorkspaceModuleView type="kalkulator" />,
  "/languages": () => <WorkspaceModuleView type="languages" />,
  "/movies": () => <WorkspaceModuleView type="movies" />,
  "/music": () => <WorkspaceModuleView type="music" />,
  "/passwords": () => <WorkspaceModuleView type="passwords" />,
  "/photography": () => <WorkspaceModuleView type="photography" />,
  "/podcasts": () => <WorkspaceModuleView type="podcasts" />,
  "/reading": () => <WorkspaceModuleView type="reading" />,
  "/recipes": () => <WorkspaceModuleView type="recipes" />,
  "/shopping": () => <WorkspaceModuleView type="shopping" />,
  "/trips": () => <WorkspaceModuleView type="trips" />,
  "/workouts": () => <WorkspaceModuleView type="workouts" />,
  "/writing": () => <WorkspaceModuleView type="writing" />,

  // Standalone Apps
  "/approval-manager": () => <ApprovalManagerApp />,
  "/asset-manager": () => <AssetManagerApp />,
  "/bookmarks": () => <BookmarkManagerApp />,
  "/calendar": () => <CalendarApp />,
  "/kalender": () => <CalendarApp />,
  "/collaboration": () => <CollaborationApp />,
  "/countdown": () => <CountdownApp />,
  "/database": () => <DatabaseApp />,
  "/deliverable-manager": () => <DeliverableManagerApp />,
  "/documents": () => <DocumentsApp />,
  "/eisenhower": () => <EisenhowerApp />,
  "/expense-tracker": () => <ExpenseTrackerApp />,
  "/pomodoro": () => <FocusTimerApp />,
  "/forms": () => <FormsApp />,
  "/goal-manager": () => <GoalManagerApp />,
  "/habit-tracker": () => <HabitTrackerApp />,
  "/interaction-manager": () => <InteractionManagerApp />,
  "/kanban": () => <KanbanApp />,
  "/knowledge-base": () => <KnowledgeBaseApp />,
  "/meeting-manager": () => <MeetingManagerApp />,
  "/milestone-manager": () => <MilestoneManagerApp />,
  "/notes": () => <NotesApp />,
  "/notification-center": () => <NotificationCenterApp />,
  "/people-manager": () => <PeopleManagerApp />,
  "/planner": () => <PlannerApp />,
  "/proyek": () => <ProjectManagerApp />,
  "/reminder-manager": () => <ReminderManagerApp />,
  "/research-manager": () => <ResearchManagerApp />,
  "/resource-manager": () => <ResourceManagerApp />,
  "/schedule-manager": () => <ScheduleManagerApp />,
  "/search-manager": () => <SearchManagerApp />,
  "/statistics": () => <StatisticsApp />,
  "/subscription-manager": () => <SubscriptionManagerApp />,
  "/task-manager": () => <TaskManagerApp />,
  "/template-manager": () => <TemplateManagerApp />,
  "/time-tracker": () => <TimeTrackerApp />,
  "/timeline": () => <TimelineApp />,
  "/web-clipper": () => <WebClipperApp />,
  "/wiki": () => <WikiApp />,
  "/workflow-manager": () => <WorkflowManagerApp />,

  // Special Drawer, Registry & Aliases
  "/decision-log": () => <LainnyaWorkspace initialAppId="minutes" />,
  "/pouch": () => <TravelBackpackSuiteView />,
  "/vault": () => <VaultRecordView />,
  "/trunk": () => <HouseholdSuiteView />,

  // Domain Records (Custom MVP only)
  "/records/innovations-hub": () => <InnovationsHubRecordView />,
  "/records/vault": () => <VaultRecordView />,
  "/records/documents": () => <DocumentsRecordView />,
  "/records/subscriptions": () => <SubscriptionsRecordView />,
  "/records/budget": () => <BudgetRecordView />,
  "/records/insurance": () => <InsuranceRecordView />,

  // Personal Suite
  "/personal/life-planner": () => <PersonalPlannerSuiteView />,
  "/personal/finance-os": () => <FinanceOSSuiteView />,
  "/personal/simple-finance": () => <SimpleFinanceSuiteView />,
  "/personal/budget-tracker": () => <BudgetTrackerSuiteView />,
  "/personal/weight-tracker": () => <WeightTrackerSuiteView />,
  "/personal/doctor-consultation": () => <DoctorConsultationSuiteView />,
  "/personal/household-tracker": () => <HouseholdSuiteView />,
  "/personal/wishlist": () => <WishlistSuiteView />,
  "/personal/grocery-list": () => <GrocerySuiteView />,
  "/personal/movie-tracker": () => <MovieTrackerSuiteView />,
  "/personal/recipe-book": () => <RecipeBookSuiteView />,
  "/personal/certificate-tracker": () => <CertificateSuiteView />,
  "/personal/travel-backpack": () => <TravelBackpackSuiteView />,
  "/personal/notes": () => <PersonalNotesSuiteView />,
  "/personal/journal": () => <PersonalJournalSuiteView />,
  "/personal/habits": () => <PersonalHabitsSuiteView />,
  "/personal/contacts": () => <PersonalContactsSuiteView />,
  "/personal/subscriptions": () => <PersonalSubscriptionsSuiteView />,
  "/personal/assets": () => <PersonalAssetsSuiteView />,
};

export function resolveEmbeddedRouteElement(rawRoute?: string): React.ReactNode | null {
  if (!rawRoute) return null;
  const [rawPath, rawQuery] = rawRoute.split("?");
  const cleanPath = rawPath.trim();
  if (!cleanPath) return null;

  const queryParams = rawQuery ? new URLSearchParams(rawQuery) : null;
  const appQuery = queryParams?.get("app") || undefined;

  if (cleanPath === "/syariah/akad") {
    const resolved = resolveAkadId(appQuery);
    return resolved ? <ShariaAkadView appOverride={resolved} /> : null;
  }

  if (cleanPath === "/syariah/terlarang") {
    const resolved = resolveProhibitedId(appQuery);
    return resolved ? <ShariaTerlarangView appOverride={resolved} /> : null;
  }

  const factory = STATIC_ROUTE_FACTORIES[cleanPath];
  if (factory) {
    return factory();
  }

  if (cleanPath.startsWith("/framework/")) {
    const slug = cleanPath.slice("/framework/".length);
    return <FrameworkSlugRouteContent slug={slug} />;
  }

  if (cleanPath.startsWith("/kurasi/")) {
    const chapter = cleanPath.slice("/kurasi/".length).toLowerCase();
    return <KurasiChapterEmbeddedContent chapter={chapter} />;
  }

  return null;
}
