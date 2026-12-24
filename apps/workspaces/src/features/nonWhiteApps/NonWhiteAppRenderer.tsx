import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/app/app-shell";
import { HeaderNavPills, ShellHeader } from "@/app/shell-header";
import { ShellSections } from "@/app/shell-sections";

import { lazyDefault, lazyNamed } from "@/core/lazyRoute";

// Syariah lazy views
const ShariaAkadRouteView = lazyNamed(
  () => import("@/features/syariah/components/ShariaAkadRouteView"),
  "ShariaAkadRouteView",
);
const ShariaTerlarangRouteView = lazyNamed(
  () => import("@/features/syariah/components/ShariaTerlarangRouteView"),
  "ShariaTerlarangRouteView",
);
const StandaloneZakatApp = lazyNamed(
  () => import("@/features/zakat/components/ZakatStandaloneViews"),
  "StandaloneZakatApp",
);

// Value Treated & Finance lazy views
const StandaloneTaxApp = lazyNamed(
  () => import("@/features/tax/components/TaxStandaloneViews"),
  "StandaloneTaxApp",
);
const StandaloneInvestmentApp = lazyNamed(
  () => import("@/features/investment/components/InvestmentStandaloneViews"),
  "StandaloneInvestmentApp",
);
const ValuationApp = lazyDefault(
  () => import("@/features/valuation/App"),
  "ValuationApp",
);
const CommodityDashboard = lazyNamed(
  () => import("@/routes/commodity-dashboard"),
  "CommodityDashboard",
);
const IncotermsApp = lazyDefault(
  () => import("@/features/incoterms/App"),
  "IncotermsApp",
);
const WaterApp = lazyDefault(
  () => import("@/features/water/App"),
  "WaterApp",
);

// Matrices lazy views
const AssetMatrix = lazyNamed(() => import("@/features/matriks/asset-matrix"), "AssetMatrix");
const EarningMatrix = lazyNamed(() => import("@/features/matriks/earning-matrix"), "EarningMatrix");
const LiabilityMatrix = lazyNamed(() => import("@/features/matriks/liability-matrix"), "LiabilityMatrix");
const ExpenseMatrix = lazyNamed(() => import("@/features/matriks/expense-matrix"), "ExpenseMatrix");
const FinancialHealthMatrix = lazyNamed(
  () => import("@/features/matriks/financial-health-matrix"),
  "FinancialHealthMatrix",
);
const SWOTMatrix = lazyNamed(() => import("@/features/matriks/swot-matrix"), "SWOTMatrix");
const TOWSMatrix = lazyNamed(() => import("@/features/matriks/tows-matrix"), "TOWSMatrix");
const FrameworkView = lazyNamed(() => import("@/features/matriks/framework-view"), "FrameworkView");

// Spectrum stages lazy views
const GrowView = lazyNamed(() => import("@/features/finance/views/GrowView"), "GrowView");
const FlowView = lazyNamed(() => import("@/features/finance/views/FlowView"), "FlowView");
const BuildView = lazyNamed(() => import("@/features/finance/views/BuildView"), "BuildView");
const LegacyView = lazyNamed(() => import("@/features/finance/views/LegacyView"), "LegacyView");
const SuretyView = lazyNamed(() => import("@/features/finance/views/SuretyView"), "SuretyView");

// Society lazy views
const DevelopmentView = lazyNamed(() => import("@/features/society/stages/DevelopmentView"), "DevelopmentView");
const ImprovementView = lazyNamed(() => import("@/features/society/stages/ImprovementView"), "ImprovementView");
const RelianceView = lazyNamed(() => import("@/features/society/stages/RelianceView"), "RelianceView");
const SufficientView = lazyNamed(() => import("@/features/society/stages/SufficientView"), "SufficientView");
const InteractView = lazyNamed(() => import("@/features/society/mutual/InteractView"), "InteractView");
const InterdependenceView = lazyNamed(
  () => import("@/features/society/mutual/InterdependenceView"),
  "InterdependenceView",
);
const InterestView = lazyNamed(() => import("@/features/society/mutual/InterestView"), "InterestView");
const IntersectView = lazyNamed(() => import("@/features/society/mutual/IntersectView"), "IntersectView");
const InsiderView = lazyNamed(() => import("@/features/society/overview/InsiderView"), "InsiderView");
const OutwardView = lazyNamed(() => import("@/features/society/overview/OutwardView"), "OutwardView");

