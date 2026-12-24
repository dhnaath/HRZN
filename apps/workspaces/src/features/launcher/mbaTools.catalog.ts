import { consolidateMbaApps, MBA_MERGE_RULES } from "@/core/moduleConsolidation";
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
import { CATEGORIES, getFrameworkDescription, slugify } from "@/core/frameworkCatalog";
import type { ModuleComponentCategory } from "@/components/common/MBACard";

export interface MBASubFeature {
  title: string;
  to: string;
  icon: LucideIcon;
  desc?: string;
  inverted?: boolean;
  componentCategory?: ModuleComponentCategory;
}

export interface StandaloneMBAAppDef {
  id: string;
  to: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  pillar: string;
  icon: LucideIcon;
  badge?: string;
  features: MBASubFeature[];
}

const TOOLS_GRADIENT_PALETTES = [
  "bg-linear-to-br from-indigo-500 to-indigo-700",
  "bg-linear-to-br from-blue-500 to-cyan-600",
  "bg-linear-to-br from-emerald-500 to-teal-700",
  "bg-linear-to-br from-amber-500 to-orange-600",
  "bg-linear-to-br from-rose-500 to-pink-600",
  "bg-linear-to-br from-purple-500 to-violet-700",
  "bg-linear-to-br from-sky-500 to-blue-700",
  "bg-linear-to-br from-teal-500 to-emerald-700",
];

export function getToolsGradient(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % TOOLS_GRADIENT_PALETTES.length;
  return TOOLS_GRADIENT_PALETTES[idx];
}

export function getPillarIcon(pillarName: string): LucideIcon {
  switch (pillarName) {
    case "Strategy":
      return Compass;
    case "Commercial":
      return TrendingUp;
    case "Finance":
      return Calculator;
    case "Operations":
      return Settings;
    case "Organization":
      return Users;
    case "Innovation":
      return Lightbulb;
    case "Governance":
      return ShieldCheck;
    case "Analytics":
      return LineChart;
    default:
      return Box;
  }
}

export function getCategoryIcon(cat: string): LucideIcon {
  switch (cat) {
    case "Competitive Analysis":
    case "Strategic Analysis":
      return Compass;
    case "Growth Strategy":
      return TrendingUp;
    case "Business Design":
      return LayoutGrid;
    case "Marketing Management":
      return Store;
    case "Customer Experience":
      return Users;
    case "Operations Management":
      return Settings;
    case "Project Management":
      return CalendarDays;
    case "Performance Management":
      return Target;
    case "Financial Analysis":
      return Calculator;
    case "Feasibility Analysis":
      return Scale;
    case "Decision Frameworks":
    case "Decision Analysis":
      return CheckSquare;
    case "Ideation Frameworks":
    case "Innovation Management":
      return Lightbulb;
    case "Venture Validation":
      return RefreshCw;
    case "Quality Management":
      return ShieldCheck;
    case "Change Management":
      return RefreshCw;
    case "Policy Management":
      return BookOpen;
    case "Quantitative Analysis":
      return LineChart;
    case "Product Discovery":
    case "Product Management":
      return Layers;
    case "Agile Delivery":
      return FolderKanban;
    case "Risk Management":
      return ShieldAlert;
    case "Sustainability":
      return Sprout;
    case "Talent Development":
    case "People Management":
      return Award;
    case "Team Culture":
      return HeartHandshake;
    case "Sales Pipeline":
    case "Sales Revenue":
      return TrendingUp;
    case "Pricing Economics":
      return Calculator;
    case "Technology Futures":
      return Sparkles;
    case "Brand Messaging":
    case "Corporate Communications":
      return Megaphone;
    case "Stakeholder Relations":
      return HeartHandshake;
    // Fallbacks
    case "Strategic Management":
      return Compass;
    case "Business Model & Value Proposition":
      return LayoutGrid;
    case "Marketing & Customer Management":
      return Store;
    case "Operations & Performance Management":
      return Settings;
    case "Financial Management & Business Feasibility":
      return Calculator;
    case "Innovation, Entrepreneurship & Design":
      return Lightbulb;
    case "Quality Management & Continuous Improvement":
      return ShieldCheck;
    case "Change Management & Organizational Development":
      return RefreshCw;
    case "Public Policy & Program Management":
      return BookOpen;
    case "Decision Making & Analytical Thinking":
      return CheckSquare;
    case "Economics & Quantitative Analysis":
      return LineChart;
    case "Product Management & Agile/Scrum":
      return Layers;
    case "Sustainability, ESG & Risk Management":
      return Sprout;
    case "Leadership, Talent & Culture Management":
      return Award;
    case "Sales, Pricing & Revenue Operations":
      return TrendingUp;
    case "Deep Tech, Innovation & Future Studies":
      return Sparkles;
    case "Public Relations, Crisis & Stakeholder Management":
      return Megaphone;
    default:
      return Box;
  }
}

