import React, { useState, useMemo, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useKembaliButtonClass } from "@/hooks/useKembaliButtonClass";
import { HeaderNavPills, ShellHeader } from "@/app/shell-header";
import { CardMoreMenu, CardExpandButton } from "@/components/common/CardMoreMenu";
import { ExpandedCardFloatingModal } from "@/components/common/ExpandedCardFloatingModal";
import { LauncherIconTile } from "@/components/common/LauncherIconTile";
import { MovedCardsGridItems } from "@/components/common/MovedCardsGridItems";
import { useCardIconColor, resolveIconBg } from "@/hooks/useCardIconColor";
import { useCardIconImage } from "@/hooks/useCardIconImage";
import { useSquareCardExpand } from "@/hooks/useSquareCardExpand";
import {
  buildLauncherBookComponents,
  useIsLauncherBookHost,
  useLauncherViewMode,
} from "@/hooks/useLauncherViewMode";
import { consolidateMbaApps, MBA_MERGE_RULES } from "@/core/moduleConsolidation";
import {
  LauncherPageProvider,
  adjustCategoryTabsCount,
  makeMovedCardKey,
  useCardPageMover,
  useCurrentLauncherPage,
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
import {
  Compass,
  Target,
  Grid2X2,
  Globe,
  ShieldAlert,
  Award,
  Workflow,
  PieChart,
  LayoutGrid,
  TrendingUp,
  Sparkles,
  Heart,
  Store,
  Navigation,
  LineChart,
  Settings,
  Gauge,
  Users,
  CheckCircle2,
  Building,
  Calculator,
  Scale,
  Zap,
  Lightbulb,
  Building2,
  RefreshCw,
  Sprout,
  Star,
  Layers,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Megaphone,
  Box,
  Gem,
  Waves,
  Brain,
  Eye,
  ShieldCheck,
  Shield,
  Binary,
  Briefcase,
  PenTool,
  MessagesSquare,
  FileText,
  AlertTriangle,
  FolderKanban,
  LayoutDashboard,
  GraduationCap,
  DollarSign,
  HeartHandshake,
  CalendarDays,
  Coins,
  MessageCircle,
  Truck,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Pin,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { type NavItem } from "@/config/nav";
import { CATEGORIES, MBA_PILLARS, slugify } from "@/core/frameworkCatalog";
import { usePinnedCards, sortCardsWithPinned } from "@/hooks/usePinnedCards";
import {
  buildModuleCategoryGroups,
  getComponentCategoryIcon,
  type ModuleComponentCategory,
} from "@/components/common/MBACard";

import {
  STANDALONE_MBA_APPS,
  STANDALONE_MPA_APPS,
  getToolsGradient,
  getPillarIcon,
  type MBASubFeature,
  type StandaloneMBAAppDef,
} from "./mbaTools.catalog";
export {
  STANDALONE_MBA_APPS,
  STANDALONE_MPA_APPS,
  getToolsGradient,
  getPillarIcon,
  type MBASubFeature,
  type StandaloneMBAAppDef,
} from "./mbaTools.catalog";

export interface ValueTreatedAppDef {
  id: string;
  slug: string;
  to: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  icon: LucideIcon;
  gradient: string;
  features: {
    title: string;
    to: string;
    icon: LucideIcon;
    desc?: string;
    inverted?: boolean;
  }[];
}

export const VALUE_TREATED_APPS: ValueTreatedAppDef[] = [
  {
    id: "vt-ekonomi",
    slug: "ekonomi",
    to: "/kurasi/ekonomi",
    title: "Ekonomi",
    subtitle: "Perputaran Value • Teori nilai ekonomi, inflasi, mekanisme pasar, dan dinamika kebijakan fiskal & moneter.",
    categoryLabel: "Value Treated",
    icon: Coins,
    gradient: "bg-linear-to-br from-amber-500 to-amber-700",
    features: [
      { title: "Nilai & Uang", to: "/kurasi/ekonomi", icon: Coins, desc: "Hakikat nilai tukar, satuan hitung, dan evolusi moneter." },
      { title: "Inflasi & Daya Beli", to: "/kurasi/ekonomi", icon: TrendingUp, desc: "Dinamika kenaikan harga dan depresiasi nilai riil aset." },
      { title: "Mekanisme Pasar", to: "/kurasi/ekonomi", icon: Store, desc: "Hukum permintaan penawaran dan titik temu equilibrium." },
      { title: "Fiskal & Moneter", to: "/kurasi/ekonomi", icon: Scale, desc: "Instrumen suku bunga acuan dan belanja negara makro." },
    ],
  },
  {
    id: "vt-statistik",
    slug: "statistik",
    to: "/kurasi/statistik",
    title: "Statistik",
    subtitle: "Pendataan Value • Pemodelan data kuantitatif, probabilitas, korelasi variabel, dan inferensi keputusan bisnis.",
    categoryLabel: "Value Treated",
    icon: LineChart,
    gradient: "bg-linear-to-br from-indigo-500 to-indigo-700",
    features: [
      { title: "Distribusi Probabilitas", to: "/kurasi/statistik", icon: LineChart, desc: "Pemodelan kurva sebaran nilai acak dan deviasi standar." },
      { title: "Uji Hipotesis & Korelasi", to: "/kurasi/statistik", icon: Target, desc: "Validasi signifikansi hubungan sebab akibat data bisnis." },
      { title: "Regresi & Forecasting", to: "/kurasi/statistik", icon: TrendingUp, desc: "Proyeksi tren nilai masa depan berbasis data historis." },
      { title: "Sampling & Stratifikasi", to: "/kurasi/statistik", icon: LayoutGrid, desc: "Teknik sampling representatif untuk riset pasar akurat." },
    ],
  },
  {
    id: "vt-manajemen",
    slug: "manajemen",
    to: "/kurasi/manajemen",
    title: "Manajemen",
    subtitle: "Pengelolaan Value • Orkestrasi sumber daya, perencanaan strategis, efisiensi operasional, dan kepemimpinan sistem.",
    categoryLabel: "Value Treated",
    icon: Briefcase,
    gradient: "bg-linear-to-br from-blue-600 to-blue-800",
    features: [
      { title: "Model Bisnis & Strategi", to: "/kurasi/manajemen", icon: Workflow, desc: "Penyusunan arsitektur penciptaan dan penangkapan nilai." },
      { title: "Siklus Hidup Produk", to: "/kurasi/manajemen", icon: RefreshCw, desc: "Navigasi tahap pengenalan, pertumbuhan, hingga kedewasaan." },
      { title: "Customer Experience", to: "/kurasi/manajemen", icon: Heart, desc: "Optimasi touchpoint interaksi untuk kepuasan konsumen." },
      { title: "Continuous Improvement", to: "/kurasi/manajemen", icon: Award, desc: "Eliminasi inefisiensi melalui siklus Kaizen & PDCA." },
    ],
  },
  {
    id: "vt-komunikasi",
    slug: "komunikasi",
    to: "/kurasi/komunikasi",
    title: "Komunikasi",
    subtitle: "Penyampaian Value • Artikulasi narasi strategis, negosiasi tingkat tinggi, retorika publik, dan harmonisasi relasi.",
    categoryLabel: "Value Treated",
    icon: MessageCircle,
    gradient: "bg-linear-to-br from-cyan-600 to-teal-700",
    features: [
      { title: "Penyelarasan Narasi", to: "/kurasi/komunikasi", icon: MessageCircle, desc: "Translasi pesan strategis agar relevan bagi stakeholder." },
      { title: "Negosiasi & Persuasi", to: "/kurasi/komunikasi", icon: HeartHandshake, desc: "Prinsip win-win bargaining dan framing kesepakatan." },
      { title: "Komunikasi Krisis", to: "/kurasi/komunikasi", icon: ShieldAlert, desc: "Mitigasi distorsi informasi saat situasi darurat publik." },
      { title: "Retorika & Presentasi", to: "/kurasi/komunikasi", icon: Megaphone, desc: "Struktur penyampaian gagasan yang memikat dan terukur." },
    ],
  },
  {
    id: "vt-logistik",
    slug: "logistik",
    to: "/kurasi/logistik",
    title: "Logistik",
    subtitle: "Perpindahan Value • Rekayasa rantai pasok (supply chain), tata kelola pergudangan, optimasi rute, dan distribusi barang.",
    categoryLabel: "Value Treated",
    icon: Truck,
    gradient: "bg-linear-to-br from-orange-500 to-amber-700",
    features: [
      { title: "Supply Chain Management", to: "/kurasi/logistik", icon: Workflow, desc: "Integrasi arus material dari hulu pemasok ke hilir pemakai." },
      { title: "Tata Kelola Pergudangan", to: "/kurasi/logistik", icon: Box, desc: "Optimasi layout penyimpanan, picking, dan inventory control." },
      { title: "Rute & Distribusi", to: "/kurasi/logistik", icon: Navigation, desc: "Efisiensi biaya transportasi dan ketepatan lead time kirim." },
      { title: "Cold Chain & Buffer", to: "/kurasi/logistik", icon: ShieldCheck, desc: "Pengendalian kualitas spesifik saat transit barang berharga." },
    ],
  },
  {
    id: "vt-bisnis",
    slug: "bisnis",
    to: "/kurasi/bisnis",
    title: "Bisnis",
    subtitle: "Pertukaran Value • Validasi kelayakan pasar, perancangan proposisi nilai, saluran penjualan, dan monetisasi berkelanjutan.",
    categoryLabel: "Value Treated",
    icon: Store,
    gradient: "bg-linear-to-br from-emerald-600 to-green-800",
    features: [
      { title: "Validasi Proposisi Nilai", to: "/kurasi/bisnis", icon: Target, desc: "Uji hipotesis kesesuaian solusi produk dengan problem pasar." },
      { title: "Model Monetisasi", to: "/kurasi/bisnis", icon: DollarSign, desc: "Struktur pricing, recurring revenue, dan margin keuntungan." },
      { title: "Ekspansi & Skalabilitas", to: "/kurasi/bisnis", icon: TrendingUp, desc: "Replikasi keberhasilan operasional ke segmen baru." },
      { title: "Analisis Pesaing Pasar", to: "/kurasi/bisnis", icon: Award, desc: "Identifikasi keunggulan pembeda (moat) dari kompetitor." },
    ],
  },
  {
    id: "vt-administrasi",
    slug: "administrasi",
    to: "/kurasi/administrasi",
    title: "Administrasi",
    subtitle: "Pembukuan Value • Standard Operating Procedures (SOP), ketertiban dokumentasi, arsip legal, dan kepatuhan sistem regulasi.",
    categoryLabel: "Value Treated",
    icon: FileText,
    gradient: "bg-linear-to-br from-slate-600 to-slate-800",
    features: [
      { title: "SOP & Tata Kerja", to: "/kurasi/administrasi", icon: CheckSquare, desc: "Standardisasi alur kerja operasional berulang yang konsisten." },
      { title: "Arsip & Manajemen Dokumen", to: "/kurasi/administrasi", icon: FolderKanban, desc: "Sistem pengindeksan rekod bisnis legal dan rekam jejak audit." },
      { title: "Kepatuhan Regulasi", to: "/kurasi/administrasi", icon: Scale, desc: "Kesesuaian tata kelola dengan aturan hukum dan perizinan." },
      { title: "Pelaporan Berkala", to: "/kurasi/administrasi", icon: FileText, desc: "Rangkuman status pencapaian kinerja dan deviasi tugas." },
    ],
  },
  {
    id: "vt-akuntansi",
    slug: "akuntansi",
    to: "/kurasi/akuntansi",
    title: "Akuntansi",
    subtitle: "Pencatatan Value • Pembukuan berpasangan (double-entry), neraca, laporan laba rugi, arus kas, dan audit transparansi finansial.",
    categoryLabel: "Value Treated",
    icon: Calculator,
    gradient: "bg-linear-to-br from-violet-600 to-purple-800",
    features: [
      { title: "Laporan Laba Rugi", to: "/kurasi/akuntansi", icon: Calculator, desc: "Rekonsiliasi total pendapatan kotor terhadap beban usaha." },
      { title: "Neraca Keuangan", to: "/kurasi/akuntansi", icon: Scale, desc: "Keseimbangan persamaan fundamental aset, liabilitas, & ekuitas." },
      { title: "Arus Kas (Cash Flow)", to: "/kurasi/akuntansi", icon: Coins, desc: "Pemantauan likuiditas operasional, investasi, & pendanaan." },
      { title: "Audit & Pengendalian", to: "/kurasi/akuntansi", icon: ShieldCheck, desc: "Verifikasi kepatuhan standar akuntansi dan integritas angka." },
    ],
  },
  {
    id: "vt-asuransi",
    slug: "asuransi",
    to: "/kurasi/asuransi",
    title: "Asuransi",
    subtitle: "Pelindung Value • Pemodelan aktuaria, proteksi aset dari bahaya, mitigasi kerugian finansial, dan pemindahan risiko terencana.",
    categoryLabel: "Value Treated",
    icon: Shield,
    gradient: "bg-linear-to-br from-rose-600 to-red-800",
    features: [
      { title: "Transfer & Retensi Risiko", to: "/kurasi/asuransi", icon: Shield, desc: "Keputusan proteksi aset melalui polis atau cadangan mandiri." },
      { title: "Kalkulasi Premi Aktuaria", to: "/kurasi/asuransi", icon: Calculator, desc: "Estimasi probabilitas klaim dan beban premi berkeadilan." },
      { title: "Tata Kelola Klaim Proteksi", to: "/kurasi/asuransi", icon: FileText, desc: "Prosedur validasi ganti rugi saat peristiwa risiko terjadi." },
      { title: "Manajemen Underwriting", to: "/kurasi/asuransi", icon: Target, desc: "Penyaringan dan penilaian profil risiko objek perlindungan." },
    ],
  },
  {
    id: "vt-investasi",
    slug: "investasi",
    to: "/kurasi/investasi",
    title: "Investasi",
    subtitle: "Penambah Value • Multiplikasi modal melalui alokasi aset cerdas, compounding interest, diversifikasi, dan penciptaan dividen jangka panjang.",
    categoryLabel: "Value Treated",
    icon: TrendingUp,
    gradient: "bg-linear-to-br from-teal-600 to-emerald-800",
    features: [
      { title: "Alokasi Aset Portofolio", to: "/kurasi/investasi", icon: PieChart, desc: "Proporsi seimbang antara saham, obligasi, properti, & kas." },
      { title: "Efek Compounding", to: "/kurasi/investasi", icon: TrendingUp, desc: "Eksponensial bunga berbunga dari reinvestasi imbal hasil." },
      { title: "Analisis Fundamental", to: "/kurasi/investasi", icon: LineChart, desc: "Penilaian valuasi wajar intrinsik bisnis sebelum investasi." },
      { title: "Manajemen Risiko Portofolio", to: "/kurasi/investasi", icon: ShieldCheck, desc: "Diversifikasi taktis untuk meredam volatilitas pasar." },
    ],
  },
];

export interface ValuePillarDef {
  id: string;
  to: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  gradient: string;
  features: MBASubFeature[];
}

export const VALUE_PILLARS: ValuePillarDef[] = [
  {
    id: "customer-proposition-value",
    to: "/value-proposition-canvas",
    title: "Customer & Proposition Value",
    subtitle: "Perancangan kesesuaian nilai (Product-Market Fit), dekonstruksi profil pelanggan, dan pemetaan emosional pengalaman konsumen.",
    icon: Heart,
    gradient: "bg-linear-to-br from-rose-500 to-pink-600",
    features: [
      {
        title: "Value Proposition Canvas",
        to: "/value-proposition-canvas",
        icon: Target,
        desc: "Penyelarasan profil pelanggan (Jobs, Pains, Gains) dengan peta nilai produk (Pain Relievers, Gain Creators).",
      },
      {
        title: "Customer Journey Map (CJM)",
        to: "/customer-journey-map",
        icon: Navigation,
        desc: "Pemetaan pertukaran nilai dan pengalaman pelanggan sepanjang tahapan siklus interaksi.",
      },
      {
        title: "Empathy Map",
        to: "/empathy-map",
        icon: Heart,
        desc: "Eksplorasi mendalam atas apa yang dipikirkan, dirasakan, dilihat, dan didengar oleh pengguna sasaran.",
      },
      {
        title: "Kano Model Kepuasan Nilai",
        to: "/kano-model",
        icon: LineChart,
        desc: "Klasifikasi atribut nilai produk menjadi Must-be, Performance, dan Delighter untuk kepuasan puncak.",
      },
    ],
  },
  {
    id: "strategic-operational-value",
    to: "/value-chain",
    title: "Strategic & Operational Value Chain",
    subtitle: "Dekonstruksi keunggulan kompetitif, optimasi rantai nilai Porter, dan rekayasa disiplin dominasi pasar.",
    icon: Workflow,
    gradient: "bg-linear-to-br from-blue-600 to-indigo-700",
    features: [
      {
        title: "Value Chain Analysis",
        to: "/value-chain",
        icon: Workflow,
        desc: "Analisis aktivitas utama dan pendukung Michael Porter untuk menciptakan diferensiasi dan margin nilai tertinggi.",
      },
      {
        title: "Value Disciplines Model",
        to: "/value-disciplines",
        icon: Award,
        desc: "Pilihan dominasi strategis Treacy & Wiersema: Operational Excellence, Customer Intimacy, atau Product Leadership.",
      },
      {
        title: "Business Model Canvas (BMC)",
        to: "/bmc",
        icon: LayoutGrid,
        desc: "Sembilan blok pembangun penciptaan nilai, penghantaran nilai, dan penangkapan nilai bisnis secara holistik.",
      },
      {
        title: "Blue Ocean Strategy (ERRC)",
        to: "/blue-ocean",
        icon: Waves,
        desc: "Rekonstruksi kurva nilai industri melalui kerangka kerja Eliminate, Reduce, Raise, dan Create.",
      },
    ],
  },
  {
    id: "economic-pricing-value",
    to: "/framework/unit-economics-clvcac",
    title: "Economic & Monetization Value",
    subtitle: "Penangkapan nilai finansial, penetapan harga berbasis nilai persepsi, dan keberlanjutan unit economics.",
    icon: DollarSign,
    gradient: "bg-linear-to-br from-emerald-600 to-teal-700",
    features: [
      {
        title: "Value-Based Pricing Canvas",
        to: "/framework/value-based-pricing-canvas",
        icon: Gem,
        desc: "Penetapan harga produk berdasarkan perceived economic value dan willingness-to-pay pelanggan.",
      },
      {
        title: "Unit Economics (CLV / CAC)",
        to: "/framework/unit-economics-clvcac",
        icon: Calculator,
        desc: "Perbandingan nilai seumur hidup pelanggan (Customer Lifetime Value) terhadap biaya akuisisi (CAC).",
      },
      {
        title: "Capital Budgeting (NPV, IRR, ROI)",
        to: "/framework/capital-budgeting-roi-npv-irr",
        icon: Building2,
        desc: "Kalkulasi Net Present Value (NPV) dan pengembalian modal untuk memastikan kelayakan penciptaan nilai.",
      },
      {
        title: "Break-Even Analysis (BEP)",
        to: "/framework/break-even-analysis-bep",
        icon: LineChart,
        desc: "Penentuan titik impas nilai antara struktur biaya tetap dan marjin kontribusi per unit.",
      },
    ],
  },
  {
    id: "stakeholder-sustainable-value",
    to: "/framework/triple-bottom-line-tbl",
    title: "Stakeholder & Sustainable Value",
    subtitle: "Penciptaan nilai bersama (Creating Shared Value), keadilan pemangku kepentingan, dan keberlanjutan masa depan.",
    icon: Sprout,
    gradient: "bg-linear-to-br from-amber-500 to-orange-600",
    features: [
      {
        title: "Triple Bottom Line (TBL)",
        to: "/framework/triple-bottom-line-tbl",
        icon: Sprout,
        desc: "Keseimbangan penciptaan nilai multi-dimensi: Manusia (People), Planet (Bumi), dan Profit (Keberlanjutan Finansial).",
      },
      {
        title: "ESG Materiality Matrix",
        to: "/framework/esg-materiality-matrix",
        icon: Globe,
        desc: "Prioritisasi isu-isu lingkungan, sosial, dan tata kelola yang memberi dampak nilai material jangka panjang.",
      },
      {
        title: "EVP Canvas (Employee Value Proposition)",
        to: "/framework/evp-canvas",
        icon: Award,
        desc: "Penawaran proposisi nilai organisasi untuk menarik, memotivasi, dan mempertahankan talenta unggul.",
      },
      {
        title: "Stakeholder Engagement & Value",
        to: "/framework/stakeholder-engagement",
        icon: HeartHandshake,
        desc: "Penyelarasan nilai dan ekspektasi strategis antara investor, regulator, komunitas, dan konsumen.",
      },
    ],
  },
];

export const ToolsFlipCard = ({
  app,
  isFav,
  toggleFavorite,
  gradient,
  badge,
}: {
  app: StandaloneMBAAppDef;
  isFav: boolean;
  toggleFavorite: (to: string) => void;
  gradient?: string;
  badge?: string;
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const kembaliBtnClass = useKembaliButtonClass();
  const currentPageId = useCurrentLauncherPage("mode_business") || "mode_business";
  const { isCardMovedOut } = useCardPageMover();
  const { isPinned, togglePin } = usePinnedCards(currentPageId);
  const isCardPinned = isPinned(app.to || app.title, currentPageId);
  const wasFlippedRef = useRef(false);
  const [interactionConfig, setInteractionConfig] = useState(() => ({
    axis: Math.random() > 0.5 ? "x" : "y",
    dir: Math.random() > 0.5 ? 1 : -1,
  }));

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

  const Icon = app.icon;
  const cardGradient = gradient || (app as any).gradient || "bg-linear-to-br from-primary to-indigo-700";
  const { customColor } = useCardIconColor(app.title, app.to);
  const { customPresetIcon, customImageSrc } = useCardIconImage(app.title, app.to);
  const DisplayIcon = customPresetIcon || Icon;
  const iconBg = resolveIconBg(customColor, cardGradient);
  const liveFeatures = useMemo(
    () => app.features.filter((f) => Boolean(f.to) && !f.inverted),
    [app.features]
  );
  const categoryGroups = useMemo(
    () => buildModuleCategoryGroups(liveFeatures, app.to),
    [liveFeatures, app.to]
  );
  const {
    selectedComponent,
    hiddenComponents,
    resetComponentFilter,
    toggleHideComponent,
    unhideAllComponents,
  } = useCardComponentFilter(app.title, app.to);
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
    categoryGroups?.length || 0,
    liveFeatures.length,
  ]);

  if (isCardMovedOut(currentPageId, app.to, app.title)) {
    return null;
  }

  const cardBadge = badge || app.categoryLabel || app.pillar || app.badge;

  const moveData = {
    cardKey: makeMovedCardKey(currentPageId, app.to, app.title),
    originPageId: currentPageId,
    currentPageId,
    to: app.to,
    badge: cardBadge,
    shortDesc: app.subtitle,
    gradient: cardGradient,
    icon: app.icon,
    features: liveFeatures.map((f) => ({
      title: f.title,
      to: f.to,
      desc: f.desc,
    })),
    categoryGroups: categoryGroups?.map((g) => ({
      id: g.id,
      categoryNumber: g.categoryNumber,
      name: g.name,
      items: g.items.map((item) => ({
        title: item.title,
        to: item.to,
        desc: item.desc,
      })),
    })),
  };

  const renderCornerMenu = (variant: "corner" | "button" = "corner") => (
    <CardMoreMenu
      title={app.title}
      isFav={isFav}
      onToggleFavorite={() => toggleFavorite(app.to)}
      to={app.to}
      icon={app.icon}
      defaultGradient={cardGradient}
      componentGroups={categoryGroups?.map((g) => ({
        name: g.name,
        count: g.items.length,
      }))}
      moveData={moveData}
      showExpandButton={false}
      variant={variant}
    />
  );

  const renderCardHeader = (inFloatingModal = false) => (
    <div
      data-window-card-header={inFloatingModal ? undefined : "true"}
      className="flex items-start justify-between gap-2.5 pr-2 shrink-0"
    >
      <Link
        to={app.to}
        onClick={inFloatingModal ? closeExpand : undefined}
        className="flex items-center gap-3.5 group/header min-w-0 flex-1 outline-none"
      >
        <div
          data-window-card-avatar={inFloatingModal ? undefined : "true"}
          className={`h-12 w-12 rounded-full overflow-hidden flex items-center justify-center text-white shadow-xs shrink-0 ${iconBg.className} group-hover/header:scale-105 transition-all`}
          style={iconBg.style}
        >
          {customImageSrc ? (
            <img src={customImageSrc} alt={app.title} className="h-full w-full object-cover" />
          ) : (
            <DisplayIcon className="h-6 w-6 opacity-90 drop-shadow-sm" strokeWidth={1.75} />
          )}
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-base text-foreground group-hover/header:text-primary transition-colors truncate">
            {app.title}
          </h4>
          {cardBadge && (
            <span className="text-[11px] text-muted-foreground truncate block mt-0.5">
              {cardBadge}
            </span>
          )}
        </div>
      </Link>

      {isCardPinned && (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              togglePin(app.to || app.title, currentPageId);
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
      className="pt-1 flex items-center justify-between gap-1.5 text-xs shrink-0"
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
        title={app.title}
        isExpanded={inFloatingModal ? true : isExpanded}
        onToggleExpand={inFloatingModal ? closeExpand : toggleExpand}
        hasOverflow={isOverflowing}
      />
    </div>
  );

  const renderCardBody = (inFloatingModal = false) => {
    if (!categoryGroups || categoryGroups.length === 0) return null;
    const visibleGroups = categoryGroups.filter((group) =>
      isCardComponentVisible(group.name, selectedComponent, hiddenComponents)
    );
    const hiddenOnCardCount = categoryGroups.filter((group) =>
      isCardComponentHidden(group.name, hiddenComponents)
    ).length;
    if (visibleGroups.length === 0) {
      const selectedKey = selectedComponent !== "all" ? selectedComponent : null;
      const isSelectedHidden = Boolean(
        selectedKey && hiddenComponents.includes(selectedKey)
      );
      const allHiddenOnly = !selectedKey && hiddenOnCardCount > 0;
      const activeCompLabel = selectedKey
        ? SUB_COMPONENT_TAB_MAP[selectedKey]?.label || selectedKey
        : null;
      return (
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
    }
    const useTwoCols = inFloatingModal && visibleGroups.length > 1;
    const renderGroupBlock = (group: (typeof visibleGroups)[number]) => {
      const CategoryIcon = getComponentCategoryIcon(group.name);
      return (
        <div key={group.id} className="flex flex-col min-w-0">
          <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground mb-1.5 text-center shrink-0">
            {CategoryIcon && <CategoryIcon size={11} className="shrink-0" />}
            <span>{group.name} ({group.items.length}):</span>
            {selectedComponent !== "all" && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  resetComponentFilter();
                }}
                className="ml-1 text-[10px] font-semibold text-primary hover:underline cursor-pointer"
                title="Tampilkan semua komponen"
              >
                (Semua)
              </button>
            )}
          </span>
          <div className="flex flex-wrap justify-center content-start gap-1.5 w-full">
            {group.items
              .filter((feat) => Boolean(feat.to) && !feat.inverted)
              .map((feat, idx) => {
                const featPath = feat.to.split("?")[0];
                const featSearch = feat.to.includes("?")
                  ? Object.fromEntries(new URLSearchParams(feat.to.split("?")[1]))
                  : undefined;

                return (
                  <Link
                    key={idx}
                    to={featPath}
                    search={featSearch as any}
                    onClick={inFloatingModal ? closeExpand : undefined}
                    data-non-mvp-pill={isMvpRoute(feat.to) ? undefined : "true"}
                    title={getFeaturePillTitle(feat.title, feat.desc, feat.to)}
                    className={getFeaturePillClassName(feat.to)}
                  >
                    <span className="module-chip-label whitespace-normal">{feat.title}</span>
                  </Link>
                );
              })}
          </div>
        </div>
      );
    };

    const hiddenFooter = hiddenOnCardCount > 0 ? (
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
          {hiddenOnCardCount} komponen disembunyikan · Tampilkan
        </button>
      </div>
    ) : null;

    if (useTwoCols) {
      const sections: Array<{ type: "full" | "pair"; groups: typeof visibleGroups }> = [];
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
          {hiddenFooter}
        </div>
      );
    }

    return (
      <div className="mt-3 pt-1 flex flex-col flex-1 space-y-4">
        {visibleGroups.map(renderGroupBlock)}
        {hiddenFooter}
      </div>
    );
  };

  if (launcherViewMode === "icons") {
    return (
      <>
        <LauncherIconTile
          cardRef={cardRef}
          title={app.title}
          subtitle={cardBadge}
          to={app.to}
          icon={DisplayIcon}
          customImageSrc={customImageSrc}
          iconBg={iconBg}
          isPinned={isCardPinned}
          onUnpin={() => togglePin(app.to || app.title, currentPageId)}
          onOpenBook={
            isBookHost
              ? () =>
                  openIconBook({
                    title: app.title,
                    subtitle: cardBadge,
                    shortDesc: app.subtitle,
                    to: app.to,
                    icon: DisplayIcon,
                    customImageSrc,
                    iconBg,
                    components: buildLauncherBookComponents({
                      categoryGroups,
                      features: app.features,
                      fallbackTo: app.to,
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
          {/* Front Face */}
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

          {/* Back Face (Warna icon app + tombol kembali di ujung bawah kanan) */}
          <div
            data-window-card-face="back"
            className={`absolute inset-0 w-full h-full rounded-[28px] ${iconBg.className} p-4 shadow-lg border border-white/20 flex flex-col justify-end items-end overflow-hidden ${
              isFlipped ? "pointer-events-auto" : "pointer-events-none"
            }`}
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
};

export const ValueTreatedFlipCard = ({
  app,
  isFav,
  toggleFavorite,
}: {
  app: ValueTreatedAppDef;
  isFav: boolean;
  toggleFavorite: (to: string) => void;
}) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const kembaliBtnClass = useKembaliButtonClass();
  const currentPageId = useCurrentLauncherPage("valuetreated") || "valuetreated";
  const { isCardMovedOut } = useCardPageMover();
  const { isPinned, togglePin } = usePinnedCards(currentPageId);
  const isCardPinned = isPinned(app.to || app.title, currentPageId);
  const wasFlippedRef = useRef(false);
  const [interactionConfig, setInteractionConfig] = useState(() => ({
    axis: Math.random() > 0.5 ? "x" : "y",
    dir: Math.random() > 0.5 ? 1 : -1,
  }));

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

  const Icon = app.icon;
  const { customColor } = useCardIconColor(app.title, app.to);
  const { customPresetIcon, customImageSrc } = useCardIconImage(app.title, app.to);
  const DisplayIcon = customPresetIcon || Icon;
  const {
    selectedComponent,
    hiddenComponents,
    resetComponentFilter,
    toggleHideComponent,
    unhideAllComponents,
  } = useCardComponentFilter(app.title, app.to);
  const iconBg = resolveIconBg(customColor, app.gradient);
  const launcherViewMode = useLauncherViewMode((s) => s.viewMode);
  const openIconBook = useLauncherViewMode((s) => s.openIconBook);
  const isBookHost = useIsLauncherBookHost();
  const liveFeatures = useMemo(
    () => (app.features || []).filter((f) => Boolean(f.to) && !f.inverted),
    [app.features]
  );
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
    liveFeatures.length,
  ]);
  const displayFeatures = liveFeatures;

  if (isCardMovedOut(currentPageId, app.to, app.title)) {
    return null;
  }

  const moveData = {
    cardKey: makeMovedCardKey(currentPageId, app.to, app.title),
    originPageId: currentPageId,
    currentPageId,
    to: app.to,
    badge: app.categoryLabel,
    shortDesc: app.subtitle,
    gradient: app.gradient,
    icon: app.icon,
    features: liveFeatures.map((f) => ({
      title: f.title,
      to: f.to,
    })),
  };

  const renderCornerMenu = (variant: "corner" | "button" = "corner") => (
    <CardMoreMenu
      title={app.title}
      isFav={isFav}
      onToggleFavorite={() => toggleFavorite(app.to)}
      to={app.to}
      icon={app.icon}
      defaultGradient={app.gradient}
      componentGroups={[{ name: "Tools", count: liveFeatures.length }]}
      moveData={moveData}
      showExpandButton={false}
      variant={variant}
    />
  );

  const renderCardHeader = (inFloatingModal = false) => (
    <div
      data-window-card-header={inFloatingModal ? undefined : "true"}
      className="flex items-start justify-between gap-2.5 pr-2 shrink-0"
    >
      <Link
        to={app.to}
        onClick={inFloatingModal ? closeExpand : undefined}
        className="flex items-center gap-3 group/header min-w-0 flex-1 outline-none"
      >
        <div
          data-window-card-avatar={inFloatingModal ? undefined : "true"}
          className={`h-11 w-11 rounded-full overflow-hidden flex items-center justify-center text-white shadow-xs shrink-0 ${iconBg.className} group-hover/header:scale-105 transition-all`}
          style={iconBg.style}
        >
          {customImageSrc ? (
            <img src={customImageSrc} alt={app.title} className="h-full w-full object-cover" />
          ) : (
            <DisplayIcon className="h-5 w-5 opacity-90 drop-shadow-sm" strokeWidth={1.75} />
          )}
        </div>
        <div className="min-w-0">
          <h4 className="font-bold text-base text-foreground group-hover/header:text-primary transition-colors truncate">
            {app.title}
          </h4>
          <span className="text-[11px] text-muted-foreground truncate block mt-0.5">
            {app.subtitle.split("•")[0]?.trim() || app.categoryLabel}
          </span>
        </div>
      </Link>

      {isCardPinned && (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              togglePin(app.to || app.title, currentPageId);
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
        title={app.title}
        isExpanded={inFloatingModal ? true : isExpanded}
        onToggleExpand={inFloatingModal ? closeExpand : toggleExpand}
        hasOverflow={isOverflowing}
      />
    </div>
  );

  const renderCardBody = (inFloatingModal = false) => {
    if (!isCardComponentVisible("Tools", selectedComponent, hiddenComponents)) {
      const selectedKey = selectedComponent !== "all" ? selectedComponent : null;
      const isToolsHidden = isCardComponentHidden("Tools", hiddenComponents);
      const isSelectedHidden = Boolean(
        selectedKey && hiddenComponents.includes(selectedKey)
      );
      const allHiddenOnly = !selectedKey && isToolsHidden;
      const activeCompLabel = selectedKey
        ? SUB_COMPONENT_TAB_MAP[selectedKey]?.label || selectedKey
        : null;
      return (
        <div className="py-4 flex flex-col items-center justify-center text-center gap-2">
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
    }

    return (
      <>
        <div className="relative flex items-center justify-center mb-2">
          <span className="inline-flex items-center justify-center gap-1 text-[10px] font-normal tracking-wider text-muted-foreground text-center">
            <Wrench size={11} className="shrink-0" />
            <span>Tools ({liveFeatures.length}):</span>
            {selectedComponent !== "all" && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  resetComponentFilter();
                }}
                className="ml-1 text-[10px] font-semibold text-primary hover:underline cursor-pointer"
                title="Tampilkan semua komponen"
              >
                (Semua)
              </button>
            )}
          </span>
        </div>

        <div>
          <div className="flex flex-wrap justify-center gap-1.5">
            {displayFeatures?.map((feat, idx) => (
              <Link
                key={idx}
                to={feat.to}
                onClick={inFloatingModal ? closeExpand : undefined}
                data-non-mvp-pill={isMvpRoute(feat.to) ? undefined : "true"}
                title={getFeaturePillTitle(feat.title, undefined, feat.to)}
                className={getFeaturePillClassName(feat.to)}
              >
                <span className="module-chip-label whitespace-normal">{feat.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </>
    );
  };

  if (launcherViewMode === "icons") {
    return (
      <>
        <LauncherIconTile
          cardRef={cardRef}
          title={app.title}
          subtitle={app.categoryLabel}
          to={app.to}
          icon={DisplayIcon}
          customImageSrc={customImageSrc}
          iconBg={iconBg}
          isPinned={isCardPinned}
          onUnpin={() => togglePin(app.to || app.title, currentPageId)}
          onOpenBook={
            isBookHost
              ? () =>
                  openIconBook({
                    title: app.title,
                    subtitle: app.categoryLabel,
                    shortDesc: app.subtitle,
                    to: app.to,
                    icon: DisplayIcon,
                    customImageSrc,
                    iconBg,
                    components: buildLauncherBookComponents({
                      tools: app.features,
                      fallbackTo: app.to,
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
          {/* Front Face */}
          <div
            data-window-card-face="front"
            data-sphere-surface="card"
            className={`absolute inset-0 w-full h-full overflow-hidden rounded-[28px] rounded-tr-[11px] border border-border bg-card p-4 sm:p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-3 group ${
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
                className="mt-3 pt-2.5 border-t border-border/60 relative flex flex-col flex-1 min-h-0 overflow-hidden"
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

          {/* Back Face (Warna icon app + tombol kembali di ujung bawah kanan) */}
          <div
            data-window-card-face="back"
            className={`absolute inset-0 w-full h-full rounded-[28px] ${iconBg.className} p-4 shadow-lg border border-white/20 flex flex-col justify-end items-end overflow-hidden ${
              isFlipped ? "pointer-events-auto" : "pointer-events-none"
            }`}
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
        </motion.div>
      </div>

      <ExpandedCardFloatingModal
        isOpen={isExpanded}
        onClose={closeExpand}
        anchorRef={cardRef}
        cardClassName="p-4 sm:p-5 gap-3"
        topRightAction={renderCornerMenu()}
        header={renderCardHeader(true)}
        footer={renderCardFooter(true)}
      >
        <div className="pt-2.5 border-t border-border/60">
          {renderCardBody(true)}
        </div>
      </ExpandedCardFloatingModal>
    </>
  );
};

interface Tools100SectionProps {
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

export function Tools100Section({
  favorites,
  toggleFavorite,
  getGradient,
}: Tools100SectionProps) {
  const [activePillar, setActivePillar] = useState<string>("all");
  const pageId = useCurrentLauncherPage("mode_business") || "mode_business";
  const { getPageCountDelta } = useCardPageMover();
  const { pinnedList } = usePinnedCards(pageId);
  const filteredApps = STANDALONE_MBA_APPS;

  const totalFeatures = useMemo(() => {
    return STANDALONE_MBA_APPS.reduce((acc, app) => acc + app.features.length, 0);
  }, []);

  const pillarHeaderItems = useMemo(
    () =>
      adjustCategoryTabsCount(
        [
          { id: "all", label: "Semua", count: STANDALONE_MBA_APPS.length },
          ...MBA_PILLARS.map((p) => ({
            id: p.id,
            label: p.name,
            count: STANDALONE_MBA_APPS.filter((a) => a.pillar === p.name).length,
          })),
        ],
        getPageCountDelta(pageId)
      ),
    [getPageCountDelta, pageId]
  );

  return (
    <LauncherPageProvider pageId={pageId}>
      <ShellHeader>
        <HeaderNavPills
          items={pillarHeaderItems}
          activeId={activePillar}
          onSelect={(id) => setActivePillar(id)}
        />
      </ShellHeader>
      <div className="w-full flex flex-col items-center">
      {/* Title & Description */}
      <div className="text-center mb-6">
        {activePillar === "all" ? (
          <>
            <h3 className="text-2xl sm:text-3xl font-bold text-foreground/90 tracking-tight flex items-center justify-center gap-2.5">
              <Layers className="size-7 text-primary" />
              <span>8 Pilar Strategis & MBA Tools</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-2xl mx-auto">
              Seluruh 100 instrumen analisis, framework Mini MBA, dan kanvas strategis yang dilebur ke dalam <strong>8 Pilar Utama</strong> ({totalFeatures} instrumen).
            </p>
          </>
        ) : (
          (() => {
            const currentPillar = MBA_PILLARS.find((p) => p.id === activePillar);
            const PillarIcon = currentPillar ? getPillarIcon(currentPillar.name) : Compass;
            return (
              <>
                <h3 className="text-2xl sm:text-3xl font-bold text-foreground/90 tracking-tight flex items-center justify-center gap-2.5">
                  <PillarIcon className="size-7 text-primary" />
                  <span>Pilar {currentPillar?.name}</span>
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 max-w-2xl mx-auto">
                  {currentPillar?.description}
                </p>
              </>
            );
          })()
        )}
      </div>

      {/* Kategori Atas: 8 Pilar MBA */}
      <div className="w-full flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar flex-nowrap sm:flex-wrap px-2">
        {/* Tab Semua Pilar */}
        <button
          type="button"
          onClick={() => setActivePillar("all")}
          className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
            activePillar === "all"
              ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/25 scale-105"
              : "bg-card border border-border/80 text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <Layers className="size-3.5 shrink-0" />
          <span>Semua</span>
        </button>

        {/* 8 Pilar MBA */}
        {MBA_PILLARS.map((pillar) => {
          const PillarIcon = getPillarIcon(pillar.name);
          const isActive = activePillar === pillar.id;
          const count = STANDALONE_MBA_APPS.filter((a) => a.pillar === pillar.name).length;

          return (
            <button
              key={pillar.id}
              type="button"
              onClick={() => setActivePillar(pillar.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/25 scale-105"
                  : "bg-card border border-border/80 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <PillarIcon size={14} className={isActive ? "text-primary-foreground" : "text-primary"} />
              <span>{pillar.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                  isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Konten Grid */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {sortCardsWithPinned(
          activePillar === "all"
            ? filteredApps
            : filteredApps.filter((a) => {
                const selectedPillar = MBA_PILLARS.find((p) => p.id === activePillar);
                return a.pillar === selectedPillar?.name;
              }),
          (a) => a.to || a.title,
          pinnedList
        ).map((app) => (
          <ToolsFlipCard
            key={app.id}
            app={app}
            isFav={favorites.includes(app.to)}
            toggleFavorite={toggleFavorite}
            gradient={getGradient(app.title)}
          />
        ))}
        {activePillar === "all" && <MovedCardsGridItems pageId={pageId} />}
      </div>
    </div>
    </LauncherPageProvider>
  );
}