// Domain feature lazy views
const CodeView = lazyNamed(() => import("@/features/creative-workspace/views/CodeView"), "CodeView");
const ContactsView = lazyNamed(() => import("@/features/social-networks/views/ContactsView"), "ContactsView");
const CoursesView = lazyNamed(() => import("@/features/knowledge-learning/views/CoursesView"), "CoursesView");
const DesignWorkspaceApp = lazyNamed(
  () => import("@/features/design-workspace/DesignWorkspaceApp"),
  "DesignWorkspaceApp",
);
const ExamsView = lazyNamed(() => import("@/features/knowledge-learning/views/ExamsView"), "ExamsView");
const FlashcardsView = lazyNamed(
  () => import("@/features/knowledge-learning/views/FlashcardsView"),
  "FlashcardsView",
);
const InteractiveGamesApp = lazyNamed(
  () => import("@/features/interactive-games/InteractiveGamesApp"),
  "InteractiveGamesApp",
);
const HealthView = lazyNamed(() => import("@/features/personal-life/views/HealthView"), "HealthView");
const CreativeIdeasApp = lazyNamed(
  () => import("@/features/creative-ideas/CreativeIdeasApp"),
  "CreativeIdeasApp",
);
const JournalView = lazyNamed(() => import("@/features/personal-life/views/JournalView"), "JournalView");
const KalkulatorUmumView = lazyNamed(
  () => import("@/features/personal-life/views/KalkulatorUmumView"),
  "KalkulatorUmumView",
);
const LanguagesView = lazyNamed(
  () => import("@/features/knowledge-learning/views/LanguagesView"),
  "LanguagesView",
);
const FilmLibraryApp = lazyNamed(() => import("@/features/film-library/FilmLibraryApp"), "FilmLibraryApp");
const MusicLibraryApp = lazyNamed(() => import("@/features/music-library/MusicLibraryApp"), "MusicLibraryApp");
const PasswordsView = lazyNamed(() => import("@/features/personal-life/views/PasswordsView"), "PasswordsView");
const PhotoGalleryApp = lazyNamed(
  () => import("@/features/photo-gallery/PhotoGalleryApp"),
  "PhotoGalleryApp",
);
const PodcastLibraryApp = lazyNamed(
  () => import("@/features/podcast-library/PodcastLibraryApp"),
  "PodcastLibraryApp",
);
const ReadingListView = lazyNamed(
  () => import("@/features/knowledge-learning/views/ReadingListView"),
  "ReadingListView",
);
const RecipesView = lazyNamed(() => import("@/features/home-leisure/views/RecipesView"), "RecipesView");
const ShoppingListView = lazyNamed(
  () => import("@/features/home-leisure/views/ShoppingListView"),
  "ShoppingListView",
);
const TripsView = lazyNamed(() => import("@/features/home-leisure/views/TripsView"), "TripsView");
const WorkoutsView = lazyNamed(() => import("@/features/personal-life/views/WorkoutsView"), "WorkoutsView");
const WritingWorkspaceApp = lazyNamed(
  () => import("@/features/writing-workspace/WritingWorkspaceApp"),
  "WritingWorkspaceApp",
);

// Lainnya & Klien lazy workspaces
const LainnyaWorkspace = lazyNamed(() => import("@/features/standalone/LainnyaWorkspace"), "LainnyaWorkspace");
const HalamanKlien = lazyNamed(() => import("@/features/klien/HalamanKlien"), "HalamanKlien");
const HalamanCatatan = lazyNamed(() => import("@/features/klien/HalamanCatatan"), "HalamanCatatan");