export const DEDICATED_FRAMEWORK_ROUTES: Record<string, string> = {
  "SWOT Analysis": "/swot",
  "TOWS Matrix": "/tows",
  "PESTEL Analysis": "/pestel",
  "Porter's Five Forces": "/porter",
  "VRIO Framework": "/vrio",
  "Value Chain Analysis": "/value-chain",
  "BCG Matrix": "/bcg",
  "GE-McKinsey Matrix": "/ge-mckinsey",
  "Ansoff Matrix": "/ansoff",
  "Blue Ocean Strategy (ERRC)": "/blue-ocean",
  "Value Disciplines Model": "/value-disciplines",
  "Business Model Canvas (BMC)": "/bmc",
  "Lean Canvas": "/lean-canvas",
  "Value Proposition Canvas": "/value-proposition-canvas",
  "Empathy Map": "/empathy-map",
  "STP Framework": "/stp",
  "4P/7P Marketing Mix": "/marketing-mix",
  "Customer Journey Map (CJM)": "/customer-journey-map",
  "Kano Model": "/kano-model",
  "Product Life Cycle (PLC)": "/product-life-cycle",
  "Eisenhower Matrix": "/framework/eisenhower-matrix",
};

export const FRAMEWORK_ICONS: Record<string, LucideIcon> = {
  "SWOT Analysis": Target,
  "TOWS Matrix": Grid2X2,
  "PESTEL Analysis": Globe,
  "Porter's Five Forces": ShieldAlert,
  "VRIO Framework": Gem,
  "Value Chain Analysis": Workflow,
  "BCG Matrix": PieChart,
  "GE-McKinsey Matrix": LayoutGrid,
  "Ansoff Matrix": TrendingUp,
  "Blue Ocean Strategy (ERRC)": Waves,
  "Value Disciplines Model": Award,
  "Business Model Canvas (BMC)": LayoutGrid,
  "Lean Canvas": Grid2X2,
  "Value Proposition Canvas": Target,
  "Empathy Map": Heart,
  "STP Framework": Compass,
  "4P/7P Marketing Mix": Store,
  "Customer Journey Map (CJM)": Navigation,
  "Kano Model": LineChart,
  "Product Life Cycle (PLC)": TrendingUp,
  "Six Sigma (DMAIC)": Gauge,
  "SIPOC Diagram": Workflow,
  "RACI Matrix": Users,
  "Gantt Chart": CalendarDays,
  "Balanced Scorecard (BSC)": Target,
  "OKR Framework": Award,
  "Eisenhower Matrix": CheckSquare,
  "Analisis Rasio Keuangan": Calculator,
  "Capital Budgeting (ROI, NPV, IRR)": Building2,
  "Break-Even Analysis (BEP)": LineChart,
  "Cost-Benefit Analysis (CBA)": Scale,
  "Business Case Analysis": FileText,
  "Lean Startup Loop": RefreshCw,
  "Design Thinking": Lightbulb,
  "Fishbone Diagram (Ishikawa)": Workflow,
  "PDCA Cycle": RefreshCw,
  "House of Quality (HOQ / QFD)": Building,
  "McKinsey 7S Framework": Layers,
  "Kotter's 8-Step Change": TrendingUp,
  "Force Field Analysis": Scale,
  "Logical Framework Analysis": Layers,
  "Stakeholder Power-Interest": Users,
  "Analisis Kebijakan Public (Dunn)": Scale,
  "SMART Criteria": CheckCircle2,
  "Decision Tree Analysis": Workflow,
  "Decision Matrix (Pugh)": Grid2X2,
  "Pareto Analysis (80/20)": LineChart,
  "Analytical Hierarchy Process (AHP)": Layers,
  "Six Thinking Hats": Brain,
  "Supply-Demand Analysis": TrendingUp,
  "Input-Output Analysis": Scale,
  "Radar / Spider Chart": Compass,
  "Product Vision Board": LayoutDashboard,
  "Kano Feature Prioritization": Star,
  "Scrum / Kanban Board": FolderKanban,
  "RICE Scoring Model": Calculator,
  "MoSCoW Prioritization": CheckSquare,
  "User Story Mapping": Layers,
  "Opportunity Solution Tree": Workflow,
  "Dual-Track Agile Framework": RefreshCw,
  "ESG Materiality Matrix": Globe,
  "Risk Assessment Matrix": ShieldAlert,
  "Triple Bottom Line (TBL)": Sprout,
  "Circular Economy (Butterfly)": RefreshCw,
  "FMEA Framework": AlertTriangle,
  "ISO 31000 Risk Management": ShieldCheck,
  "Carbon Footprint (Scope 1-3)": Globe,
  "Business Continuity Plan (BCP)": Shield,
  "9-Box Talent Grid": Grid2X2,
  "Situational Leadership": Compass,
  "Johari Window": Eye,
  "Culture Map": Heart,
  "Lencioni’s 5 Dysfunctions": AlertTriangle,
  "EVP Canvas": Award,
  "360-Degree Feedback": RefreshCw,
  "Kirkpatrick 4-Level Model": GraduationCap,
  "MEDDPICC Framework": Target,
  "Pricing Matrix & Elasticity": DollarSign,
  "Unit Economics (CLV/CAC)": Calculator,
  "SPIN Selling Framework": MessagesSquare,
  "BANT Framework": CheckCircle2,
  "Revenue Engine (Flywheel)": Zap,
  "Value-Based Pricing Canvas": Gem,
  "Churn Analysis Matrix": TrendingUp,
  "Technology Readiness (TRL)": Binary,
  "Horizon Scanning (Futures)": Compass,
  "Gartner Hype Cycle": LineChart,
  "Doblin’s 10 Types Innovation": Sparkles,
  "SCAMPER Ideation Canvas": Lightbulb,
  "MVP Canvas": Briefcase,
  "Open Innovation Model": Globe,
  "Value Proposition Testing": Target,
  "SCR Framework (Minto)": FileText,
  "Crisis Communication (SCCT)": ShieldAlert,
  "Brand Archetypes": Award,
  "PESO Model": Megaphone,
  "Carroll’s CSR Pyramid": Building,
  "Issue Life Cycle": RefreshCw,
  "Stakeholder Engagement": HeartHandshake,
  "Press Release Canvas": PenTool,
  "Pricing Matrix": DollarSign,
  "Doblin's 10 Types Innovation": Sparkles,
  "Lencioni's 5 Dysfunctions": AlertTriangle,
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  "Competitive Analysis":
    "Pemetaan lanskap kompetitif internal dan eksternal melalui SWOT, TOWS, PESTEL, Porter's Five Forces, VRIO, dan Value Chain.",
  "Growth Strategy":
    "Perumusan portofolio bisnis dan arah ekspansi pasar lewat BCG Matrix, GE-McKinsey, Ansoff Matrix, Blue Ocean, dan Value Disciplines.",
  "Strategic Analysis":
    "Platform analisis strategi korporat dan posisi kompetitif jangka panjang melalui pemetaan lingkungan internal, eksternal, dan rantai nilai.",
  "Business Design":
    "Studio arsitektur model bisnis, perancangan proposisi nilai pelanggan, struktur biaya, aliran pendapatan, dan pemetaan empati audiens.",
  "Marketing Management":
    "Manajemen pemasaran menyeluruh untuk segmentasi pasar (STP), bauran 4P/7P, dan analisis siklus hidup produk (PLC).",
  "Customer Experience":
    "Pemetaan end-to-end pengalaman pelanggan melalui Customer Journey Map (CJM) dan evaluasi kepuasan fitur Kano Model.",
  "Operations Management":
    "Suite optimasi operasional, efisiensi proses Six Sigma (DMAIC), dan pemetaan alur suplai dengan SIPOC Diagram.",
  "Project Management":
    "Manajemen proyek terstruktur dengan matriks akuntabilitas RACI dan penjadwalan timeline kerja Gantt Chart.",
  "Performance Management":
    "Pengukuran kinerja strategis organisasi menggunakan Balanced Scorecard (BSC), OKR Framework, dan kriteria SMART.",
  "Financial Analysis":
    "Analisis kelayakan investasi modal (NPV, IRR, ROI), rasio profitabilitas keuangan, dan kalkulasi titik impas (BEP).",
  "Feasibility Analysis":
    "Evaluasi kelayakan proyek dan imbal hasil investasi melalui Cost-Benefit Analysis (CBA), Business Case, Decision Tree, dan Pareto 80/20.",
  "Decision Frameworks":
    "Strukturisasi pengambilan keputusan multi-kriteria dan prioritas menggunakan Pugh Matrix, AHP, Eisenhower Matrix, dan Six Thinking Hats.",
  "Decision Analysis":
    "Mesin pengambilan keputusan analitis menggunakan Cost-Benefit Analysis (CBA), Business Case, Decision Tree, Pugh Matrix, AHP, Six Thinking Hats, Eisenhower Matrix, dan Pareto 80/20.",
  "Ideation Frameworks":
    "Eksplorasi ide dan terobosan inovasi melalui Design Thinking, Doblin 10 Types, SCAMPER Canvas, dan Open Innovation.",
  "Venture Validation":
    "Validasi model ventura dan produk baru secara iteratif melalui Lean Startup Loop, MVP Canvas, dan Value Proposition Testing.",
  "Innovation Management":
    "Akselerator inovasi dan kewirausahaan berbasis metodologi iteratif Lean Startup Loop, Design Thinking, Doblin 10 Types, SCAMPER, MVP Canvas, Open Innovation, dan Value Proposition Testing.",
  "Quality Management":
    "Sistem penjaminan mutu berkesinambungan melalui investigasi sebab-akibat Fishbone, siklus PDCA Kaizen, dan House of Quality (QFD).",
  "Change Management":
    "Manajemen transformasi organisasi, keselarasan 7 elemen McKinsey 7S, akselerasi perubahan 8 langkah Kotter, dan analisis medan kekuatan (Force Field).",
  "Policy Management":
    "Kerangka perumusan kebijakan publik terstruktur, pemetaan kuasa pemangku kepentingan (Power-Interest), dan Analisis Kebijakan Publik Dunn.",
  "Quantitative Analysis":
    "Analisis kuantitatif keseimbangan mikro-makro ekonomi, ekuilibrium supply-demand, matriks input-output multisektor, dan visualisasi spider chart.",
  "Product Discovery":
    "Perumusan visi produk, pemetaan peluang, dan prioritisasi backlog fitur menggunakan Kano, RICE, MoSCoW, dan Opportunity Solution Tree.",
  "Agile Delivery":
    "Eksekusi pengiriman produk digital tangkas dengan Scrum/Kanban Board, User Story Mapping, dan Dual-Track Agile Framework.",
  "Product Management":
    "Manajemen produk digital tangkas mulai dari Product Vision, prioritisasi backlog (Kano, RICE, MoSCoW), User Story Mapping, Opportunity Solution Tree, Dual-Track Agile, dan Scrum/Kanban.",
  "Risk Management":
    "Manajemen risiko perusahaan (ISO 31000, FMEA, BCP), dan matriks evaluasi risiko (Risk Assessment Matrix).",
  "Sustainability":
    "Praktik keberlanjutan dan ESG perusahaan: Materialitas ESG, Triple Bottom Line (TBL), Circular Economy (Butterfly), dan perhitungan Jejak Karbon Scope 1-3.",
  "Talent Development":
    "Pemetaan potensi talenta, umpan balik 360 derajat, evaluasi pelatihan Kirkpatrick, dan perancangan Employee Value Proposition (EVP).",
  "Team Culture":
    "Penguatan kepemimpinan situasional, keterbukaan tim (Johari Window), Culture Map, dan dinamika tim Lencioni.",
  "People Management":
    "Manajemen talenta dan kepemimpinan strategis melalui 9-Box Grid, kepemimpinan situasional, Johari Window, Culture Map, 5 Disfungsi Tim Lencioni, EVP Canvas, dan umpan balik 360 derajat.",
  "Sales Pipeline":
    "Eksekusi pipeline penjualan dan kualifikasi prospek enterprise melalui MEDDPICC, BANT, SPIN Selling, dan Flywheel Revenue Engine.",
  "Pricing Economics":
    "Strategi penetapan harga, Value-Based Pricing Canvas, serta evaluasi Unit Economics (CLV/CAC) dan Churn Analysis Matrix.",
  "Sales Revenue":
    "Operasi pendapatan enterprise, kualifikasi prospek (MEDDPICC, BANT, SPIN), strategi penetapan harga (Pricing Matrix), Flywheel Revenue Engine, Value-Based Pricing, Unit Economics (CLV/CAC), dan Churn Analysis.",
  "Technology Futures":
    "Pemindaian sinyal masa depan (Horizon Scanning), tingkat kesiapan teknologi (TRL), dan siklus ekspektasi Gartner Hype Cycle.",
  "Brand Messaging":
    "Penyusunan narasi strategis SCR Minto, Brand Archetypes, orkestrasi media PESO, dan kanvas Press Release.",
  "Stakeholder Relations":
    "Penanganan krisis SCCT, siklus isu, pelibatan pemangku kepentingan, dan tanggung jawab sosial korporat Carroll CSR Pyramid.",
  "Corporate Communications":
    "Manajemen komunikasi korporat dan krisis (SCCT), struktur piramida narasi SCR Minto, Brand Archetypes, model media PESO, Piramida CSR Carroll, siklus isu, dan kanvas press release.",
  // Legacy mappings for backward compatibility
  "Strategic Management":
    "Platform analisis strategi korporat dan posisi kompetitif jangka panjang.",
  "Business Model & Value Proposition":
    "Studio arsitektur model bisnis dan proposisi nilai pelanggan.",
  "Marketing & Customer Management":
    "Manajemen pemasaran menyeluruh untuk segmentasi pasar dan customer journey.",
  "Operations & Performance Management":
    "Suite optimasi operasional dan manajemen performa organisasi.",
  "Financial Management & Business Feasibility":
    "Analisis kelayakan investasi modal, rasio keuangan, dan titik impas.",
  "Innovation, Entrepreneurship & Design":
    "Akselerator inovasi dan kewirausahaan.",
  "Quality Management & Continuous Improvement":
    "Sistem penjaminan mutu berkesinambungan dan Kaizen.",
  "Change Management & Organizational Development":
    "Manajemen transformasi organisasi dan akselerasi perubahan.",
  "Public Policy & Program Management":
    "Kerangka kerja perumusan kebijakan publik dan pemangku kepentingan.",
  "Decision Making & Analytical Thinking":
    "Mesin pengambilan keputusan analitis dan berpikir kritis.",
  "Economics & Quantitative Analysis":
    "Analisis kuantitatif keseimbangan pasar dan input-output.",
  "Product Management & Agile/Scrum":
    "Manajemen produk digital tangkas dan prioritisasi fitur.",
  "Sustainability, ESG & Risk Management":
    "Manajemen risiko perusahaan, ESG, dan keberlanjutan.",
  "Leadership, Talent & Culture Management":
    "Manajemen talenta dan kepemimpinan strategis.",
  "Sales, Pricing & Revenue Operations":
    "Operasi pendapatan enterprise, penetapan harga, dan unit economics.",
  "Deep Tech, Innovation & Future Studies":
    "Pemindaian masa depan dan kesiapan teknologi.",
  "Public Relations, Crisis & Stakeholder Management":
    "Komunikasi krisis korporat dan manajemen pemangku kepentingan.",
};

