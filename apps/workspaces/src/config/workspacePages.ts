import { IS_MRDN, ownsProductWorkspace, ownsProductWorkModule, productWorkRules } from "@/core/product";
/**
 * SINGLE SOURCE OF TRUTH — WORKSPACE PAGES TAXONOMY
 *
 * Defines the 10 Master Workspaces + Phase Side pages, their modules,
 * and individual features/tools for the sidebar pillars navigation and launcher.
 * Extracted from SidebarPillarsMenu.tsx in Fase 3 refactoring.
 */

import {
  Coins,
  Store,
  Briefcase,
  Palette,
  GraduationCap,
  Scale,
  Heart,
  Home,
  Landmark,
  Users,
  ShieldCheck,
  Wallet,
  Building,
  TrendingUp,
  BookOpen,
  DollarSign,
  Receipt,
  ShoppingCart,
  Grid2X2,
  Package,
  MessagesSquare,
  Clock,
  LineChart,
  Target,
  CheckCircle2,
  FolderKanban,
  ShieldAlert,
  LayoutGrid,
  Film,
  PenTool,
  Activity,
  Camera,
  Code,
  Compass,
  NotebookText,
  HeartHandshake,
  FileCheck,
  Flame,
  Dumbbell,
  Key,
  GitFork,
  Utensils,
  Car,
  CalendarDays,
  Star,
  CheckSquare,
  HeartPulse,
  Banknote,
  Network,
  Lightbulb,
  PieChart,
  Layers,
  Gift,
  Calculator,
  Sparkles,
  Workflow,
  Eye,
  Shield,
  Book,
  Bookmark,
  Truck,
  Building2,
  AlertOctagon,
  Map,
  ListChecks,
  GitBranch,
  PackageCheck,
  Factory,
  UserCheck,
  CalendarClock,
  Scale3d,
  Wrench,
  BadgeCheck,
  FileDiff,
  BarChart3,
  Award,
  Microscope,
  Send,
  Database,
  UserSearch,
  Stethoscope,
  Library,
  Search,
  Settings,
  Bell,
  Brain,
  PiggyBank,
  Lock,
  Handshake,
  Sprout,
  Zap,
  Fuel,
  CalendarRange,
  Archive,
  Gauge,
  Globe,
  Megaphone,
  PhoneCall,
  Trophy,
  Radio,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import {
  getUnifiedWorkspaceById,
  resolveWorkspaceIdForRoute,
} from "@/core/taxonomy";
import { syncLauncherPageBadge } from "@/config/launcherPageOptions";
import {
  consolidateWorkspaceModules,
  remapWorkspaceCategories,
  BIZ_OPS_MERGE_RULES,
  WORK_MERGE_RULES,
  RESEARCH_MERGE_RULES,
  SHARIA_MERGE_RULES,
  PERSONAL_MERGE_RULES,
  PUBLIC_AFFAIRS_MERGE_RULES,
  SOCIAL_MERGE_RULES,
  BIZ_CATEGORY_REMAP,
  SHARIA_CATEGORY_REMAP,
  PERSONAL_CATEGORY_REMAP,
  PUBLIC_AFFAIRS_CATEGORY_REMAP,
  SOCIAL_CATEGORY_REMAP,
} from "@/core/moduleConsolidation";
import {
  FIN_SUMMARY_DESC,
  FIN_TOTAL_BADGE,
  STANDALONE_FINANCIAL_APPS,
} from "@/features/launcher/financialWealth.catalog";
import { STANDALONE_MBA_APPS, STANDALONE_MPA_APPS } from "@/features/launcher/mbaTools.catalog";
import {
  CREATIVE_APPS,
  CREATIVE_CATEGORY_TABS,
  CREATIVE_SUMMARY_DESC,
  CREATIVE_TOTAL_BADGE,
} from "@/features/creative-workspace/creativeWorkspace.catalog";
import {
  PHASE_SIDE_APPS,
  PHASE_SIDE_SUMMARY_DESC,
  PHASE_SIDE_TOTAL_BADGE,
} from "@/features/phase-side/phaseSide.catalog";

export type WorkspaceFeatureCategory =
  | "Features"
  | "Tools"
  | "Dashboards"
  | "Workflows"
  | "Automations"
  | "Templates"
  | "Analytics"
  | "Records"
  | "Settings"
  | "Guides";

export interface WorkspaceFeatureItem {
  title: string;
  to: string;
  icon: LucideIcon;
  desc?: string;
  componentCategory?: WorkspaceFeatureCategory;
}

export interface WorkspaceModuleItem {
  id: string;
  title: string;
  to: string;
  icon: LucideIcon;
  desc?: string;
  badge?: string;
  categoryLabel?: string;
  features?: WorkspaceFeatureItem[];
}

export interface WorkspacePageDef {
  id: string;
  modeId: string;
  label: string;
  badge: string;
  desc: string;
  icon: LucideIcon;
  modules: WorkspaceModuleItem[];
}

// 1. Modul Persis dari Launcher Financial Wealth Management (25 Modul Terstruktur)
const FINANCIAL_MODULES: WorkspaceModuleItem[] = STANDALONE_FINANCIAL_APPS.map((app) => ({
  id: app.id,
  title: app.title,
  to: app.to,
  icon: app.icon,
  desc: app.subtitle,
  categoryLabel: app.categoryLabel,
  features:
    app.features?.map((f) => ({
      title: f.title,
      to: f.to,
      icon: f.icon,
      desc: f.desc,
      componentCategory: f.componentCategory,
    })) || [],
}));

const BIZ_CORE_MODULES: WorkspaceModuleItem[] = [
      // 1. Strategy (2)
      {
        id: "biz-performance",
        title: "Performance Management",
        to: "/goal-manager",
        icon: Target,
        categoryLabel: "Strategy",
        desc: "Pengelolaan sasaran OKR/KPI, evaluasi kinerja berkala, statistik operasional, pencarian terpadu, matriks hak akses, dan laporan kustom",
        features: [
          { title: "Goal Manager", to: "/goal-manager", icon: Target, componentCategory: "Features" },
          { title: "Retrospective Review", to: "/lainnya?app=retro", icon: CheckCircle2, componentCategory: "Workflows" },
          { title: "Statistics", to: "/statistics", icon: LineChart, componentCategory: "Dashboards" },
          { title: "Search Manager", to: "/search-manager", icon: Eye, componentCategory: "Tools" },
        ],
      },
      // 2. Operations (5)
      {
        id: "biz-vendor-management",
        title: "Vendor Management",
        to: "/katalog-produk",
        icon: Building2,
        categoryLabel: "Operations",
        desc: "Direktori vendor mitra eksternal dan evaluasi SLA kinerja kontrak",
        features: [
          { title: "SLA Evaluation", to: "/resource-manager", icon: ShieldCheck, componentCategory: "Analytics" },
        ],
      },
      {
        id: "biz-procurement",
        title: "Procurement Management",
        to: "/approval-manager",
        icon: Truck,
        categoryLabel: "Operations",
        desc: "Katalog penawaran produk, proses purchase orders, dan persetujuan approval belanja",
        features: [
          { title: "Approval Requests", to: "/approval-manager", icon: FileCheck, componentCategory: "Workflows" },
          { title: "Product Catalog", to: "/katalog-produk", icon: Package, componentCategory: "Records" },
        ],
      },
      {
        id: "biz-inventory",
        title: "Inventory Management",
        to: "/katalog-produk",
        icon: Package,
        categoryLabel: "Operations",
        desc: "Pengendalian stok, pelacakan batch, dan logistik rantai dingin",
        features: [
        ],
      },
      {
        id: "biz-quality-control",
        title: "Quality Control",
        to: "/lainnya?app=ticket-desk",
        icon: ShieldCheck,
        categoryLabel: "Operations",
        desc: "Pemeriksaan standar mutu operasional harian dan meja tiket penyelesaian masalah",
        features: [
          { title: "Ticket Desk", to: "/lainnya?app=ticket-desk", icon: Workflow, componentCategory: "Workflows" },
        ],
      },
      {
        id: "biz-workplace-safety",
        title: "Workplace Safety",
        to: "/lainnya?app=incident-log",
        icon: ShieldAlert,
        categoryLabel: "Operations",
        desc: "Pemantauan keselamatan dan kesehatan kerja serta pencatatan log insiden lapangan",
        features: [
          { title: "Incident Log", to: "/lainnya?app=incident-log", icon: ShieldAlert, componentCategory: "Records" },
        ],
      },
      // 3. Commercial (4)
      {
        id: "biz-client",
        title: "Client Management",
        to: "/klien",
        icon: Briefcase,
        categoryLabel: "Commercial",
        desc: "Pengelolaan akun klien, relasi partner usaha, prospek, dan kontak CRM",
        features: [
          { title: "Client Directory", to: "/klien", icon: Briefcase, componentCategory: "Records" },
          { title: "Partner Accounts", to: "/partner", icon: Users, desc: "Relasi klien dan mitra usaha untuk pengelolaan kerja sama bisnis.", componentCategory: "Records" },
          { title: "Contact Directory", to: "/contacts", icon: Users, componentCategory: "Records" },
        ],
      },
      {
        id: "biz-client-comms",
        title: "Client Communications",
        to: "/portal",
        icon: MessagesSquare,
        categoryLabel: "Commercial",
        desc: "Portal kolaborasi klien, pesan terintegrasi, riwayat interaksi, dan umpan balik kepuasan",
        features: [
          { title: "Client Portal", to: "/portal", icon: MessagesSquare, componentCategory: "Features" },
          { title: "Client Messaging", to: "/portal/pesan", icon: MessagesSquare, componentCategory: "Features" },
          { title: "Interaction Log", to: "/interaction-manager", icon: BookOpen, componentCategory: "Records" },
        ],
      },
      {
        id: "biz-scheduling",
        title: "Service Scheduling",
        to: "/lainnya?app=queue-line",
        icon: CalendarDays,
        categoryLabel: "Commercial",
        desc: "Pengaturan antrean layanan pelanggan, reservasi jadwal konsultasi, dan buku tamu kunjungan",
        features: [
        ],
      },
      {
        id: "biz-commercial-services",
        title: "Commercial Services",
        to: "/lainnya?app=client-orders",
        icon: Store,
        categoryLabel: "Commercial",
        desc: "Pesanan klien, tarif layanan baku, program poin loyalitas, dan pengelolaan keanggotaan",
        features: [
        ],
      },
      // 4. Resources (2)
      {
        id: "biz-expense-control",
        title: "Expense Control",
        to: "/expense-tracker",
        icon: Receipt,
        categoryLabel: "Resources",
        desc: "Pencatatan pengeluaran operasional, pajak usaha (PPN), dan pemantauan langganan berkala",
        features: [
          { title: "Expense Tracker", to: "/expense-tracker", icon: Receipt, componentCategory: "Tools" },
          { title: "VAT and Other Taxes", to: "/pajak?app=ppn", icon: Receipt, desc: "Referensi dan pengelolaan pajak pertambahan nilai serta pajak usaha lainnya.", componentCategory: "Tools" },
          { title: "Subscription Manager", to: "/subscription-manager", icon: Clock, componentCategory: "Automations" },
        ],
      },
      {
        id: "biz-asset-management",
        title: "Asset Management",
        to: "/asset-manager",
        icon: Layers,
        categoryLabel: "Resources",
        desc: "Inventarisasi aset fasilitas kantor dan alokasi kapasitas sumber daya operasional",
        features: [
          { title: "Asset Manager", to: "/asset-manager", icon: Building, componentCategory: "Records" },
          { title: "Resource Manager", to: "/resource-manager", icon: Layers, componentCategory: "Features" },
        ],
      },
      {
        id: "biz-valuation",
        title: "Business Valuation",
        to: "/valuasi",
        icon: Building,
        categoryLabel: "Resources",
        desc: "Instrumen valuasi perusahaan terstandar MAPPI: Discounted Cash Flow (DCF), Multiples, dan Asset-Based Approach",
        features: [
          { title: "Valuation Calculator", to: "/valuasi", icon: Calculator, componentCategory: "Tools" },
          { title: "Market Multiples", to: "/valuasi", icon: LineChart, componentCategory: "Analytics" },
          { title: "Asset-Based Valuation", to: "/valuasi", icon: Building, componentCategory: "Tools" },
        ],
      },
      // 5. Administration (1)
      {
        id: "biz-documents",
        title: "Document Management",
        to: "/template-manager",
        icon: FileCheck,
        categoryLabel: "Administration",
        desc: "Administrasi korespondensi, template dokumen kerja, format baku, formulir digital, dan panduan SOP Guidelines",
        features: [
          { title: "Document Templates", to: "/records/documents", icon: BookOpen, componentCategory: "Templates" },
          { title: "Template Manager", to: "/template-manager", icon: Layers, componentCategory: "Templates" },
          { title: "Form Builder", to: "/forms", icon: CheckSquare, componentCategory: "Tools" },
        ],
      },
      // 6. People (1)
      {
        id: "biz-workforce",
        title: "Workforce Management",
        to: "/business-administration-and-operations-management?category=people",
        icon: Clock,
        categoryLabel: "People",
        desc: "Pencatatan kehadiran, serah terima pekerjaan, pelatihan SDM, dan kapasitas beban kerja",
        features: [
        ],
      },
      // 7. Governance (1)
      {
        id: "biz-governance",
        title: "Corporate Governance",
        to: "/business-administration-and-operations-management?category=governance",
        icon: ShieldCheck,
        categoryLabel: "Governance",
        desc: "Pemantauan kepatuhan regulasi, compliance check, audit trail, struktur pemegang saham, dan lisensi HKI",
        features: [
        ],
      },
];

const BIZ_MBA_PILLAR_TO_CATEGORY: Record<string, string> = {
  Strategy: "Strategy",
  Innovation: "Strategy",
  Operations: "Operations",
  Commercial: "Commercial",
  Finance: "Finance",
  Analytics: "Finance",
  Organization: "People",
  Governance: "Governance",
};

const BIZ_CATEGORY_ORDER = [
  "Strategy",
  "Operations",
  "Commercial",
  "Finance",
  "People",
  "Governance",
] as const;

const BIZ_MBA_MODULES: WorkspaceModuleItem[] = STANDALONE_MBA_APPS.map((app) => ({
  id: `biz-mba-${app.id}`,
  title: app.title,
  to: app.to,
  icon: app.icon,
  categoryLabel:
    app.id === "brand-messaging"
      ? "Commercial"
      : BIZ_MBA_PILLAR_TO_CATEGORY[app.pillar] || "Strategy",
  desc: app.subtitle,
  features: app.features.map((f) => ({
    title: f.title,
    to: f.to,
    icon: f.icon,
    desc: f.desc,
    componentCategory: f.componentCategory || "Tools",
  })),
}));

const CONSOLIDATED_BIZ_CORE_MODULES: WorkspaceModuleItem[] = remapWorkspaceCategories(
  consolidateWorkspaceModules(BIZ_CORE_MODULES, BIZ_OPS_MERGE_RULES),
  BIZ_CATEGORY_REMAP,
  BIZ_CATEGORY_ORDER
);

const BIZ_ADMIN_MODULES: WorkspaceModuleItem[] = BIZ_CATEGORY_ORDER.flatMap((catName) => [
  ...CONSOLIDATED_BIZ_CORE_MODULES.filter((m) => m.categoryLabel === catName),
  ...BIZ_MBA_MODULES.filter((m) => m.categoryLabel === catName),
]);

const EMPLOYMENT_MODULES: WorkspaceModuleItem[] = [
      // 1. Planning (7)
      {
        id: "emp-goal-management",
        title: "Goal Management",
        to: "/records/milestones",
        icon: Target,
        categoryLabel: "Planning",
        desc: "Penetapan sasaran terukur beserta pengelolaan tahapan milestone dan checkpoint eksekusi proyek",
        features: [
          { title: "Milestone Manager", to: "/milestone-manager", icon: Target, componentCategory: "Features" },
        ],
      },
      {
        id: "emp-roadmap-management",
        title: "Roadmap Management",
        to: "/goal-manager",
        icon: Compass,
        categoryLabel: "Planning",
        desc: "Penyusunan peta jalan strategis jangka menengah dan panjang yang selaras dengan sasaran organisasi",
        features: [
          { title: "Goal Manager", to: "/goal-manager", icon: Compass, componentCategory: "Features" },
        ],
      },
      {
        id: "emp-goal-planning",
        title: "Goal Planning",
        to: "/records/goals",
        icon: Target,
        categoryLabel: "Planning",
        desc: "Penyelarasan sasaran strategis tim, penyusun sasaran SMART, serta dasbor pemantauan progres target",
        features: [
          { title: "Goal Alignment", to: "/productivity-workspace-and-workflow-systems?module=goal-planning&tab=goal-alignment", icon: Target, componentCategory: "Features" },
          { title: "SMART Goal Builder", to: "/productivity-workspace-and-workflow-systems?module=goal-planning&tab=smart-goal-builder", icon: Wrench, componentCategory: "Tools" },
          { title: "Goal Progress Dashboard", to: "/productivity-workspace-and-workflow-systems?module=goal-planning&tab=goal-progress-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
        ],
      },
      {
        id: "emp-project-planning",
        title: "Project Planning",
        to: "/proyek",
        icon: FolderKanban,
        categoryLabel: "Planning",
        desc: "Perumusan ruang lingkup proyek menggunakan kanvas terstruktur dan template ringkasan inisiatif",
        features: [
          { title: "Project Scope Canvas", to: "/productivity-workspace-and-workflow-systems?module=project-planning&tab=project-scope-canvas", icon: Wrench, componentCategory: "Tools" },
          { title: "Project Brief Template", to: "/productivity-workspace-and-workflow-systems?module=project-planning&tab=project-brief-template", icon: BookOpen, componentCategory: "Templates" },
        ],
      },
      {
        id: "emp-project-portfolio",
        title: "Project Portfolio",
        to: "/proyek?view=portfolio",
        icon: Briefcase,
        categoryLabel: "Planning",
        desc: "Ikhtisar menyeluruh portofolio proyek berjalan beserta matriks penentuan prioritas inisiatif",
        features: [
          { title: "Portfolio Overview", to: "/productivity-workspace-and-workflow-systems?module=project-portfolio&tab=portfolio-overview", icon: LayoutGrid, componentCategory: "Dashboards" },
          { title: "Portfolio Prioritization Matrix", to: "/productivity-workspace-and-workflow-systems?module=project-portfolio&tab=portfolio-prioritization-matrix", icon: Grid2X2, componentCategory: "Tools" },
        ],
      },
      {
        id: "emp-roadmap-planning",
        title: "Roadmap Planning",
        to: "/timeline",
        icon: Map,
        categoryLabel: "Planning",
        desc: "Linimasa roadmap lintas kuartal serta pemetaan ketergantungan antartahapan dan antar-tim",
        features: [
          { title: "Roadmap Timeline", to: "/productivity-workspace-and-workflow-systems?module=roadmap-planning&tab=roadmap-timeline", icon: Compass, componentCategory: "Workflows" },
          { title: "Dependency Mapper", to: "/productivity-workspace-and-workflow-systems?module=roadmap-planning&tab=dependency-mapper", icon: Network, componentCategory: "Tools" },
        ],
      },
      {
        id: "emp-resource-planning",
        title: "Resource Planning",
        to: "/resource-manager",
        icon: Users,
        categoryLabel: "Planning",
        desc: "Perencanaan kapasitas sumber daya, pemantauan kebutuhan alokasi, dan alur permintaan tenaga",
        features: [
          { title: "Resource Capacity Planner", to: "/productivity-workspace-and-workflow-systems?module=resource-planning&tab=resource-capacity-planner", icon: Users, componentCategory: "Tools" },
          { title: "Resource Demand Dashboard", to: "/productivity-workspace-and-workflow-systems?module=resource-planning&tab=resource-demand-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
          { title: "Resource Request Workflow", to: "/productivity-workspace-and-workflow-systems?module=resource-planning&tab=resource-request-workflow", icon: Workflow, componentCategory: "Workflows" },
        ],
      },
      // 2. Execution (8)
      {
        id: "emp-task-management",
        title: "Task Management",
        to: "/task-manager",
        icon: CheckSquare,
        categoryLabel: "Execution",
        desc: "Penugasan aktivitas tim, pencatatan register tugas menyeluruh, serta kendali prioritas penyelesaian",
        features: [
          { title: "Collaboration Hub", to: "/collaboration", icon: Users, componentCategory: "Workflows" },
          { title: "Database Manager", to: "/database", icon: NotebookText, componentCategory: "Records" },
          { title: "Task Manager", to: "/task-manager", icon: CheckSquare, componentCategory: "Features" },
        ],
      },
      {
        id: "emp-workflow-management",
        title: "Workflow Management",
        to: "/kanban",
        icon: Workflow,
        categoryLabel: "Execution",
        desc: "Visualisasi alur kerja kanban board untuk memastikan kelancaran perpindahan tahapan pekerjaan",
        features: [
          { title: "Kanban Board", to: "/kanban", icon: Workflow, componentCategory: "Workflows" },
        ],
      },
      {
        id: "emp-delivery-management",
        title: "Delivery Management",
        to: "/deliverable-manager",
        icon: Truck,
        categoryLabel: "Execution",
        desc: "Pelacakan status serah terima deliverable proyek, pemantauan tenggat SLA, dan kesiapan rilis",
        features: [
          { title: "Deliverable Manager", to: "/deliverable-manager", icon: Truck, componentCategory: "Features" },
        ],
      },
      {
        id: "emp-production-management",
        title: "Production Management",
        to: "/records/projects",
        icon: Layers,
        categoryLabel: "Execution",
        desc: "Pengelolaan proyek produksi kreatif, jadwal kalender publikasi karya, serta pipeline alur produksi",
        features: [
          { title: "Schedule Manager", to: "/schedule-manager", icon: CalendarDays, componentCategory: "Workflows" },
          { title: "Workflow Manager", to: "/workflow-manager", icon: Workflow, componentCategory: "Workflows" },
        ],
      },
      {
        id: "emp-task-tracking",
        title: "Task Tracking",
        to: "/records/tasks",
        icon: ListChecks,
        categoryLabel: "Execution",
        desc: "Antrean pemantauan tugas aktif, matriks penentuan prioritas pekerjaan, dan otomasi pengingat tenggat",
        features: [
          { title: "Task Queue Dashboard", to: "/productivity-workspace-and-workflow-systems?module=task-tracking&tab=task-queue-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
          { title: "Task Prioritization Matrix", to: "/productivity-workspace-and-workflow-systems?module=task-tracking&tab=task-prioritization-matrix", icon: Grid2X2, componentCategory: "Tools" },
          { title: "Task Reminder Automation", to: "/productivity-workspace-and-workflow-systems?module=task-tracking&tab=task-reminder-automation", icon: Clock, componentCategory: "Automations" },
        ],
      },
      {
        id: "emp-workflow-design",
        title: "Workflow Design",
        to: "/records/workflows",
        icon: GitBranch,
        categoryLabel: "Execution",
        desc: "Perancangan arsitektur alur kerja, pemetaan proses lintas peran, dan pustaka template alur baku",
        features: [
          { title: "Workflow Designer", to: "/productivity-workspace-and-workflow-systems?module=workflow-design&tab=workflow-designer", icon: Workflow, componentCategory: "Features" },
          { title: "Process Mapping Tool", to: "/productivity-workspace-and-workflow-systems?module=workflow-design&tab=process-mapping-tool", icon: GitBranch, componentCategory: "Tools" },
          { title: "Workflow Template", to: "/productivity-workspace-and-workflow-systems?module=workflow-design&tab=workflow-template", icon: Layers, componentCategory: "Templates" },
        ],
      },
      {
        id: "emp-delivery-tracking",
        title: "Delivery Tracking",
        to: "/deliverable-manager?view=tracking",
        icon: PackageCheck,
        categoryLabel: "Execution",
        desc: "Daftar periksa penerimaan serah terima hasil kerja beserta alur persetujuan kelayakan rilis",
        features: [
          { title: "Delivery Acceptance Checklist", to: "/productivity-workspace-and-workflow-systems?module=delivery-tracking-module&tab=delivery-acceptance-checklist", icon: ListChecks, componentCategory: "Tools" },
          { title: "Delivery Approval Workflow", to: "/productivity-workspace-and-workflow-systems?module=delivery-tracking-module&tab=delivery-approval-workflow", icon: FileCheck, componentCategory: "Workflows" },
        ],
      },
      {
        id: "emp-production-planning",
        title: "Production Planning",
        to: "/planner",
        icon: Factory,
        categoryLabel: "Execution",
        desc: "Penjadwalan lini produksi berkala dan analitik capaian keluaran output produksi",
        features: [
          { title: "Production Schedule", to: "/productivity-workspace-and-workflow-systems?module=production-planning&tab=production-schedule", icon: CalendarDays, componentCategory: "Workflows" },
          { title: "Production Output Analytics", to: "/productivity-workspace-and-workflow-systems?module=production-planning&tab=production-output-analytics", icon: LineChart, componentCategory: "Analytics" },
        ],
      },
      {
        id: "fam-chores",
        title: "Domestic Operations",
        to: "/productivity-workspace-and-workflow-systems?module=household-chores&tab=chore-assignment-planner",
        icon: CheckSquare,
        categoryLabel: "Execution",
        desc: "Daftar pekerjaan kebersihan rumah harian dan alur pembagian giliran tugas kepada anggota rumah tangga",
        features: [
          { title: "Chore Assignment Planner", to: "/productivity-workspace-and-workflow-systems?module=household-chores&tab=chore-assignment-planner", icon: Workflow, componentCategory: "Workflows" },
        ],
      },
      {
        id: "fam-home-maintenance",
        title: "Property Maintenance",
        to: "/productivity-workspace-and-workflow-systems?module=home-maintenance&tab=maintenance-schedule",
        icon: Wrench,
        categoryLabel: "Execution",
        desc: "Pencatatan perbaikan fisik bangunan, instalasi air/listrik, perawatan perangkat rumah, dan jadwal pemeliharaan berkala",
        features: [
          { title: "Maintenance Schedule", to: "/productivity-workspace-and-workflow-systems?module=home-maintenance&tab=maintenance-schedule", icon: Clock, componentCategory: "Automations" },
        ],
      },
      {
        id: "fam-home-utilities",
        title: "Home Utilities",
        to: "/productivity-workspace-and-workflow-systems?module=home-utilities",
        icon: Zap,
        categoryLabel: "Execution",
        desc: "Pemantauan konsumsi utilitas rumah tangga meliputi listrik, air bersih, gas, dan bandwidth internet",
        features: [
          { title: "Utility Consumption Analytics", to: "/productivity-workspace-and-workflow-systems?module=home-utilities", icon: LineChart, componentCategory: "Analytics" },
        ],
      },
      {
        id: "fam-vehicle-maintenance",
        title: "Vehicle Maintenance",
        to: "/lainnya?app=mileage-fuel",
        icon: Fuel,
        categoryLabel: "Execution",
        desc: "Log jarak tempuh dan BBM, jadwal servis berkala kendaraan, serta pelacakan histori perawatan bengkel",
        features: [
          { title: "Service History Log", to: "/productivity-workspace-and-workflow-systems?module=vehicle-maintenance", icon: Wrench, componentCategory: "Records" },
        ],
      },
      {
        id: "fam-mobility-planning",
        title: "Family Mobility",
        to: "/productivity-workspace-and-workflow-systems?module=mobility-planning",
        icon: Compass,
        categoryLabel: "Execution",
        desc: "Koordinasi jadwal penggunaan kendaraan bersama, rencana antar-jemput keluarga, dan logistik mobilitas harian",
        features: [
          { title: "Family Mobility Planner", to: "/productivity-workspace-and-workflow-systems?module=mobility-planning", icon: Compass, componentCategory: "Workflows" },
        ],
      },
      // 3. Collaboration (5)
      {
        id: "emp-meeting-management",
        title: "Meeting Management",
        to: "/records/meetings",
        icon: CalendarDays,
        categoryLabel: "Collaboration",
        desc: "Dokumentasi notulensi rapat, agenda pembahasan tim, serta pencatatan tindakan tindak lanjut",
        features: [
        ],
      },
      {
        id: "emp-decision-management",
        title: "Decision Management",
        to: "/decision-log",
        icon: Scale,
        categoryLabel: "Collaboration",
        desc: "Registri ketetapan konsensus resmi organisasi beserta arsip historis alasan pengambilan keputusan",
        features: [
          { title: "Meeting Minutes", to: "/decision-log", icon: BookOpen, componentCategory: "Records" },
          { title: "Meeting Resolutions", to: "/lainnya?app=meeting-resolutions", icon: NotebookText, componentCategory: "Records" },
        ],
      },
      {
        id: "emp-team-coordination",
        title: "Team Coordination",
        to: "/collaboration",
        icon: UserCheck,
        categoryLabel: "Collaboration",
        desc: "Matriks pembagian tanggung jawab tim, alur serah terima pekerjaan, dan catatan log aktivitas kolaborasi",
        features: [
          { title: "Team Responsibility Matrix", to: "/productivity-workspace-and-workflow-systems?module=team-coordination&tab=team-responsibility-matrix", icon: Users, componentCategory: "Tools" },
          { title: "Team Handover Workflow", to: "/productivity-workspace-and-workflow-systems?module=team-coordination&tab=team-handover-workflow", icon: Workflow, componentCategory: "Workflows" },
          { title: "Team Activity Log", to: "/productivity-workspace-and-workflow-systems?module=team-coordination&tab=team-activity-log", icon: NotebookText, componentCategory: "Records" },
        ],
      },
      {
        id: "emp-meeting-coordination",
        title: "Meeting Coordination",
        to: "/meeting-manager",
        icon: CalendarClock,
        categoryLabel: "Collaboration",
        desc: "Penyusun agenda rapat terarah, pengingat jadwal otomatis, dan template standar notulensi rapat",
        features: [
          { title: "Meeting Agenda Builder", to: "/productivity-workspace-and-workflow-systems?module=meeting-coordination&tab=meeting-agenda-builder", icon: CalendarClock, componentCategory: "Tools" },
          { title: "Meeting Reminder Automation", to: "/productivity-workspace-and-workflow-systems?module=meeting-coordination&tab=meeting-reminder-automation", icon: Clock, componentCategory: "Automations" },
          { title: "Meeting Minutes Template", to: "/productivity-workspace-and-workflow-systems?module=meeting-coordination&tab=meeting-minutes-template", icon: BookOpen, componentCategory: "Templates" },
        ],
      },
      {
        id: "emp-decision-support",
        title: "Decision Support",
        to: "/eisenhower",
        icon: Scale3d,
        categoryLabel: "Collaboration",
        desc: "Matriks perbandingan opsi pengambilan keputusan serta template ringkasan usulan keputusan eksekutif",
        features: [
          { title: "Decision Matrix", to: "/productivity-workspace-and-workflow-systems?module=decision-support&tab=decision-matrix", icon: Grid2X2, componentCategory: "Tools" },
          { title: "Decision Brief Template", to: "/productivity-workspace-and-workflow-systems?module=decision-support&tab=decision-brief-template", icon: BookOpen, componentCategory: "Templates" },
        ],
      },
      // 4. Control (6)
      {
        id: "emp-risk-management",
        title: "Risk Management",
        to: "/risk-management",
        icon: ShieldCheck,
        categoryLabel: "Control",
        desc: "Identifikasi potensi hambatan operasional, penilaian dampak risiko, dan perencanaan langkah mitigasi",
        features: [
        ],
      },
      {
        id: "emp-issue-management",
        title: "Issue Management",
        to: "/records/incidents",
        icon: AlertOctagon,
        categoryLabel: "Control",
        desc: "Pelacakan penyelesaian masalah harian, penanganan insiden eskalasi, dan arsip log kendala",
        features: [
          { title: "Ticket Desk", to: "/lainnya?app=ticket-desk", icon: Activity, componentCategory: "Workflows" },
          { title: "Incident Log", to: "/lainnya?app=incident-log", icon: AlertOctagon, componentCategory: "Records" },
        ],
      },
      {
        id: "emp-risk-control",
        title: "Risk Control",
        to: "/risk-management?view=control",
        icon: ShieldAlert,
        categoryLabel: "Control",
        desc: "Matriks evaluasi tingkat risiko, otomasi peringatan dini, dan register pengendalian risiko",
        features: [
          { title: "Risk Assessment Matrix", to: "/productivity-workspace-and-workflow-systems?module=risk-control&tab=risk-assessment-matrix", icon: ShieldAlert, componentCategory: "Tools" },
          { title: "Risk Alert Automation", to: "/productivity-workspace-and-workflow-systems?module=risk-control&tab=risk-alert-automation", icon: Clock, componentCategory: "Automations" },
          { title: "Risk Register", to: "/productivity-workspace-and-workflow-systems?module=risk-control&tab=risk-register", icon: NotebookText, componentCategory: "Records" },
        ],
      },
      {
        id: "emp-issue-resolution",
        title: "Issue Resolution",
        to: "/lainnya?app=ticket-desk",
        icon: Wrench,
        categoryLabel: "Control",
        desc: "Alur eskalasi penyelesaian kendala, instrumen analisis akar masalah (RCA), dan template laporan insiden",
        features: [
          { title: "Issue Escalation Workflow", to: "/productivity-workspace-and-workflow-systems?module=issue-resolution&tab=issue-escalation-workflow", icon: Workflow, componentCategory: "Workflows" },
          { title: "Root Cause Analysis", to: "/productivity-workspace-and-workflow-systems?module=issue-resolution&tab=root-cause-analysis", icon: Wrench, componentCategory: "Tools" },
          { title: "Incident Report Template", to: "/productivity-workspace-and-workflow-systems?module=issue-resolution&tab=incident-report-template", icon: BookOpen, componentCategory: "Templates" },
        ],
      },
      {
        id: "emp-quality-assurance",
        title: "Quality Assurance",
        to: "/lainnya?app=quality-check",
        icon: BadgeCheck,
        categoryLabel: "Control",
        desc: "Daftar periksa inspeksi mutu operasional dan panduan standar kualitas hasil kerja",
        features: [
          { title: "Quality Inspection Checklist", to: "/productivity-workspace-and-workflow-systems?module=quality-assurance&tab=quality-inspection-checklist", icon: BadgeCheck, componentCategory: "Tools" },
          { title: "Quality Standards Guide", to: "/productivity-workspace-and-workflow-systems?module=quality-assurance&tab=quality-standards-guide", icon: BookOpen, componentCategory: "Guides" },
        ],
      },
      {
        id: "emp-change-control",
        title: "Change Control",
        to: "/approval-manager",
        icon: FileDiff,
        categoryLabel: "Control",
        desc: "Formulir pengajuan perubahan lingkup atau sistem beserta alur persetujuan pengendalian perubahan",
        features: [
          { title: "Change Request Form", to: "/productivity-workspace-and-workflow-systems?module=change-control&tab=change-request-form", icon: FileDiff, componentCategory: "Tools" },
          { title: "Change Approval Workflow", to: "/productivity-workspace-and-workflow-systems?module=change-control&tab=change-approval-workflow", icon: Workflow, componentCategory: "Workflows" },
        ],
      },
      {
        id: "fam-emergency-prep",
        title: "Emergency Planning",
        to: "/lainnya?app=disaster-prep",
        icon: ShieldCheck,
        categoryLabel: "Control",
        desc: "Panduan kesiapsiagaan bencana rumah tangga, checklist perlengkapan darurat, dan rencana respons darurat keluarga",
        features: [
          { title: "Emergency Response Plan", to: "/productivity-workspace-and-workflow-systems?module=emergency-preparedness", icon: BookOpen, componentCategory: "Guides" },
        ],
      },
      // 5. Performance (4)
      {
        id: "emp-kpi-management",
        title: "KPI Management",
        to: "/statistics",
        icon: BarChart3,
        categoryLabel: "Performance",
        desc: "Dasbor indikator kinerja utama, kartu skor pencapaian KPI, dan register catatan metrik target",
        features: [
          { title: "KPI Dashboard", to: "/productivity-workspace-and-workflow-systems?module=kpi-management&tab=kpi-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
          { title: "KPI Scorecard", to: "/productivity-workspace-and-workflow-systems?module=kpi-management&tab=kpi-scorecard", icon: BarChart3, componentCategory: "Tools" },
          { title: "KPI Register", to: "/productivity-workspace-and-workflow-systems?module=kpi-management&tab=kpi-register", icon: NotebookText, componentCategory: "Records" },
        ],
      },
      {
        id: "emp-performance-review",
        title: "Performance Review",
        to: "/lainnya?app=retro",
        icon: Award,
        categoryLabel: "Performance",
        desc: "Template evaluasi kinerja berkala, analisis kesenjangan performa, dan otomasi siklus tinjauan",
        features: [
          { title: "Performance Review Template", to: "/productivity-workspace-and-workflow-systems?module=performance-review&tab=performance-review-template", icon: BookOpen, componentCategory: "Templates" },
          { title: "Performance Gap Analysis", to: "/productivity-workspace-and-workflow-systems?module=performance-review&tab=performance-gap-analysis", icon: LineChart, componentCategory: "Analytics" },
          { title: "Review Cycle Automation", to: "/productivity-workspace-and-workflow-systems?module=performance-review&tab=review-cycle-automation", icon: Clock, componentCategory: "Automations" },
        ],
      },
      {
        id: "emp-productivity-analysis",
        title: "Productivity Analysis",
        to: "/time-tracker",
        icon: Activity,
        categoryLabel: "Performance",
        desc: "Analitik tren produktivitas kerja serta pelacak tingkat pemanfaatan waktu operasional tim",
        features: [
          { title: "Productivity Trend Analytics", to: "/productivity-workspace-and-workflow-systems?module=productivity-analysis&tab=productivity-trend-analytics", icon: LineChart, componentCategory: "Analytics" },
          { title: "Time Utilization Tracker", to: "/productivity-workspace-and-workflow-systems?module=productivity-analysis&tab=time-utilization-tracker", icon: Clock, componentCategory: "Records" },
        ],
      },
      {
        id: "emp-outcome-analysis",
        title: "Outcome Analysis",
        to: "/reports",
        icon: TrendingUp,
        categoryLabel: "Performance",
        desc: "Pelacakan dampak hasil strategis serta analisis realisasi manfaat dari setiap inisiatif berjalan",
        features: [
          { title: "Outcome Tracker", to: "/productivity-workspace-and-workflow-systems?module=outcome-analysis&tab=outcome-tracking", icon: TrendingUp, componentCategory: "Records" },
          { title: "Benefits Realization Analysis", to: "/productivity-workspace-and-workflow-systems?module=outcome-analysis&tab=benefits-realization-analysis", icon: PieChart, componentCategory: "Analytics" },
        ],
      },
];

const CREATIVE_CATEGORY_ORDER = CREATIVE_CATEGORY_TABS.filter((t) => t.id !== "all").map(
  (t) => t.label
);

const CREATIVE_MODULES: WorkspaceModuleItem[] = CREATIVE_CATEGORY_ORDER.flatMap((catName) =>
  CREATIVE_APPS.filter((app) => app.categoryLabel === catName).map((app) => ({
    id: `cr-${app.id}`,
    title: app.name,
    to: app.to,
    icon: app.icon as LucideIcon,
    categoryLabel: app.categoryLabel,
    desc: app.shortDesc,
    features: app.subMenus.map((sub) => ({
      title: sub.label,
      to: sub.to,
      icon: app.icon as LucideIcon,
      componentCategory: sub.componentCategory,
    })),
  }))
);

const RESEARCH_MODULES: WorkspaceModuleItem[] = [
  // 1. Business Research (5)
  {
    id: "res-market-research",
    title: "Market Research",
    to: "/research-foundations-and-reference-frameworks?module=market-research",
    icon: TrendingUp,
    categoryLabel: "Markets",
    desc: "Estimasi ukuran pasar (TAM/SAM/SOM), dinamika permintaan, serta penyusunan brief studi riset pasar",
    features: [
      { title: "Market Sizing Calculator", to: "/research-foundations-and-reference-frameworks?module=market-research&tab=market-sizing-calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Market Demand Analytics", to: "/research-foundations-and-reference-frameworks?module=market-research&tab=market-demand-analytics", icon: LineChart, componentCategory: "Analytics" },
      { title: "Market Study Brief", to: "/research-foundations-and-reference-frameworks?module=market-research&tab=market-study-brief-template", icon: BookOpen, componentCategory: "Templates" },
    ],
  },
  {
    id: "res-industry-research",
    title: "Industry Research",
    to: "/research-foundations-and-reference-frameworks?module=industry-research",
    icon: Building2,
    categoryLabel: "Markets",
    desc: "Pemetaan struktur sektor industri, klasifikasi KBLI/NAICS, dinamika rantai nilai sektor, dan lanskap regulasi",
    features: [
      { title: "Industry Profile Repository", to: "/research-foundations-and-reference-frameworks?module=industry-research&tab=industry-profile-repository", icon: NotebookText, componentCategory: "Records" },
      { title: "Industry Structure Analysis", to: "/research-foundations-and-reference-frameworks?module=industry-research&tab=industry-structure-analysis", icon: LineChart, componentCategory: "Analytics" },
      { title: "Industry Landscape Guide", to: "/research-foundations-and-reference-frameworks?module=industry-research&tab=industry-landscape-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "res-competitor-research",
    title: "Competitor Intelligence",
    to: "/research-foundations-and-reference-frameworks?module=competitor-research",
    icon: Target,
    categoryLabel: "Markets",
    desc: "Intelijen kompetitif, registri profil pesaing, pemetaan positioning penawaran, dan pemantauan pergerakan rival",
    features: [
      { title: "Competitor Registry", to: "/research-foundations-and-reference-frameworks?module=competitor-research&tab=competitor-registry", icon: NotebookText, componentCategory: "Records" },
      { title: "Competitive Positioning Matrix", to: "/research-foundations-and-reference-frameworks?module=competitor-research&tab=competitive-positioning-matrix", icon: Grid2X2, componentCategory: "Tools" },
      { title: "Competitor Watch Dashboard", to: "/research-foundations-and-reference-frameworks?module=competitor-research&tab=competitor-watch-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
    ],
  },
  {
    id: "res-customer-research",
    title: "Customer Intelligence",
    to: "/research-foundations-and-reference-frameworks?module=customer-research",
    icon: Users,
    categoryLabel: "Markets",
    desc: "Riset perilaku pembeli, penyusunan persona pelanggan, sintesis suara pelanggan (VoC), dan protokol wawancara",
    features: [
      { title: "Customer Persona Builder", to: "/research-foundations-and-reference-frameworks?module=customer-research&tab=customer-persona-builder", icon: Wrench, componentCategory: "Tools" },
      { title: "Customer Voice Analytics", to: "/research-foundations-and-reference-frameworks?module=customer-research&tab=voice-of-customer-analytics", icon: LineChart, componentCategory: "Analytics" },
      { title: "Customer Interview Guide", to: "/research-foundations-and-reference-frameworks?module=customer-research&tab=customer-interview-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "res-opportunity-research",
    title: "Opportunity Analysis",
    to: "/research-foundations-and-reference-frameworks?module=opportunity-research",
    icon: Sparkles,
    categoryLabel: "Markets",
    desc: "Identifikasi celah pasar yang belum terlayani, penilaian daya tarik peluang ekspansi, dan alur validasi peluang baru",
    features: [
      { title: "Market Whitespace Mapper", to: "/research-foundations-and-reference-frameworks?module=opportunity-research&tab=market-whitespace-mapper", icon: Compass, componentCategory: "Tools" },
      { title: "Opportunity Scoring Matrix", to: "/research-foundations-and-reference-frameworks?module=opportunity-research&tab=opportunity-scoring-matrix", icon: LineChart, componentCategory: "Analytics" },
      { title: "Opportunity Pipeline", to: "/research-foundations-and-reference-frameworks?module=opportunity-research&tab=opportunity-pipeline", icon: Workflow, componentCategory: "Workflows" },
    ],
  },

  // 2. Academic Research (5)
  {
    id: "res-research-design",
    title: "Research Design",
    to: "/research-manager",
    icon: Compass,
    categoryLabel: "Academia",
    desc: "Perumusan pertanyaan riset, kerangka konseptual, hipotesis, manajemen bukti ilmiah, serta template proposal penelitian",
    features: [
      { title: "Research Manager", to: "/research-manager", icon: Compass, componentCategory: "Features" },
      { title: "Hypothesis Formulation Canvas", to: "/research-foundations-and-reference-frameworks?module=research-design&tab=hypothesis-formulation-canvas", icon: Wrench, componentCategory: "Tools" },
      { title: "Research Proposal Template", to: "/research-foundations-and-reference-frameworks?module=research-design&tab=research-proposal-template", icon: BookOpen, componentCategory: "Templates" },
    ],
  },
  {
    id: "res-research-methodology",
    title: "Research Methods",
    to: "/research-foundations-and-reference-frameworks?module=research-methodology",
    icon: Microscope,
    categoryLabel: "Academia",
    desc: "Pemilihan metode kualitatif, kuantitatif, atau mixed-methods, kalkulasi ukuran sampel, dan uji validitas instrumen",
    features: [
      { title: "Sampling Size Calculator", to: "/research-foundations-and-reference-frameworks?module=research-methodology&tab=sampling-size-calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Methodology Selection Guide", to: "/research-foundations-and-reference-frameworks?module=research-methodology&tab=methodology-selection-guide", icon: BookOpen, componentCategory: "Guides" },
      { title: "Instrument Validation Checklist", to: "/research-foundations-and-reference-frameworks?module=research-methodology&tab=instrument-validation-checklist", icon: Workflow, componentCategory: "Tools" },
    ],
  },
  {
    id: "res-literature-review",
    title: "Literature Review",
    to: "/notes",
    icon: BookOpen,
    categoryLabel: "Academia",
    desc: "Penyaringan studi terdahulu secara sistematis, catatan riset terstruktur, pemetaan research gap, dan sintesis tematik",
    features: [
      { title: "Research Notes", to: "/notes", icon: NotebookText, componentCategory: "Records" },
      { title: "Literature Synthesis Matrix", to: "/research-foundations-and-reference-frameworks?module=literature-review&tab=literature-synthesis-matrix", icon: Grid2X2, componentCategory: "Tools" },
      { title: "Systematic Review Workflow", to: "/research-foundations-and-reference-frameworks?module=literature-review&tab=systematic-review-workflow", icon: Workflow, componentCategory: "Workflows" },
    ],
  },
  {
    id: "res-academic-writing",
    title: "Academic Writing",
    to: "/research-foundations-and-reference-frameworks?module=academic-writing",
    icon: PenTool,
    categoryLabel: "Academia",
    desc: "Penyusunan struktur naskah ilmiah IMRaD, alur argumentasi akademik, serta pedoman gaya selingkung dan sitasi",
    features: [
      { title: "Academic Manuscript Template", to: "/research-foundations-and-reference-frameworks?module=academic-writing&tab=academic-manuscript-template", icon: BookOpen, componentCategory: "Templates" },
      { title: "Citation Style Guide", to: "/research-foundations-and-reference-frameworks?module=academic-writing&tab=academic-style-citation-guide", icon: Compass, componentCategory: "Guides" },
      { title: "Argument Outline Builder", to: "/research-foundations-and-reference-frameworks?module=academic-writing&tab=argument-outline-builder", icon: PenTool, componentCategory: "Tools" },
    ],
  },
  {
    id: "res-publication-research",
    title: "Publication Resources",
    to: "/research-foundations-and-reference-frameworks?module=publication-research",
    icon: Send,
    categoryLabel: "Academia",
    desc: "Pemetaan jurnal ilmiah sasaran, pelacakan proses submisi peer-review, serta panduan etika publikasi akademik",
    features: [
      { title: "Target Journal Directory", to: "/research-foundations-and-reference-frameworks?module=publication-research&tab=target-journal-directory", icon: NotebookText, componentCategory: "Records" },
      { title: "Peer-Review Submission Workflow", to: "/research-foundations-and-reference-frameworks?module=publication-research&tab=peer-review-submission-workflow", icon: Workflow, componentCategory: "Workflows" },
      { title: "Publication Ethics Guide", to: "/research-foundations-and-reference-frameworks?module=publication-research&tab=publication-ethics-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },

  // 3. Business Intelligence (4)
  {
    id: "res-data-intelligence",
    title: "Data Intelligence",
    to: "/research-foundations-and-reference-frameworks?module=data-intelligence",
    icon: Database,
    categoryLabel: "Intelligence",
    desc: "Katalog sumber data terverifikasi, otomasi pipeline agregasi data intelijen, dan pengaturan tata kelola indikator",
    features: [
      { title: "Data Source Catalog", to: "/research-foundations-and-reference-frameworks?module=data-intelligence&tab=data-source-catalog", icon: Database, componentCategory: "Records" },
      { title: "Intelligence Pipeline Automation", to: "/research-foundations-and-reference-frameworks?module=data-intelligence&tab=intelligence-pipeline-automation", icon: Workflow, componentCategory: "Automations" },
      { title: "Data Governance Settings", to: "/research-foundations-and-reference-frameworks?module=data-intelligence&tab=data-governance-settings", icon: Settings, componentCategory: "Settings" },
      { title: "Statistics Guide", to: "/kurasi/statistik", icon: LineChart, componentCategory: "Guides" },
    ],
  },
  {
    id: "res-business-insights",
    title: "Business Intelligence",
    to: "/research-foundations-and-reference-frameworks?module=business-insights",
    icon: Lightbulb,
    categoryLabel: "Intelligence",
    desc: "Dasbor ringkasan intelijen eksekutif, analisis korelasi lintas metrik, dan template penyajian brief insight bisnis",
    features: [
      { title: "Executive Insights Dashboard", to: "/research-foundations-and-reference-frameworks?module=business-insights&tab=executive-insights-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
      { title: "Cross-Metric Insight Analytics", to: "/research-foundations-and-reference-frameworks?module=business-insights&tab=cross-metric-insight-analytics", icon: LineChart, componentCategory: "Analytics" },
      { title: "Insight Brief Template", to: "/research-foundations-and-reference-frameworks?module=business-insights&tab=insight-brief-template", icon: BookOpen, componentCategory: "Templates" },
    ],
  },
  {
    id: "res-trend-analysis",
    title: "Trend Intelligence",
    to: "/research-foundations-and-reference-frameworks?module=trend-analysis",
    icon: LineChart,
    categoryLabel: "Intelligence",
    desc: "Pelacakan sinyal perubahan makro-mikro, analitik deret waktu untuk peramalan tren, dan otomasi peringatan ambang batas",
    features: [
      { title: "Trend Signal Tracker", to: "/research-foundations-and-reference-frameworks?module=trend-analysis&tab=trend-signal-tracker", icon: Search, componentCategory: "Dashboards" },
      { title: "Time-Series Forecast Analytics", to: "/research-foundations-and-reference-frameworks?module=trend-analysis&tab=time-series-forecast-analytics", icon: LineChart, componentCategory: "Analytics" },
      { title: "Trend Alert Automation", to: "/research-foundations-and-reference-frameworks?module=trend-analysis&tab=trend-alert-automation", icon: Bell, componentCategory: "Automations" },
    ],
  },
  {
    id: "res-benchmarking",
    title: "Benchmark Intelligence",
    to: "/research-foundations-and-reference-frameworks?module=benchmarking",
    icon: Scale,
    categoryLabel: "Intelligence",
    desc: "Komparasi rasio kinerja lintas entitas, matriks pembandingan parameter operasional, dan arsip dataset acuan industri",
    features: [
      { title: "Peer Benchmark Analytics", to: "/research-foundations-and-reference-frameworks?module=benchmarking&tab=peer-benchmark-analytics", icon: BarChart3, componentCategory: "Analytics" },
      { title: "Benchmarking Matrix Tool", to: "/research-foundations-and-reference-frameworks?module=benchmarking&tab=benchmarking-matrix-tool", icon: Grid2X2, componentCategory: "Tools" },
      { title: "Benchmark Dataset Records", to: "/research-foundations-and-reference-frameworks?module=benchmarking&tab=benchmark-dataset-records", icon: NotebookText, componentCategory: "Records" },
    ],
  },

  // 4. Consulting Research (4)
  {
    id: "res-client-research",
    title: "Client Intelligence",
    to: "/research-foundations-and-reference-frameworks?module=client-research",
    icon: UserSearch,
    categoryLabel: "Consulting",
    desc: "Dossier latar belakang perusahaan klien, alur discovery pra-penugasan, dan template ringkasan konteks awal klien",
    features: [
      { title: "Client Background Dossier", to: "/research-foundations-and-reference-frameworks?module=client-research&tab=client-background-dossier", icon: NotebookText, componentCategory: "Records" },
      { title: "Client Discovery Workflow", to: "/research-foundations-and-reference-frameworks?module=client-research&tab=client-discovery-workflow", icon: Workflow, componentCategory: "Workflows" },
      { title: "Engagement Brief Template", to: "/research-foundations-and-reference-frameworks?module=client-research&tab=engagement-brief-template", icon: BookOpen, componentCategory: "Templates" },
    ],
  },
  {
    id: "res-business-diagnosis",
    title: "Business Diagnostics",
    to: "/research-foundations-and-reference-frameworks?module=business-diagnosis",
    icon: Stethoscope,
    categoryLabel: "Consulting",
    desc: "Asesmen kesehatan organisasi lintas fungsi, pemetaan kematangan & hambatan bisnis, serta laporan temuan diagnosis",
    features: [
      { title: "Diagnostic Assessment Tool", to: "/research-foundations-and-reference-frameworks?module=business-diagnosis&tab=diagnostic-assessment-tool", icon: Stethoscope, componentCategory: "Tools" },
      { title: "Maturity Analytics", to: "/research-foundations-and-reference-frameworks?module=business-diagnosis&tab=bottleneck-maturity-analytics", icon: LineChart, componentCategory: "Analytics" },
      { title: "Diagnosis Report Template", to: "/research-foundations-and-reference-frameworks?module=business-diagnosis&tab=diagnosis-report-template", icon: BookOpen, componentCategory: "Templates" },
    ],
  },
  {
    id: "res-feasibility-analysis",
    title: "Feasibility Studies",
    to: "/research-foundations-and-reference-frameworks?module=feasibility-analysis",
    icon: Calculator,
    categoryLabel: "Consulting",
    desc: "Evaluasi kelayakan multi-aspek proyek (pasar, teknis, finansial, legal), uji sensitivitas asumsi, dan kerangka studi kelayakan",
    features: [
      { title: "Feasibility Scorecard", to: "/research-foundations-and-reference-frameworks?module=feasibility-analysis&tab=feasibility-scorecard", icon: Calculator, componentCategory: "Tools" },
      { title: "Scenario Analytics", to: "/research-foundations-and-reference-frameworks?module=feasibility-analysis&tab=sensitivity-scenario-analytics", icon: LineChart, componentCategory: "Analytics" },
      { title: "Feasibility Study Template", to: "/research-foundations-and-reference-frameworks?module=feasibility-analysis&tab=feasibility-study-template", icon: BookOpen, componentCategory: "Templates" },
    ],
  },
  {
    id: "res-strategic-research",
    title: "Strategic Research",
    to: "/research-foundations-and-reference-frameworks?module=strategic-research",
    icon: GitBranch,
    categoryLabel: "Consulting",
    desc: "Evaluasi opsi strategis berbasis bukti riset konsultasi, dasbor keterkaitan temuan, dan alur validasi rekomendasi",
    features: [
      { title: "Strategic Options Evaluator", to: "/research-foundations-and-reference-frameworks?module=strategic-research&tab=strategic-options-evaluator", icon: GitBranch, componentCategory: "Tools" },
      { title: "Strategic Evidence Dashboard", to: "/research-foundations-and-reference-frameworks?module=strategic-research&tab=strategic-evidence-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
      { title: "Advisory Recommendation Workflow", to: "/research-foundations-and-reference-frameworks?module=strategic-research&tab=advisory-recommendation-workflow", icon: Workflow, componentCategory: "Workflows" },
    ],
  },

  // 5. Knowledge and References (5)
  {
    id: "res-frameworks",
    title: "Business Frameworks",
    to: "/swot",
    icon: Layers,
    categoryLabel: "Knowledge",
    desc: "Katalog lengkap model strategi keputusan eksekutif: BCG Matrix, Porter 5 Forces, SWOT/TOWS, PESTEL, hingga Value Chain",
    features: [
      { title: "SWOT Analysis", to: "/swot", icon: Compass, componentCategory: "Analytics" },
      { title: "BCG Matrix", to: "/bcg", icon: PieChart, componentCategory: "Analytics" },
      { title: "Porter's Five Forces", to: "/porter", icon: ShieldAlert, componentCategory: "Analytics" },
      { title: "PESTEL Analysis", to: "/pestel", icon: Compass, componentCategory: "Analytics" },
    ],
  },
  {
    id: "res-kurasi",
    title: "Business Knowledge",
    to: "/kurasi",
    icon: BookOpen,
    categoryLabel: "Knowledge",
    desc: "Modul kurasi pengetahuan bisnis 10 chapter: Ekonomi, Statistik, Manajemen, Komunikasi, Logistik, Akuntansi, Asuransi, Investasi",
    features: [
      { title: "Economics Guide", to: "/kurasi/ekonomi", icon: Coins, componentCategory: "Guides" },
      { title: "Management Guide", to: "/kurasi/manajemen", icon: Briefcase, componentCategory: "Guides" },
      { title: "Communication Guide", to: "/kurasi/komunikasi", icon: MessagesSquare, componentCategory: "Guides" },
    ],
  },
  {
    id: "res-wiki",
    title: "Knowledge Management",
    to: "/wiki",
    icon: FileCheck,
    categoryLabel: "Knowledge",
    desc: "Repositori Standard Operating Procedure (SOP), dokumentasi pangkalan pengetahuan korporat, dan rujukan Incoterms",
    features: [
      { title: "Internal Wiki", to: "/wiki", icon: BookOpen, componentCategory: "Guides" },
      { title: "Knowledge Base", to: "/knowledge-base", icon: NotebookText, componentCategory: "Records" },
      { title: "Incoterms Guide", to: "/incoterms", icon: Compass, componentCategory: "Guides" },
    ],
  },
  {
    id: "res-reading",
    title: "Reading Resources",
    to: "/reading",
    icon: Book,
    categoryLabel: "Knowledge",
    desc: "Daftar bacaan terarah literatur ilmiah, buku teks bisnis, jurnal manajemen, dan ringkasan bacaan",
    features: [
      { title: "Reading List", to: "/reading", icon: Book, componentCategory: "Records" },
      { title: "Bookmarks", to: "/bookmarks", icon: Bookmark, componentCategory: "Records" },
    ],
  },
  {
    id: "res-reference-library",
    title: "Reference Resources",
    to: "/web-clipper",
    icon: Library,
    categoryLabel: "Knowledge",
    desc: "Pustaka rujukan eksternal, pengumpulan artikel web clipper, registri bibliografi sumber primer, dan pedoman kurasi referensi",
    features: [
      { title: "Web Clipper", to: "/web-clipper", icon: Bookmark, componentCategory: "Tools" },
      { title: "Citation Registry", to: "/research-foundations-and-reference-frameworks?module=reference-library&tab=citation-source-registry", icon: NotebookText, componentCategory: "Records" },
      { title: "Reference Curation Guide", to: "/research-foundations-and-reference-frameworks?module=reference-library&tab=reference-curation-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
];

const SHARIA_MODULES: WorkspaceModuleItem[] = [
  // 1. Islamic Principles and Ethics (2)
  {
    id: "sh-principles-ethics",
    title: "Islamic Principles",
    to: "/islamic-principles-and-sharia-values?module=islamic-principles-and-ethics",
    icon: Compass,
    categoryLabel: "Principles",
    desc: "Referensi edukatif prinsip dasar syariah, kaidah muamalah, dan kerangka Maqasid al-Sharia sebagai rujukan nilai",
    features: [
      { title: "Islamic Principles Library", to: "/islamic-principles-and-sharia-values?module=islamic-principles-and-ethics&tab=library", icon: BookOpen, componentCategory: "Guides" },
      { title: "Maqasid al-Sharia Framework", to: "/islamic-principles-and-sharia-values?module=islamic-principles-and-ethics&tab=maqasid", icon: Compass, componentCategory: "Guides" },
    ],
  },
  {
    id: "sh-business-ethics",
    title: "Business Ethics",
    to: "/islamic-principles-and-sharia-values?module=islamic-business-ethics",
    icon: Briefcase,
    categoryLabel: "Principles",
    desc: "Panduan etika bisnis Islami (amanah, keadilan, transparansi transaksi) dan instrumen refleksi penilaian keputusan etis usaha",
    features: [
      { title: "Islamic Ethics Guide", to: "/islamic-principles-and-sharia-values?module=islamic-business-ethics&tab=ethics-guide", icon: BookOpen, componentCategory: "Guides" },
      { title: "Ethical Decision Assessment", to: "/islamic-principles-and-sharia-values?module=islamic-business-ethics&tab=assessment", icon: Scale, componentCategory: "Analytics" },
    ],
  },

  // 2. Islamic Social Finance (3)
  {
    id: "sh-tabarru",
    title: "Tabarru' Hibah",
    to: "/syariah/akad?app=tabarru",
    icon: HeartHandshake,
    categoryLabel: "Finance",
    desc: "Pengelolaan akad tabarru', hibah keluarga, catatan infaq/sedekah, pintasan modul Qardh Hasan, dan registrasi kontribusi sosial",
    features: [
      { title: "Tabarru' Contract", to: "/syariah/akad?app=tabarru", icon: HeartHandshake, componentCategory: "Templates" },
      { title: "Hibah Contract", to: "/syariah/akad?app=hibah", icon: Gift, componentCategory: "Templates" },
      { title: "Social Contribution Register", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=social-contributions", icon: FileCheck, componentCategory: "Records" },
    ],
  },
  {
    id: "sh-qardh",
    title: "Qardh Hasan",
    to: "/syariah/akad?app=qardh",
    icon: Coins,
    categoryLabel: "Finance",
    desc: "Sistem pinjaman kebajikan tanpa bunga dengan buku catatan qardh, jadwal pengembalian pokok, dan panduan keringanan utang",
    features: [
      { title: "Qardh Hasan", to: "/syariah/akad?app=qardh", icon: CalendarDays, componentCategory: "Workflows" },
    ],
  },
  {
    id: "sh-wakaf",
    title: "Waqf Management",
    to: "/syariah/akad?app=wakaf",
    icon: Building2,
    categoryLabel: "Finance",
    desc: "Tata kelola wakaf tunai, registri aset wakaf, pelaporan nazhir profesional, serta analitik dampak manfaat wakaf produktif",
    features: [
      { title: "Cash Waqf", to: "/syariah/akad?app=wakaf", icon: Coins, componentCategory: "Features" },
      { title: "Waqf Impact Analytics", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=waqf-impact", icon: BarChart3, componentCategory: "Analytics" },
    ],
  },

  // 3. Islamic Commercial Contracts (5)
  {
    id: "sh-mudharabah",
    title: "Mudharabah Sharing",
    to: "/syariah/akad?app=mudharabah",
    icon: TrendingUp,
    categoryLabel: "Contracts",
    desc: "Kemitraan bagi hasil pemodal dan pengelola dengan kalkulator nisbah, akad, audit laba-rugi, dan catatan distribusi",
    features: [
      { title: "Mudharabah Calculator", to: "/syariah/akad?app=mudharabah", icon: Calculator, componentCategory: "Tools" },
      { title: "Profit-Sharing Distribution Record", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=mudharabah-distribution", icon: Receipt, componentCategory: "Records" },
    ],
  },
  {
    id: "sh-musyarakah",
    title: "Musharakah Capital",
    to: "/syariah/akad?app=musyarakah",
    icon: Users,
    categoryLabel: "Contracts",
    desc: "Penyertaan modal bersama (syirkah), skema musyarakah mutanaqisah, kontrak syirkah, kepemilikan modal, dan pelacak modal mitra",
    features: [
      { title: "Musharakah Calculator", to: "/syariah/akad?app=musyarakah", icon: Users, componentCategory: "Tools" },
      { title: "Partnership Capital Tracker", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=musharakah-capital", icon: Banknote, componentCategory: "Records" },
    ],
  },
  {
    id: "sh-murabahah",
    title: "Murabaha Sale",
    to: "/syariah/akad?app=murabahah",
    icon: Receipt,
    categoryLabel: "Contracts",
    desc: "Jual beli dengan penetapan margin keuntungan, tenor cicilan, dan verifikasi kepemilikan aset sebelum penjualan",
    features: [
      { title: "Murabaha Margin Calculator", to: "/syariah/akad?app=murabahah", icon: Calculator, componentCategory: "Tools" },
    ],
  },
  {
    id: "sh-ijarah",
    title: "Ijarah Lease",
    to: "/syariah/akad?app=ijarah",
    icon: FileCheck,
    categoryLabel: "Contracts",
    desc: "Penyewaan aset manfaat, kalkulator sewa beli kepemilikan bertahap (IMBT), dan panduan tanggung jawab pemilik aset",
    features: [
      { title: "Ijarah Calculator", to: "/syariah/akad?app=ijarah", icon: Calculator, componentCategory: "Tools" },
    ],
  },
  {
    id: "sh-salam-istisna",
    title: "Salam Istisna",
    to: "/syariah/akad?app=istishna",
    icon: Package,
    categoryLabel: "Contracts",
    desc: "Akad pembiayaan pesanan manufaktur bertahap, jual beli komoditas di muka, dan panduan standar spesifikasi objek",
    features: [
      { title: "Istishna Contract", to: "/syariah/akad?app=istishna", icon: Workflow, componentCategory: "Workflows" },
      { title: "Salam Commodity Contract", to: "/syariah/akad?app=salam", icon: FileCheck, componentCategory: "Templates" },
    ],
  },

  // 4. Islamic Protection and Deposits (2)
  {
    id: "sh-takaful",
    title: "Takaful Insurance",
    to: "/syariah/akad?app=takaful",
    icon: ShieldCheck,
    categoryLabel: "Protection",
    desc: "Proteksi tolong-menolong berbasis dana tabarru' bersama, kalkulasi surplus underwriting, klaim ta'awun, dan pelacak kontribusi",
    features: [
      { title: "Takaful Pool", to: "/syariah/akad?app=takaful", icon: Calculator, componentCategory: "Tools" },
      { title: "Takaful Contribution Tracker", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=takaful-contributions", icon: Wallet, componentCategory: "Records" },
    ],
  },
  {
    id: "sh-wadiah",
    title: "Wadiah Custody",
    to: "/syariah/akad?app=wadiah",
    icon: Shield,
    categoryLabel: "Protection",
    desc: "Penyimpanan dana dan titipan murni (Wadiah Yad Dhamanah & Amanah) tanpa bunga dengan transparansi keutuhan titipan",
    features: [
      { title: "Wadiah Contract", to: "/syariah/akad?app=wadiah", icon: Shield, componentCategory: "Features" },
    ],
  },

  // 5. Zakat and Wealth Purification (3)
  {
    id: "sh-zakat-maal",
    title: "Wealth Zakat",
    to: "/zakat?app=maal",
    icon: Coins,
    categoryLabel: "Zakat",
    desc: "Pelacak nisab emas 85 gram, kalender haul 354 hari hijriyah, zakat saham & reksa dana, serta panduan klasifikasi aset zakat",
    features: [
      { title: "Zakat Maal Calculator", to: "/zakat?app=maal", icon: Coins, componentCategory: "Tools" },
      { title: "Wealth Classification Guide", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=zakat-classification", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "sh-zakat-profesi",
    title: "Income Zakat",
    to: "/zakat?app=profesi",
    icon: Wallet,
    categoryLabel: "Zakat",
    desc: "Kalkulasi zakat 2.5% dari pendapatan bersih bulanan, pengurang biaya pokok, dan histori penyaluran LAZ resmi",
    features: [
      { title: "Income Zakat Calculator", to: "/zakat?app=penghasilan", icon: Calculator, componentCategory: "Tools" },
    ],
  },
  {
    id: "sh-zakat-fitrah",
    title: "Zakat Fitr",
    to: "/zakat?app=fitrah",
    icon: Scale,
    categoryLabel: "Zakat",
    desc: "Kalkulator konversi sha' beras / rupiah untuk zakat fitrah, penghitungan fidyah harian, dan panduan penebus kaffarah",
    features: [
      { title: "Zakat Fitrah Calculator", to: "/zakat?app=fitrah", icon: Scale, componentCategory: "Tools" },
    ],
  },

  // 6. Sharia Investment (1)
  {
    id: "sh-saham",
    title: "Sharia Investments",
    to: "/100-komoditas?tab=syariah",
    icon: ShieldCheck,
    categoryLabel: "Investment",
    desc: "Indikator penapisan parameter OJK/DES (rasio utang berbasis bunga <45% & pendapatan non-halal <10%) serta riwayat skrining",
    features: [
      { title: "Sharia Securities List", to: "/100-komoditas?tab=syariah", icon: Package, componentCategory: "Records" },
      { title: "Sharia Screening History", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=screening-history", icon: FileCheck, componentCategory: "Records" },
    ],
  },

  // 7. Sharia Governance and Compliance (4)
  {
    id: "sh-audit-riba",
    title: "Riba Compliance",
    to: "/syariah/terlarang?app=riba",
    icon: ShieldAlert,
    categoryLabel: "Governance",
    desc: "Identifikasi indikator riba akad, kalkulator cleansing dana bunga konvensional, rujukan Fatwa DSN-MUI, dan asesmen eksposur riba",
    features: [
      { title: "Riba Identification", to: "/syariah/terlarang?app=riba", icon: ShieldAlert, componentCategory: "Analytics" },
      { title: "Riba Exposure Assessment", to: "/islamic-principles-and-sharia-values?module=sharia-records&tab=riba-exposure", icon: BarChart3, componentCategory: "Analytics" },
    ],
  },
  {
    id: "sh-audit-gharar",
    title: "Gharar Compliance",
    to: "/syariah/terlarang?app=gharar",
    icon: Scale,
    categoryLabel: "Governance",
    desc: "Pemeriksaan kejelasan objek (gharar), deteksi unsur spekulasi maysir, dan rujukan standar syariah AAOIFI",
    features: [
      { title: "Gharar Audit", to: "/syariah/terlarang?app=gharar", icon: ShieldCheck, componentCategory: "Analytics" },
      { title: "Maysir Detection", to: "/syariah/terlarang?app=maysir", icon: ShieldAlert, componentCategory: "Analytics" },
    ],
  },
  {
    id: "sh-governance-audit",
    title: "Sharia Governance",
    to: "/islamic-principles-and-sharia-values?module=sharia-governance-and-audit",
    icon: Landmark,
    categoryLabel: "Governance",
    desc: "Pemantauan tata kelola syariah, alur kerja audit kepatuhan internal, registri kepatuhan, dan penilaian risiko syariah",
    features: [
      { title: "Sharia Governance Dashboard", to: "/islamic-principles-and-sharia-values?module=sharia-governance-and-audit&tab=dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
      { title: "Sharia Audit Workflow", to: "/islamic-principles-and-sharia-values?module=sharia-governance-and-audit&tab=audit-workflow", icon: Workflow, componentCategory: "Workflows" },
      { title: "Sharia Compliance Register", to: "/islamic-principles-and-sharia-values?module=sharia-governance-and-audit&tab=compliance-register", icon: FileCheck, componentCategory: "Records" },
      { title: "Sharia Risk Assessment", to: "/islamic-principles-and-sharia-values?module=sharia-governance-and-audit&tab=risk-assessment", icon: BarChart3, componentCategory: "Analytics" },
    ],
  },
  {
    id: "sh-standards-fatwa",
    title: "Sharia Standards",
    to: "/islamic-principles-and-sharia-values?module=sharia-standards-and-fatwa",
    icon: ScrollText,
    categoryLabel: "Governance",
    desc: "Direktori standar syariah dan pustaka fatwa yang merujuk otoritas penerbit, tanggal terbit, dan status keberlakuan",
    features: [
      { title: "Fatwa Ruling Library", to: "/islamic-principles-and-sharia-values?module=sharia-standards-and-fatwa&tab=fatwa-library", icon: Library, componentCategory: "Records" },
      { title: "Sharia Standards Directory", to: "/islamic-principles-and-sharia-values?module=sharia-standards-and-fatwa&tab=standards-directory", icon: Book, componentCategory: "Records" },
      { title: "Fatwa Reference Lookup", to: "/islamic-principles-and-sharia-values?module=sharia-standards-and-fatwa&tab=fatwa-lookup", icon: Search, componentCategory: "Tools" },
      { title: "Standards Update Alerts", to: "/islamic-principles-and-sharia-values?module=sharia-standards-and-fatwa&tab=update-alerts", icon: Bell, componentCategory: "Automations" },
    ],
  },
];

const PERSONAL_MODULES: WorkspaceModuleItem[] = [
  // 1. Personal Growth (3)
  {
    id: "per-personal-development",
    title: "Personal Development",
    to: "/habit-tracker",
    icon: Flame,
    categoryLabel: "Development",
    desc: "Pembangunan kebiasaan positif harian, pelacakan konsistensi streak rutinitas, dan penguatan disiplin diri",
    features: [
      { title: "Habit Tracker", to: "/habit-tracker", icon: Flame, componentCategory: "Workflows" },
      { title: "Personal Growth Matrix", to: "/personal-life-management?module=life-planning-suite&tab=personal-growth-matrix", icon: Grid2X2, componentCategory: "Tools" },
      { title: "Personal Habits Guide", to: "/personal-life-management?module=life-planning-suite&tab=personal-habits-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "per-goal-life-planning",
    title: "Life Planning",
    to: "/personal/life-planner",
    icon: Target,
    categoryLabel: "Development",
    desc: "Perumusan visi hidup jangka panjang, penetapan target pribadi per kuartal, dan evaluasi keselarasan pencapaian hidup",
    features: [
      { title: "Life Planner", to: "/personal/life-planner", icon: Target, componentCategory: "Dashboards" },
      { title: "Annual Life Blueprint", to: "/personal-life-management?module=life-planning-suite&tab=annual-life-blueprint", icon: BookOpen, componentCategory: "Templates" },
      { title: "Milestone Alignment Analytics", to: "/personal-life-management?module=life-planning-suite&tab=milestone-alignment-analytics", icon: LineChart, componentCategory: "Analytics" },
    ],
  },
  {
    id: "per-personal-productivity",
    title: "Personal Productivity",
    to: "/proyek-personal",
    icon: FolderKanban,
    categoryLabel: "Development",
    desc: "Pengelolaan inisiatif proyek mandiri di luar pekerjaan kantor, alokasi fokus waktu individu, dan ringkasan capaian pribadi",
    features: [
      { title: "Daily Focus Planner", to: "/personal-life-management?module=life-planning-suite&tab=daily-focus-planner", icon: Clock, componentCategory: "Tools" },
      { title: "Personal Output Dashboard", to: "/personal-life-management?module=life-planning-suite&tab=personal-output-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
    ],
  },

  // 2. Health and Wellbeing (4)
  {
    id: "per-health-fit",
    title: "Health Management",
    to: "/health?tab=workouts",
    icon: Dumbbell,
    categoryLabel: "Wellness",
    desc: "Log aktivitas olahraga fisik, kualitas tidur malam, komposisi metrik tubuh, dan hidrasi air minum",
    features: [
      { title: "Workout Tracker", to: "/health?tab=workouts", icon: Dumbbell, componentCategory: "Features" },
      { title: "Sleep Tracker", to: "/health?tab=sleep", icon: Clock, componentCategory: "Analytics" },
      { title: "Body Metrics", to: "/health?tab=body-metrics", icon: Activity, componentCategory: "Dashboards" },
      { title: "Water Tracker", to: "/health?tab=water", icon: Flame, componentCategory: "Tools" },
    ],
  },
  {
    id: "per-health-rec",
    title: "Health Records",
    to: "/health",
    icon: HeartPulse,
    categoryLabel: "Wellness",
    desc: "Rekam medis klinis pribadi, riwayat pemeriksaan dokter, tanda vital tubuh, dan pengingat jadwal minum obat",
    features: [
      { title: "Health Overview", to: "/health", icon: HeartPulse, componentCategory: "Dashboards" },
      { title: "Medical Records", to: "/health?tab=medical-records", icon: FileCheck, componentCategory: "Records" },
      { title: "Vital Signs", to: "/health?tab=vitals", icon: Activity, componentCategory: "Analytics" },
    ],
  },
  {
    id: "per-mental-wellbeing",
    title: "Mental Wellbeing",
    to: "/personal-life-management?module=mental-wellbeing",
    icon: Brain,
    categoryLabel: "Wellness",
    desc: "Pemantauan tingkat stres harian, rutinitas latihan pernapasan untuk regulasi emosi, dan analisis ketahanan mental pribadi",
    features: [
      { title: "Stress Check-In", to: "/personal-life-management?module=mental-wellbeing&tab=stress-checkin", icon: Brain, componentCategory: "Tools" },
      { title: "Mindfulness Routine", to: "/personal-life-management?module=mental-wellbeing&tab=mindfulness", icon: Workflow, componentCategory: "Workflows" },
      { title: "Emotional Wellbeing Trends", to: "/personal-life-management?module=mental-wellbeing&tab=wellbeing-trends", icon: LineChart, componentCategory: "Analytics" },
    ],
  },
  {
    id: "per-nutrition-self-care",
    title: "Personal Wellness",
    to: "/health?tab=skincare",
    icon: Sparkles,
    categoryLabel: "Wellness",
    desc: "Pengelolaan rutinitas perawatan kulit pagi-malam, catatan asupan nutrisi pribadi, dan panduan kebiasaan merawat diri harian",
    features: [
      { title: "Skincare Tracker", to: "/health?tab=skincare", icon: Sparkles, componentCategory: "Workflows" },
      { title: "Personal Nutrition Log", to: "/personal-life-management?module=nutrition-and-self-care&tab=nutrition-log", icon: NotebookText, componentCategory: "Records" },
      { title: "Self-Care Routine Guide", to: "/personal-life-management?module=nutrition-and-self-care&tab=self-care-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },

  // 3. Reflection and Mindfulness (2)
  {
    id: "per-journal",
    title: "Personal Reflection",
    to: "/journal",
    icon: BookOpen,
    categoryLabel: "Reflection",
    desc: "Ruang refleksi privat harian, catatan rasa syukur berkala, dan pemetaan suasana hati (mood tracker)",
    features: [
      { title: "Daily Journal", to: "/journal", icon: BookOpen, componentCategory: "Records" },
      { title: "Gratitude Journal", to: "/journal?tab=gratitude", icon: Heart, componentCategory: "Records" },
      { title: "Mood Tracker", to: "/journal?tab=mood", icon: Activity, componentCategory: "Analytics" },
    ],
  },
  {
    id: "per-life-reflection",
    title: "Life Reflection",
    to: "/personal-life-management?module=life-reflection",
    icon: Compass,
    categoryLabel: "Reflection",
    desc: "Evaluasi berkala kualitas hidup mingguan dan tahunan, kompas nilai inti pribadi, serta arsip pelajaran bermakna kehidupan",
    features: [
      { title: "Periodic Review Template", to: "/personal-life-management?module=life-reflection&tab=periodic-review", icon: BookOpen, componentCategory: "Templates" },
      { title: "Values Compass", to: "/personal-life-management?module=life-reflection&tab=values-compass", icon: Compass, componentCategory: "Tools" },
      { title: "Life Lessons Archive", to: "/personal-life-management?module=life-reflection&tab=life-lessons", icon: NotebookText, componentCategory: "Records" },
    ],
  },

  // 4. Personal Administration (3)
  {
    id: "per-personal-documents",
    title: "Personal Documents",
    to: "/personal-life-management?module=personal-documents",
    icon: FileCheck,
    categoryLabel: "Administration",
    desc: "Registri berkas identitas diri pribadi (KTP, paspor, SIM, ijazah), pengingat masa berlaku dokumen, dan panduan administrasi individu",
    features: [
      { title: "ID Certificate Registry", to: "/personal-life-management?module=personal-documents&tab=id-registry", icon: FileCheck, componentCategory: "Records" },
      { title: "Document Renewal Reminder", to: "/personal-life-management?module=personal-documents&tab=renewal-reminder", icon: Bell, componentCategory: "Automations" },
      { title: "Admin Checklist Guide", to: "/personal-life-management?module=personal-documents&tab=admin-checklist", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "per-personal-scheduling",
    title: "Personal Scheduling",
    to: "/personal-life-management?module=personal-scheduling",
    icon: CalendarDays,
    categoryLabel: "Administration",
    desc: "Pengaturan kalender dan komitmen agenda pribadi, pola blok waktu harian individu, serta pengingat otomatis janji pribadi",
    features: [
      { title: "Personal Schedule", to: "/personal-life-management?module=personal-scheduling&tab=personal-schedule", icon: CalendarDays, componentCategory: "Workflows" },
      { title: "Time Blocking Template", to: "/personal-life-management?module=personal-scheduling&tab=time-blocking", icon: Clock, componentCategory: "Templates" },
      { title: "Personal Appointment Reminder", to: "/personal-life-management?module=personal-scheduling&tab=appointment-reminder", icon: Bell, componentCategory: "Automations" },
    ],
  },
  {
    id: "per-personal-records",
    title: "Personal Records",
    to: "/personal-life-management?module=personal-records",
    icon: NotebookText,
    categoryLabel: "Administration",
    desc: "Arsip catatan penting riwayat pribadi, kartu informasi medis darurat individu, dan pengaturan retensi catatan personal",
    features: [
      { title: "Milestone Log", to: "/personal-life-management?module=personal-records&tab=milestone-log", icon: NotebookText, componentCategory: "Records" },
      { title: "Emergency Medical Card", to: "/personal-life-management?module=personal-records&tab=medical-card", icon: HeartPulse, componentCategory: "Templates" },
      { title: "Personal Archive Settings", to: "/personal-life-management?module=personal-records&tab=archive-settings", icon: Settings, componentCategory: "Settings" },
    ],
  },

  // 5. Personal Finance (3)
  {
    id: "per-personal-budgeting",
    title: "Personal Finance",
    to: "/personal-life-management?module=personal-budgeting",
    icon: Wallet,
    categoryLabel: "Finance",
    desc: "Perencanaan anggaran bulanan kebutuhan pribadi sehari-hari, batas belanja per pos pengeluaran, dan evaluasi varian anggaran individu",
    features: [
      { title: "Personal Budget Plan", to: "/personal-life-management?module=personal-budgeting&tab=budget-plan", icon: Wallet, componentCategory: "Templates" },
      { title: "Personal Spending Limits", to: "/personal-life-management?module=personal-budgeting&tab=spending-limits", icon: Settings, componentCategory: "Settings" },
      { title: "Budget Variance Analytics", to: "/personal-life-management?module=personal-budgeting&tab=budget-variance", icon: LineChart, componentCategory: "Analytics" },
    ],
  },
  {
    id: "per-income-expense-tracking",
    title: "Cash Flow",
    to: "/personal-life-management?module=income-and-expense-tracking",
    icon: Receipt,
    categoryLabel: "Finance",
    desc: "Buku kas harian pribadi untuk mencatat pemasukan dan pengeluaran rutin sehari-hari beserta ringkasan arus kas harian individu",
    features: [
      { title: "Daily Expense Ledger", to: "/personal-life-management?module=income-and-expense-tracking&tab=expense-ledger", icon: Receipt, componentCategory: "Records" },
      { title: "Personal Income Log", to: "/personal-life-management?module=income-and-expense-tracking&tab=income-log", icon: NotebookText, componentCategory: "Records" },
      { title: "Daily Cashflow Overview", to: "/personal-life-management?module=income-and-expense-tracking&tab=cashflow-overview", icon: LayoutGrid, componentCategory: "Dashboards" },
    ],
  },
  {
    id: "per-savings-financial-goals",
    title: "Financial Goals",
    to: "/personal/wishlist",
    icon: PiggyBank,
    categoryLabel: "Finance",
    desc: "Pengelolaan daftar wishlist barang atau pengalaman pribadi, kalkulator tabungan target personal, dan pemantauan progres menabung",
    features: [
      { title: "Savings Wishlist", to: "/personal/wishlist", icon: Gift, componentCategory: "Records" },
      { title: "Savings Target Calculator", to: "/personal-life-management?module=savings-and-financial-goals&tab=savings-calculator", icon: Calculator, componentCategory: "Tools" },
      { title: "Savings Goal Analytics", to: "/personal-life-management?module=savings-and-financial-goals&tab=savings-analytics", icon: LineChart, componentCategory: "Analytics" },
    ],
  },

  // 6. Learning and Knowledge (3)
  {
    id: "per-personal-learning",
    title: "Personal Learning",
    to: "/personal-life-management?module=personal-learning",
    icon: GraduationCap,
    categoryLabel: "Learning",
    desc: "Perencanaan belajar mandiri pribadi, pemantauan sesi studi personal, serta panduan teknik belajar efektif untuk pengembangan wawasan",
    features: [
      { title: "Study Plan Workflow", to: "/personal-life-management?module=personal-learning&tab=study-plan", icon: Workflow, componentCategory: "Workflows" },
      { title: "Study Session Dashboard", to: "/personal-life-management?module=personal-learning&tab=study-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
      { title: "Effective Self-Learning Guide", to: "/personal-life-management?module=personal-learning&tab=learning-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "per-skills-development",
    title: "Skills Development",
    to: "/personal-life-management?module=skills-development",
    icon: Award,
    categoryLabel: "Learning",
    desc: "Inventarisasi daftar keahlian pribadi, pemetaan latihan keterampilan baru yang sedang diasah, dan analitik penguasaan skill individu",
    features: [
      { title: "Personal Skill Inventory", to: "/personal-life-management?module=skills-development&tab=skill-inventory", icon: NotebookText, componentCategory: "Records" },
      { title: "Skill Gap Matrix", to: "/personal-life-management?module=skills-development&tab=skill-gap-matrix", icon: Wrench, componentCategory: "Tools" },
      { title: "Skill Mastery Analytics", to: "/personal-life-management?module=skills-development&tab=skill-analytics", icon: LineChart, componentCategory: "Analytics" },
    ],
  },
  {
    id: "per-reading-and-knowledge",
    title: "Knowledge Resources",
    to: "/personal-life-management?module=reading-and-knowledge",
    icon: Book,
    categoryLabel: "Learning",
    desc: "Log bacaan buku dan artikel pribadi untuk pengayaan wawasan, format ringkasan intisari bacaan personal, dan panduan kurasi bacaan",
    features: [
      { title: "Reading Log", to: "/personal-life-management?module=reading-and-knowledge&tab=reading-log", icon: Book, componentCategory: "Records" },
      { title: "Book Summary Template", to: "/personal-life-management?module=reading-and-knowledge&tab=book-summary", icon: NotebookText, componentCategory: "Templates" },
      { title: "Personal Reading Guide", to: "/personal-life-management?module=reading-and-knowledge&tab=reading-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },

  // 7. Lifestyle and Leisure (3)
  {
    id: "per-hobbies-and-interests",
    title: "Personal Interests",
    to: "/personal-life-management?module=hobbies-and-interests",
    icon: Heart,
    categoryLabel: "Lifestyle",
    desc: "Catatan sesi hobi dan eksplorasi minat pribadi, penjadwalan waktu luang berkualitas, serta panduan perlengkapan dan inspirasi hobi",
    features: [
      { title: "Hobby Activity Log", to: "/personal-life-management?module=hobbies-and-interests&tab=hobby-log", icon: NotebookText, componentCategory: "Records" },
      { title: "Hobby Interest Planner", to: "/personal-life-management?module=hobbies-and-interests&tab=hobby-planner", icon: Heart, componentCategory: "Workflows" },
      { title: "Hobby Gear Guide", to: "/personal-life-management?module=hobbies-and-interests&tab=hobby-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "per-travel-and-experiences",
    title: "Travel Experiences",
    to: "/personal-life-management?module=travel-and-experiences",
    icon: Compass,
    categoryLabel: "Lifestyle",
    desc: "Daftar destinasi dan pengalaman hidup impian pribadi, daftar periksa perlengkapan solo travel, dan dokumentasi kisah perjalanan pribadi",
    features: [
      { title: "Travel Wishlist", to: "/personal-life-management?module=travel-and-experiences&tab=travel-wishlist", icon: NotebookText, componentCategory: "Records" },
      { title: "Solo Packing Checklist", to: "/personal-life-management?module=travel-and-experiences&tab=packing-checklist", icon: Wrench, componentCategory: "Tools" },
      { title: "Experience Journal Workflow", to: "/personal-life-management?module=travel-and-experiences&tab=experience-journal", icon: Workflow, componentCategory: "Workflows" },
    ],
  },
  {
    id: "per-personal-inventory",
    title: "Personal Assets",
    to: "/personal-life-management?module=personal-inventory",
    icon: Package,
    categoryLabel: "Lifestyle",
    desc: "Inventarisasi barang kepemilikan individu (gadget, koleksi, aksesori), kurasi lemari kapsul pribadi, dan pengingat garansi barang pribadi",
    features: [
      { title: "Personal Belongings Registry", to: "/personal-life-management?module=personal-inventory&tab=belongings-registry", icon: Package, componentCategory: "Records" },
      { title: "Wardrobe Capsule Planner", to: "/personal-life-management?module=personal-inventory&tab=wardrobe-capsule", icon: Wrench, componentCategory: "Tools" },
      { title: "Warranty Service Reminder", to: "/personal-life-management?module=personal-inventory&tab=warranty-reminder", icon: Bell, componentCategory: "Automations" },
    ],
  },

  // 8. Digital Security and Utilities (3)
  {
    id: "per-personal-security",
    title: "Personal Security",
    to: "/passwords",
    icon: Key,
    categoryLabel: "Technology",
    desc: "Brankas manajemen kata sandi akun personal terenkripsi, daftar periksa audit keamanan akun & 2FA, dan panduan pengamanan kode pemulihan",
    features: [
      { title: "Password Vault", to: "/passwords", icon: Key, componentCategory: "Settings" },
      { title: "Security Audit Checklist", to: "/personal-life-management?module=personal-security&tab=security-audit", icon: ShieldCheck, componentCategory: "Tools" },
      { title: "Recovery Backup Guide", to: "/personal-life-management?module=personal-security&tab=recovery-guide", icon: BookOpen, componentCategory: "Guides" },
    ],
  },
  {
    id: "per-personal-utilities",
    title: "Personal Utilities",
    to: "/kalkulator",
    icon: Calculator,
    categoryLabel: "Technology",
    desc: "Kalkulator utilitas serbaguna untuk kebutuhan komputasi harian pribadi, konverter satuan & waktu cepat, dan preferensi alat bantu personal",
    features: [
      { title: "Utility Calculator", to: "/kalkulator", icon: Calculator, componentCategory: "Tools" },
      { title: "Personal Quick Converters", to: "/personal-life-management?module=personal-utilities&tab=quick-converters", icon: Wrench, componentCategory: "Tools" },
      { title: "Utility Shortcuts Preferences", to: "/personal-life-management?module=personal-utilities&tab=utility-shortcuts", icon: Settings, componentCategory: "Settings" },
    ],
  },
  {
    id: "per-digital-privacy",
    title: "Digital Privacy",
    to: "/personal-life-management?module=digital-privacy",
    icon: Lock,
    categoryLabel: "Technology",
    desc: "Alur audit privasi izin aplikasi dan akun digital, pembersihan jejak digital pribadi, serta panduan perlindungan data diri di internet",
    features: [
      { title: "Privacy Audit Workflow", to: "/personal-life-management?module=digital-privacy&tab=privacy-audit", icon: Workflow, componentCategory: "Workflows" },
      { title: "Digital Footprint Cleanup", to: "/personal-life-management?module=digital-privacy&tab=footprint-cleanup", icon: NotebookText, componentCategory: "Workflows" },
      { title: "Data Protection Guide", to: "/personal-life-management?module=digital-privacy&tab=data-protection-guide", icon: Lock, componentCategory: "Guides" },
    ],
  },

  // 9. Merged Household & Family Operations (from Household Planning and Family Records)
  {
    id: "fam-health-records",
    title: "Family Health",
    to: "/records/family-health",
    icon: HeartPulse,
    categoryLabel: "Wellness",
    desc: "Rekam medis terpusat anggota keluarga meliputi alergi, golongan darah, imunisasi, dan lini masa perawatan kesehatan",
    features: [
      { title: "Family Care Timeline", to: "/personal-life-management?module=family-health-records", icon: CalendarClock, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-property-records",
    title: "Property Records",
    to: "/personal-life-management?module=property-records",
    icon: Building2,
    categoryLabel: "Administration",
    desc: "Registri dokumen kepemilikan atau sewa tempat tinggal keluarga seperti SHM, IMB/PBG, PBB, dan akta kontrak hunian",
    features: [
      { title: "Property Document Register", to: "/personal-life-management?module=property-records", icon: FileCheck, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-family-documents",
    title: "Family Documents",
    to: "/personal-life-management?module=family-documents",
    icon: FileCheck,
    categoryLabel: "Administration",
    desc: "Brankas penyimpanan dokumen resmi keluarga bersama seperti Kartu Keluarga, akta kelahiran, akta nikah, dan polis keluarga",
    features: [
      { title: "Family Document Vault", to: "/personal-life-management?module=family-documents", icon: FileCheck, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-family-archives",
    title: "Family Archives",
    to: "/personal-life-management?module=family-archives",
    icon: Archive,
    categoryLabel: "Administration",
    desc: "Perpustakaan arsip kenangan keluarga, album dokumentasi momen penting, serta rekaman pencapaian rumah tangga",
    features: [
      { title: "Family Archive Library", to: "/personal-life-management?module=family-archives", icon: Archive, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-family-calendar",
    title: "Family Scheduling",
    to: "/personal-life-management?module=family-calendar",
    icon: CalendarRange,
    categoryLabel: "Administration",
    desc: "Kalender bersama keluarga untuk menyelaraskan agenda sekolah, acara keluarga besar, dan jadwal kebersamaan",
    features: [
      { title: "Shared Family Calendar", to: "/personal-life-management?module=family-calendar", icon: CalendarRange, componentCategory: "Workflows" },
    ],
  },
  {
    id: "fam-budget",
    title: "Household Finance",
    to: "/records/family-budget",
    icon: Wallet,
    categoryLabel: "Administration",
    desc: "Perencanaan anggaran bersama keluarga, alokasi pos belanja rumah tangga, dan pencatatan pengeluaran domestik",
    features: [
      { title: "Budget Planner", to: "/records/budget", icon: Receipt, componentCategory: "Tools" },
    ],
  },
  {
    id: "fam-bills-payments",
    title: "Financial Obligations",
    to: "/personal-life-management?module=bills-and-payments",
    icon: Receipt,
    categoryLabel: "Administration",
    desc: "Pengelolaan jadwal jatuh tempo tagihan listrik, air, internet, IPL lingkungan, serta pengingat pembayaran rutin",
    features: [
      { title: "Bill Payment Calendar", to: "/personal-life-management?module=bills-and-payments", icon: CalendarDays, componentCategory: "Automations" },
    ],
  },
  {
    id: "fam-household-management",
    title: "Household Management",
    to: "/personal-life-management?module=household-management",
    icon: Home,
    categoryLabel: "Lifestyle",
    desc: "Pusat koordinasi operasional harian rumah tangga: sinkronisasi tugas domestik, pemeliharaan, kebun, dan hewan peliharaan",
    features: [
      { title: "Household Inventory", to: "/personal/household-tracker", icon: Home, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-home-inventory",
    title: "Household Assets",
    to: "/personal-life-management?module=home-inventory",
    icon: Package,
    categoryLabel: "Lifestyle",
    desc: "Inventarisasi aset rumah tangga bersama seperti perabotan dan elektronik beserta pelacakan garansi dan kepemilikan",
    features: [
      { title: "Household Asset Register", to: "/personal-life-management?module=home-inventory", icon: Package, componentCategory: "Records" },
      { title: "Warranty Tracker", to: "/personal-life-management?module=home-inventory", icon: ShieldCheck, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-vehicles",
    title: "Vehicle Records",
    to: "/records/vehicles",
    icon: Car,
    categoryLabel: "Lifestyle",
    desc: "Registri identitas kendaraan keluarga beserta dokumen legalitas kepemilikan STNK, BPKB, dan masa pajak",
    features: [
    ],
  },
  {
    id: "fam-kitchen",
    title: "Kitchen Operations",
    to: "/recipes",
    icon: Utensils,
    categoryLabel: "Lifestyle",
    desc: "Pusat kegiatan dapur keluarga yang menghimpun koleksi resep masakan harian maupun resep warisan keluarga",
    features: [
      { title: "Recipe Collection", to: "/recipes", icon: BookOpen, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-meal-planning",
    title: "Food Planning",
    to: "/personal-life-management?module=meal-planning",
    icon: CalendarDays,
    categoryLabel: "Lifestyle",
    desc: "Perencanaan menu makan mingguan keluarga agar gizi seimbang terjaga dan persiapan bahan dapur terukur",
    features: [
      { title: "Weekly Meal Planner", to: "/personal-life-management?module=meal-planning", icon: Workflow, componentCategory: "Workflows" },
    ],
  },
  {
    id: "fam-food-grocery",
    title: "Food Supply",
    to: "/records/pantry",
    icon: ShoppingCart,
    categoryLabel: "Lifestyle",
    desc: "Inventarisasi stok bahan makanan di pantry dan kulkas, pelacakan kesegaran stok, serta daftar belanja kebutuhan dapur",
    features: [
      { title: "Pantry Inventory", to: "/records/pantry", icon: Utensils, componentCategory: "Records" },
      { title: "Grocery List", to: "/shopping", icon: ShoppingCart, componentCategory: "Records" },
      { title: "Food Stock Tracker", to: "/personal-life-management?module=food-and-grocery-inventory", icon: Package, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-garden-pet",
    title: "Home Environment",
    to: "/records/plants",
    icon: Sprout,
    categoryLabel: "Lifestyle",
    desc: "Pengelolaan kebun dan tanaman hias rumah, perawatan hewan peliharaan, vaksinasi, dan log harian",
    features: [
      { title: "Home Activity Log", to: "/personal-life-management?module=garden-and-pet-care", icon: NotebookText, componentCategory: "Records" },
    ],
  },
];

const PUBLIC_AFFAIRS_MODULES: WorkspaceModuleItem[] = [
  // 1. Community Affairs (3 Modul)
  {
    id: "pub-community",
    title: "Community Affairs",
    to: "/calendar",
    icon: Building,
    categoryLabel: "Community",
    desc: "Direktori warga, transparansi iuran kas komunitas, dan penerbitan surat pengantar sipil",
    features: [
    ],
  },
  {
    id: "pub-calendar",
    title: "Community Events",
    to: "/calendar",
    icon: CalendarDays,
    categoryLabel: "Community",
    desc: "Kalender agenda warga, jadwal musyawarah komunitas, dan arsip notulen pertemuan",
    features: [
      { title: "Event Calendar", to: "/calendar", icon: Clock, componentCategory: "Workflows" },
      { title: "Meeting Manager", to: "/meeting-manager", icon: BookOpen, componentCategory: "Workflows" },
    ],
  },
  {
    id: "pub-community-dev",
    title: "Community Development",
    to: "/policy-affairs-and-public-relations?module=community-development",
    icon: Sprout,
    categoryLabel: "Community",
    desc: "Pemetaan kebutuhan masyarakat dan evaluasi program pengembangan komunitas",
    features: [
      { title: "Community Needs Assessment", to: "/policy-affairs-and-public-relations?module=community-development&tab=community-needs-assessment", icon: BarChart3, componentCategory: "Analytics" },
    ],
  },

  // 2. Public Services (3 Modul)
  {
    id: "pub-services",
    title: "Public Services",
    to: "/policy-affairs-and-public-relations?module=civic-administration",
    icon: Compass,
    categoryLabel: "Services",
    desc: "Panduan layanan publik, syarat dokumen administrasi sipil, dan direktori kantor dinas",
    features: [
      { title: "Document Manager", to: "/documents", icon: FileCheck, componentCategory: "Records" },
      { title: "Contact Directory", to: "/contacts", icon: Users, componentCategory: "Records" },
    ],
  },
  {
    id: "pub-civic-admin",
    title: "Civic Administration",
    to: "/policy-affairs-and-public-relations?module=civic-administration",
    icon: FileCheck,
    categoryLabel: "Services",
    desc: "Pengelolaan kasus administrasi sipil dan alur dokumen pelayanan publik",
    features: [
      { title: "Civic Case Register", to: "/policy-affairs-and-public-relations?module=civic-administration&tab=civic-case-management", icon: Database, componentCategory: "Records" },
      { title: "Civic Document Workflow", to: "/policy-affairs-and-public-relations?module=civic-administration&tab=civic-document-workflow", icon: Workflow, componentCategory: "Workflows" },
    ],
  },
  {
    id: "pub-service-performance",
    title: "Service Performance",
    to: "/policy-affairs-and-public-relations?module=public-service-performance",
    icon: Gauge,
    categoryLabel: "Services",
    desc: "Dasbor pemantauan kualitas, ketepatan waktu, dan kinerja penyelenggaraan layanan publik",
    features: [
      { title: "Service Delivery Dashboard", to: "/policy-affairs-and-public-relations?module=public-service-performance&tab=service-delivery-dashboard", icon: LayoutGrid, componentCategory: "Dashboards" },
    ],
  },

  // 3. Policy and Governance (4 Modul)
  {
    id: "pub-compliance",
    title: "Regulatory Compliance",
    to: "/policy-affairs-and-public-relations?module=legislative-monitoring",
    icon: Scale,
    categoryLabel: "Governance",
    desc: "Pelacakan kepatuhan regulasi daerah/nasional, audit kepatuhan hukum, dan daftar regulasi",
    features: [
      { title: "Document Library", to: "/documents", icon: BookOpen, componentCategory: "Records" },
    ],
  },
  {
    id: "pub-policy-research",
    title: "Policy Research",
    to: "/policy-affairs-and-public-relations?module=policy-research",
    icon: Microscope,
    categoryLabel: "Governance",
    desc: "Ruang penelitian kebijakan publik serta pustaka bukti empiris dan kajian regulasi",
    features: [
      { title: "Policy Research Workspace", to: "/policy-affairs-and-public-relations?module=policy-research&tab=policy-research-workspace", icon: Microscope, componentCategory: "Features" },
      { title: "Evidence Library", to: "/policy-affairs-and-public-relations?module=policy-research&tab=evidence-research-library", icon: Library, componentCategory: "Records" },
    ],
  },
  {
    id: "pub-policy-dev",
    title: "Policy Development",
    to: "/policy-affairs-and-public-relations?module=policy-development",
    icon: Workflow,
    categoryLabel: "Governance",
    desc: "Alur siklus perumusan kebijakan publik dan penilaian dampak implementasi kebijakan",
    features: [
      { title: "Policy Lifecycle Workflow", to: "/policy-affairs-and-public-relations?module=policy-development&tab=policy-lifecycle-workflow", icon: Workflow, componentCategory: "Workflows" },
      { title: "Policy Impact Assessment", to: "/policy-affairs-and-public-relations?module=policy-development&tab=policy-impact-assessment", icon: LineChart, componentCategory: "Analytics" },
    ],
  },
  {
    id: "pub-legislative-monitoring",
    title: "Legislative Affairs",
    to: "/policy-affairs-and-public-relations?module=legislative-monitoring",
    icon: Landmark,
    categoryLabel: "Governance",
    desc: "Pemantauan status rancangan legislasi dan peringatan otomatis atas perubahan regulasi",
    features: [
      { title: "Legislative Tracker", to: "/policy-affairs-and-public-relations?module=legislative-monitoring&tab=legislative-tracker", icon: Landmark, componentCategory: "Records" },
      { title: "Regulatory Change Alerts", to: "/policy-affairs-and-public-relations?module=legislative-monitoring&tab=regulatory-change-alerts", icon: Bell, componentCategory: "Automations" },
    ],
  },

  // 4. Public Engagement (3 Modul)
  {
    id: "pub-advocacy",
    title: "Public Advocacy",
    to: "/policy-affairs-and-public-relations?module=public-consultation",
    icon: ShieldAlert,
    categoryLabel: "Engagement",
    desc: "Kanal aspirasi masyarakat, risalah usulan kebijakan publik, dan survei opini warga",
    features: [
      { title: "Survey Forms", to: "/forms", icon: CheckSquare, componentCategory: "Tools" },
    ],
  },
  {
    id: "pub-consultation",
    title: "Public Consultation",
    to: "/policy-affairs-and-public-relations?module=public-consultation",
    icon: MessagesSquare,
    categoryLabel: "Engagement",
    desc: "Perencanaan kampanye konsultasi publik dan pencatatan masukan serta tanggapan publik",
    features: [
      { title: "Consultation Campaign Planner", to: "/policy-affairs-and-public-relations?module=public-consultation&tab=consultation-campaign-planner", icon: Workflow, componentCategory: "Workflows" },
      { title: "Public Submission Register", to: "/policy-affairs-and-public-relations?module=public-consultation&tab=public-submission-register", icon: Database, componentCategory: "Records" },
    ],
  },
  {
    id: "pub-opinion-intel",
    title: "Public Sentiment",
    to: "/policy-affairs-and-public-relations?module=public-opinion-intelligence",
    icon: BarChart3,
    categoryLabel: "Engagement",
    desc: "Analisis sentimen opini masyarakat dan dasbor pemantauan tren persepsi publik",
    features: [
      { title: "Public Sentiment Analytics", to: "/policy-affairs-and-public-relations?module=public-opinion-intelligence&tab=public-sentiment-analytics", icon: BarChart3, componentCategory: "Analytics" },
      { title: "Public Opinion Trends", to: "/policy-affairs-and-public-relations?module=public-opinion-intelligence&tab=public-opinion-trends", icon: LayoutGrid, componentCategory: "Dashboards" },
    ],
  },

  // 5. Public Relations (3 Modul)
  {
    id: "pub-pr",
    title: "Public Relations",
    to: "/policy-affairs-and-public-relations?module=media-relations",
    icon: Globe,
    categoryLabel: "Relations",
    desc: "Pengelolaan siaran pers resmi, pembaruan stakeholder eksternal, dan pemantauan media",
    features: [
      { title: "Press Releases", to: "/framework/press-release-canvas", icon: MessagesSquare, componentCategory: "Templates" },
      { title: "Notification Center", to: "/notification-center", icon: Sparkles, componentCategory: "Automations" },
      { title: "Web Clipper", to: "/web-clipper", icon: Compass, componentCategory: "Tools" },
    ],
  },
  {
    id: "pub-media-relations",
    title: "Media Affairs",
    to: "/policy-affairs-and-public-relations?module=media-relations",
    icon: Megaphone,
    categoryLabel: "Relations",
    desc: "Registri kontak redaksi & jurnalis media massa serta perencanaan agenda media briefing",
    features: [
      { title: "Media Contact Register", to: "/policy-affairs-and-public-relations?module=media-relations&tab=media-contact-register", icon: Users, componentCategory: "Records" },
      { title: "Media Briefing Planner", to: "/policy-affairs-and-public-relations?module=media-relations&tab=media-briefing-planner", icon: Megaphone, componentCategory: "Workflows" },
    ],
  },
  {
    id: "pub-stakeholder-relations",
    title: "Stakeholder Affairs",
    to: "/policy-affairs-and-public-relations?module=stakeholder-relations",
    icon: Handshake,
    categoryLabel: "Relations",
    desc: "Pemetaan posisi pemangku kepentingan eksternal dan pelacakan keterlibatan stakeholder",
    features: [
      { title: "Stakeholder Mapping", to: "/policy-affairs-and-public-relations?module=stakeholder-relations&tab=stakeholder-mapping", icon: Handshake, componentCategory: "Tools" },
      { title: "Stakeholder Engagement Tracker", to: "/policy-affairs-and-public-relations?module=stakeholder-relations&tab=stakeholder-engagement-tracker", icon: Database, componentCategory: "Records" },
    ],
  },

  // 6. Institutional Relations (2 Modul)
  {
    id: "pub-gov-relations",
    title: "Government Affairs",
    to: "/policy-affairs-and-public-relations?module=government-relations",
    icon: Building2,
    categoryLabel: "Institutions",
    desc: "Kalender agenda audiensi dan hubungan kelembagaan bersama instansi pemerintah",
    features: [
      { title: "Government Relations Calendar", to: "/policy-affairs-and-public-relations?module=government-relations&tab=government-relations-calendar", icon: CalendarDays, componentCategory: "Workflows" },
    ],
  },
  {
    id: "pub-interagency-coord",
    title: "Institutional Coordination",
    to: "/policy-affairs-and-public-relations?module=interagency-coordination",
    icon: Network,
    categoryLabel: "Institutions",
    desc: "Registri rencana aksi, kesepakatan kerja sama, dan koordinasi program antarinstansi",
    features: [
      { title: "Interagency Action Register", to: "/policy-affairs-and-public-relations?module=interagency-coordination&tab=interagency-action-register", icon: Network, componentCategory: "Records" },
    ],
  },
  ...STANDALONE_MPA_APPS.map((app) => ({
    id: `pub-mpa-${app.id}`,
    title: app.title,
    to: app.to,
    icon: app.icon,
    categoryLabel: app.id === "policy-management" ? "Governance" : "Relations",
    desc: app.subtitle,
    features: app.features.map((f) => ({
      title: f.title,
      to: f.to,
      icon: f.icon,
      desc: f.desc,
      componentCategory: f.componentCategory || "Tools",
    })),
  })),
];

const NETWORKS_MODULES: WorkspaceModuleItem[] = [
  // 1. Identity and Directories (3)
  {
    id: "net-people",
    title: "People Directory",
    to: "/people-manager",
    icon: UserCheck,
    categoryLabel: "Directory",
    desc: "Identity Layer rujukan identitas tunggal seluruh ekosistem: profil person, pemetaan peran, keanggotaan organisasi, dan riwayat asosiasi",
    features: [
      { title: "People Manager", to: "/people-manager", icon: UserCheck, componentCategory: "Records" },
    ],
  },
  {
    id: "net-vault",
    title: "Contact Directory",
    to: "/records/contacts",
    icon: PhoneCall,
    categoryLabel: "Directory",
    desc: "Buku alamat kontak profesional dan personal, daftar mitra strategis, sinkronisasi nomor telepon, serta kartu nama digital",
    features: [
      { title: "Contact Directory", to: "/contacts", icon: Handshake, componentCategory: "Records" },
      { title: "Client Directory", to: "/klien", icon: BookOpen, componentCategory: "Records" },
    ],
  },
  {
    id: "net-org-directory",
    title: "Organization Directory",
    to: "/contact-directory-and-social-networks?module=organization-directory",
    icon: Building2,
    categoryLabel: "Directory",
    desc: "Direktori organisasi eksternal, asosiasi, institusi mitra, serta peta keterhubungan antarorganisasi dalam jejaring relasi",
    features: [
      { title: "Organization Profiles", to: "/contact-directory-and-social-networks?module=organization-directory&tab=organization-profiles", icon: Building2, componentCategory: "Records" },
      { title: "Organization Relationship Map", to: "/contact-directory-and-social-networks?module=organization-directory&tab=organization-relationship-map", icon: Network, componentCategory: "Tools" },
    ],
  },

  // 2. Relationship Management (3)
  {
    id: "net-relations",
    title: "Relationship Management",
    to: "/interaction-manager",
    icon: MessagesSquare,
    categoryLabel: "Relationships",
    desc: "Histori lini masa komunikasi terpadu, log catatan panggilan/diskusi penting, serta otomatisasi jadwal tindak lanjut relasi",
    features: [
      { title: "Interaction Manager", to: "/interaction-manager", icon: Clock, componentCategory: "Features" },
      { title: "Meeting Manager", to: "/meeting-manager", icon: BookOpen, componentCategory: "Workflows" },
    ],
  },
  {
    id: "net-personal-connections",
    title: "Personal Connections",
    to: "/contact-directory-and-social-networks?module=personal-connections",
    icon: HeartHandshake,
    categoryLabel: "Relationships",
    desc: "Perencanaan pemeliharaan hubungan pribadi dan pencatatan tanggal penting orang-orang terdekat agar silaturahmi terjaga",
    features: [
      { title: "Personal Relationship Planner", to: "/contact-directory-and-social-networks?module=personal-connections&tab=personal-relationship-planner", icon: HeartHandshake, componentCategory: "Workflows" },
      { title: "Important Dates Register", to: "/contact-directory-and-social-networks?module=personal-connections&tab=important-dates-register", icon: CalendarDays, componentCategory: "Records" },
    ],
  },
  {
    id: "net-relationship-insights",
    title: "Relationship Intelligence",
    to: "/contact-directory-and-social-networks?module=relationship-insights",
    icon: BarChart3,
    categoryLabel: "Relationships",
    desc: "Analitik kesehatan relasi, frekuensi interaksi berkala, serta ringkasan kondisi dan jangkauan jejaring kontak secara menyeluruh",
    features: [
      { title: "Relationship Health Analytics", to: "/contact-directory-and-social-networks?module=relationship-insights&tab=relationship-health-analytics", icon: BarChart3, componentCategory: "Analytics" },
      { title: "Network Overview Dashboard", to: "/contact-directory-and-social-networks?module=relationship-insights&tab=network-overview-dashboard", icon: PieChart, componentCategory: "Dashboards" },
    ],
  },

  // 3. Groups and Communities (3)
  {
    id: "net-groups",
    title: "Groups Communities",
    to: "/lainnya?app=circle-groups",
    icon: Network,
    categoryLabel: "Communities",
    desc: "Klaster lingkaran pertemanan, komunitas alumni, paguyuban hobi, dan pengelolaan kelompok kolaborasi berbasis minat bersama",
    features: [
      { title: "Collaboration Hub", to: "/collaboration", icon: Workflow, componentCategory: "Workflows" },
    ],
  },
  {
    id: "net-community-engagement",
    title: "Community Engagement",
    to: "/contact-directory-and-social-networks?module=community-engagement",
    icon: CalendarDays,
    categoryLabel: "Communities",
    desc: "Kalender aktivitas komunitas serta pelacakan tingkat partisipasi dan keterlibatan anggota dalam program kelompok sosial",
    features: [
      { title: "Community Activity Calendar", to: "/contact-directory-and-social-networks?module=community-engagement&tab=community-activity-calendar", icon: CalendarDays, componentCategory: "Workflows" },
      { title: "Community Participation Tracker", to: "/contact-directory-and-social-networks?module=community-engagement&tab=community-participation-tracker", icon: BarChart3, componentCategory: "Analytics" },
    ],
  },
  {
    id: "net-community-administration",
    title: "Community Affairs",
    to: "/contact-directory-and-social-networks?module=community-administration",
    icon: ShieldCheck,
    categoryLabel: "Communities",
    desc: "Administrasi keanggotaan grup sosial, pencatatan peran anggota komunitas, dan dokumentasi pedoman tata tertib kelompok",
    features: [
      { title: "Group Membership Register", to: "/contact-directory-and-social-networks?module=community-administration&tab=group-membership-register", icon: Users, componentCategory: "Records" },
      { title: "Community Guidelines", to: "/contact-directory-and-social-networks?module=community-administration&tab=community-guidelines", icon: BookOpen, componentCategory: "Guides" },
    ],
  },

  // 4. Professional Networks (3)
  {
    id: "net-mentorship",
    title: "Professional Networks",
    to: "/records/mentorship",
    icon: Award,
    categoryLabel: "Professional",
    desc: "Pencatatan sesi bimbingan karir dan bisnis, riwayat perkenalan mitra strategis, serta pemetaan interaktif jejaring profesional",
    features: [
      { title: "Career Network Map", to: "/contact-directory-and-social-networks?module=mentorship-introductions&tab=career-network-map", icon: Network, componentCategory: "Tools" },
    ],
  },
  {
    id: "net-mentorship-advisory",
    title: "Advisory Networks",
    to: "/contact-directory-and-social-networks?module=mentorship-and-advisory",
    icon: Compass,
    categoryLabel: "Professional",
    desc: "Pengelolaan dewan penasihat, perencanaan program mentorship terstruktur, dan registri mentor serta penasihat profesional",
    features: [
      { title: "Partner Directory", to: "/klien", icon: Briefcase, componentCategory: "Records" },
      { title: "Mentorship Program Planner", to: "/contact-directory-and-social-networks?module=mentorship-and-advisory&tab=mentorship-program-planner", icon: Compass, componentCategory: "Workflows" },
      { title: "Advisory Board Register", to: "/contact-directory-and-social-networks?module=mentorship-and-advisory&tab=advisory-board-register", icon: FileCheck, componentCategory: "Records" },
    ],
  },
  {
    id: "net-partnership-networks",
    title: "Partnership Networks",
    to: "/contact-directory-and-social-networks?module=partnership-networks",
    icon: Handshake,
    categoryLabel: "Professional",
    desc: "Pengelolaan pipeline pengembangan kemitraan profesional serta direktori mitra kolaborasi lintas organisasi dan ekosistem",
    features: [
      { title: "Partnership Pipeline", to: "/contact-directory-and-social-networks?module=partnership-networks&tab=partnership-pipeline", icon: Workflow, componentCategory: "Workflows" },
      { title: "Partnership Register", to: "/contact-directory-and-social-networks?module=partnership-networks&tab=partnership-directory", icon: Handshake, componentCategory: "Records" },
    ],
  },

  // 5. Social Engagement (3)
  {
    id: "net-gifts",
    title: "Social Occasions",
    to: "/lainnya?app=gift-tracker",
    icon: Gift,
    categoryLabel: "Engagement",
    desc: "Pengingat hari ulang tahun, kalender perayaan hari jadi mitra, log riwayat bingkisan apresiasi, dan templat kartu ucapan selamat",
    features: [
    ],
  },
  {
    id: "net-social-events",
    title: "Social Events",
    to: "/contact-directory-and-social-networks?module=social-events",
    icon: Sparkles,
    categoryLabel: "Engagement",
    desc: "Perencanaan acara sosial, pertemuan komunitas atau keluarga besar, serta penyusunan templat undangan kegiatan silaturahmi",
    features: [
      { title: "Social Event Planner", to: "/contact-directory-and-social-networks?module=social-events&tab=social-event-planner", icon: Sparkles, componentCategory: "Workflows" },
      { title: "Event Invitations", to: "/contact-directory-and-social-networks?module=social-events&tab=event-invitations", icon: Send, componentCategory: "Templates" },
    ],
  },
  {
    id: "net-recognition-appreciation",
    title: "Recognition Programs",
    to: "/contact-directory-and-social-networks?module=recognition-and-appreciation",
    icon: Trophy,
    categoryLabel: "Engagement",
    desc: "Pelacakan momen penghargaan, catatan apresiasi personal maupun profesional, dan rekaman ucapan terima kasih kepada jejaring",
    features: [
      { title: "Recognition Tracker", to: "/contact-directory-and-social-networks?module=recognition-and-appreciation&tab=recognition-tracker", icon: Trophy, componentCategory: "Records" },
    ],
  },

  // 6. Communication and Coordination (3)
  {
    id: "net-communication-channels",
    title: "Communication Channels",
    to: "/contact-directory-and-social-networks?module=communication-channels",
    icon: Radio,
    categoryLabel: "Communication",
    desc: "Pengelolaan preferensi saluran komunikasi setiap kontak, kanal prioritas, dan panduan etika waktu menghubungi relasi",
    features: [
      { title: "Channel Preferences", to: "/contact-directory-and-social-networks?module=communication-channels&tab=communication-preference-profiles", icon: Radio, componentCategory: "Settings" },
    ],
  },
  {
    id: "net-interaction-planning",
    title: "Interaction Management",
    to: "/contact-directory-and-social-networks?module=interaction-planning",
    icon: CalendarClock,
    categoryLabel: "Communication",
    desc: "Perencanaan jadwal pertemuan, agenda check-in berkala, dan prioritas komunikasi relasi agar interaksi strategis berjalan teratur",
    features: [
      { title: "Interaction Log", to: "/interaction-manager", icon: MessagesSquare, componentCategory: "Records" },
    ],
  },
  {
    id: "net-network-coordination",
    title: "Network Management",
    to: "/contact-directory-and-social-networks?module=network-coordination",
    icon: GitBranch,
    categoryLabel: "Communication",
    desc: "Koordinasi tindak lanjut jejaring lintas lingkaran relasi dan otomatisasi pengingat sapaan maupun tindak lanjut komunikasi",
    features: [
      { title: "Follow-Up Automations", to: "/contact-directory-and-social-networks?module=network-coordination&tab=relationship-follow-up-automations", icon: GitBranch, componentCategory: "Automations" },
    ],
  },

  // 7. Merged Family Directory, Safety & Coordination (from Household Planning and Family Records)
  {
    id: "fam-safety",
    title: "Family Security",
    to: "/lainnya?app=emergency-hub",
    icon: ShieldAlert,
    categoryLabel: "Directory",
    desc: "Direktori kontak darurat terpadu dan pengamanan keselamatan anggota keluarga dalam situasi kritis",
    features: [
    ],
  },
  {
    id: "fam-heritage",
    title: "Family Heritage",
    to: "/records/family-tree",
    icon: GitFork,
    categoryLabel: "Directory",
    desc: "Pencatatan silsilah garis keturunan, garis asal-usul keluarga besar, dan pelestarian sejarah serta tradisi keluarga",
    features: [
    ],
  },
  {
    id: "fam-members",
    title: "Family Members",
    to: "/contact-directory-and-social-networks?module=family-members",
    icon: Users,
    categoryLabel: "Directory",
    desc: "Direktori keanggotaan inti dan keluarga besar yang mencatat peran domestik dan informasi anggota rumah tangga",
    features: [
      { title: "Family Member Roster", to: "/contact-directory-and-social-networks?module=family-members", icon: Users, componentCategory: "Records" },
    ],
  },
  {
    id: "fam-coordination",
    title: "Family Coordination",
    to: "/lainnya?app=family-rules",
    icon: Handshake,
    categoryLabel: "Communities",
    desc: "Kesepakatan tata tertib rumah bersama, papan pembagian tanggung jawab keluarga, dan perencanaan rapat keluarga",
    features: [
      { title: "Shared Responsibilities Board", to: "/contact-directory-and-social-networks?module=family-coordination", icon: LayoutGrid, componentCategory: "Dashboards" },
      { title: "Family Meeting Planner", to: "/contact-directory-and-social-networks?module=family-coordination", icon: Workflow, componentCategory: "Workflows" },
    ],
  },
];

const PHASE_SIDE_MODULES: WorkspaceModuleItem[] = PHASE_SIDE_APPS.map((app) => ({
  id: app.id,
  title: app.name,
  to: app.to,
  icon: app.icon,
  categoryLabel: app.categoryLabel,
  desc: app.shortDesc,
  features: app.subMenus.map((sub) => ({
    title: sub.label,
    to: sub.to,
    icon: app.icon,
    componentCategory: sub.componentCategory,
  })),
}));

function buildCategorySummaryDesc(modules: WorkspaceModuleItem[]): string {
  const counts: Record<string, number> = {};
  const order: string[] = [];
  for (const mod of modules) {
    const label = mod.categoryLabel || "Modul";
    if (!(label in counts)) {
      order.push(label);
      counts[label] = 0;
    }
    counts[label] += 1;
  }
  return order.map((label) => `${label} (${counts[label]})`).join(" · ");
}

const ALL_WORKSPACE_PAGES: WorkspacePageDef[] = [
  {
    id: "mode_phase_side",
    modeId: "phase_side",
    label: "Phase: Self-Mutual-Organization",
    badge: PHASE_SIDE_TOTAL_BADGE,
    desc: PHASE_SIDE_SUMMARY_DESC,
    icon: Compass,
    modules: PHASE_SIDE_MODULES,
  },
  {
    id: "financial",
    modeId: "financial",
    label: getUnifiedWorkspaceById("financial")?.labelEn || "Spectrum: Finance and Wealth",
    badge: FIN_TOTAL_BADGE,
    desc: FIN_SUMMARY_DESC,
    icon: getUnifiedWorkspaceById("financial")?.icon || Coins,
    modules: FINANCIAL_MODULES,
  },
  {
    id: "mode_business",
    modeId: "business",
    label: getUnifiedWorkspaceById("mode_business")?.labelEn || "M.B.A. (Master of Business Administration)",
    badge: "",
    desc: "",
    icon: getUnifiedWorkspaceById("mode_business")?.icon || Store,
    modules: BIZ_ADMIN_MODULES,
  },
  {
    id: "mode_public_affairs",
    modeId: "public_affairs",
    label: getUnifiedWorkspaceById("mode_public_affairs")?.labelEn || "M.P.A. (Master of Public Administration)",
    badge: "",
    desc: "",
    icon: getUnifiedWorkspaceById("mode_public_affairs")?.icon || Landmark,
    modules: remapWorkspaceCategories(
      consolidateWorkspaceModules(PUBLIC_AFFAIRS_MODULES, PUBLIC_AFFAIRS_MERGE_RULES),
      PUBLIC_AFFAIRS_CATEGORY_REMAP,
      ["Community", "Governance", "Engagement", "Relations"]
    ),
  },
  {
    id: "mode_employment",
    modeId: "employment",
    label: getUnifiedWorkspaceById("mode_employment")?.labelEn || "M.M. (Master of Management)",
    badge: "",
    desc: "",
    icon: getUnifiedWorkspaceById("mode_employment")?.icon || Briefcase,
    modules: consolidateWorkspaceModules(EMPLOYMENT_MODULES.filter((module) => ownsProductWorkModule(module.id)), productWorkRules(WORK_MERGE_RULES)),
  },
  {
    id: "mode_creative",
    modeId: "creative",
    label: getUnifiedWorkspaceById("mode_creative")?.labelEn || "M.A. (Master of Arts)",
    badge: CREATIVE_TOTAL_BADGE,
    desc: CREATIVE_SUMMARY_DESC,
    icon: getUnifiedWorkspaceById("mode_creative")?.icon || Palette,
    modules: CREATIVE_MODULES,
  },
  {
    id: "mode_research",
    modeId: "research",
    label: getUnifiedWorkspaceById("mode_research")?.labelEn || "M.Ed. (Master of Education)",
    badge: "",
    desc: "",
    icon: getUnifiedWorkspaceById("mode_research")?.icon || GraduationCap,
    modules: consolidateWorkspaceModules(RESEARCH_MODULES, RESEARCH_MERGE_RULES),
  },
  {
    id: "mode_personal",
    modeId: "personal",
    label: getUnifiedWorkspaceById("mode_personal")?.labelEn || "PA: Personal Assistant",
    badge: "",
    desc: "",
    icon: getUnifiedWorkspaceById("mode_personal")?.icon || Heart,
    modules: remapWorkspaceCategories(
      consolidateWorkspaceModules(PERSONAL_MODULES, PERSONAL_MERGE_RULES),
      PERSONAL_CATEGORY_REMAP,
      ["Growth", "Wellness", "Administration", "Lifestyle", "Technology"]
    ),
  },
  {
    id: "mode_networks",
    modeId: "networks",
    label: getUnifiedWorkspaceById("mode_networks")?.labelEn || "ES: Executive Secretary",
    badge: "",
    desc: "",
    icon: getUnifiedWorkspaceById("mode_networks")?.icon || Users,
    modules: remapWorkspaceCategories(
      consolidateWorkspaceModules(NETWORKS_MODULES, SOCIAL_MERGE_RULES),
      SOCIAL_CATEGORY_REMAP,
      ["Directory", "Relationships", "Communities"]
    ),
  },
  {
    id: "mode_sharia",
    modeId: "sharia",
    label: getUnifiedWorkspaceById("mode_sharia")?.labelEn || "Islam: Principles, Sharia, and Ethics",
    badge: "",
    desc: "",
    icon: getUnifiedWorkspaceById("mode_sharia")?.icon || Scale,
    modules: remapWorkspaceCategories(
      consolidateWorkspaceModules(SHARIA_MODULES, SHARIA_MERGE_RULES),
      SHARIA_CATEGORY_REMAP,
      ["Governance", "Contracts", "Social", "Wealth"]
    ),
  },
];

export const WORKSPACE_PAGES: WorkspacePageDef[] = ALL_WORKSPACE_PAGES
  .filter((page) => ownsProductWorkspace(page.id))
  .map((page) => page.id === "mode_employment" ? {
    ...page,
    label: IS_MRDN ? "Household Operations" : page.label,
    desc: "",
    modules: page.modules.filter((module) => ownsProductWorkModule(module.id)),
  } : page);

const COMPONENT_CATEGORY_ORDER: WorkspaceFeatureCategory[] = [
  "Features",
  "Tools",
  "Dashboards",
  "Workflows",
  "Automations",
  "Templates",
  "Analytics",
  "Records",
  "Settings",
  "Guides",
];

function buildPageComponentsBadge(modules: WorkspaceModuleItem[]): string {
  const counts: Record<string, number> = {};
  for (const mod of modules) {
    for (const feat of mod.features || []) {
      const cat = feat.componentCategory || "Features";
      counts[cat] = (counts[cat] || 0) + 1;
    }
  }
  const sorted = Object.entries(counts).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    const idxA = COMPONENT_CATEGORY_ORDER.indexOf(a[0] as WorkspaceFeatureCategory);
    const idxB = COMPONENT_CATEGORY_ORDER.indexOf(b[0] as WorkspaceFeatureCategory);
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });

  const top2 = sorted.slice(0, 2);
  const restSum = sorted.slice(2).reduce((sum, [, count]) => sum + count, 0);
  const parts = [
    `${modules.length} Modules`,
    ...top2.map(([cat, count]) => `${count} ${cat}`),
  ];
  if (restSum > 0) {
    parts.push(`+${restSum} Others`);
  }
  return parts.join(", ");
}

for (const ws of WORKSPACE_PAGES) {
  if (!ws.desc) {
    ws.desc = buildCategorySummaryDesc(ws.modules);
  }
  const computedBadge = buildPageComponentsBadge(ws.modules);
  ws.badge = computedBadge;
  syncLauncherPageBadge(ws.id, computedBadge, true);
}

export function getModuleCategory(mod: WorkspaceModuleItem, wsId?: string): string {
  if (mod.categoryLabel) return mod.categoryLabel;

  if (wsId === "mode_networks" || mod.id.startsWith("net-")) {
    if (["net-people", "net-vault", "net-org-directory", "net-mentorship", "net-mentorship-advisory", "net-partnership-networks", "fam-heritage", "fam-members", "fam-safety"].includes(mod.id)) return "Directory";
    if (["net-relations", "net-personal-connections", "net-relationship-insights", "net-communication-channels", "net-interaction-planning", "net-network-coordination"].includes(mod.id)) return "Relationships";
    if (["net-groups", "net-community-engagement", "net-community-administration", "net-gifts", "net-social-events", "net-recognition-appreciation", "fam-coordination"].includes(mod.id)) return "Communities";
  }

  if (wsId === "mode_business" || mod.id.startsWith("biz-")) {
    if (["biz-performance", "biz-framework"].includes(mod.id)) return "Strategy";
    if (["biz-vendor-management", "biz-procurement", "biz-inventory", "biz-quality", "biz-quality-control", "biz-workplace-safety", "biz-documents"].includes(mod.id)) return "Operations";
    if (["biz-client", "biz-customer", "biz-service", "biz-client-comms", "biz-scheduling", "biz-commercial-services"].includes(mod.id)) return "Commercial";
    if (["biz-expenses", "biz-expense-control", "biz-asset-management", "biz-valuation"].includes(mod.id)) return "Finance";
    if (["biz-workforce"].includes(mod.id)) return "People";
    if (["biz-governance"].includes(mod.id)) return "Governance";
  }

  if (wsId === "mode_employment" || mod.id.startsWith("emp-")) {
    if (mod.id === "emp-milestones") return "Planning";
    if (["emp-workflows", "emp-projects", "fam-chores", "fam-home-maintenance", "fam-home-utilities", "fam-vehicle-maintenance", "fam-mobility-planning"].includes(mod.id)) return "Execution";
    if (["emp-vendors", "emp-procurement"].includes(mod.id)) return "Resources";
    if (mod.id === "emp-meetings") return "Collaboration";
    if (["emp-incidents", "emp-compliance", "fam-emergency-prep"].includes(mod.id)) return "Control";
    if (mod.id === "emp-captable") return "Ownership";
  }

  if (wsId === "mode_creative" || mod.id.startsWith("cr-")) {
    if (["cr-design"].includes(mod.id)) return "Design";
    if (["cr-writing"].includes(mod.id)) return "Publishing";
    if (["cr-movies", "cr-podcasts", "cr-photo"].includes(mod.id)) return "Production";
    if (["cr-games"].includes(mod.id)) return "Interactive";
  }

  if (wsId === "mode_research" || mod.id.startsWith("res-")) {
    if (["res-market-research", "res-industry-research", "res-competitor-research", "res-customer-research", "res-opportunity-research"].includes(mod.id)) return "Markets";
    if (["res-research-design", "res-research-methodology", "res-literature-review", "res-academic-writing", "res-publication-research", "res-manager", "res-courses"].includes(mod.id)) return "Academia";
    if (["res-data-intelligence", "res-business-insights", "res-trend-analysis", "res-benchmarking"].includes(mod.id)) return "Intelligence";
    if (["res-client-research", "res-business-diagnosis", "res-feasibility-analysis", "res-strategic-research"].includes(mod.id)) return "Consulting";
    if (["res-frameworks", "res-kurasi", "res-wiki", "res-reading", "res-reference-library"].includes(mod.id)) return "Knowledge";
  }

  if (wsId === "mode_sharia" || mod.id.startsWith("sh-") || mod.id.startsWith("sha-")) {
    if (["sh-principles-ethics", "sh-business-ethics", "sh-audit-riba", "sh-audit-gharar", "sh-governance-audit", "sh-standards-fatwa"].includes(mod.id)) return "Governance";
    if (["sh-mudharabah", "sh-musyarakah", "sh-murabahah", "sh-ijarah", "sh-salam-istisna"].includes(mod.id)) return "Contracts";
    if (["sh-tabarru", "sh-qardh", "sh-wakaf", "sh-zakat-maal", "sh-zakat-profesi", "sh-zakat-fitrah"].includes(mod.id)) return "Social";
    if (["sh-takaful", "sh-wadiah", "sh-saham"].includes(mod.id)) return "Wealth";
  }

  if (wsId === "mode_personal" || mod.id.startsWith("per-")) {
    if (["per-personal-development", "per-goal-life-planning", "per-personal-productivity", "per-habits", "per-journal", "per-life-reflection", "per-personal-learning", "per-skills-development", "per-reading-and-knowledge"].includes(mod.id)) return "Growth";
    if (["per-health-fit", "per-health-rec", "per-mental-wellbeing", "per-nutrition-self-care", "per-health", "per-fitness", "fam-health-records"].includes(mod.id)) return "Wellness";
    if (["per-personal-documents", "per-personal-scheduling", "per-personal-records", "per-personal-budgeting", "per-income-expense-tracking", "per-savings-financial-goals", "fam-property-records", "fam-family-documents", "fam-family-archives", "fam-family-calendar", "fam-budget", "fam-bills-payments"].includes(mod.id)) return "Administration";
    if (["per-hobbies-and-interests", "per-travel-and-experiences", "per-personal-inventory", "fam-household-management", "fam-home-inventory", "fam-vehicles", "fam-kitchen", "fam-meal-planning", "fam-food-grocery", "fam-garden-pet"].includes(mod.id)) return "Lifestyle";
    if (["per-personal-security", "per-personal-utilities", "per-digital-privacy", "per-tools", "per-utilities"].includes(mod.id)) return "Technology";
  }

  if (wsId === "mode_public_affairs" || mod.id.startsWith("pub-")) {
    if (["pub-community", "pub-calendar", "pub-community-dev"].includes(mod.id)) return "Community";
    if (["pub-compliance", "pub-policy-research", "pub-policy-dev", "pub-legislative-monitoring"].includes(mod.id)) return "Governance";
    if (["pub-services", "pub-civic-admin", "pub-service-performance", "pub-advocacy", "pub-consultation", "pub-opinion-intel", "pub-philanthropy"].includes(mod.id)) return "Engagement";
    if (["pub-pr", "pub-media-relations", "pub-stakeholder-relations", "pub-media", "pub-gov-relations", "pub-interagency-coord"].includes(mod.id)) return "Relations";
  }

  return "Modul";
}

export function findWorkspaceForRoute(pathname: string): WorkspacePageDef | undefined {
  if (!pathname || pathname === "/") return undefined;

  // 1. Direct path & feature match across WORKSPACE_PAGES
  for (const page of WORKSPACE_PAGES) {
    for (const mod of page.modules) {
      const modPath = mod.to.split("?")[0];
      if (modPath === pathname) return page;
      if (mod.features) {
        for (const feat of mod.features) {
          const featPath = feat.to.split("?")[0];
          if (featPath === pathname) return page;
        }
      }
    }
  }

  // 1b. Full-slug first segment match (including Phase Side)
  const cleanFirstSeg = pathname.split("?")[0].replace(/^\/+/, "").split("/")[0]?.toLowerCase() || "";
  if (cleanFirstSeg === "phase-mutual-self-organization" || cleanFirstSeg === "phase-side") {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_phase_side");
  }
  const directWs = getUnifiedWorkspaceById(cleanFirstSeg);
  if (directWs) {
    const match = WORKSPACE_PAGES.find((w) => w.id === directWs.id);
    if (match) return match;
  }

  // 2. Canonical Taxonomy Route Lookup (Modul Terpadu & Frameworks)
  const resolvedId = resolveWorkspaceIdForRoute(pathname);
  if (resolvedId) {
    const match = WORKSPACE_PAGES.find((w) => w.id === resolvedId);
    if (match) return match;
  }

  // 3. Route segment keyword fallback
  const p = pathname.toLowerCase();
  if (
    p.includes("financial") || p.includes("wealth") || p.includes("budget") ||
    p.includes("investment") || p.includes("cashflow") || p.includes("fire") ||
    p.includes("audit") || p.includes("succession") || p.includes("property")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "financial");
  }
  if (
    p.includes("business") || p.includes("procurement") || p.includes("inventory") ||
    p.includes("quality") || p.includes("klien") || p.includes("portal") ||
    p.includes("expense") || p.includes("asset") || p.includes("statistic") ||
    p.includes("framework") || p.includes("valuasi") || p.includes("pos") ||
    p.includes("toko") || p.includes("katalog")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_business");
  }
  if (
    p.includes("project") || p.includes("task") || p.includes("kanban") ||
    p.includes("milestone") || p.includes("work") || p.includes("team") ||
    p.includes("time") || p.includes("leave") || p.includes("sprint") ||
    p.includes("employment") || p.includes("chores") || p.includes("maintenance") ||
    p.includes("utility") || p.includes("utilities") || p.includes("mileage-fuel") ||
    p.includes("vehicle-service") || p.includes("disaster-prep") || p.includes("emergency-prep")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_employment");
  }
  if (
    p.includes("creative") || p.includes("studio") || p.includes("canvas") ||
    p.includes("media") || p.includes("photo") || p.includes("video") ||
    p.includes("design") || p.includes("audio")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_creative");
  }
  if (
    p.includes("research") || p.includes("academic") || p.includes("paper") ||
    p.includes("framework") || p.includes("study") || p.includes("thesis") ||
    p.includes("kurasi") || p.includes("wiki") || p.includes("knowledge") ||
    p.includes("incoterms") || p.includes("reading") || p.includes("bookmarks") ||
    p.includes("web-clipper")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_research");
  }
  if (
    p.includes("sharia") || p.includes("syariah") || p.includes("zakat") ||
    p.includes("infaq") || p.includes("wakaf") || p.includes("sedekah") ||
    p.includes("halal") || p.includes("hijrah") || p.includes("faraidh")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_sharia");
  }
  if (
    p.includes("personal") || p.includes("habit") || p.includes("journal") ||
    p.includes("health") || p.includes("mood") || p.includes("diary") ||
    p.includes("passwords") || p.includes("kalkulator") || p.includes("life-planner") ||
    p.includes("proyek-personal") || p.includes("wishlist") ||
    p.includes("family") || p.includes("household") || p.includes("vehicle") ||
    p.includes("child") || p.includes("parent") || p.includes("home") ||
    p.includes("plants") || p.includes("pet-care") || p.includes("pantry") ||
    p.includes("recipes") || p.includes("shopping")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_personal");
  }
  if (
    p.includes("public") || p.includes("civic") || p.includes("policy") ||
    p.includes("government") || p.includes("community") || p.includes("komunitas-warga") ||
    p.includes("advocacy") || p.includes("compliance")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_public_affairs");
  }
  if (
    p.includes("network") || p.includes("contact") || p.includes("social") ||
    p.includes("directory") || p.includes("people") || p.includes("relation") ||
    p.includes("interaction") || p.includes("mentorship") || p.includes("introductions") ||
    p.includes("circle-groups") || p.includes("gift-tracker") || p.includes("community-events") ||
    p.includes("family-tree") || p.includes("traditions") || p.includes("family-rules") ||
    p.includes("emergency-hub")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_networks");
  }
  if (
    p.includes("phase-mutual-self-organization") || p.includes("phase-side") ||
    p.includes("reliance") || p.includes("sufficient") || p.includes("improvement") ||
    p.includes("development") || p.includes("interact") || p.includes("interest") ||
    p.includes("intersect") || p.includes("interdependence") || p.includes("insider") ||
    p.includes("insight") || p.includes("outward") || p.includes("outlook")
  ) {
    return WORKSPACE_PAGES.find((w) => w.id === "mode_phase_side");
  }

  return undefined;
}