function getSearchParam(searchStr: string | undefined, key: string): string | undefined {
  if (!searchStr) return undefined;
  try {
    const raw = searchStr.startsWith("?") ? searchStr.slice(1) : searchStr;
    const val = new URLSearchParams(raw).get(key);
    return val ?? undefined;
  } catch {
    return undefined;
  }
}

function SafeRedirect({ to }: { to: string }) {
  const navigate = useNavigate();
  const redirectedRef = useRef<string | null>(null);

  useEffect(() => {
    if (redirectedRef.current === to) return;
    redirectedRef.current = to;
    navigate({ to: to as any, replace: true });
  }, [navigate, to]);

  return null;
}

// 1. Sharia Views
export function ShariaIndicesView() {
  return <SafeRedirect to="/100-komoditas" />;
}

export function ShariaDashboardView() {
  return <SafeRedirect to="/100-komoditas" />;
}

export function ShariaAkadView({ appOverride }: { appOverride?: string } = {}) {
  return <ShariaAkadRouteView appOverride={appOverride} />;
}

export function ShariaTerlarangView({ appOverride }: { appOverride?: string } = {}) {
  return <ShariaTerlarangRouteView appOverride={appOverride} />;
}

export function ZakatAppView() {
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const zakatParam = (getSearchParam(searchStr, "app") || "penghasilan") as any;
  const navigate = useNavigate();

  return (
    <AppShell title="Zakat, Infaq & Sedekah" subtitle="Kalkulator zakat penghasilan, zakat maal, dan zakat fitrah sesuai nishab">
      <div className="w-full">
        <StandaloneZakatApp
          zakatId={zakatParam}
          onNavigateZakat={(newId) => {
            navigate({
              to: "/zakat",
              search: { app: newId },
            } as any);
          }}
        />
      </div>
    </AppShell>
  );
}

// 2. Tax & Investment Views
export function TaxAppView() {
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const taxParam = (getSearchParam(searchStr, "app") || "pph21") as any;
  const navigate = useNavigate();

  return (
    <AppShell title="Kalkulator & Manajemen Pajak" subtitle="PPh 21 TER, Saham-Dividen, Properti BPHTB, dan PPN">
      <div className="w-full">
        <StandaloneTaxApp
          appId={taxParam}
          onNavigateApp={(newId) => {
            navigate({
              to: "/pajak",
              search: { app: newId },
            } as any);
          }}
        />
      </div>
    </AppShell>
  );
}

export function InvestmentAppView() {
  const searchStr = useRouterState({ select: (s) => s.location.searchStr });
  const invParam = (getSearchParam(searchStr, "app") || "bunga-majemuk") as any;
  const navigate = useNavigate();

  return (
    <AppShell title="Analisis & Kalkulator Investasi" subtitle="Simulasi bunga majemuk, CAGR, ROI, dan proyeksi kekayaan">
      <div className="w-full">
        <StandaloneInvestmentApp
          appId={invParam}
          onNavigateApp={(newId) => {
            navigate({
              to: "/investasi",
              search: { app: newId },
            } as any);
          }}
        />
      </div>
    </AppShell>
  );
}

// 3. Valuation & Commodity Views
export function ValuationView() {
  return (
    <AppShell title="Valuasi MAPPI" subtitle="Penilaian & Analisis Standar Properti dan Bisnis">
      <div className="w-full">
        <ValuationApp />
      </div>
    </AppShell>
  );
}

export function CommodityView() {
  return <CommodityDashboard />;
}

export function IncotermsView() {
  return (
    <AppShell title="Panduan Incoterms 2020" subtitle="Standar aturan perdagangan internasional ICC">
      <div className="w-full">
        <IncotermsApp />
      </div>
    </AppShell>
  );
}

export function WaterView() {
  return (
    <AppShell title="Water Tracker" subtitle="Pencatatan hidrasi harian dan kesehatan tubuh">
      <div className="w-full">
        <WaterApp />
      </div>
    </AppShell>
  );
}