export const FRAMEWORK_COMPONENT_CATEGORIES: Record<string, ModuleComponentCategory> = {
  // 1. Tools (23)
  "SWOT Analysis": "Tools",
  "TOWS Matrix": "Tools",
  "Porter's Five Forces": "Tools",
  "VRIO Framework": "Tools",
  "Value Chain Analysis": "Tools",
  "Blue Ocean Strategy (ERRC)": "Tools",
  "Value Disciplines Model": "Tools",
  "Ansoff Matrix": "Tools",
  "Decision Tree Analysis": "Tools",
  "Decision Matrix (Pugh)": "Tools",
  "Eisenhower Matrix": "Tools",
  "STP Framework": "Tools",
  "4P/7P Marketing Mix": "Tools",
  "MEDDPICC Framework": "Tools",
  "BANT Framework": "Tools",
  "Fishbone Diagram (Ishikawa)": "Tools",
  "Johari Window": "Tools",
  "McKinsey 7S Framework": "Tools",
  "Doblin's 10 Types Innovation": "Tools",
  "Doblin’s 10 Types Innovation": "Tools",
  "Logical Framework Analysis": "Tools",
  "PESO Model": "Tools",
  "Opportunity Solution Tree": "Tools",
  "Pricing Matrix": "Tools",

  // 2. Analytics (35)
  "PESTEL Analysis": "Analytics",
  "BCG Matrix": "Analytics",
  "GE-McKinsey Matrix": "Analytics",
  "Cost-Benefit Analysis (CBA)": "Analytics",
  "Business Case Analysis": "Analytics",
  "Analytical Hierarchy Process (AHP)": "Analytics",
  "Pareto Analysis (80/20)": "Analytics",
  "Kano Model": "Analytics",
  "Kano Feature Prioritization": "Analytics",
  "RICE Scoring Model": "Analytics",
  "MoSCoW Prioritization": "Analytics",
  "Unit Economics (CLV/CAC)": "Analytics",
  "Churn Analysis Matrix": "Analytics",
  "Analisis Rasio Keuangan": "Analytics",
  "Capital Budgeting (ROI, NPV, IRR)": "Analytics",
  "Break-Even Analysis (BEP)": "Analytics",
  "9-Box Talent Grid": "Analytics",
  "360-Degree Feedback": "Analytics",
  "Kirkpatrick 4-Level Model": "Analytics",
  "Force Field Analysis": "Analytics",
  "Balanced Scorecard (BSC)": "Analytics",
  "OKR Framework": "Analytics",
  "Technology Readiness (TRL)": "Analytics",
  "Gartner Hype Cycle": "Analytics",
  "ESG Materiality Matrix": "Analytics",
  "Carbon Footprint (Scope 1-3)": "Analytics",
  "Risk Assessment Matrix": "Analytics",
  "FMEA Framework": "Analytics",
  "Stakeholder Power-Interest": "Analytics",
  "Analisis Kebijakan Public (Dunn)": "Analytics",
  "Supply-Demand Analysis": "Analytics",
  "Input-Output Analysis": "Analytics",
  "Radar / Spider Chart": "Analytics",
  "House of Quality (HOQ / QFD)": "Analytics",
  "Value Proposition Testing": "Analytics",

  // 3. Workflows (19)
  "Product Life Cycle (PLC)": "Workflows",
  "Customer Journey Map (CJM)": "Workflows",
  "Scrum / Kanban Board": "Workflows",
  "User Story Mapping": "Workflows",
  "Dual-Track Agile Framework": "Workflows",
  "Revenue Engine (Flywheel)": "Workflows",
  "Six Sigma (DMAIC)": "Workflows",
  "SIPOC Diagram": "Workflows",
  "RACI Matrix": "Workflows",
  "Gantt Chart": "Workflows",
  "PDCA Cycle": "Workflows",
  "Kotter's 8-Step Change": "Workflows",
  "Lean Startup Loop": "Workflows",
  "Design Thinking": "Workflows",
  "Horizon Scanning (Futures)": "Workflows",
  "Business Continuity Plan (BCP)": "Workflows",
  "Crisis Communication (SCCT)": "Workflows",
  "Issue Life Cycle": "Workflows",
  "Stakeholder Engagement": "Workflows",

  // 4. Templates (11)
  "Business Model Canvas (BMC)": "Templates",
  "Lean Canvas": "Templates",
  "Value Proposition Canvas": "Templates",
  "Empathy Map": "Templates",
  "Product Vision Board": "Templates",
  "Value-Based Pricing Canvas": "Templates",
  "EVP Canvas": "Templates",
  "SCAMPER Ideation Canvas": "Templates",
  "MVP Canvas": "Templates",
  "Press Release Canvas": "Templates",
  "Culture Map": "Templates",

  // 5. Guides (12)
  "Six Thinking Hats": "Guides",
  "Situational Leadership": "Guides",
  "Lencioni's 5 Dysfunctions": "Guides",
  "Lencioni’s 5 Dysfunctions": "Guides",
  "Open Innovation Model": "Guides",
  "Triple Bottom Line (TBL)": "Guides",
  "Circular Economy (Butterfly)": "Guides",
  "ISO 31000 Risk Management": "Guides",
  "SCR Framework (Minto)": "Guides",
  "Brand Archetypes": "Guides",
  "Carroll's CSR Pyramid": "Guides",
  "SPIN Selling Framework": "Guides",
  "SMART Criteria": "Guides",
};

