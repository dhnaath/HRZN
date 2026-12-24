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
import type { Language } from "@/features/finance/hooks/useLanguage";

export interface StageFeatureItem {
  id: string;
  title: string;
  subtitle: string;
  to: string;
  icon: LucideIcon;
  badge?: string;
  subFeatures?: { title: string; to: string; icon: LucideIcon; inverted?: boolean }[];
}

export interface WealthStageMainBoxDef {
  step: number;
  id: "surety" | "flow" | "build" | "grow" | "legacy";
  name: string;
  subtitle: string;
  to: string;
  icon: LucideIcon;
  themeColor: string;
  accentClass: string;
  borderClass: string;
  badgeBg: string;
  gradientBg: string;
  description: string;
  principles: { num: number; text: string }[];
  features: StageFeatureItem[];
}

export const WEALTH_STAGE_MAIN_BOXES: WealthStageMainBoxDef[] = [
  {
    step: 1,
    id: "surety",
    name: "Surety",
    subtitle: "Mitigasi dan Kepastian Risiko",
    to: "/surety",
    icon: ShieldCheck,
    themeColor: "blue",
    accentClass: "text-blue-600 dark:text-blue-400",
    borderClass: "border-blue-500/30 hover:border-blue-500/50",
    badgeBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25",
    gradientBg: "from-blue-500/15 via-blue-500/5 to-transparent",
    description:
      "Fondasi keamanan ekonomi dan instrumen penjamin terhadap risiko kegagalan, melindungi aset dan aliran nilai dari peristiwa tak terduga serta memastikan stabilitas finansial berkelanjutan sebelum proses ekspansi nilai dimulai.",
    principles: [
      { num: 1, text: "Instrumen hukum dan institusional yang berfungsi sebagai penjamin terhadap risiko kegagalan atau kelalaian finansial." },
      { num: 2, text: "Lapisan ketahanan sistemik yang melindungi aset dan aliran nilai dari peristiwa tak terduga serta gangguan struktural." },
      { num: 3, text: "Syarat minimum stabilitas finansial yang harus terpenuhi sebelum proses pertumbuhan dan ekspansi nilai dimulai." },
      { num: 4, text: "Prinsip dasar perlindungan dalam sistem keuangan yang memastikan terpenuhinya kewajiban dan terjaganya stabilitas nilai ekonomi." },
      { num: 5, text: "Fondasi keamanan ekonomi yang memungkinkan perencanaan, akumulasi, dan pengembangan kekayaan secara berkelanjutan." },
    ],
    features: [
      {
        id: "kepatuhan-hukum",
        title: "Legal Compliance",
        subtitle: "Kepatuhan legalitas keuangan perbankan, regulasi otoritas jasa keuangan, audit kepatuhan, serta catatan kepatuhan.",
        to: "/surety?tab=cat_kepatuhan",
        icon: Scale,
        subFeatures: [
          { title: "Compliance Records", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=compliance-records", icon: FileText },
        ],
      },
      {
        id: "perlindungan-publik",
        title: "Public Protection",
        subtitle: "Perlindungan sosial pribadi dan keluarga melalui program jaminan sosial nasional, evaluasi cakupan, dan catatan klaim.",
        to: "/surety?tab=cat_publik",
        icon: Globe,
        subFeatures: [
          { title: "Benefit Coverage Audit", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=benefit-coverage-audit", icon: Shield },
          { title: "Claims Records", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=public-claims-records", icon: ReceiptText },
        ],
      },
      {
        id: "asuransi-pribadi",
        title: "Private Insurance",
        subtitle: "Proteksi risiko kesehatan personal, proteksi jiwa, catatan polis, evaluasi cakupan, dan manajemen klaim.",
        to: "/surety?tab=cat_asuransi",
        icon: Umbrella,
        subFeatures: [
          { title: "Policy Records", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=policy-records", icon: FileText },
          { title: "Coverage Assessment", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=coverage-assessment", icon: Shield },
          { title: "Claims Management", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=claims-management", icon: Activity },
        ],
      },
      {
        id: "kecukupan-dana",
        title: "Fund Sufficiency",
        subtitle: "Pemantauan cadangan likuid, perencanaan dana darurat, dan analisis kecukupan cadangan dana.",
        to: "/surety?tab=cat_dana",
        icon: Vault,
        subFeatures: [
          { title: "Reserve Analysis", to: "/financial-planning-and-wealth-management?module=wealth-surety&tab=reserve-analysis", icon: LineChart },
        ],
      },
      {
        id: "proteksi-aset",
        title: "Asset Protection",
        subtitle: "Pengamanan dokumen kepemilikan aset dan bukti pembelian serta arsip garansi aset.",
        to: "",
        icon: Lock,
        subFeatures: [],
      },
    ],
  },
  {
    step: 2,
    id: "flow",
    name: "Flow",
    subtitle: "Agresi dan Agilitas Kas",
    to: "/flow",
    icon: Coins,
    themeColor: "emerald",
    accentClass: "text-emerald-600 dark:text-emerald-400",
    borderClass: "border-emerald-500/30 hover:border-emerald-500/50",
    badgeBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    gradientBg: "from-emerald-500/15 via-emerald-500/5 to-transparent",
    description:
      "Sirkulasi modal dan arus kas adaptif yang memastikan kemampuan finansial aktual dalam memenuhi kebutuhan dan kewajiban berkala tanpa mengorbankan likuiditas dan stabilitas jangka panjang.",
    principles: [
      { num: 1, text: "Prasyarat operasional yang memastikan aset dan pendapatan dapat terus bersirkulasi secara berkelanjutan." },
      { num: 2, text: "Arus kas bersih yang menunjukkan kemampuan finansial aktual dalam memenuhi kebutuhan dan kewajiban secara berkala." },
      { num: 3, text: "Indikator efisiensi penggunaan modal dalam menjaga likuiditas tanpa mengorbankan stabilitas jangka panjang." },
      { num: 4, text: "Dinamika pergerakan dana yang mencerminkan aktivitas ekonomi dan kelangsungan sistem finansial." },
      { num: 5, text: "Sirkulasi nilai ekonomi yang memungkinkan sistem finansial tetap adaptif, hidup, dan berfungsi secara optimal." },
    ],
    features: [
      {
        id: "beban-liabilitas",
        title: "Burden Liability",
        subtitle: "Pengelolaan kewajiban finansial jangka pendek dan panjang, kredit, rasio utang, cicilan, serta arsip liabilitas.",
        to: "/flow?tab=cat_liabilitas",
        icon: CreditCard,
        subFeatures: [
          { title: "Liability Dashboard", to: "/liability", icon: CreditCard },
          { title: "Debt Ratio Calculator", to: "/flow?tab=emi_calculator", icon: Calculator },
          { title: "Credit and Debt", to: "/kredit", icon: CreditCard },
          { title: "Liability Records", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=liability-records", icon: FileText },
        ],
      },
      {
        id: "pemasukan-pengeluaran",
        title: "Income-Expense",
        subtitle: "Pemantauan pendapatan, pengeluaran, penyusunan anggaran, dan analisis realisasi anggaran personal maupun keluarga.",
        to: "/flow?tab=cat_pengeluaran",
        icon: ArrowRightLeft,
        subFeatures: [
          { title: "Income Dashboard", to: "/earning", icon: DollarSign },
          { title: "Expense Dashboard", to: "/expense", icon: ShoppingCart },
          { title: "Budget Analysis", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=budget-analysis", icon: LineChart },
          { title: "Income Forecast", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=income-forecast", icon: TrendingUp },
        ],
      },
      {
        id: "kas-kredit",
        title: "Cash-Credit",
        subtitle: "Pemantauan saldo likuiditas, mutasi rekening, buku kas transaksi harian, serta analisis arus kas dan likuiditas.",
        to: "/flow?tab=cat_kredit",
        icon: Banknote,
        subFeatures: [
          { title: "Account Records", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=account-records", icon: FileText },
          { title: "Cashflow Dashboard", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=cashflow-dashboard", icon: LineChart },
          { title: "Liquidity Analysis", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=liquidity-analysis", icon: TrendingUp },
          { title: "Liquidity Forecast", to: "/financial-planning-and-wealth-management?module=wealth-flow-cashflow&tab=liquidity-forecast", icon: LineChart },
        ],
      },
      {
        id: "retribusi-kontribusi",
        title: "Retribution-Contribution",
        subtitle: "Perhitungan estimasi pajak penghasilan pribadi (PPh 21 progresif), arsip pajak, analisis beban pajak, dan panduan kepatuhan.",
        to: "/flow?tab=cat_pajak",
        icon: Receipt,
        subFeatures: [
          { title: "Tax Calculator", to: "/pajak?app=pph21", icon: Calculator },
          { title: "Tax Records", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=tax-records", icon: FileText },
          { title: "Tax Analysis", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=tax-analysis", icon: LineChart },
          { title: "Tax Guide", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=tax-guide", icon: BookOpen },
        ],
      },
      {
        id: "sistem-otomatisasi",
        title: "Automation System",
        subtitle: "Otomatisasi pembayaran, jadwal tagihan rutin, dan alokasi tabungan otomatis sesuai jadwal yang ditetapkan.",
        to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=payment-schedule",
        icon: Activity,
        subFeatures: [
          { title: "Payment Schedule", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=payment-schedule", icon: CalendarDays },
          { title: "Savings Automation", to: "/financial-planning-and-wealth-management?module=wealth-flow-tax-auto&tab=savings-automation", icon: RefreshCw },
        ],
      },
    ],
  },
  {
    step: 3,
    id: "build",
    name: "Build",
    subtitle: "Fondasi dan Modal Fundamental",
    to: "/build",
    icon: Building,
    themeColor: "amber",
    accentClass: "text-amber-600 dark:text-amber-400",
    borderClass: "border-amber-500/30 hover:border-amber-500/50",
    badgeBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25",
    gradientBg: "from-amber-500/15 via-amber-500/5 to-transparent",
    description:
      "Proses konstruksi dan akumulasi aset bertahap di mana arus kas dikonversi menjadi aset bernilai jangka panjang yang kokoh sebelum memasuki fase pertumbuhan dan ekspansi agresif.",
    principles: [
      { num: 1, text: "Proses akumulasi aset secara bertahap untuk membangun fondasi kekayaan yang stabil." },
      { num: 2, text: "Basis kekayaan yang menjadi penopang utama bagi ekspansi dan keberlanjutan nilai ekonomi." },
      { num: 3, text: "Tahap konstruksi modal di mana arus kas dikonversi menjadi aset bernilai jangka panjang." },
      { num: 4, text: "Struktur konsolidasi finansial yang memperkuat posisi ekonomi sebelum memasuki fase pertumbuhan agresif." },
      { num: 5, text: "Fase pembentukan sistem aset yang dirancang untuk mendukung pertumbuhan dan ketahanan jangka panjang." },
    ],
    features: [
      {
        id: "modal-manusia",
        title: "Human Capital",
        subtitle: "Valuasi kapasitas nilai keahlian diri, analisis daya ungkit karier profesional, dan asesmen kapital manusia.",
        to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=capital-assessment",
        icon: Brain,
        subFeatures: [
          { title: "Capital Assessment", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=capital-assessment", icon: Activity },
        ],
      },
      {
        id: "jaringan",
        title: "Net-Work",
        subtitle: "Jaringan profesional finansial personal dan keluarga, arsip penasihat, serta evaluasi kinerja penasihat.",
        to: "/build?tab=cat_jaringan",
        icon: Network,
        subFeatures: [
          { title: "People Directory", to: "/people-manager", icon: Users },
          { title: "Advisor Records", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=advisor-records", icon: FileText },
          { title: "Advisor Assessment", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=advisor-assessment", icon: ShieldCheck },
        ],
      },
      {
        id: "portofolio",
        title: "Portfolio",
        subtitle: "Manajemen kepemilikan multi-aset: properti real estate, surat berharga, aset digital, HKI, pemantauan harga pasar, serta analitik portofolio.",
        to: "/100-komoditas",
        icon: Briefcase,
        subFeatures: [
          { title: "Market Monitor", to: "/100-komoditas", icon: Package },
          { title: "Portfolio Dashboard", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=portfolio-dashboard", icon: PieChart },
          { title: "Portfolio Analysis", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=portfolio-analysis", icon: LineChart },
          { title: "Asset Valuation", to: "/financial-planning-and-wealth-management?module=wealth-build-capital-portfolio&tab=asset-valuation", icon: Calculator },
        ],
      },
      {
        id: "kekayaan-bersih",
        title: "Net-Worth",
        subtitle: "Perhitungan kalkulasi total net worth bersih dari seluruh kelas aset, asesmen kesehatan finansial, dan arsip kekayaan bersih.",
        to: "/build?tab=cat_kekayaan",
        icon: Landmark,
        subFeatures: [
          { title: "Asset Dashboard", to: "/asset", icon: Briefcase },
          { title: "Financial Assessment", to: "/financial-health", icon: HeartPulse },
          { title: "Net Worth Calculator", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=net-worth-calculator", icon: Calculator },
          { title: "Net Worth Records", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=net-worth-records", icon: FileText },
        ],
      },
      {
        id: "pembukuan",
        title: "Book Entry",
        subtitle: "Sistem pembukuan neraca saldo aset personal, jurnal transaksi, buku besar, dan alat rekonsiliasi.",
        to: "/build?tab=cat_pembukuan",
        icon: BookOpen,
        subFeatures: [
          { title: "Balance Sheet", to: "/build?tab=cat_pembukuan&sub=neraca", icon: BookOpen },
          { title: "Ledger Records", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=ledger-records", icon: FileText },
          { title: "Reconciliation Tools", to: "/financial-planning-and-wealth-management?module=wealth-build-networth-books&tab=reconciliation-tools", icon: RefreshCw },
        ],
      },
    ],
  },
  {
    step: 4,
    id: "grow",
    name: "Grow",
    subtitle: "Akselerasi dan Skalabilitas Aset",
    to: "/grow",
    icon: Sprout,
    themeColor: "teal",
    accentClass: "text-teal-600 dark:text-teal-400",
    borderClass: "border-teal-500/30 hover:border-teal-500/50",
    badgeBg: "bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/25",
    gradientBg: "from-teal-500/15 via-teal-500/5 to-transparent",
    description:
      "Strategi akselerasi melalui alokasi sektor produktif, efek berlipat bunga majemuk (compounding), dan penyesuaian berkala agar return melampaui inflasi secara terukur dan berkelanjutan.",
    principles: [
      { num: 1, text: "Proses menentukan batas kenyamanan dan kapasitas finansial dalam merespons dinamika pasar, memastikan strategi pertumbuhan yang dipilih tetap terukur dan berkelanjutan." },
      { num: 2, text: "Metode pendistribusian modal ke berbagai sektor produktif untuk mengoptimalkan potensi apresiasi nilai aset secara keseluruhan." },
      { num: 3, text: "Prinsip pengelolaan dana yang mengutamakan akurasi hasil dan efisiensi proses agar nilai kekayaan dapat melampaui inflasi." },
      { num: 4, text: "Mekanisme pertumbuhan nilai di mana keuntungan yang dihasilkan diinvestasikan kembali untuk menciptakan efek berlipat pada kekayaan dari waktu ke waktu." },
      { num: 5, text: "Tindakan meninjau dan menyesuaikan strategi secara berkala untuk memastikan seluruh instrumen tetap berjalan sesuai tujuan jangka panjang." },
    ],
    features: [
      {
        id: "profil-risiko",
        title: "Risk Profiling",
        subtitle: "Asesmen toleransi dan kapasitas risiko, horizon waktu investasi, profil investor, serta laporan kesesuaian.",
        to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=risk-capacity-calculator",
        icon: Activity,
        subFeatures: [
          { title: "Risk Capacity Calculator", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=risk-capacity-calculator", icon: Shield },
          { title: "Investor Profile", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=investor-profile", icon: Users },
          { title: "Suitability Report Template", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=suitability-report-template", icon: FileText },
        ],
      },
      {
        id: "alokasi",
        title: "Allocation",
        subtitle: "Penyusunan alokasi aset dan instrumen investasi, perencanaan, analisis, serta pengaturan batas alokasi.",
        to: "/grow?tab=cat_alokasi",
        icon: PieChart,
        subFeatures: [
          { title: "Asset Allocation", to: "/grow?tab=cat_alokasi", icon: Coins },
          { title: "Allocation Planner", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=allocation-planner", icon: Layers },
          { title: "Allocation Analysis", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=allocation-analysis", icon: LineChart },
          { title: "Allocation Settings", to: "/financial-planning-and-wealth-management?module=wealth-grow-profile-alloc&tab=allocation-settings", icon: Settings },
        ],
      },
      {
        id: "efektif-efisien",
        title: "Effective-Efficient",
        subtitle: "Analisis biaya transaksi, optimalisasi imbal hasil bersih, kalkulator biaya, dan perbandingan produk investasi.",
        to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=fee-calculator",
        icon: Zap,
        subFeatures: [
          { title: "Fee Calculator", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=fee-calculator", icon: Calculator },
          { title: "Product Comparison", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=product-comparison", icon: Scale },
        ],
      },
      {
        id: "bunga-berbunga",
        title: "Compounding",
        subtitle: "Kalkulator kekuatan bunga majemuk (compounding interest) dan simulator imbal hasil investasi berkala.",
        to: "/grow?tab=cat_bunga",
        icon: TrendingUp,
        subFeatures: [
          { title: "Compound Calculator", to: "/investasi?app=bunga-majemuk", icon: Calculator },
          { title: "Return Simulator", to: "/investasi?app=roi", icon: TrendingUp },
        ],
      },
      {
        id: "rebalancing-periodik",
        title: "Periodic Rebalancing",
        subtitle: "Pemantauan deviasi alokasi aset, jadwal rebalancing, kalkulator penyesuaian, dan alur kerja rebalancing.",
        to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=rebalancing-calculator",
        icon: RefreshCw,
        subFeatures: [
          { title: "Rebalancing Calculator", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=rebalancing-calculator", icon: Calculator },
          { title: "Rebalancing Workflow", to: "/financial-planning-and-wealth-management?module=wealth-grow-eff-rebalance&tab=rebalancing-workflow", icon: Activity },
        ],
      },
    ],
  },
  {
    step: 5,
    id: "legacy",
    name: "Legacy",
    subtitle: "Transmisi dan Tata Kelola Nilai",
    to: "/legacy",
    icon: BookOpen,
    themeColor: "rose",
    accentClass: "text-rose-600 dark:text-rose-400",
    borderClass: "border-rose-500/30 hover:border-rose-500/50",
    badgeBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25",
    gradientBg: "from-rose-500/15 via-rose-500/5 to-transparent",
    description:
      "Manifestasi tertinggi sistem finansial melalui tata kelola hukum aset keluarga, transmisi nilai antargenerasi, filantropi terstruktur, dan suksesi bebas sengketa yang lestari.",
    principles: [
      { num: 1, text: "Jejak panjang dari seluruh keputusan finansial yang membentuk makna dan tujuan dari kekayaan." },
      { num: 2, text: "Struktur hukum dan institusional yang memastikan manfaat ekonomi tetap terjaga sepanjang waktu." },
      { num: 3, text: "Dimensi keberlanjutan finansial yang melampaui batas hidup seorang individu atau entitas." },
      { num: 4, text: "Sistem transmisi kekayaan yang menjaga kesinambungan nilai antar generasi." },
      { num: 5, text: "Manifestasi tertinggi dari sebuah sistem finansial yang terintegrasi, stabil, dan berkelanjutan." },
    ],
    features: [
      {
        id: "pembelajaran-seumur-hidup",
        title: "Lifelong Learning",
        subtitle: "Literasi finansial antargenerasi, filosofi nilai keluarga, rencana pembelajaran, dan catatan pembelajaran.",
        to: "/legacy?tab=cat_pembelajaran",
        icon: GraduationCap,
        subFeatures: [
          { title: "Financial Literacy", to: "/legacy?tab=cat_pembelajaran&sub=literasi", icon: GraduationCap },
          { title: "Family Values", to: "/legacy?tab=cat_pembelajaran", icon: BookOpen },
          { title: "Learning Plan", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=learning-plan", icon: CalendarDays },
          { title: "Learning Records", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=learning-records", icon: FileText },
        ],
      },
      {
        id: "tata-kelola",
        title: "Good Governance",
        subtitle: "Tinjauan tata kelola aset keluarga, struktur kepemilikan, registri aset keluarga, kerangka kerja, dan alur tata kelola.",
        to: "/legacy?tab=cat_tatakelola",
        icon: Building,
        subFeatures: [
          { title: "Governance Review", to: "/legacy?tab=cat_tatakelola", icon: Scale },
          { title: "Ownership Structure", to: "/legacy?tab=cat_tatakelola&sub=struktur", icon: Building },
          { title: "Family Asset Registry", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=family-asset-registry", icon: FileText },
          { title: "Governance Framework", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=governance-framework", icon: BookOpen },
          { title: "Governance Workflow", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=governance-workflow", icon: Activity },
        ],
      },
      {
        id: "kontribusi-amal",
        title: "Charitable Concern",
        subtitle: "Catatan donasi dan infaq, log relawan sosial, perencanaan filantropi, serta analisis kontribusi amal.",
        to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=giving-analysis",
        icon: HeartHandshake,
        subFeatures: [
          { title: "Giving Analysis", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=giving-analysis", icon: LineChart },
          { title: "Giving Planner", to: "/financial-planning-and-wealth-management?module=wealth-legacy-gov-giving&tab=giving-planner", icon: CalendarDays },
        ],
      },
      {
        id: "likuidasi-kewajiban",
        title: "Liability Liquidation",
        subtitle: "Alur penyelesaian pelunasan kewajiban, catatan pelunasan, dan daftar periksa likuidasi sebelum suksesi.",
        to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=settlement-records",
        icon: ReceiptText,
        subFeatures: [
          { title: "Settlement Records", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=settlement-records", icon: FileText },
          { title: "Settlement Checklist", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=settlement-checklist", icon: CheckSquare },
        ],
      },
      {
        id: "transfer-kekayaan",
        title: "Wealth Transfer",
        subtitle: "Alur suksesi peralihan kekayaan (referensi silang ke modul Portfolio), registri ahli waris, kalkulator waris, panduan, dan catatan transfer.",
        to: "/legacy?tab=cat_transfer",
        icon: Gift,
        subFeatures: [
          { title: "Beneficiary Registry", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=beneficiary-registry", icon: Users },
          { title: "Estate Calculator", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=estate-calculator", icon: Calculator },
          { title: "Estate Guide", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=estate-guide", icon: BookOpen },
          { title: "Transfer Records", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=transfer-records", icon: FileText },
          { title: "Distribution Planner", to: "/financial-planning-and-wealth-management?module=wealth-legacy-estate-transfer&tab=distribution-planner", icon: Layers },
        ],
      },
    ],
  },
];

export const WEALTH_STAGE_PRINCIPLES_I18N: Record<
  string,
  Record<
    Language,
    {
      subtitle: string;
      description: string;
      principles: { num: number; text: string }[];
    }
  >
> = {
  surety: {
    id: {
      subtitle: "Mitigasi dan Kepastian Risiko",
      description: "Fondasi keamanan ekonomi dan instrumen penjamin terhadap risiko kegagalan, melindungi aset dan aliran nilai dari peristiwa tak terduga serta memastikan stabilitas finansial berkelanjutan sebelum proses ekspansi nilai dimulai.",
      principles: [
        { num: 1, text: "Instrumen hukum dan institusional yang berfungsi sebagai penjamin terhadap risiko kegagalan atau kelalaian finansial." },
        { num: 2, text: "Lapisan ketahanan sistemik yang melindungi aset dan aliran nilai dari peristiwa tak terduga serta gangguan struktural." },
        { num: 3, text: "Syarat minimum stabilitas finansial yang harus terpenuhi sebelum proses pertumbuhan dan ekspansi nilai dimulai." },
        { num: 4, text: "Prinsip dasar perlindungan dalam sistem keuangan yang memastikan terpenuhinya kewajiban dan terjaganya stabilitas nilai ekonomi." },
        { num: 5, text: "Fondasi keamanan ekonomi yang memungkinkan perencanaan, akumulasi, dan pengembangan kekayaan secara berkelanjutan." },
      ],
    },
    en: {
      subtitle: "Risk Mitigation & Certainty",
      description: "Economic security foundation and institutional guarantee against default, safeguarding assets and value streams from unexpected shocks while ensuring sustainable stability before value expansion begins.",
      principles: [
        { num: 1, text: "Legal and institutional instruments that act as guarantors against the risk of financial default or negligence." },
        { num: 2, text: "Systemic resilience layers that shield assets and value streams from unforeseen events and structural disruptions." },
        { num: 3, text: "Minimum financial stability prerequisites that must be satisfied before growth and value expansion begin." },
        { num: 4, text: "Foundational protection principles within the financial system ensuring fulfillment of obligations and preservation of economic value." },
        { num: 5, text: "Economic security foundations empowering disciplined, long-term wealth planning, accumulation, and stewardship." },
      ],
    },
    ms: {
      subtitle: "Mitigasi dan Kepastian Risiko",
      description: "Asas keselamatan ekonomi dan instrumen penjamin terhadap risiko kegagalan, melindungi aset dan aliran nilai daripada peristiwa tidak diduga serta memastikan kestabilan kewangan mampan sebelum proses pengembangan bermula.",
      principles: [
        { num: 1, text: "Instrumen undang-undang dan institusi yang berfungsi sebagai penjamin terhadap risiko kegagalan atau kecuaian kewangan." },
        { num: 2, text: "Lapisan ketahanan sistemik yang melindungi aset dan aliran nilai daripada peristiwa tidak diduga serta gangguan struktur." },
        { num: 3, text: "Syarat minimum kestabilan kewangan yang mesti dipenuhi sebelum proses pertumbuhan dan pengembangan nilai bermula." },
        { num: 4, text: "Prinsip asas perlindungan dalam sistem kewangan yang memastikan kewajipan dipenuhi dan kestabilan nilai ekonomi terpelihara." },
        { num: 5, text: "Asas keselamatan ekonomi yang membolehkan perancangan, pengumpulan, dan pembangunan kekayaan secara mampan." },
      ],
    },
    zh: {
      subtitle: "风险缓释与确定性",
      description: "经济安全基石与防范违约的制度保障，保护资产与资金流免受意外冲击，并在开启价值扩张前确立长效稳固的财务基本盘。",
      principles: [
        { num: 1, text: "作为防范财务违约或过失风险担保的法律与制度工具。" },
        { num: 2, text: "保护资产与价值流免受意外事件与结构性扰动影响的系统性韧性防御层。" },
        { num: 3, text: "在启动增长与财富价值规模扩张之前必须满足的最低财务稳定性前提。" },
        { num: 4, text: "金融体系中确保契约义务兑现并维持经济价值稳定的基础保护原则。" },
        { num: 5, text: "支持持续开展长期财富规划、资产积累与稳健增值的经济安全基石。" },
      ],
    },
  },
  flow: {
    id: {
      subtitle: "Agresi dan Agilitas Kas",
      description: "Sirkulasi modal dan arus kas adaptif yang memastikan kemampuan finansial aktual dalam memenuhi kebutuhan dan kewajiban berkala tanpa mengorbankan likuiditas dan stabilitas jangka panjang.",
      principles: [
        { num: 1, text: "Prasyarat operasional yang memastikan aset dan pendapatan dapat terus bersirkulasi secara berkelanjutan." },
        { num: 2, text: "Arus kas bersih yang menunjukkan kemampuan finansial aktual dalam memenuhi kebutuhan dan kewajiban secara berkala." },
        { num: 3, text: "Indikator efisiensi penggunaan modal dalam menjaga likuiditas tanpa mengorbankan stabilitas jangka panjang." },
        { num: 4, text: "Dinamika pergerakan dana yang mencerminkan aktivitas ekonomi dan kelangsungan sistem finansial." },
        { num: 5, text: "Sirkulasi nilai ekonomi yang memungkinkan sistem finansial tetap adaptif, hidup, dan berfungsi secara optimal." },
      ],
    },
    en: {
      subtitle: "Cash Flow & Capital Agility",
      description: "Adaptive capital circulation and cash velocity ensuring actual financial capability to fulfill recurring obligations without compromising liquidity and long-term stability.",
      principles: [
        { num: 1, text: "Operational prerequisites ensuring assets and income continue to circulate sustainably." },
        { num: 2, text: "Net cash flows reflecting actual financial capacity to meet routine needs and recurring obligations." },
        { num: 3, text: "Indicators of capital efficiency in maintaining liquidity without sacrificing long-term stability." },
        { num: 4, text: "Cash dynamics reflecting active economic participation and the continuity of the financial framework." },
        { num: 5, text: "Economic value circulation empowering the financial architecture to stay adaptive, vital, and functionally optimal." },
      ],
    },
    ms: {
      subtitle: "Aliran Tunai & Agiliti Modal",
      description: "Peredaran modal dan aliran tunai adaptif yang memastikan keupayaan kewangan sebenar dalam memenuhi keperluan dan komitmen berkala tanpa menjejaskan kecairan jangka panjang.",
      principles: [
        { num: 1, text: "Prasyarat operasi yang memastikan aset dan pendapatan dapat terus beredar secara mampan." },
        { num: 2, text: "Aliran tunai bersih yang menunjukkan keupayaan kewangan sebenar dalam memenuhi keperluan dan kewajipan berkala." },
        { num: 3, text: "Penunjuk kecekapan penggunaan modal dalam mengekalkan kecairan tanpa menjejaskan kestabilan jangka panjang." },
        { num: 4, text: "Dinamik pergerakan dana yang mencerminkan aktiviti ekonomi dan kelangsungan sistem kewangan." },
        { num: 5, text: "Peredaran nilai ekonomi yang membolehkan sistem kewangan kekal adaptif, hidup, dan berfungsi secara optimum." },
      ],
    },
    zh: {
      subtitle: "现金流与资本敏捷性",
      description: "自适应的资本周转与现金流转体系，确保在不牺牲流动性与长期稳健的前提下，持续具备兑现日常需求与定期债务的实际财务能力。",
      principles: [
        { num: 1, text: "确保资产与日常收入能够持续稳步循环周转的运营前提条件。" },
        { num: 2, text: "真实反映按期兑现各项生活需求与法定财务承诺能力的净现金流。" },
        { num: 3, text: "在不牺牲长期稳健前提下平衡即时流动性与资金利用率的资本效率指标。" },
        { num: 4, text: "反映真实经济活动活力与金融架构健康持续性的资金流动态势。" },
        { num: 5, text: "让整体财务体系保持高度灵活性、旺盛生命力与最优运转效能的价值循环机制。" },
      ],
    },
  },
  build: {
    id: {
      subtitle: "Fondasi dan Modal Fundamental",
      description: "Proses konstruksi dan akumulasi aset bertahap di mana arus kas dikonversi menjadi aset bernilai jangka panjang yang kokoh sebelum memasuki fase pertumbuhan dan ekspansi agresif.",
      principles: [
        { num: 1, text: "Proses akumulasi aset secara bertahap untuk membangun fondasi kekayaan yang stabil." },
        { num: 2, text: "Basis kekayaan yang menjadi penopang utama bagi ekspansi dan keberlanjutan nilai ekonomi." },
        { num: 3, text: "Tahap konstruksi modal di mana arus kas dikonversi menjadi aset bernilai jangka panjang." },
        { num: 4, text: "Struktur konsolidasi finansial yang memperkuat posisi ekonomi sebelum memasuki fase pertumbuhan agresif." },
        { num: 5, text: "Fase pembentukan sistem aset yang dirancang untuk mendukung pertumbuhan dan ketahanan jangka panjang." },
      ],
    },
    en: {
      subtitle: "Foundation & Fundamental Capital",
      description: "Disciplined capital construction and asset accumulation converting free cash flow into enduring valuable property before entering aggressive growth and market scaling.",
      principles: [
        { num: 1, text: "Gradual asset accumulation process to establish a resilient and stable wealth foundation." },
        { num: 2, text: "Wealth base serving as the foundational pillar for economic expansion and long-term value sustainability." },
        { num: 3, text: "Capital construction stage where cash flows are converted into enduring valuable long-term assets." },
        { num: 4, text: "Financial consolidation structure reinforcing economic standing prior to entering aggressive growth phases." },
        { num: 5, text: "Asset system development phase engineered to bolster ongoing growth and systemic long-term resilience." },
      ],
    },
    ms: {
      subtitle: "Asas dan Modal Fundamental",
      description: "Proses pembinaan dan pengumpulan aset berperingkat di mana aliran tunai ditukarkan kepada aset bernilai jangka panjang sebelum memasuki fasa pertumbuhan agresif.",
      principles: [
        { num: 1, text: "Proses pengumpulan aset secara berperingkat untuk membina asas kekayaan yang stabil." },
        { num: 2, text: "Asas kekayaan yang menjadi tonggak utama bagi pengembangan dan kemampanan nilai ekonomi." },
        { num: 3, text: "Tahap pembinaan modal di mana aliran tunai ditukarkan kepada aset bernilai jangka panjang." },
        { num: 4, text: "Struktur penyatuan kewangan yang memperkukuh kedudukan ekonomi sebelum melangkah ke fasa pertumbuhan agresif." },
        { num: 5, text: "Fase pembentukan sistem aset yang direka untuk menyokong pertumbuhan dan daya tahan jangka panjang." },
      ],
    },
    zh: {
      subtitle: "财富基石与基础资本",
      description: "扎实的资本构建与循序渐进的资产积累过程，在步入激进增长与规模扩张之前，将自由现金流转化为稳固持久的生产性长期资产。",
      principles: [
        { num: 1, text: "通过循序渐进的资产积累构建稳固持久财富底座的发展过程。" },
        { num: 2, text: "作为支撑未来经济扩张与长期价值延续核心支柱的底层财富基石。" },
        { num: 3, text: "将日常经营现金流稳健转化为具有长期保值增值属性资产的资本构建阶段。" },
        { num: 4, text: "在步入激进增长周期之前全面巩固资产负债表与抗风险能力的财务整合架构。" },
        { num: 5, text: "专门为支撑跨周期长期可持续增长与抵御市场波动而设计的资产体系构建阶段。" },
      ],
    },
  },
  grow: {
    id: {
      subtitle: "Akselerasi dan Skalabilitas Aset",
      description: "Strategi akselerasi melalui alokasi sektor produktif, efek berlipat bunga majemuk (compounding), dan penyesuaian berkala agar return melampaui inflasi secara terukur dan berkelanjutan.",
      principles: [
        { num: 1, text: "Proses menentukan batas kenyamanan dan kapasitas finansial dalam merespons dinamika pasar, memastikan strategi pertumbuhan yang dipilih tetap terukur dan berkelanjutan." },
        { num: 2, text: "Metode pendistribusian modal ke berbagai sektor produktif untuk mengoptimalkan potensi apresiasi nilai aset secara keseluruhan." },
        { num: 3, text: "Prinsip pengelolaan dana yang mengutamakan akurasi hasil dan efisiensi proses agar nilai kekayaan dapat melampaui inflasi." },
        { num: 4, text: "Mekanisme pertumbuhan nilai di mana keuntungan yang dihasilkan diinvestasikan kembali untuk menciptakan efek berlipat pada kekayaan dari waktu ke waktu." },
        { num: 5, text: "Tindakan meninjau dan menyesuaikan strategi secara berkala untuk memastikan seluruh instrumen tetap berjalan sesuai tujuan jangka panjang." },
      ],
    },
    en: {
      subtitle: "Asset Acceleration & Scalability",
      description: "Acceleration strategies through productive sector allocations, compounding yield mechanisms, and periodic rebalancing to consistently outperform inflation safely.",
      principles: [
        { num: 1, text: "Process of defining risk comfort thresholds and financial capacity when responding to market dynamics, ensuring growth strategies remain measured and sustainable." },
        { num: 2, text: "Methods of allocating capital across productive sectors to optimize overall capital appreciation potential." },
        { num: 3, text: "Fund management principles prioritizing accurate outcomes and cost efficiency so wealth growth consistently outpaces inflation." },
        { num: 4, text: "Value multiplication mechanism where earned returns are reinvested to generate compounding wealth expansion over time." },
        { num: 5, text: "Periodic review and adjustment actions ensuring all financial instruments remain aligned with long-term strategic objectives." },
      ],
    },
    ms: {
      subtitle: "Pecutan dan Skalabiliti Aset",
      description: "Strategi pecutan melalui pengagihan sektor produktif, kesan faedah kompaun, dan pelarasan berkala supaya pulangan mengatasi inflasi secara mampan.",
      principles: [
        { num: 1, text: "Proses menentukan batas keselesaan dan kapasiti kewangan terhadap dinamik pasaran, memastikan strategi pertumbuhan kekal terukur dan mampan." },
        { num: 2, text: "Kaedah pengagihan modal ke pelbagai sektor produktif bagi mengoptimumkan potensi kenaikan nilai aset secara menyeluruh." },
        { num: 3, text: "Prinsip pengurusan dana yang mengutamakan ketepatan hasil dan kecekapan proses supaya nilai kekayaan mengatasi inflasi." },
        { num: 4, text: "Mekanisme pertumbuhan nilai di mana keuntungan yang dijana dilaburkan semula bagi mencipta kesan penggandaan kekayaan dari semasa ke semasa." },
        { num: 5, text: "Tindakan menyemak dan melaraskan strategi secara berkala untuk memastikan semua instrumen kekal selaras dengan matlamat jangka panjang." },
      ],
    },
    zh: {
      subtitle: "资产加速与规模化",
      description: "通过优质生产性板块配置、复利再投资机制与定期动态再平衡的加速增值策略，确保投资回报在可控风险下长期稳健战胜通胀。",
      principles: [
        { num: 1, text: "在应对市场波动时科学厘定心理舒适阈值与量化资金承受能力，确保所选增长策略始终可测、可控且可持续的过程。" },
        { num: 2, text: "将资本广泛配置于多元生产性实体产业与金融品类，以最大化挖掘全域资产综合升值潜力的方法。" },
        { num: 3, text: "坚持追求确定性收益成果与极低费率损耗摩擦，确保真实财富增幅持续稳健跑赢通胀的资金管理准则。" },
        { num: 4, text: "将已实现的投资收益持续滚存再投资、从而随时间推移释放指数级财富复利乘数效应的价值增值机制。" },
        { num: 5, text: "定期深度评估并动态调优资产配置策略，确保全套投资工具组合始终紧密贴合既定长期战略目标的管理举措。" },
      ],
    },
  },
  legacy: {
    id: {
      subtitle: "Transmisi dan Tata Kelola Nilai",
      description: "Manifestasi tertinggi sistem finansial melalui tata kelola hukum aset keluarga, transmisi nilai antargenerasi, filantropi terstruktur, dan suksesi bebas sengketa yang lestari.",
      principles: [
        { num: 1, text: "Jejak panjang dari seluruh keputusan finansial yang membentuk makna dan tujuan dari kekayaan." },
        { num: 2, text: "Struktur hukum dan institusional yang memastikan manfaat ekonomi tetap terjaga sepanjang waktu." },
        { num: 3, text: "Dimensi keberlanjutan finansial yang melampaui batas hidup seorang individu atau entitas." },
        { num: 4, text: "Sistem transmisi kekayaan yang menjaga kesinambungan nilai antar generasi." },
        { num: 5, text: "Manifestasi tertinggi dari sebuah sistem finansial yang terintegrasi, stabil, dan berkelanjutan." },
      ],
    },
    en: {
      subtitle: "Value Transmission & Governance",
      description: "The apex of wealth stewardship through family legal governance, intergenerational value transmission, structured philanthropy, and dispute-free perpetual succession.",
      principles: [
        { num: 1, text: "The enduring footprint of cumulative financial decisions shaping the deeper meaning and ultimate purpose of family wealth." },
        { num: 2, text: "Legal and institutional frameworks ensuring economic benefits and protections endure across time." },
        { num: 3, text: "Financial sustainability dimension that transcends the natural lifespan of any single individual or entity." },
        { num: 4, text: "Wealth transmission architecture safeguarding intergenerational continuity and preserving family core values." },
        { num: 5, text: "The apex manifestation of a comprehensively integrated, stable, and perpetual financial system." },
      ],
    },
    ms: {
      subtitle: "Penyampaian dan Tadbir Urus Nilai",
      description: "Manifestasi tertinggi sistem kewangan melalui tadbir urus undang-undang aset keluarga, pemindahan nilai antara generasi, dan pewarisan mampan.",
      principles: [
        { num: 1, text: "Jejak panjang daripada keseluruhan keputusan kewangan yang membentuk makna dan tujuan kekayaan." },
        { num: 2, text: "Struktur undang-undang dan institusi yang memastikan manfaat ekonomi kekal terpelihara sepanjang masa." },
        { num: 3, text: "Dimensi kemampanan kewangan yang menjangkaui batas hayat seorang individu atau entiti." },
        { num: 4, text: "Sistem pemindahan kekayaan yang memelihara kesinambungan nilai antara generasi." },
        { num: 5, text: "Manifestasi tertinggi bagi sebuah sistem kewangan yang bersepadu, stabil, dan berkekalan." },
      ],
    },
    zh: {
      subtitle: "价值传承与财富治理",
      description: "家族财富架构的至高形态：通过完善的法律信托架构、跨代精神与物质财富传承、结构化家族慈善及无争议永续接班体系。",
      principles: [
        { num: 1, text: "贯穿历代全部财务决策轨迹并深刻铸就财富精神内涵与终极使命的历史印记。" },
        { num: 2, text: "借助严谨法律信托与制度化治理结构确保核心经济利益与家族收益历久弥新的长效保障。" },
        { num: 3, text: "远远超越单一自然人或企业个体生命周期限制的超长周期财务可持续性维度。" },
        { num: 4, text: "在跨代传承过程中全方位保障精神文化底蕴、伦理价值与物质资产完整延续的财富交接体系。" },
        { num: 5, text: "高度整合、至臻稳固且代际永续的现代化金融与财富治理生态体系的至高形态。" },
      ],
    },
  },
};