// 4. Matrix Views
export function MatrixAssetView() {
  return (
    <AppShell title="Kuadran Aset" subtitle="Pemetaan aset likuid, investasi, properti, dan bisnis">
      <div className="w-full">
        <AssetMatrix />
      </div>
    </AppShell>
  );
}

export function MatrixEarningView() {
  return (
    <AppShell title="Kuadran Pendapatan" subtitle="Analisis sumber pemasukan aktif, portofolio, dan pasif">
      <div className="w-full">
        <EarningMatrix />
      </div>
    </AppShell>
  );
}

export function MatrixLiabilityView() {
  return (
    <AppShell title="Kuadran Liabilitas" subtitle="Struktur utang jangka pendek, jangka panjang, dan beban cicilan">
      <div className="w-full">
        <LiabilityMatrix />
      </div>
    </AppShell>
  );
}

export function MatrixExpenseView() {
  return (
    <AppShell title="Kuadran Pengeluaran" subtitle="Manajemen biaya tetap, biaya variabel, dan alokasi konsumsi">
      <div className="w-full">
        <ExpenseMatrix />
      </div>
    </AppShell>
  );
}

export function MatrixFinancialHealthView() {
  return (
    <AppShell title="Financial Health Matrix" subtitle="Skor kesehatan finansial, rasio likuiditas, dan solvabilitas">
      <div className="w-full">
        <FinancialHealthMatrix />
      </div>
    </AppShell>
  );
}

export function MatrixSwotView() {
  return (
    <AppShell title="SWOT Matrix" subtitle="Analisis Strengths, Weaknesses, Opportunities, Threats">
      <div className="w-full">
        <SWOTMatrix />
      </div>
    </AppShell>
  );
}

export function MatrixTowsView() {
  return (
    <AppShell title="TOWS Matrix" subtitle="Strategi SO, WO, ST, WT">
      <div className="w-full">
        <TOWSMatrix />
      </div>
    </AppShell>
  );
}

type SpectrumStage = "grow" | "flow" | "build" | "legacy" | "surety";

const SPECTRUM_SUB_ROUTE_MAP: Record<
  SpectrumStage,
  Record<string, Record<string, string>>
> = {
  surety: {},
  flow: {
    cat_liabilitas: { rasio: "emi_calculator" },
  },
  build: {
    cat_pembukuan: { neraca: "reports" },
  },
  grow: {},
  legacy: {
    cat_pembelajaran: { literasi: "literacy_hub", filosofi: "literacy_hub" },
    cat_tatakelola: { struktur: "governance" },
  },
};

const SPECTRUM_CATEGORY_PILLS: Record<
  SpectrumStage,
  Record<string, { id: string; label: string }[]>
> = {
  surety: {
    cat_kepatuhan: [{ id: "doc_vault", label: "Document Vault" }],
    cat_publik: [{ id: "vehicle_property", label: "Kendaraan & Properti" }],
    cat_asuransi: [{ id: "insurance_gap", label: "Gap Analysis" }],
    cat_dana: [{ id: "sinking_fund", label: "Sinking Fund" }],
  },
  flow: {
    cat_liabilitas: [
      { id: "liability", label: "Manajemen Akun" },
      { id: "snowball", label: "Snowball vs Avalanche" },
      { id: "emi_calculator", label: "Kalkulator EMI" },
    ],
    cat_pengeluaran: [
      { id: "cashflow_forecast", label: "Forecast 6 Bln" },
      { id: "split_bill", label: "Split Bill" },
    ],
    cat_kredit: [{ id: "liquidity", label: "Likuiditas" }],
    cat_pajak: [{ id: "tax_harvesting", label: "Tax-Loss Harvesting" }],
  },
  build: {
    cat_jaringan: [{ id: "cap_table", label: "Cap Table Pribadi" }],
    cat_kekayaan: [
      { id: "demographic_benchmark", label: "Benchmark Demografi" },
    ],
    cat_pembukuan: [{ id: "reports", label: "Laporan Keuangan" }],
  },
  grow: {
    cat_alokasi: [{ id: "alloc_visual", label: "Alokasi Aset" }],
    cat_bunga: [{ id: "compounding_dca", label: "Bunga Majemuk & DCA" }],
  },
  legacy: {
    cat_pembelajaran: [
      { id: "literacy_hub", label: "Literacy Hub" },
      { id: "kids_allowance", label: "Saku Anak" },
    ],
    cat_tatakelola: [
      { id: "governance", label: "Tata Kelola" },
      { id: "family_charter", label: "Family Charter" },
      { id: "trust_fund", label: "Trust Fund" },
    ],
    cat_transfer: [
      { id: "heir_map", label: "Peta Ahli Waris" },
      { id: "digital_inheritance", label: "Aset Digital" },
      { id: "advisor_guide", label: "Panduan Advisor" },
    ],
  },
};