const RAW_STANDALONE_MBA_APPS: StandaloneMBAAppDef[] = CATEGORIES.map((cat) => {
  const CatIcon = getCategoryIcon(cat.name);
  const slug = slugify(cat.name);
  const desc =
    CATEGORY_DESCRIPTIONS[cat.name] ||
    `Aplikasi mandiri Mini MBA untuk mengelola instrumen dan kanvas analitis kategori ${cat.name}.`;

  const features: MBASubFeature[] = cat.frameworks.map((fwName) => {
    const fwSlug = slugify(fwName);
    const dedicatedPath = DEDICATED_FRAMEWORK_ROUTES[fwName];
    const fwPath = dedicatedPath || `/framework/${fwSlug}`;
    const fwIcon = FRAMEWORK_ICONS[fwName] || CatIcon;

    return {
      title: fwName,
      to: fwPath,
      icon: fwIcon,
      desc: getFrameworkDescription(fwName),
      inverted: false,
      componentCategory: FRAMEWORK_COMPONENT_CATEGORIES[fwName] || "Tools",
    };
  });

  return {
    id: slug,
    to: features[0]?.to || "/business-administration-and-operations-management",
    title: cat.name,
    subtitle: desc,
    categoryLabel: cat.pillar,
    pillar: cat.pillar,
    icon: CatIcon,
    features,
  };
});

const MPA_FRAMEWORK_CATEGORY_IDS = new Set([
  "policy-management",
  "stakeholder-relations",
]);

export const STANDALONE_MBA_APPS: StandaloneMBAAppDef[] = consolidateMbaApps(
  RAW_STANDALONE_MBA_APPS.filter((app) => !MPA_FRAMEWORK_CATEGORY_IDS.has(app.id)),
  MBA_MERGE_RULES
);

export const STANDALONE_MPA_APPS: StandaloneMBAAppDef[] = RAW_STANDALONE_MBA_APPS.filter(
  (app) => MPA_FRAMEWORK_CATEGORY_IDS.has(app.id)
);
