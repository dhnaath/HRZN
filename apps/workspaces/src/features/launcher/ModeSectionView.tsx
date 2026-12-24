import React, { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useFavorites } from "@/hooks/useFavorites";
import { useKembaliButtonClass } from "@/hooks/useKembaliButtonClass";
import { CardMoreMenu, CardExpandButton } from "@/components/common/CardMoreMenu";
import { ExpandedCardFloatingModal } from "@/components/common/ExpandedCardFloatingModal";
import { LauncherIconTile } from "@/components/common/LauncherIconTile";
import {
  buildModuleCategoryGroups,
  getComponentCategoryIcon,
  type ModuleComponentCategory,
} from "@/components/common/MBACard";
import { MovedCardsGridItems } from "@/components/common/MovedCardsGridItems";
import { useCardIconColor, resolveIconBg } from "@/hooks/useCardIconColor";
import { useCardIconImage } from "@/hooks/useCardIconImage";
import { useSquareCardExpand } from "@/hooks/useSquareCardExpand";
import {
  buildLauncherBookComponents,
  useIsLauncherBookHost,
  useLauncherViewMode,
} from "@/hooks/useLauncherViewMode";
import {
  LauncherPageProvider,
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
import { lazyNamed } from "@/core/lazyRoute";

const WorkProductivityPage = lazyNamed(
  () => import("../work-productivity/WorkProductivityPage"),
  "WorkProductivityPage",
);
const PersonalLifePage = lazyNamed(
  () => import("../personal-life/PersonalLifePage"),
  "PersonalLifePage",
);
const BusinessOperationsCustomersPage = lazyNamed(
  () => import("../business-operations/BusinessOperationsCustomersPage"),
  "BusinessOperationsCustomersPage",
);
const IslamicPrinciplesShariaValuesPage = lazyNamed(
  () => import("../syariah/IslamicPrinciplesShariaValuesPage"),
  "IslamicPrinciplesShariaValuesPage",
);
const CreativeWorkspaceMediaPage = lazyNamed(
  () => import("../creative-workspace/CreativeWorkspaceMediaPage"),
  "CreativeWorkspaceMediaPage",
);
const ResearchFrameworksPage = lazyNamed(
  () => import("../research-frameworks/ResearchFrameworksPage"),
  "ResearchFrameworksPage",
);
const PublicRelationsPolicyAffairsPage = lazyNamed(
  () => import("../public-affairs/PublicRelationsPolicyAffairsPage"),
  "PublicRelationsPolicyAffairsPage",
);
const ContactDirectoryNetworksPage = lazyNamed(
  () => import("../social-networks/ContactDirectoryNetworksPage"),
  "ContactDirectoryNetworksPage",
);
const PhaseSidePage = lazyNamed(
  () => import("../phase-side/PhaseSidePage"),
  "PhaseSidePage",
);
import {
  User,
  GraduationCap,
  Palette,
  HeartPulse,
  Coffee,
  Sofa,
  Users,
  Briefcase,
  Crown,
  Globe,
  ArrowRight,
  Layers,
  Sparkles,
  CheckCircle2,
  BarChart3,
  Calendar,
  Clock,
  ShieldCheck,
  Building,
  DollarSign,
  Gift,
  Stethoscope,
  Scale,
  Home,
  ShoppingCart,
  Film,
  Utensils,
  FileText,
  PieChart,
  Wallet,
  Landmark,
  RotateCcw,
  Pin,
  type LucideIcon,
} from "lucide-react";
import { usePinnedCards, sortCardsWithPinned } from "@/hooks/usePinnedCards";

export interface ModeAppCard {
  id: string;
  name: string;
  shortDesc: string;
  icon: any;
  to: string;
  badge?: string;
  subMenus?: { id: string; label: string; componentCategory?: ModuleComponentCategory }[];
  accentColor?: string;
}

export interface ModeDefinition {
  id: string;
  modeId: string;
  label: string;
  badge: string;
  desc: string;
  icon: LucideIcon;
  ecosystem: "PERSONAL" | "SOCIAL" | "OPERATIONS" | "MULTI";
  ecosystemLabel: string;
  apps: ModeAppCard[];
}

export const MODE_CONFIGS: Record<string, ModeDefinition> = {
  mode_personal: {
    id: "mode_personal",
    modeId: "personal",
    label: "Mode Personal",
    badge: "Self",
    desc: "Pengembangan diri, rutinitas kebiasaan harian, refleksi privat, dan target capaian hidup mandiri.",
    icon: User,
    ecosystem: "PERSONAL",
    ecosystemLabel: "Personal, Essentials & Household",
    apps: [
      {
        id: "habits",
        name: "Habit & Rutinitas",
        shortDesc: "Pelacak konsistensi rutinitas harian, kalender streak, dan evaluasi ritme hidup.",
        icon: CheckCircle2,
        to: "",
        badge: "Inti",
        subMenus: [],
      },
      {
        id: "journal",
        name: "Jurnal & Mood",
        shortDesc: "Ruang refleksi privat, pencatatan suasana hati (mood map), dan jurnal berkala.",
        icon: Sparkles,
        to: "",
        badge: "Refleksi",
        subMenus: [],
      },
      {
        id: "goals",
        name: "Target & Milestone",
        shortDesc: "Peta jalan sasaran jangka pendek & panjang dengan tahapan checkpoint terukur.",
        icon: Layers,
        to: "",
        badge: "Roadmap",
        subMenus: [],
      },
      {
        id: "reading",
        name: "Buku & Bahan Bacaan",
        shortDesc: "Pelacak target membaca buku, kutipan inspiratif, dan rak bacaan personal.",
        icon: Coffee,
        to: "",
        badge: "Pustaka",
        subMenus: [],
      },
      {
        id: "fitness",
        name: "Latihan & Olahraga",
        shortDesc: "Log sesi latihan fisik, kalori, intensitas detak, dan kalkulator kekuatan 1RM.",
        icon: HeartPulse,
        to: "",
        badge: "Fisik",
        subMenus: [],
      },
      {
        id: "sleep",
        name: "Tidur & Pemulihan",
        shortDesc: "Kualitas istirahat malam, log jam tidur, dan kalkulator hutang tidur (sleep debt).",
        icon: Clock,
        to: "",
        badge: "Recovery",
        subMenus: [],
      },
      {
        id: "wishlist",
        name: "Goals and Savings",
        shortDesc: "Daftar impian terencana, refleksi mindful spending, celengan akumulasi dana & prioritas.",
        icon: Gift,
        to: "/personal/wishlist",
        badge: "Mindful",
        subMenus: [
          { id: "must-have", label: "Must Have", componentCategory: "Features" },
          { id: "saving", label: "Celengan Impian", componentCategory: "Dashboards" },
        ],
      },
      {
        id: "life-planner",
        name: "Life Planner",
        shortDesc: "Dasbor terpadu perencanaan hidup: sasaran jangka panjang, tugas prioritas & metrik bulanan.",
        icon: Sparkles,
        to: "/personal/life-planner",
        badge: "Master Hub",
        subMenus: [
          { id: "goals", label: "Papan Sasaran", componentCategory: "Dashboards" },
          { id: "metrics", label: "Metrik Bulanan", componentCategory: "Analytics" },
        ],
      },
      {
        id: "notes",
        name: "Catatan & Notebooks",
        shortDesc: "Buku catatan privat lintas kategori: refleksi pribadi, ide, buku & teknologi.",
        icon: FileText,
        to: "/personal/notes",
        badge: "Notebook",
        subMenus: [
          { id: "personal", label: "Pribadi & Hidup", componentCategory: "Records" },
          { id: "ideas", label: "Ide & Inspirasi", componentCategory: "Features" },
        ],
      },
    ],
  },

  mode_student: {
    id: "mode_student",
    modeId: "student",
    label: "Mode Student",
    badge: "Study",
    desc: "Akademik, riset literatur, metodologi belajar, hafalan materi, dan manajemen ujian.",
    icon: GraduationCap,
    ecosystem: "MULTI",
    ecosystemLabel: "Akademik & Knowledge Hub",
    apps: [
      {
        id: "reading",
        name: "Studi Literatur & Buku",
        shortDesc: "Daftar referensi buku teks, artikel jurnal akademik, dan progres target membaca.",
        icon: Coffee,
        to: "",
        badge: "Riset",
        subMenus: [],
      },
      {
        id: "certificate",
        name: "Sertifikat & Dokumen Legal",
        shortDesc: "Pelacak sertifikasi profesional, ijazah, lisensi kursus, dan lokasi berkas fisik.",
        icon: ShieldCheck,
        to: "/personal/certificate-tracker",
        badge: "Kredensial",
        subMenus: [
          { id: "certs", label: "Sertifikasi Profesi", componentCategory: "Records" },
          { id: "edu", label: "Pendidikan & Ijazah", componentCategory: "Records" },
        ],
      },
      {
        id: "knowledge",
        name: "Pustaka SOP & Pengetahuan",
        shortDesc: "Dokumentasi rangkuman materi, formula penting, dan buku pedoman terstruktur.",
        icon: Layers,
        to: "",
        badge: "Playbook",
        subMenus: [],
      },
      {
        id: "notes_study",
        name: "Catatan Kuliah & Riset",
        shortDesc: "Penyusunan catatan belajar terstruktur dengan tag topik dan estimasi waktu baca.",
        icon: FileText,
        to: "/personal/notes",
        badge: "Catatan",
        subMenus: [
          { id: "books", label: "Buku & Materi", componentCategory: "Records" },
          { id: "tech", label: "Teknologi", componentCategory: "Records" },
        ],
      },
      {
        id: "time_audit",
        name: "Audit Waktu & Deep Study",
        shortDesc: "Manajemen blok waktu belajar bebas distraksi dan analisis jam produktif optimal.",
        icon: Clock,
        to: "",
        badge: "Fokus",
        subMenus: [],
      },
      {
        id: "goals",
        name: "Milestone Akademik",
        shortDesc: "Peta jalan ujian, penugasan akhir semester, dan target IPK / sertifikasi.",
        icon: CheckCircle2,
        to: "",
        badge: "Target",
        subMenus: [],
      },
    ],
  },

  mode_creator: {
    id: "mode_creator",
    modeId: "creator",
    label: "Mode Creator",
    badge: "Media",
    desc: "Manajemen konten multimedia, inkubasi ide orisinal, riset materi, dan produksi kreatif.",
    icon: Palette,
    ecosystem: "MULTI",
    ecosystemLabel: "Kreativitas & Media Produksi",
    apps: [
      {
        id: "journal",
        name: "Jurnal & Ide Kreatif",
        shortDesc: "Penyimpanan ide konten spontan, konsep hook narasi, dan catatan mood kreatif.",
        icon: Sparkles,
        to: "",
        badge: "Inkubasi",
        subMenus: [],
      },
      {
        id: "projects",
        name: "Pipeline Produksi Konten",
        shortDesc: "Papan kanban tahapan naskah, syuting, editing, dan publikasi lintas platform.",
        icon: Layers,
        to: "",
        badge: "Pipeline",
        subMenus: [],
      },
      {
        id: "workflows",
        name: "Alur Kerja Kreatif & SOP",
        shortDesc: "Checklist standar mutu render visual, copywriting, dan checklist upload.",
        icon: CheckCircle2,
        to: "",
        badge: "Standar",
        subMenus: [],
      },
      {
        id: "ip_licenses",
        name: "Hak Cipta & Aset Digital",
        shortDesc: "Pencatatan lisensi audio, domain portofolio, dan pendaftaran merek karya cipta.",
        icon: ShieldCheck,
        to: "",
        badge: "Proteksi",
        subMenus: [],
      },
    ],
  },

  mode_wellbeing: {
    id: "mode_wellbeing",
    modeId: "wellbeing",
    label: "Mode Wellbeing",
    badge: "Health",
    desc: "Kebugaran fisik, ketenangan batin, hidrasi, jadwal medis, dan kesehatan holistik.",
    icon: HeartPulse,
    ecosystem: "PERSONAL",
    ecosystemLabel: "Kesehatan Fisik & Vitalitas",
    apps: [
      {
        id: "fitness",
        name: "Kebugaran & Latihan",
        shortDesc: "Log olahraga harian, estimasi pembakaran kalori, dan kalkulator kekuatan otot.",
        icon: HeartPulse,
        to: "",
        badge: "Fisik",
        subMenus: [],
      },
      {
        id: "sleep",
        name: "Tidur & Pemulihan Energi",
        shortDesc: "Pelacak pola tidur malam berkualitas dan kalkulator pemulihan tubuh.",
        icon: Clock,
        to: "",
        badge: "Istirahat",
        subMenus: [],
      },
      {
        id: "family_health",
        name: "Profil Rekam Medis",
        shortDesc: "Kartu golongan darah, alergi obat, jadwal vitamin harian, dan kontak dokter.",
        icon: ShieldCheck,
        to: "",
        badge: "Medis",
        subMenus: [],
      },
      {
        id: "habits",
        name: "Kebiasaan Sehat & Hidrasi",
        shortDesc: "Target asupan air, jalan kaki 10k langkah, dan ritme detoksifikasi harian.",
        icon: CheckCircle2,
        to: "",
        badge: "Rutinitas",
        subMenus: [],
      },
      {
        id: "doctor",
        name: "Konsultasi Dokter & Rekam Medis",
        shortDesc: "Pencatatan sesi dokter, diagnosa, resep obat, tensi darah, kontrol, dan spesialis.",
        icon: Stethoscope,
        to: "/personal/doctor-consultation",
        badge: "Medis",
        subMenus: [
          { id: "consult", label: "Jadwal Konsultasi", componentCategory: "Workflows" },
          { id: "rx", label: "Resep Obat Aktif", componentCategory: "Records" },
        ],
      },
      {
        id: "weight",
        name: "Weight & Body Metric Tracker",
        shortDesc: "Pelacak komposisi tubuh, indeks massa tubuh (BMI), body fat, massa otot & target berat.",
        icon: Scale,
        to: "/personal/weight-tracker",
        badge: "Metrik Fisik",
        subMenus: [
          { id: "log", label: "Log Berat & BMI", componentCategory: "Records" },
          { id: "target", label: "Target Body Goal", componentCategory: "Dashboards" },
        ],
      },
    ],
  },

  mode_leisure: {
    id: "mode_leisure",
    modeId: "leisure",
    label: "Mode Leisure",
    badge: "Relax",
    desc: "Rekreasi keluarga, kuliner warisan, jadwal liburan, hobi, dan istirahat berkualitas.",
    icon: Coffee,
    ecosystem: "PERSONAL",
    ecosystemLabel: "Hobi, Kuliner & Relaksasi",
    apps: [
      {
        id: "movie",
        name: "Movie & Series Tracker",
        shortDesc: "Watchlist film, serial TV, platform streaming, rating bintang & ulasan tontonan pribadi.",
        icon: Film,
        to: "/personal/movie-tracker",
        badge: "Watchlist",
        subMenus: [
          { id: "watching", label: "Sedang Ditonton", componentCategory: "Dashboards" },
          { id: "completed", label: "Riwayat Selesai", componentCategory: "Records" },
        ],
      },
      {
        id: "travel",
        name: "Travel Backpack & Packing List",
        shortDesc: "Daftar bawaan liburan, estimasi bobot bagasi kabin/bagasi, dan checklist packing trip.",
        icon: Briefcase,
        to: "/personal/travel-backpack",
        badge: "Trip Liburan",
        subMenus: [
          { id: "cabin", label: "Bagasi Kabin", componentCategory: "Templates" },
          { id: "checked", label: "Bagasi Terdaftar", componentCategory: "Templates" },
        ],
      },
      {
        id: "family_recipes",
        name: "Resep Kuliner & Masakan",
        shortDesc: "Buku resep keluarga turun-temurun, kalkulator porsi masak, dan bumbu khas.",
        icon: Utensils,
        to: "/personal/recipe-book",
        badge: "Kuliner",
        subMenus: [
          { id: "recipes", label: "Daftar Resep", componentCategory: "Records" },
          { id: "scaler", label: "Kalkulator Porsi", componentCategory: "Tools" },
        ],
      },
      {
        id: "reading",
        name: "Buku Santai & Novel",
        shortDesc: "Daftar fiksi, komik, dan literatur santai untuk melepas penat di akhir pekan.",
        icon: Coffee,
        to: "",
        badge: "Buku",
        subMenus: [],
      },
      {
        id: "traditions",
        name: "Agenda Reuni & Rekreasi",
        shortDesc: "Jadwal kumpul bersama, piknik akhir tahun, dan kas anggaran acara liburan.",
        icon: Calendar,
        to: "",
        badge: "Acara",
        subMenus: [],
      },
      {
        id: "pet_care",
        name: "Bermain dengan Anabul",
        shortDesc: "Jadwal jalan-jalan hewan peliharaan, grooming, dan aktivitas bermain bersama.",
        icon: Sparkles,
        to: "",
        badge: "Anabul",
        subMenus: [],
      },
    ],
  },

  mode_household: {
    id: "mode_household",
    modeId: "household",
    label: "Mode Household",
    badge: "Living",
    desc: "Tata kelola domestik hunian, inventaris dapur, servis berkala AC/pipa, tanaman, dan garasi.",
    icon: Sofa,
    ecosystem: "PERSONAL",
    ecosystemLabel: "Domestik & Manajemen Rumah Tangga",
    apps: [
      {
        id: "chores",
        name: "Piket & Tugas Domestik",
        shortDesc: "Jadwal giliran kebersihan rumah tangga, checklist rutin harian, dan pembagian tugas.",
        icon: CheckCircle2,
        to: "",
        badge: "Piket",
        subMenus: [],
      },
      {
        id: "maintenance",
        name: "Servis & Perawatan Rumah",
        shortDesc: "Pengingat servis AC, filter air, perbaikan kelistrikan, dan kontak tukang langganan.",
        icon: Building,
        to: "",
        badge: "Hunian",
        subMenus: [],
      },
      {
        id: "pantry",
        name: "Stok Dapur & Kulkas",
        shortDesc: "Inventaris sembako, bumbu masakan, dan radar tanggal kedaluwarsa bahan makanan.",
        icon: Coffee,
        to: "",
        badge: "Logistik",
        subMenus: [],
      },
      {
        id: "plants",
        name: "Tanaman & Kebun",
        shortDesc: "Kalender penyiraman tanaman hias, pemupukan berkala, dan catatan kondisi flora.",
        icon: Sparkles,
        to: "",
        badge: "Kebun",
        subMenus: [],
      },
      {
        id: "vehicles",
        name: "Kendaraan & Garasi",
        shortDesc: "Log ganti oli mobil/motor, jatuh tempo pajak STNK, dan konsumsi bahan bakar.",
        icon: ShieldCheck,
        to: "",
        badge: "Otomotif",
        subMenus: [],
      },
      {
        id: "budget",
        name: "Anggaran Belanja Domestik",
        shortDesc: "Pos pengeluaran belanja bulanan, tagihan listrik PLN, air PAM, dan internet.",
        icon: DollarSign,
        to: "/records/budget",
        badge: "Kas Rumah",
        subMenus: [
          { id: "monthly", label: "Pos Belanja Bulanan", componentCategory: "Templates" },
          { id: "bills", label: "Tagihan Utilitas", componentCategory: "Records" },
        ],
      },
      {
        id: "household_items",
        name: "Inventaris Rumah & Elektronik",
        shortDesc: "Pendataan perabotan hunian, status garansi aktif, kondisi barang, dan log servis berkala.",
        icon: Home,
        to: "/personal/household-tracker",
        badge: "Perabotan",
        subMenus: [
          { id: "rooms", label: "Ruang & Lokasi", componentCategory: "Settings" },
          { id: "warranty", label: "Status Garansi", componentCategory: "Records" },
        ],
      },
      {
        id: "grocery",
        name: "Daftar Belanja & Sembako",
        shortDesc: "Perencanaan belanja supermarket, siklus restock mingguan/bulanan & estimasi biaya.",
        icon: ShoppingCart,
        to: "/personal/grocery-list",
        badge: "Sembako",
        subMenus: [
          { id: "need-buy", label: "Perlu Dibeli", componentCategory: "Workflows" },
          { id: "in-cart", label: "Keranjang Belanja", componentCategory: "Features" },
        ],
      },
    ],
  },

  mode_relatives: {
    id: "mode_relatives",
    modeId: "relatives",
    label: "Mode Relatives",
    badge: "Family",
    desc: "Keluarga besar, silsilah generasi, silaturahmi, resep leluhur, tabungan keluarga, dan anabul.",
    icon: Users,
    ecosystem: "SOCIAL",
    ecosystemLabel: "People, Family & Society",
    apps: [
      {
        id: "family_tree",
        name: "Silsilah Pohon Keluarga",
        shortDesc: "Bagan interaktif generasi leluhur, hubungan kekerabatan trah, dan buku alamat domisili.",
        icon: Users,
        to: "",
        badge: "Genealogi",
        subMenus: [],
      },
      {
        id: "family_health",
        name: "Kesehatan & Rekam Medis",
        shortDesc: "Profil golongan darah, alergi anak/orang tua, riwayat vaksin, dan kontak darurat keluarga.",
        icon: HeartPulse,
        to: "",
        badge: "Medis",
        subMenus: [],
      },
      {
        id: "traditions",
        name: "Acara & Tradisi Bersama",
        shortDesc: "Kalender kumpul Idul Fitri/Natal, arisan trah, perayaan ulang tahun emas, dan kas acara.",
        icon: Calendar,
        to: "",
        badge: "Tradisi",
        subMenus: [],
      },
      {
        id: "family_recipes",
        name: "Resep Warisan Keluarga",
        shortDesc: "Resep rahasia turun-temurun, teknik memasak leluhur, dan kalkulator takaran porsi.",
        icon: Coffee,
        to: "",
        badge: "Resep Khas",
        subMenus: [],
      },
      {
        id: "family_budget",
        name: "Tabungan & Dana Bersama",
        shortDesc: "Pos dana pendidikan anak, tabungan kurban, dan kalkulator proyeksi masa depan.",
        icon: DollarSign,
        to: "",
        badge: "Dana Terarah",
        subMenus: [],
      },
      {
        id: "pet_care",
        name: "Hewan Peliharaan & Anabul",
        shortDesc: "Profil anabul kesayangan, buku vaksinasi hewan, jadwal dokter vet, dan grafik berat badan.",
        icon: Sparkles,
        to: "",
        badge: "Anabul",
        subMenus: [],
      },
    ],
  },

  mode_employment: {
    id: "mode_employment",
    modeId: "employment",
    label: "Mode Employment",
    badge: "Career",
    desc: "Eksekusi profesional, alur kerja pipeline, audit kepatuhan, pengadaan, dan evaluasi rekanan.",
    icon: Briefcase,
    ecosystem: "OPERATIONS",
    ecosystemLabel: "Productivity, Operations & Ownership",
    apps: [
      {
        id: "workflows",
        name: "Alur Kerja & Pipeline",
        shortDesc: "Pipeline proses operasional, tahapan status eksekusi, dan standarisasi alur antar-divisi.",
        icon: Layers,
        to: "",
        badge: "Pipeline",
        subMenus: [],
      },
      {
        id: "vendors",
        name: "Vendor & Mitra Layanan",
        shortDesc: "Direktori rekanan pihak ketiga, evaluasi SLA performa, dan jatuh tempo perpanjangan kontrak.",
        icon: Building,
        to: "",
        badge: "Rekanan",
        subMenus: [],
      },
      {
        id: "incidents",
        name: "Log Masalah & Insiden",
        shortDesc: "Pencatatan gangguan sistem/operasional, eskalasi penanganan, dan Root Cause Analysis (RCA).",
        icon: ShieldCheck,
        to: "",
        badge: "RCA Masalah",
        subMenus: [],
      },
      {
        id: "procurement",
        name: "Pengadaan & Purchase Orders",
        shortDesc: "Permintaan belanja alat modal, Purchase Orders (PO), dan matriks otorisasi anggaran.",
        icon: DollarSign,
        to: "",
        badge: "PO Belanja",
        subMenus: [],
      },
      {
        id: "compliance",
        name: "Kepatuhan & Audit Regulasi",
        shortDesc: "Matriks standar legalitas, kesiapan audit sertifikasi ISO/hukum, dan radar izin jatuh tempo.",
        icon: ShieldCheck,
        to: "",
        badge: "Audit & Izin",
        subMenus: [],
      },
      {
        id: "meetings",
        name: "Notulensi & Keputusan Rapat",
        shortDesc: "Pencatatan hasil rapat eksekutif, log konsensus final, dan tindak lanjut tugas (action items).",
        icon: Clock,
        to: "",
        badge: "Notulensi",
        subMenus: [],
      },
      {
        id: "certificates_pro",
        name: "Sertifikasi Profesi & Legalitas",
        shortDesc: "Pelacak masa berlaku sertifikasi profesional, lisensi keahlian, dan radar renewal.",
        icon: ShieldCheck,
        to: "/personal/certificate-tracker",
        badge: "Keahlian",
        subMenus: [
          { id: "pro", label: "Sertifikasi Ahli", componentCategory: "Records" },
          { id: "status", label: "Jatuh Tempo", componentCategory: "Automations" },
        ],
      },
      {
        id: "budget_rule",
        name: "Budget Tracker 50/30/20",
        shortDesc: "Evaluasi proporsi anggaran pendapatan operasional dan disiplin alokasi keuangan.",
        icon: PieChart,
        to: "/personal/budget-tracker",
        badge: "Alokasi",
        subMenus: [
          { id: "needs", label: "Needs 50%", componentCategory: "Templates" },
          { id: "wants", label: "Wants 30%", componentCategory: "Templates" },
        ],
      },
    ],
  },

  mode_owner: {
    id: "mode_owner",
    modeId: "owner",
    label: "Mode Owner",
    badge: "Equity",
    desc: "Akumulasi aset modal, kepemilikan saham ekuitas, lisensi kekayaan intelektual, dan properti.",
    icon: Crown,
    ecosystem: "OPERATIONS",
    ecosystemLabel: "Ownership & Portofolio Modal",
    apps: [
      {
        id: "finance_os",
        name: "Finance OS (Multi-Akun & Arus Kas)",
        shortDesc: "Sistem keuangan mendalam: multi-akun bank, arus kas masuk/keluar, donut breakdown & tren bulanan.",
        icon: Wallet,
        to: "/personal/finance-os",
        badge: "Treasury OS",
        subMenus: [
          { id: "accounts", label: "Akun Bank & Kas", componentCategory: "Records" },
          { id: "trend", label: "Tren Arus Kas", componentCategory: "Analytics" },
        ],
      },
      {
        id: "detailed_assets",
        name: "Inventaris Aset Modal Terperinci",
        shortDesc: "Pencatatan aset modal, nilai perolehan, taksiran nilai pasar kini, dan kategori aset.",
        icon: Landmark,
        to: "/personal/assets",
        badge: "Aset Rinci",
        subMenus: [
          { id: "list", label: "Daftar Aset", componentCategory: "Records" },
          { id: "valuation", label: "Total Nilai Pasar", componentCategory: "Analytics" },
        ],
      },
      {
        id: "assets",
        name: "Aset Modal & Portofolio",
        shortDesc: "Inventaris mesin, server, kendaraan operasional bernilai tinggi, serta depresiasi aset.",
        icon: Building,
        to: "",
        badge: "Inventaris Modal",
        subMenus: [],
      },
      {
        id: "ip_licenses",
        name: "Hak Cipta, Lisensi & IP",
        shortDesc: "Manajemen sertifikat merek terdaftar, domain web, paten teknologi, dan lisensi software.",
        icon: ShieldCheck,
        to: "",
        badge: "Aset Intelektual",
        subMenus: [],
      },
      {
        id: "cap_table",
        name: "Struktur Saham & Cap Table",
        shortDesc: "Tabel permodalan pemilik, alokasi porsi persentase lembar saham, dan jadwal vesting.",
        icon: BarChart3,
        to: "",
        badge: "Ekuitas Usaha",
        subMenus: [],
      },
      {
        id: "investments",
        name: "Portofolio Investasi & Treasury",
        shortDesc: "Instrumen pasar modal, obligasi pemerintah (SBN), saham dividen, dan alokasi aset treasury.",
        icon: DollarSign,
        to: "",
        badge: "Treasury",
        subMenus: [],
      },
      {
        id: "real_estate",
        name: "Properti & Lahan Komersial",
        shortDesc: "Sertifikat tanah SHM/HGB, nilai appraisal, status kontrak sewa penyewa, dan kalkulator cap rate.",
        icon: Building,
        to: "",
        badge: "Properti",
        subMenus: [],
      },
      {
        id: "valuation",
        name: "Model Valuasi Bisnis",
        shortDesc: "Metodologi discounted cash flow (DCF), multiple industri, dan proyeksi nilai valuasi usaha.",
        icon: BarChart3,
        to: "/valuasi",
        badge: "Valuasi",
        subMenus: [
          { id: "dcf", label: "Metode DCF", componentCategory: "Tools" },
          { id: "multiple", label: "Multiple EBITDA", componentCategory: "Analytics" },
        ],
      },
    ],
  },

  mode_public: {
    id: "mode_public",
    modeId: "public",
    label: "Mode Public",
    badge: "External",
    desc: "Kemasyarakatan RT/RW, aksi kerelawanan, filantropi donasi, agenda komunitas, dan aspirasi fasum.",
    icon: Globe,
    ecosystem: "SOCIAL",
    ecosystemLabel: "People, Family & Society",
    apps: [
      {
        id: "civic",
        name: "Warga & Lingkungan RT/RW",
        shortDesc: "Direktori pengurus RT/RW, kontak darurat satpam/puskesmas, dan zonasi fasilitas publik.",
        icon: Building,
        to: "",
        badge: "Lingkungan",
        subMenus: [],
      },
      {
        id: "volunteering",
        name: "Sukarelawan & Aksi Sosial",
        shortDesc: "Pencatatan inisiatif sosial kemasyarakatan, organisasi nirlaba, dan log jam dedikasi sosial.",
        icon: Users,
        to: "",
        badge: "Relawan",
        subMenus: [],
      },
      {
        id: "charity",
        name: "Filantropi & Donasi",
        shortDesc: "Catatan riwayat donasi sosial, komitmen zakat tahunan, dan rekapitulasi dampak bantuan.",
        icon: HeartPulse,
        to: "",
        badge: "Filantropi",
        subMenus: [],
      },
      {
        id: "community_events",
        name: "Acara & Agenda Warga",
        shortDesc: "Papan jadwal kerja bakti, rapat warga RT/RW, peringatan 17 Agustus, dan alokasi kas panitia.",
        icon: Calendar,
        to: "",
        badge: "Agenda",
        subMenus: [],
      },
      {
        id: "advocacy",
        name: "Aspirasi & Laporan Fasum",
        shortDesc: "Pelaporan kerusakan fasilitas umum (lampu jalan, saluran air) dan matriks urgensi publik.",
        icon: ShieldCheck,
        to: "",
        badge: "Fasilitas Umum",
        subMenus: [],
      },
    ],
  },
};

const GRADIENT_PALETTES = [
  "bg-linear-to-br from-indigo-500 to-indigo-700",
  "bg-linear-to-br from-blue-500 to-cyan-600",
  "bg-linear-to-br from-emerald-500 to-teal-700",
  "bg-linear-to-br from-amber-500 to-orange-600",
  "bg-linear-to-br from-rose-500 to-pink-600",
  "bg-linear-to-br from-purple-500 to-violet-700",
  "bg-linear-to-br from-sky-500 to-blue-700",
  "bg-linear-to-br from-teal-500 to-emerald-700",
];

export function getGradient(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % GRADIENT_PALETTES.length;
  return GRADIENT_PALETTES[idx];
}

interface ModeFlipCardProps {
  app: ModeAppCard;
  ecosystem: string;
  isFav: boolean;
  toggleFavorite: (to: string) => void;
  gradient?: string;
}

export const ModeFlipCard = ({
  app,
  ecosystem,
  isFav,
  toggleFavorite,
  gradient,
}: ModeFlipCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const kembaliBtnClass = useKembaliButtonClass();
  const currentPageId = useCurrentLauncherPage();
  const { isCardMovedOut } = useCardPageMover();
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

  const AppIcon = app.icon;
  const cardGradient = gradient || app.accentColor || getGradient(app.name);
  const { customColor } = useCardIconColor(app.name, app.to);
  const { customPresetIcon, customImageSrc } = useCardIconImage(app.name, app.to);
  const DisplayIcon = customPresetIcon || AppIcon;
  const iconBg = resolveIconBg(customColor, cardGradient);
  const { isPinned, togglePin } = usePinnedCards(currentPageId);
  const isCardPinned = isPinned(app.to || app.name, currentPageId);

  const categoryGroups = buildModuleCategoryGroups(app.subMenus, app.to);
  const {
    selectedComponent,
    hiddenComponents,
    resetComponentFilter,
    toggleHideComponent,
    unhideAllComponents,
  } = useCardComponentFilter(app.name, app.to);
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
    app.subMenus?.length || 0,
  ]);

  if (currentPageId && isCardMovedOut(currentPageId, app.to, app.name)) {
    return null;
  }

  const moveData = currentPageId
    ? {
        cardKey: makeMovedCardKey(currentPageId, app.to, app.name),
        originPageId: currentPageId,
        currentPageId,
        to: app.to,
        badge: app.badge || ecosystem,
        shortDesc: app.shortDesc,
        gradient: cardGradient,
        icon: app.icon,
        features: app.to
          ? app.subMenus?.map((sub) => ({
              title: sub.label,
              to: app.to,
            }))
          : [],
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
      }
    : undefined;

  const renderCornerMenu = (variant: "corner" | "button" = "corner") => (
    <CardMoreMenu
      title={app.name}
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

  const renderCardHeader = (inFloatingModal = false) => {
    const headerInner = (
      <>
        <div
          data-window-card-avatar={inFloatingModal ? undefined : "true"}
          className={`h-11 w-11 rounded-full overflow-hidden flex items-center justify-center text-white shadow-xs shrink-0 ${iconBg.className} ${app.to ? "group-hover/header:scale-105" : ""} transition-all`}
          style={iconBg.style}
        >
          {customImageSrc ? (
            <img src={customImageSrc} alt={app.name} className="h-full w-full object-cover" />
          ) : (
            <DisplayIcon className="h-5 w-5 opacity-90 drop-shadow-sm" strokeWidth={1.75} />
          )}
        </div>
        <div className="min-w-0">
          <h4 className={`font-bold text-base text-foreground ${app.to ? "group-hover/header:text-primary" : ""} transition-colors truncate`}>
            {app.name}
          </h4>
          {app.badge && (
            <span className="text-[11px] text-muted-foreground truncate block mt-0.5">
              {app.badge}
            </span>
          )}
        </div>
      </>
    );

    return (
    <div
      data-window-card-header={inFloatingModal ? undefined : "true"}
      className="flex items-start justify-between gap-2.5 pr-2 shrink-0"
    >
      {app.to ? (
        <Link
          to={app.to as any}
          onClick={inFloatingModal ? closeExpand : undefined}
          className="flex items-center gap-3 group/header min-w-0 flex-1 outline-none"
        >
          {headerInner}
        </Link>
      ) : (
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {headerInner}
        </div>
      )}

      {isCardPinned && (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              togglePin(app.to || app.name, currentPageId);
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
  };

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
        title={app.name}
        isExpanded={inFloatingModal ? true : isExpanded}
        onToggleExpand={inFloatingModal ? closeExpand : toggleExpand}
        hasOverflow={isOverflowing}
      />
    </div>
  );

  const renderCardBody = (inFloatingModal = false) => {
    if (!categoryGroups || categoryGroups.length === 0) {
      if (!app.shortDesc) return null;
      return (
        <div className="mt-3 pt-1 flex flex-col flex-1 justify-center">
          <p className={`text-xs text-muted-foreground leading-relaxed ${inFloatingModal ? "" : "line-clamp-4"}`}>
            {app.shortDesc}
          </p>
        </div>
      );
    }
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
          <div className="flex flex-wrap justify-center gap-1.5">
            {group.items
              .filter((item) => Boolean(item.to) && !item.inverted)
              .map((item, idx) => (
                <Link
                  key={idx}
                  to={item.to as any}
                  onClick={inFloatingModal ? closeExpand : undefined}
                  data-non-mvp-pill={isMvpRoute(item.to) ? undefined : "true"}
                  title={getFeaturePillTitle(item.title, item.desc, item.to)}
                  className={getFeaturePillClassName(item.to)}
                >
                  <span className="module-chip-label whitespace-normal">{item.title}</span>
                </Link>
              ))}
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
        <div className="space-y-3.5">
          {sections.map((section, sIdx) =>
            section.type === "pair" && section.groups.length > 1 ? (
              <div
                key={`pair-${sIdx}`}
                className="w-full max-w-[320px] mx-auto grid grid-cols-2 gap-x-2 gap-y-3.5 items-start"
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
      <div className="space-y-3">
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
          title={app.name}
          subtitle={app.badge || ecosystem}
          to={app.to}
          icon={DisplayIcon}
          customImageSrc={customImageSrc}
          iconBg={iconBg}
          isPinned={isCardPinned}
          onUnpin={() => togglePin(app.to || app.name, currentPageId)}
          onOpenBook={
            isBookHost
              ? () =>
                  openIconBook({
                    title: app.name,
                    subtitle: app.badge || ecosystem,
                    shortDesc: app.shortDesc,
                    to: app.to,
                    icon: DisplayIcon,
                    customImageSrc,
                    iconBg,
                    components: buildLauncherBookComponents({
                      categoryGroups,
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
          {/* Front Face - Mengikuti gaya bersih kotak Tools 100 */}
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

              {/* Submenu Fitur Chips */}
              {categoryGroups && categoryGroups.length > 0 && (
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
              )}
            </div>

            {/* Action Bottom Bar - Expand & Panah Flip di bawah kanan */}
            {renderCardFooter(false)}
          </div>

          {/* Back Face (Warna icon app + tombol kembali di ujung bawah kanan persis Tools 100) */}
          <div
            data-window-card-face="back"
            className={`absolute inset-0 w-full h-full rounded-[28px] ${cardGradient} p-4 shadow-lg border border-white/20 flex flex-col justify-end items-end overflow-hidden ${
              isFlipped ? "pointer-events-auto" : "pointer-events-none"
            }`}
            style={{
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

export function ModeSectionView({
  modeId,
  favorites: externalFavorites,
  toggleFavorite: externalToggleFavorite,
}: {
  modeId: string;
  favorites?: string[];
  toggleFavorite?: (to: string) => void;
}) {
  const { favorites: hookFavorites, toggleFavorite: hookToggleFavorite } = useFavorites();
  const favorites = externalFavorites ?? hookFavorites;
  const toggleFavorite = externalToggleFavorite ?? hookToggleFavorite;

  if (
    modeId === "mode_employment" ||
    modeId === "employment" ||
    modeId === "work_productivity" ||
    modeId === "mode_work_productivity"
  ) {
    return <WorkProductivityPage isEmbedded={true} />;
  }

  if (
    modeId === "mode_personal" ||
    modeId === "personal" ||
    modeId === "mode_personal_life" ||
    modeId === "personal_life" ||
    modeId === "personal-life" ||
    modeId === "personal-life-and-profile-management"
  ) {
    return <PersonalLifePage isEmbedded={true} />;
  }

  if (
    modeId === "mode_owner" ||
    modeId === "owner" ||
    modeId === "mode_business" ||
    modeId === "business" ||
    modeId === "mode_business_operations" ||
    modeId === "business_operations" ||
    modeId === "business-operations" ||
    modeId === "business_administration" ||
    modeId === "business-administration" ||
    modeId === "business-administration-and-operations-management"
  ) {
    return <BusinessOperationsCustomersPage isEmbedded={true} />;
  }

  if (
    modeId === "mode_creative" ||
    modeId === "creative" ||
    modeId === "creative_workspace" ||
    modeId === "creative-workspace" ||
    modeId === "creative-workspace-and-media-production"
  ) {
    return <CreativeWorkspaceMediaPage isEmbedded={true} />;
  }

  if (
    modeId === "mode_research" ||
    modeId === "research" ||
    modeId === "research_frameworks" ||
    modeId === "research-frameworks" ||
    modeId === "research-foundations-and-reference-frameworks" ||
    modeId === "mode_student" ||
    modeId === "student" ||
    modeId === "knowledge" ||
    modeId === "knowledge-and-learning"
  ) {
    return <ResearchFrameworksPage isEmbedded={true} />;
  }

  if (
    modeId === "mode_family" ||
    modeId === "family" ||
    modeId === "family_records" ||
    modeId === "family-records" ||
    modeId === "family-records-and-household-planning" ||
    modeId === "household-planning-and-family-records" ||
    modeId === "mode_household" ||
    modeId === "household" ||
    modeId === "home-leisure"
  ) {
    return <PersonalLifePage isEmbedded={true} />;
  }

  if (
    modeId === "mode_public_affairs" ||
    modeId === "public_affairs" ||
    modeId === "public-affairs" ||
    modeId === "mode_public" ||
    modeId === "public" ||
    modeId === "policy" ||
    modeId === "public-relations-and-policy-affairs" ||
    modeId === "policy-affairs-and-public-relations"
  ) {
    return <PublicRelationsPolicyAffairsPage isEmbedded={true} />;
  }

  if (
    modeId === "mode_networks" ||
    modeId === "networks" ||
    modeId === "contact_directory" ||
    modeId === "contact-directory" ||
    modeId === "social_networks" ||
    modeId === "social-networks" ||
    modeId === "contact-directory-and-social-networks" ||
    modeId === "mode_relatives" ||
    modeId === "relatives" ||
    modeId === "family-community"
  ) {
    return <ContactDirectoryNetworksPage isEmbedded={true} />;
  }

  if (
    modeId === "mode_sharia" ||
    modeId === "sharia" ||
    modeId === "sharia-values" ||
    modeId === "islamic-principles" ||
    modeId === "islamic-principles-and-sharia-values" ||
    modeId === "islamic_principles"
  ) {
    return <IslamicPrinciplesShariaValuesPage isEmbedded={true} />;
  }

  if (
    modeId === "mode_phase_side" ||
    modeId === "phase_side" ||
    modeId === "phase-side" ||
    modeId === "phase-mutual-self-organization"
  ) {
    return <PhaseSidePage isEmbedded={true} />;
  }

  const config = MODE_CONFIGS[modeId];
  if (!config) return null;

  return (
    <ModeSectionContent
      config={config}
      favorites={favorites}
      toggleFavorite={toggleFavorite}
    />
  );
}

function ModeSectionContent({
  config,
  favorites,
  toggleFavorite,
}: {
  config: ModeDefinition;
  favorites: string[];
  toggleFavorite: (to: string) => void;
}) {
  const { pinnedList } = usePinnedCards(config.id);
  const Icon = config.icon;
  const sortedApps = sortCardsWithPinned(
    config.apps,
    (a) => a.to || a.name,
    pinnedList
  );

  return (
    <LauncherPageProvider pageId={config.id}>
      <div className="w-full mx-auto pt-3 sm:pt-4 space-y-8 sm:space-y-9 animate-in fade-in duration-300">
        {/* Title (Matching MBA Page Header Style) */}
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground/90 tracking-tight flex items-center justify-center gap-2.5">
            <span>{config.label}</span>
          </h2>
        </div>

        {/* Grid Aplikasi Terintegrasi - Mengikuti gaya kotak Tools 100 */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {sortedApps.map((app) => (
            <ModeFlipCard
              key={app.id}
              app={app}
              ecosystem={config.ecosystem}
              isFav={favorites.includes(app.to)}
              toggleFavorite={toggleFavorite}
              gradient={getGradient(app.name)}
            />
          ))}
          <MovedCardsGridItems pageId={config.id} />
        </div>
      </div>
    </LauncherPageProvider>
  );
}