const SPECTRUM_CHILD_TO_PARENT: Record<
  SpectrumStage,
  Record<string, string>
> = {
  surety: {
    doc_vault: "cat_kepatuhan",
    vehicle_property: "cat_publik",
    insurance_gap: "cat_asuransi",
    sinking_fund: "cat_dana",
  },
  flow: {
    liability: "cat_liabilitas",
    snowball: "cat_liabilitas",
    monthly_burden: "cat_liabilitas",
    emi_calculator: "cat_liabilitas",
    cashflow_forecast: "cat_pengeluaran",
    split_bill: "cat_pengeluaran",
    liquidity: "cat_kredit",
    tax_harvesting: "cat_pajak",
  },
  build: {
    cap_table: "cat_jaringan",
    demographic_benchmark: "cat_kekayaan",
    reports: "cat_pembukuan",
  },
  grow: {
    alloc_visual: "cat_alokasi",
    compounding_dca: "cat_bunga",
  },
  legacy: {
    literacy_hub: "cat_pembelajaran",
    kids_allowance: "cat_pembelajaran",
    governance: "cat_tatakelola",
    family_charter: "cat_tatakelola",
    trust_fund: "cat_tatakelola",
    heir_map: "cat_transfer",
    digital_inheritance: "cat_transfer",
    advisor_guide: "cat_transfer",
  },
};

function resolveSpectrumLeafTab(
  stage: SpectrumStage,
  rawTab: unknown,
  rawSub: unknown,
  defaultLeafTab: string
): string {
  const baseTab =
    typeof rawTab === "string" && rawTab.trim() ? rawTab.trim() : defaultLeafTab;
  const subKey =
    typeof rawSub === "string" && rawSub.trim() ? rawSub.trim().toLowerCase() : "";

  if (stage === "flow" && baseTab === "monthly_burden") {
    return "emi_calculator";
  }

  if (subKey) {
    const mapped = SPECTRUM_SUB_ROUTE_MAP[stage]?.[baseTab]?.[subKey];
    if (mapped) return mapped;
  }

  const catPills = SPECTRUM_CATEGORY_PILLS[stage]?.[baseTab];
  if (catPills && catPills.length > 0) {
    return catPills[0].id;
  }

  if (SPECTRUM_CHILD_TO_PARENT[stage]?.[baseTab]) {
    return baseTab;
  }

  return defaultLeafTab;
}

