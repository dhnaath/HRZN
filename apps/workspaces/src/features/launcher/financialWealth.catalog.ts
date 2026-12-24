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
import type { ModuleComponentCategory } from "@/components/common/MBACard";

export interface FinancialStandaloneFeature {
  title: string;
  to: string;
  icon: LucideIcon;
  desc?: string;
  inverted?: boolean;
  componentCategory: ModuleComponentCategory;
}

export interface StandaloneFinancialAppDef {
  id: string;
  to: string;
  title: string;
  subtitle: string;
  category: "surety" | "flow" | "build" | "grow" | "legacy" | "sharia";
  categoryLabel: string;
  icon: LucideIcon;
  badge?: string;
  isEmpty?: boolean;
  features?: FinancialStandaloneFeature[];
}

export const STANDALONE_FINANCIAL_APPS: StandaloneFinancialAppDef[] = [
  // ==========================================
  // PILAR 1: SURETY (KEPASTIAN & PROTEKSI) - 5 MODUL
  // ==========================================
  {
    id: "kepatuhan-hukum",
    to: "/surety?tab=cat_kepatuhan",
    title: "Legal Compliance",
    subtitle: "Kepatuhan finansial pribadi dan keluarga, regulasi perbankan, audit kepatuhan, serta arsip catatan kepatuhan.",
    category: "surety",
    categoryLabel: "Surety",
    icon: Scale,
    badge: "Standalone",
    features: [
      { title: "Compliance Records", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=compliance-records", icon: FileText, componentCategory: "Records" },
    ],
  },
  {
    id: "perlindungan-publik",
    to: "/surety?tab=cat_publik",
    title: "Public Protection",
    subtitle: "Perlindungan sosial pribadi dan keluarga melalui program jaminan sosial nasional, evaluasi cakupan proteksi, dan catatan klaim.",
    category: "surety",
    categoryLabel: "Surety",
    icon: Globe,
    badge: "Standalone",
    features: [
      { title: "Benefit Coverage Audit", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=benefit-coverage-audit", icon: Shield, componentCategory: "Analytics" },
      { title: "Claims Records", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=public-claims-records", icon: ReceiptText, componentCategory: "Records" },
    ],
  },
  {
    id: "asuransi-pribadi",
    to: "/surety?tab=cat_asuransi",
    title: "Private Insurance",
    subtitle: "Proteksi risiko kesehatan personal, penyakit kritis, asuransi jiwa, catatan polis, evaluasi cakupan, serta manajemen klaim.",
    category: "surety",
    categoryLabel: "Surety",
    icon: Umbrella,
    badge: "Standalone",
    features: [
      { title: "Policy Records", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=policy-records", icon: FileText, componentCategory: "Records" },
      { title: "Coverage Assessment", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=coverage-assessment", icon: Shield, componentCategory: "Analytics" },
      { title: "Claims Management", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=claims-management", icon: Activity, componentCategory: "Workflows" },
    ],
  },
  {
    id: "kecukupan-dana",
    to: "/surety?tab=cat_dana",
    title: "Fund Sufficiency",
    subtitle: "Pemantauan cadangan likuid yang tersedia, perencanaan target dana darurat, dan analisis kecukupan cadangan dana.",
    category: "surety",
    categoryLabel: "Surety",
    icon: Vault,
    badge: "Standalone",
    features: [
      { title: "Reserve Analysis", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=reserve-analysis", icon: LineChart, componentCategory: "Analytics", desc: "Analisis ketahanan, rasio kecukupan, dan proyeksi cadangan dana." },
    ],
  },
  {
    id: "proteksi-aset",
    to: "",
    title: "Asset Protection",
    subtitle: "Pengamanan dokumen kepemilikan aset dan bukti pembelian serta arsip garansi aset.",
    category: "surety",
    categoryLabel: "Surety",
    icon: Lock,
    badge: "Standalone",
    features: [],
  },

  // ==========================================
  // PILAR 2: FLOW (ARUS KAS & LIABILITAS) - 5 MODUL
  // ==========================================
  {
    id: "beban-liabilitas",
    to: "/flow?tab=cat_liabilitas",
    title: "Burden Liability",
    subtitle: "Pengelolaan kewajiban finansial jangka pendek dan panjang, kredit, rasio utang, cicilan, serta arsip liabilitas.",
    category: "flow",
    categoryLabel: "Flow",
    icon: CreditCard,
    badge: "Standalone",
    features: [
      { title: "Liability Dashboard", to: "/liability", icon: CreditCard, componentCategory: "Dashboards" },
      { title: "Debt Ratio Calculator", to: "/flow?tab=emi_calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Credit and Debt", to: "/kredit", icon: CreditCard, componentCategory: "Features" },
      { title: "Liability Records", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=liability-records", icon: FileText, componentCategory: "Records" },
    ],
  },
  {
    id: "pemasukan-pengeluaran",
    to: "/flow?tab=cat_pengeluaran",
    title: "Income-Expense",
    subtitle: "Pemantauan pendapatan, pengeluaran, penyusunan anggaran, dan analisis realisasi anggaran personal maupun keluarga.",
    category: "flow",
    categoryLabel: "Flow",
    icon: ArrowRightLeft,
    badge: "Standalone",
    features: [
      { title: "Income Dashboard", to: "/earning", icon: DollarSign, componentCategory: "Dashboards" },
      { title: "Expense Dashboard", to: "/expense", icon: ShoppingCart, componentCategory: "Dashboards" },
      { title: "Budget Analysis", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=budget-analysis", icon: LineChart, componentCategory: "Analytics" },
      { title: "Income Forecast", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=income-forecast", icon: TrendingUp, componentCategory: "Analytics" },
    ],
  },
  {
    id: "kas-kredit",
    to: "/flow?tab=cat_kredit",
    title: "Cash-Credit",
    subtitle: "Pemantauan saldo likuiditas, mutasi rekening, buku kas transaksi harian, serta analisis arus kas dan likuiditas.",
    category: "flow",
    categoryLabel: "Flow",
    icon: Banknote,
    badge: "Standalone",
    features: [
      { title: "Account Records", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=account-records", icon: FileText, componentCategory: "Records" },
      { title: "Cashflow Dashboard", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=cashflow-dashboard", icon: LineChart, componentCategory: "Dashboards" },
      { title: "Liquidity Analysis", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=liquidity-analysis", icon: TrendingUp, componentCategory: "Analytics" },
      { title: "Liquidity Forecast", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=liquidity-forecast", icon: LineChart, componentCategory: "Analytics" },
    ],
  },
  {
    id: "retribusi-kontribusi",
    to: "/flow?tab=cat_pajak",
    title: "Retribution-Contribution",
    subtitle: "Perhitungan estimasi pajak penghasilan pribadi (PPh 21 progresif), arsip pajak, analisis beban pajak, dan panduan kepatuhan.",
    category: "flow",
    categoryLabel: "Flow",
    icon: Receipt,
    badge: "Standalone",
    features: [
      { title: "Tax Calculator", to: "/pajak?app=pph21", icon: Calculator, componentCategory: "Tools" },
      { title: "Tax Records", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=tax-records", icon: FileText, componentCategory: "Records" },
      { title: "Tax Analysis", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=tax-analysis", icon: LineChart, componentCategory: "Analytics" },
      { title: "Tax Guide", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=tax-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "sistem-otomatisasi",
    to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=payment-schedule",
    title: "Automation System",
    subtitle: "Otomatisasi pembayaran, jadwal tagihan rutin, dan alokasi tabungan otomatis sesuai jadwal yang ditetapkan.",
    category: "flow",
    categoryLabel: "Flow",
    icon: Activity,
    badge: "Standalone",
    features: [
      { title: "Payment Schedule", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=payment-schedule", icon: CalendarDays, componentCategory: "Automations" },
      { title: "Savings Automation", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=savings-automation", icon: RefreshCw, componentCategory: "Automations" },
    ],
  },

  // ==========================================
  // PILAR 3: BUILD (AKUMULASI & PORTOFOLIO) - 5 MODUL
  // ==========================================
  {
    id: "modal-manusia",
    to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=capital-assessment",
    title: "Human Capital",
    subtitle: "Valuasi kapasitas nilai keahlian diri, analisis daya ungkit karier profesional, dan asesmen kapital manusia.",
    category: "build",
    categoryLabel: "Build",
    icon: Brain,
    badge: "Standalone",
    features: [
      { title: "Capital Assessment", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=capital-assessment", icon: Activity, componentCategory: "Analytics" },
    ],
  },
  {
    id: "jaringan",
    to: "/build?tab=cat_jaringan",
    title: "Net-Work",
    subtitle: "Jaringan profesional finansial personal dan keluarga, arsip penasihat, serta evaluasi kinerja penasihat.",
    category: "build",
    categoryLabel: "Build",
    icon: Network,
    badge: "Standalone",
    features: [
      { title: "People Directory", to: "/people-manager", icon: Users, desc: "Direktori profesional finansial personal dan keluarga, termasuk banker, akuntan, konsultan pajak, dan penasihat.", componentCategory: "Records" },
      { title: "Advisor Records", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=advisor-records", icon: FileText, componentCategory: "Records" },
      { title: "Advisor Assessment", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=advisor-assessment", icon: ShieldCheck, componentCategory: "Analytics" },
    ],
  },
  {
    id: "portofolio",
    to: "/100-komoditas",
    title: "Portfolio",
    subtitle: "Manajemen kepemilikan multi-aset: properti real estate, surat berharga, aset digital, HKI, pemantauan harga pasar, serta analitik portofolio.",
    category: "build",
    categoryLabel: "Build",
    icon: Briefcase,
    badge: "Standalone",
    features: [
      { title: "Market Monitor", to: "/100-komoditas", icon: Package, componentCategory: "Dashboards", desc: "Pemantauan harga pasar dan nilai terkini instrumen atau aset yang dimiliki." },
      { title: "Portfolio Dashboard", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=portfolio-dashboard", icon: PieChart, componentCategory: "Dashboards" },
      { title: "Portfolio Analysis", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=portfolio-analysis", icon: LineChart, componentCategory: "Analytics" },
      { title: "Asset Valuation", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=asset-valuation", icon: Calculator, componentCategory: "Tools" },
    ],
  },
  {
    id: "kekayaan-bersih",
    to: "/build?tab=cat_kekayaan",
    title: "Net-Worth",
    subtitle: "Perhitungan kalkulasi total net worth bersih dari seluruh kelas aset, asesmen kesehatan finansial, dan arsip kekayaan bersih.",
    category: "build",
    categoryLabel: "Build",
    icon: Landmark,
    badge: "Standalone",
    features: [
      { title: "Asset Dashboard", to: "/asset", icon: Briefcase, componentCategory: "Dashboards" },
      { title: "Financial Assessment", to: "/financial-health", icon: HeartPulse, componentCategory: "Analytics" },
      { title: "Net Worth Calculator", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=net-worth-calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Net Worth Records", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=net-worth-records", icon: FileText, componentCategory: "Records" },
    ],
  },
  {
    id: "pembukuan",
    to: "/build?tab=cat_pembukuan",
    title: "Book Entry",
    subtitle: "Sistem pembukuan neraca saldo aset personal, jurnal transaksi, buku besar, dan alat rekonsiliasi.",
    category: "build",
    categoryLabel: "Build",
    icon: BookOpen,
    badge: "Standalone",
    features: [
      { title: "Balance Sheet", to: "/build?tab=cat_pembukuan&sub=neraca", icon: BookOpen, componentCategory: "Analytics" },
      { title: "Ledger Records", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=ledger-records", icon: FileText, componentCategory: "Records" },
      { title: "Reconciliation Tools", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=reconciliation-tools", icon: RefreshCw, componentCategory: "Tools" },
    ],
  },

  // ==========================================
  // PILAR 4: GROW (PERTUMBUHAN & INVESTASI) - 5 MODUL
  // ==========================================
  {
    id: "profil-risiko",
    to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=risk-capacity-calculator",
    title: "Risk Profiling",
    subtitle: "Asesmen toleransi dan kapasitas risiko, horizon waktu investasi, profil investor, serta laporan kesesuaian.",
    category: "grow",
    categoryLabel: "Grow",
    icon: Activity,
    badge: "Standalone",
    features: [
      { title: "Risk Capacity Calculator", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=risk-capacity-calculator", icon: Shield, componentCategory: "Tools" },
      { title: "Investor Profile", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=investor-profile", icon: Users, componentCategory: "Records" },
      { title: "Suitability Report Template", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=suitability-report-template", icon: FileText, componentCategory: "Templates" },
    ],
  },
  {
    id: "alokasi",
    to: "/grow?tab=cat_alokasi",
    title: "Allocation",
    subtitle: "Penyusunan alokasi aset dan instrumen investasi, perencanaan, analisis, serta pengaturan batas alokasi.",
    category: "grow",
    categoryLabel: "Grow",
    icon: PieChart,
    badge: "Standalone",
    features: [
      { title: "Asset Allocation", to: "/grow?tab=cat_alokasi", icon: Coins, componentCategory: "Features", desc: "Penyusunan bobot modal untuk kelas aset dan instrumen investasi; terpisah dari pemantauan harga pasar." },
      { title: "Allocation Planner", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=allocation-planner", icon: Layers, componentCategory: "Tools" },
      { title: "Allocation Analysis", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=allocation-analysis", icon: LineChart, componentCategory: "Analytics" },
      { title: "Allocation Settings", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=allocation-settings", icon: Settings, componentCategory: "Settings" },
    ],
  },
  {
    id: "efektif-efisien",
    to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=fee-calculator",
    title: "Effective-Efficient",
    subtitle: "Analisis biaya transaksi, optimalisasi imbal hasil bersih, kalkulator biaya, dan perbandingan produk investasi.",
    category: "grow",
    categoryLabel: "Grow",
    icon: Zap,
    badge: "Standalone",
    features: [
      { title: "Fee Calculator", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=fee-calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Product Comparison", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=product-comparison", icon: Scale, componentCategory: "Analytics" },
    ],
  },
  {
    id: "bunga-berbunga",
    to: "/grow?tab=cat_bunga",
    title: "Compounding",
    subtitle: "Kalkulator kekuatan bunga majemuk (compounding interest) dan simulator imbal hasil investasi berkala.",
    category: "grow",
    categoryLabel: "Grow",
    icon: TrendingUp,
    badge: "Standalone",
    features: [
      { title: "Compound Calculator", to: "/investasi?app=bunga-majemuk", icon: Calculator, componentCategory: "Tools" },
      { title: "Return Simulator", to: "/investasi?app=roi", icon: TrendingUp, componentCategory: "Tools" },
    ],
  },
  {
    id: "rebalancing-periodik",
    to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=rebalancing-calculator",
    title: "Periodic Rebalancing",
    subtitle: "Pemantauan deviasi alokasi aset, jadwal rebalancing, kalkulator penyesuaian, dan alur kerja rebalancing.",
    category: "grow",
    categoryLabel: "Grow",
    icon: RefreshCw,
    badge: "Standalone",
    features: [
      { title: "Rebalancing Calculator", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=rebalancing-calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Rebalancing Workflow", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=rebalancing-workflow", icon: Activity, componentCategory: "Workflows" },
    ],
  },

  // ==========================================
  // PILAR 5: LEGACY (WARISAN & FILANTROPI) - 5 MODUL
  // ==========================================
  {
    id: "pembelajaran-seumur-hidup",
    to: "/legacy?tab=cat_pembelajaran",
    title: "Lifelong Learning",
    subtitle: "Literasi finansial antargenerasi, filosofi nilai keluarga, rencana pembelajaran, dan catatan pembelajaran.",
    category: "legacy",
    categoryLabel: "Legacy",
    icon: GraduationCap,
    badge: "Standalone",
    features: [
      { title: "Financial Literacy", to: "/legacy?tab=cat_pembelajaran&sub=literasi", icon: GraduationCap, componentCategory: "Guides" },
      { title: "Learning Plan", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=learning-plan", icon: CalendarDays, componentCategory: "Workflows" },
      { title: "Learning Records", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=learning-records", icon: FileText, componentCategory: "Records" },
    ],
  },
  {
    id: "tata-kelola",
    to: "/legacy?tab=cat_tatakelola",
    title: "Good Governance",
    subtitle: "Tinjauan tata kelola aset keluarga, struktur kepemilikan, registri aset keluarga, kerangka kerja, dan alur tata kelola.",
    category: "legacy",
    categoryLabel: "Legacy",
    icon: Building,
    badge: "Standalone",
    features: [
      { title: "Ownership Structure", to: "/legacy?tab=cat_tatakelola&sub=struktur", icon: Building, componentCategory: "Settings" },
      { title: "Family Asset Registry", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=family-asset-registry", icon: FileText, componentCategory: "Records" },
      { title: "Governance Framework", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=governance-framework", icon: BookOpen, componentCategory: "Guides" },
      { title: "Governance Workflow", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=governance-workflow", icon: Activity, componentCategory: "Workflows" },
    ],
  },
  {
    id: "kontribusi-amal",
    to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=giving-analysis",
    title: "Charitable Concern",
    subtitle: "Catatan donasi dan infaq, log relawan sosial, perencanaan filantropi, serta analisis kontribusi amal.",
    category: "legacy",
    categoryLabel: "Legacy",
    icon: HeartHandshake,
    badge: "Standalone",
    features: [
      { title: "Giving Analysis", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=giving-analysis", icon: LineChart, componentCategory: "Analytics" },
      { title: "Giving Planner", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=giving-planner", icon: CalendarDays, componentCategory: "Tools" },
    ],
  },
  {
    id: "likuidasi-kewajiban",
    to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=settlement-records",
    title: "Liability Liquidation",
    subtitle: "Alur penyelesaian pelunasan kewajiban, catatan pelunasan, dan daftar periksa likuidasi sebelum suksesi.",
    category: "legacy",
    categoryLabel: "Legacy",
    icon: ReceiptText,
    badge: "Standalone",
    features: [
      { title: "Settlement Records", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=settlement-records", icon: FileText, componentCategory: "Records" },
      { title: "Settlement Checklist", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=settlement-checklist", icon: CheckSquare, componentCategory: "Tools" },
    ],
  },
  {
    id: "transfer-kekayaan",
    to: "/legacy?tab=cat_transfer",
    title: "Wealth Transfer",
    subtitle: "Alur suksesi peralihan kekayaan (referensi silang ke modul Portfolio), registri ahli waris, kalkulator waris, panduan, dan catatan transfer.",
    category: "legacy",
    categoryLabel: "Legacy",
    icon: Gift,
    badge: "Standalone",
    features: [
      { title: "Beneficiary Registry", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=beneficiary-registry", icon: Users, componentCategory: "Records" },
      { title: "Estate Calculator", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=estate-calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Estate Guide", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=estate-guide", icon: BookOpen, componentCategory: "Guides" },
      { title: "Transfer Records", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=transfer-records", icon: FileText, componentCategory: "Records" },
      { title: "Distribution Planner", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=distribution-planner", icon: Layers, componentCategory: "Tools" },
    ],
  },
];


export type FinancialCategoryTab = "all" | "spectrum" | "surety" | "flow" | "build" | "grow" | "legacy";

export const FIN_CATEGORY_TABS: {
  id: FinancialCategoryTab;
  label: string;
  count: number;
}[] = [
  { id: "all", label: "Semua", count: STANDALONE_FINANCIAL_APPS.length },
  {
    id: "surety",
    label: "Surety",
    count: STANDALONE_FINANCIAL_APPS.filter((a) => a.category === "surety").length,
  },
  {
    id: "flow",
    label: "Flow",
    count: STANDALONE_FINANCIAL_APPS.filter((a) => a.category === "flow").length,
  },
  {
    id: "build",
    label: "Build",
    count: STANDALONE_FINANCIAL_APPS.filter((a) => a.category === "build").length,
  },
  {
    id: "grow",
    label: "Grow",
    count: STANDALONE_FINANCIAL_APPS.filter((a) => a.category === "grow").length,
  },
  {
    id: "legacy",
    label: "Legacy",
    count: STANDALONE_FINANCIAL_APPS.filter((a) => a.category === "legacy").length,
  },
];

export const FIN_TOTAL_MODULES = STANDALONE_FINANCIAL_APPS.length;
export const FIN_TOOLS_COUNT = STANDALONE_FINANCIAL_APPS.reduce(
  (sum, app) =>
    sum + (app.features?.filter((f) => f.componentCategory === "Tools").length || 0),
  0
);
export const FIN_FEATURES_COUNT = STANDALONE_FINANCIAL_APPS.reduce(
  (sum, app) =>
    sum + (app.features?.filter((f) => f.componentCategory !== "Tools").length || 0),
  0
);
export const FIN_TOTAL_BADGE = `${FIN_TOTAL_MODULES} Modul • ${FIN_FEATURES_COUNT} Features • ${FIN_TOOLS_COUNT} Tools`;
export const FIN_SUMMARY_DESC = FIN_CATEGORY_TABS.map(
  (t) => `${t.label} (${t.count})`
).join(" · ");