// 5. Spectrum Stages Wrapper
export function SpectrumStageView({ stage }: { stage: SpectrumStage }) {
  const location = useRouterState({ select: (s) => s.location });
  const pathname = location.pathname;
  const searchStr = location.searchStr;
  const searchTab = getSearchParam(searchStr, "tab");
  const searchSub = getSearchParam(searchStr, "sub");
  const navigate = useNavigate();

  const defaultLeafByStage: Record<SpectrumStage, string> = {
    surety: "insurance_gap",
    flow: "liability",
    build: "reports",
    grow: "alloc_visual",
    legacy: "literacy_hub",
  };
  const defaultLeafTab = defaultLeafByStage[stage];

  const [tab, setTab] = useState(() =>
    resolveSpectrumLeafTab(stage, searchTab, searchSub, defaultLeafTab)
  );

  useEffect(() => {
    setTab(resolveSpectrumLeafTab(stage, searchTab, searchSub, defaultLeafTab));
  }, [stage, searchTab, searchSub, defaultLeafTab]);

  const handleBack = () => {
    navigate({ to: "/financial-planning-and-wealth-management" } as any);
  };

  const handleSelectTab = (newTab: string) => {
    const leaf = resolveSpectrumLeafTab(stage, newTab, undefined, defaultLeafTab);
    setTab(leaf);
    navigate({
      to: pathname as any,
      search: { tab: leaf } as any,
      replace: true,
    } as any);
  };

  const titles: Record<SpectrumStage, { title: string; subtitle: string }> = {
    grow: { title: "Tahap 4: Grow", subtitle: "Pertumbuhan & Multiplikasi Kekayaan" },
    flow: { title: "Tahap 2: Flow", subtitle: "Aliran Kas & Pengelolaan Likuiditas" },
    build: { title: "Tahap 3: Build", subtitle: "Pembentukan Portofolio & Aset Produktif" },
    legacy: { title: "Tahap 5: Legacy", subtitle: "Warisan, Tata Kelola & Kontribusi Amal" },
    surety: { title: "Tahap 1: Surety", subtitle: "Fondasi, Proteksi & Dana Darurat" },
  };

  const stageInfo = titles[stage] || { title: stage.toUpperCase(), subtitle: "Tahapan Wealth Spectrum" };

  const stageTabs: Record<SpectrumStage, { id: string; label: string }[]> = {
    surety: [
      { id: "cat_kepatuhan", label: "Kepatuhan Hukum" },
      { id: "cat_publik", label: "Perlindungan Publik" },
      { id: "cat_asuransi", label: "Asuransi Pribadi" },
      { id: "cat_dana", label: "Kecukupan Dana" },
    ],
    flow: [
      { id: "cat_liabilitas", label: "Beban Liabilitas" },
      { id: "cat_pengeluaran", label: "Pemasukan-Pengeluaran" },
      { id: "cat_kredit", label: "Kas-Kredit" },
      { id: "cat_pajak", label: "Retribusi-Kontribusi" },
    ],
    build: [
      { id: "cat_jaringan", label: "Jaringan" },
      { id: "cat_kekayaan", label: "Kekayaan Bersih" },
      { id: "cat_pembukuan", label: "Pembukuan" },
    ],
    grow: [
      { id: "cat_alokasi", label: "Alokasi" },
      { id: "cat_bunga", label: "Bunga Berbunga" },
    ],
    legacy: [
      { id: "cat_pembelajaran", label: "Pembelajaran Seumur Hidup" },
      { id: "cat_tatakelola", label: "Tata Kelola yang Baik" },
      { id: "cat_transfer", label: "Transfer Kekayaan" },
    ],
  };

  const activeParentCategory =
    SPECTRUM_CHILD_TO_PARENT[stage]?.[tab] || stageTabs[stage][0].id;
  const activeCategoryPills =
    SPECTRUM_CATEGORY_PILLS[stage]?.[activeParentCategory] || [];

  const stageSections = (stageTabs[stage] || []).map((t) => ({
    id: t.id,
    label: t.label,
    active: activeParentCategory === t.id,
    onSelect: () => handleSelectTab(t.id),
  }));

  return (
    <AppShell title={stageInfo.title} subtitle={stageInfo.subtitle}>
      <ShellSections sections={stageSections} />
      <ShellHeader>
        {activeCategoryPills.length > 0 && (
          <HeaderNavPills
            items={activeCategoryPills}
            activeId={tab}
            onSelect={(id) => handleSelectTab(String(id))}
          />
        )}
        <div
          data-floating-icon-bar="true"
          className="pointer-events-auto flex items-center h-[46px] p-1 rounded-full liquid-glass-header-pill shrink-0 gap-1"
        >
          <button
            type="button"
            onClick={handleBack}
            title="Kembali ke Spectrum: Finance and Wealth"
            aria-label="Kembali ke Spectrum: Finance and Wealth"
            className="size-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-4" />
          </button>
        </div>
      </ShellHeader>
      <div className="w-full -mt-4">
        {stage === "grow" && <GrowView currentTab={tab} onBack={handleBack} onSelectTab={handleSelectTab} />}
        {stage === "flow" && <FlowView currentTab={tab} onBack={handleBack} onSelectTab={handleSelectTab} onNavigate={() => {}} />}
        {stage === "build" && <BuildView currentTab={tab} onBack={handleBack} onSelectTab={handleSelectTab} />}
        {stage === "legacy" && <LegacyView currentTab={tab} onBack={handleBack} onSelectTab={handleSelectTab} />}
        {stage === "surety" && <SuretyView currentTab={tab} onBack={handleBack} onSelectTab={handleSelectTab} />}
      </div>
    </AppShell>
  );
}

// 6. Society Views
const SOCIETY_VIEW_MAP: Record<
  string,
  { title: string; subtitle: string; Component: React.ComponentType }
> = {
  development: {
    title: "Tahap Pengembangan (Development)",
    subtitle: "Evolusi dan milestone perkembangan komunitas",
    Component: DevelopmentView,
  },
  improvement: {
    title: "Tahap Perbaikan (Improvement)",
    subtitle: "Peningkatan berkelanjutan dan optimasi proses",
    Component: ImprovementView,
  },
  reliance: {
    title: "Kemandirian (Reliance)",
    subtitle: "Kemandirian sumber daya dan sistem swadaya",
    Component: RelianceView,
  },
  sufficient: {
    title: "Kecukupan (Sufficient)",
    subtitle: "Pemenuhan kebutuhan dasar dan ketahanan sosial",
    Component: SufficientView,
  },
  interact: {
    title: "Interaksi Sosial",
    subtitle: "Koneksi, komunikasi, dan dinamika antar anggota",
    Component: InteractView,
  },
  interdependence: {
    title: "Saling Ketergantungan (Interdependence)",
    subtitle: "Sinergi dan kolaborasi multipihak",
    Component: InterdependenceView,
  },
  interest: {
    title: "Kepentingan Bersama (Interest)",
    subtitle: "Penyelarasan visi dan tujuan kolektif",
    Component: InterestView,
  },
  intersect: {
    title: "Titik Temu (Intersect)",
    subtitle: "Pertemuan berbagai disiplin dan kelompok",
    Component: IntersectView,
  },
  insider: {
    title: "Wawasan Internal (Insider)",
    subtitle: "Pandangan tata kelola, audit, dan kepatuhan dari dalam",
    Component: InsiderView,
  },
  outward: {
    title: "Perspektif Eksternal (Outward)",
    subtitle: "Dampak sosial, reputasi publik, dan hubungan luar",
    Component: OutwardView,
  },
};

export function SocietyView({ type }: { type: string }) {
  const item = SOCIETY_VIEW_MAP[type];
  const ActiveComponent = item?.Component;

  return (
    <AppShell
      title={item?.title ?? type}
      subtitle={item?.subtitle ?? "Modul Masyarakat & Komunitas"}
    >
      <div className="w-full">
        {ActiveComponent ? (
          <ActiveComponent />
        ) : (
          <div className="p-8 text-center text-muted-foreground">Modul sedang dimuat...</div>
        )}
      </div>
    </AppShell>
  );
}

// 7. Personal, Creative & Productivity Module Views
const WORKSPACE_MODULE_VIEW_MAP: Record<
  string,
  { title: string; subtitle: string; Component: React.ComponentType }
> = {
  code: { title: "Code & Dev", subtitle: "Snippet dan catatan teknis pengembangan", Component: CodeView },
  contacts: { title: "Kontak & Relasi", subtitle: "Buku kontak keluarga, rekanan, dan mitra", Component: ContactsView },
  courses: { title: "Kursus & Pembelajaran", subtitle: "Pelacakan kursus dan silabus belajar", Component: CoursesView },
  design: { title: "Design Workspace", subtitle: "Editor visual multi-halaman untuk mengatur objek, lapisan, dan properti", Component: DesignWorkspaceApp },
  exams: { title: "Jadwal Ujian", subtitle: "Persiapan ujian, sertifikasi, dan asesmen", Component: ExamsView },
  flashcards: { title: "Flashcards", subtitle: "Metode kartu memori untuk belajar cepat", Component: FlashcardsView },
  games: { title: "Interactive Games", subtitle: "Katalog game strategi, referensi mekanika sistem, log sesi, dan simulator keputusan", Component: InteractiveGamesApp },
  health: { title: "Kesehatan", subtitle: "Catatan vitalitas, medis, dan gaya hidup sehat", Component: HealthView },
  ideas: { title: "Creative Ideas", subtitle: "Formulir terstruktur, kalkulasi prioritas, dan pratinjau brief ide kreatif", Component: CreativeIdeasApp },
  journal: { title: "Jurnal Harian", subtitle: "Refleksi harian, journaling, dan diary", Component: JournalView },
  kalkulator: { title: "Kalkulator Umum", subtitle: "Alat hitung multifungsi", Component: KalkulatorUmumView },
  languages: { title: "Belajar Bahasa", subtitle: "Kosakata dan latihan percakapan", Component: LanguagesView },
  movies: { title: "Film Library", subtitle: "Katalog film, referensi produksi, dan catatan adegan ber-timecode", Component: FilmLibraryApp },
  music: { title: "Music Library", subtitle: "Katalog trek fokus, skor referensi, BPM, lisensi, dan penanda cue", Component: MusicLibraryApp },
  passwords: { title: "Pengelola Sandi", subtitle: "Penyimpanan kredensial aman", Component: PasswordsView },
  photography: { title: "Photo Gallery", subtitle: "Katalog galeri foto, kurasi album, lightbox, dan metadata EXIF", Component: PhotoGalleryApp },
  podcasts: { title: "Podcast Library", subtitle: "Katalog episode podcast, progres dengar, dan catatan bab ber-timestamp", Component: PodcastLibraryApp },
  reading: { title: "Daftar Bacaan (Reading List)", subtitle: "Buku, artikel, dan bacaan esensial", Component: ReadingListView },
  recipes: { title: "Resep Kuliner", subtitle: "Resep masakan, bahan, dan cara pembuatan", Component: RecipesView },
  shopping: { title: "Daftar Belanja", subtitle: "Item kebutuhan dapur dan rumah tangga", Component: ShoppingListView },
  trips: { title: "Rencana Perjalanan (Trips)", subtitle: "Itinerari liburan dan tiket perjalanan", Component: TripsView },
  workouts: { title: "Latihan & Kebugaran", subtitle: "Program olahraga dan rutinitas workout", Component: WorkoutsView },
  writing: { title: "Writing Workspace", subtitle: "Editor naskah berblok dengan cover, outline otomatis, dan komentar editorial", Component: WritingWorkspaceApp },
};

export function WorkspaceModuleView({ type }: { type: string }) {
  const item = WORKSPACE_MODULE_VIEW_MAP[type];
  const ActiveComponent = item?.Component;

  return (
    <AppShell title={item?.title ?? type} subtitle={item?.subtitle ?? "Aplikasi Terpadu"}>
      <div className="w-full">
        {ActiveComponent ? (
          <ActiveComponent />
        ) : (
          <div className="p-8 text-center text-muted-foreground">Modul sedang dimuat...</div>
        )}
      </div>
    </AppShell>
  );
}

// 8. Framework Dispatcher
export function FrameworkByNameView({ name }: { name: string }) {
  return <FrameworkView frameworkName={name} />;
}

// 9. Lainnya Workspace View
export function LainnyaView() {
  return <LainnyaWorkspace />;
}

export function KlienWorkspaceView() {
  return <HalamanKlien />;
}

export function CatatanView() {
  return <HalamanCatatan />;
}
