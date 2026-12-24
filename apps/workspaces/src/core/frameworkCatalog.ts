/**
 * Lightweight MBA framework catalog metadata.
 * Kept separate from src/frameworkData.ts so routes, navigation, and search
 * do not pull the full ~230 KB encyclopedia (drafts, tutorials, action plans)
 * into the initial entry bundle.
 */
import type { FrameworkCategory, MBAPillar } from "@/core/frameworkTypes";

export type { FrameworkCategory, MBAPillar } from "@/core/frameworkTypes";

export const MBA_PILLARS: MBAPillar[] = [
  {
    id: "strategy",
    name: "Strategy",
    description: "Analisis posisi kompetitif, formulasi arah strategis korporat, model bisnis, dan pengambilan keputusan berbasis data.",
    categories: ["Competitive Analysis", "Growth Strategy", "Business Design", "Feasibility Analysis", "Decision Frameworks"],
  },
  {
    id: "commercial",
    name: "Commercial",
    description: "Pertumbuhan komersial, bauran pemasaran, customer experience, manajemen siklus produk, dan akselerasi revenue penjualan.",
    categories: ["Marketing Management", "Customer Experience", "Product Discovery", "Agile Delivery", "Sales Pipeline", "Pricing Economics"],
  },
  {
    id: "finance",
    name: "Finance",
    description: "Kesehatan finansial, rasio profitabilitas, kelayakan penganggaran modal (capital budgeting), dan titik impas (BEP).",
    categories: ["Financial Analysis"],
  },
  {
    id: "operations",
    name: "Operations",
    description: "Keunggulan operasional, efisiensi proses Six Sigma, manajemen alur kerja proyek, dan penjaminan kualitas berkesinambungan.",
    categories: ["Operations Management", "Project Management", "Quality Management"],
  },
  {
    id: "organization",
    name: "Organization",
    description: "Manajemen modal manusia, budaya kerja, transformasi perubahan organisasi, dan pelacakan kinerja terukur.",
    categories: ["Talent Development", "Team Culture", "Change Management", "Performance Management"],
  },
  {
    id: "innovation",
    name: "Innovation",
    description: "Penciptaan nilai terobosan, akselerasi inovasi lean, perancangan masa depan teknologi, dan keberlanjutan ESG.",
    categories: ["Ideation Frameworks", "Venture Validation", "Technology Futures", "Sustainability"],
  },
  {
    id: "governance",
    name: "Governance",
    description: "Tata kelola perusahaan, manajemen risiko, analisis kebijakan publik, dan komunikasi krisis serta reputasi korporat.",
    categories: ["Risk Management", "Policy Management", "Brand Messaging", "Stakeholder Relations"],
  },
  {
    id: "analytics",
    name: "Analytics",
    description: "Pemodelan kuantitatif, analisis keseimbangan ekonomi mikro-makro, input-output multisektor, dan visualisasi data multi-sumbu.",
    categories: ["Quantitative Analysis"],
  },
];

export const CATEGORIES: FrameworkCategory[] = [
  // 1. Strategy
  {
    "name": "Competitive Analysis",
    "pillar": "Strategy",
    "frameworks": [
      "SWOT Analysis",
      "TOWS Matrix",
      "PESTEL Analysis",
      "Porter's Five Forces",
      "VRIO Framework",
      "Value Chain Analysis"
    ]
  },
  {
    "name": "Growth Strategy",
    "pillar": "Strategy",
    "frameworks": [
      "BCG Matrix",
      "GE-McKinsey Matrix",
      "Ansoff Matrix",
      "Blue Ocean Strategy (ERRC)",
      "Value Disciplines Model"
    ]
  },
  {
    "name": "Business Design",
    "pillar": "Strategy",
    "frameworks": [
      "Business Model Canvas (BMC)",
      "Lean Canvas",
      "Value Proposition Canvas",
      "Empathy Map"
    ]
  },
  {
    "name": "Feasibility Analysis",
    "pillar": "Strategy",
    "frameworks": [
      "Cost-Benefit Analysis (CBA)",
      "Business Case Analysis",
      "Decision Tree Analysis",
      "Pareto Analysis (80/20)"
    ]
  },
  {
    "name": "Decision Frameworks",
    "pillar": "Strategy",
    "frameworks": [
      "Decision Matrix (Pugh)",
      "Analytical Hierarchy Process (AHP)",
      "Eisenhower Matrix",
      "Six Thinking Hats"
    ]
  },

  // 2. Commercial
  {
    "name": "Marketing Management",
    "pillar": "Commercial",
    "frameworks": [
      "STP Framework",
      "4P/7P Marketing Mix",
      "Product Life Cycle (PLC)"
    ]
  },
  {
    "name": "Customer Experience",
    "pillar": "Commercial",
    "frameworks": [
      "Customer Journey Map (CJM)",
      "Kano Model"
    ]
  },
  {
    "name": "Product Discovery",
    "pillar": "Commercial",
    "frameworks": [
      "Product Vision Board",
      "Kano Feature Prioritization",
      "RICE Scoring Model",
      "MoSCoW Prioritization",
      "Opportunity Solution Tree"
    ]
  },
  {
    "name": "Agile Delivery",
    "pillar": "Commercial",
    "frameworks": [
      "Scrum / Kanban Board",
      "User Story Mapping",
      "Dual-Track Agile Framework"
    ]
  },
  {
    "name": "Sales Pipeline",
    "pillar": "Commercial",
    "frameworks": [
      "MEDDPICC Framework",
      "BANT Framework",
      "SPIN Selling Framework",
      "Revenue Engine (Flywheel)"
    ]
  },
  {
    "name": "Pricing Economics",
    "pillar": "Commercial",
    "frameworks": [
      "Pricing Matrix",
      "Value-Based Pricing Canvas",
      "Unit Economics (CLV/CAC)",
      "Churn Analysis Matrix"
    ]
  },

  // 3. Finance
  {
    "name": "Financial Analysis",
    "pillar": "Finance",
    "frameworks": [
      "Analisis Rasio Keuangan",
      "Capital Budgeting (ROI, NPV, IRR)",
      "Break-Even Analysis (BEP)"
    ]
  },

  // 4. Operations
  {
    "name": "Operations Management",
    "pillar": "Operations",
    "frameworks": [
      "Six Sigma (DMAIC)",
      "SIPOC Diagram"
    ]
  },
  {
    "name": "Project Management",
    "pillar": "Operations",
    "frameworks": [
      "RACI Matrix",
      "Gantt Chart"
    ]
  },
  {
    "name": "Quality Management",
    "pillar": "Operations",
    "frameworks": [
      "Fishbone Diagram (Ishikawa)",
      "PDCA Cycle",
      "House of Quality (HOQ / QFD)"
    ]
  },

  // 5. Organization
  {
    "name": "Talent Development",
    "pillar": "Organization",
    "frameworks": [
      "9-Box Talent Grid",
      "360-Degree Feedback",
      "Kirkpatrick 4-Level Model",
      "EVP Canvas"
    ]
  },
  {
    "name": "Team Culture",
    "pillar": "Organization",
    "frameworks": [
      "Situational Leadership",
      "Johari Window",
      "Culture Map",
      "Lencioni's 5 Dysfunctions"
    ]
  },
  {
    "name": "Change Management",
    "pillar": "Organization",
    "frameworks": [
      "McKinsey 7S Framework",
      "Kotter's 8-Step Change",
      "Force Field Analysis"
    ]
  },
  {
    "name": "Performance Management",
    "pillar": "Organization",
    "frameworks": [
      "Balanced Scorecard (BSC)",
      "OKR Framework",
      "SMART Criteria"
    ]
  },

  // 6. Innovation
  {
    "name": "Ideation Frameworks",
    "pillar": "Innovation",
    "frameworks": [
      "Design Thinking",
      "Doblin's 10 Types Innovation",
      "SCAMPER Ideation Canvas",
      "Open Innovation Model"
    ]
  },
  {
    "name": "Venture Validation",
    "pillar": "Innovation",
    "frameworks": [
      "Lean Startup Loop",
      "MVP Canvas",
      "Value Proposition Testing"
    ]
  },
  {
    "name": "Technology Futures",
    "pillar": "Innovation",
    "frameworks": [
      "Technology Readiness (TRL)",
      "Horizon Scanning (Futures)",
      "Gartner Hype Cycle"
    ]
  },
  {
    "name": "Sustainability",
    "pillar": "Innovation",
    "frameworks": [
      "ESG Materiality Matrix",
      "Triple Bottom Line (TBL)",
      "Circular Economy (Butterfly)",
      "Carbon Footprint (Scope 1-3)"
    ]
  },

  // 7. Governance
  {
    "name": "Risk Management",
    "pillar": "Governance",
    "frameworks": [
      "Risk Assessment Matrix",
      "FMEA Framework",
      "ISO 31000 Risk Management",
      "Business Continuity Plan (BCP)"
    ]
  },
  {
    "name": "Policy Management",
    "pillar": "Governance",
    "frameworks": [
      "Logical Framework Analysis",
      "Stakeholder Power-Interest",
      "Analisis Kebijakan Public (Dunn)"
    ]
  },
  {
    "name": "Brand Messaging",
    "pillar": "Governance",
    "frameworks": [
      "SCR Framework (Minto)",
      "Brand Archetypes",
      "PESO Model",
      "Press Release Canvas"
    ]
  },
  {
    "name": "Stakeholder Relations",
    "pillar": "Governance",
    "frameworks": [
      "Crisis Communication (SCCT)",
      "Issue Life Cycle",
      "Stakeholder Engagement",
      "Carroll's CSR Pyramid"
    ]
  },

  // 8. Analytics
  {
    "name": "Quantitative Analysis",
    "pillar": "Analytics",
    "frameworks": [
      "Supply-Demand Analysis",
      "Input-Output Analysis",
      "Radar / Spider Chart"
    ]
  }
];

export const FRAMEWORK_ALIAS_PAIRS: [string, string][] = [
  ["Pricing Matrix", "Pricing Matrix & Elasticity"],
  ["Doblin's 10 Types Innovation", "Doblin\u2019s 10 Types Innovation"],
  ["Lencioni's 5 Dysfunctions", "Lencioni\u2019s 5 Dysfunctions"],
  ["Kotter's 8-Step Change", "Kotter\u2019s 8-Step Change"],
  ["Carroll's CSR Pyramid", "Carroll\u2019s CSR Pyramid"],
];

export const FRAMEWORK_DESCRIPTIONS: Record<string, string> = {
  "Eisenhower Matrix": "Kerangka kerja manajemen waktu dan prioritisasi tugas yang membagi aktivitas ke dalam 4 kuadran berdasarkan tingkat kepentingan (Importance) dan kegentingan (Urgency).",
  "SWOT Analysis": "Kerangka evaluasi strategis untuk mengidentifikasi Kekuatan (Strengths), Kelemahan (Weaknesses), Peluang (Opportunities), dan Ancaman (Threats).",
  "TOWS Matrix": "Evolusi dari SWOT yang secara langsung memasangkan faktor internal dan eksternal untuk merumuskan strategi yang dapat dieksekusi (Actionable Strategies).",
  "PESTEL Analysis": "Alat makro-ekonomi untuk menganalisis lanskap eksternal: Political, Economic, Social, Technological, Environmental, dan Legal.",
  "Porter's Five Forces": "Model untuk mengukur tingkat intensitas persaingan dan profitabilitas dalam suatu industri berdasarkan 5 kekuatan tawar-menawar.",
  "VRIO Framework": "Alat evaluasi internal untuk menentukan apakah sumber daya/aset perusahaan memiliki keunggulan kompetitif jangka panjang.",
  "Value Chain Analysis": "Memecah proses operasional perusahaan dari bahan baku hingga purna-jual untuk melihat di mana nilai tambah (margin) tercipta.",
  "BCG Matrix": "Matriks portofolio produk berdasarkan pangsa pasar (Market Share) dan pertumbuhan pasar (Market Growth).",
  "GE-McKinsey Matrix": "Versi lebih kompleks dari BCG Matrix, menggunakan grid 3x3 untuk menilai daya tarik industri vs kekuatan unit bisnis.",
  "Ansoff Matrix": "Alat perencanaan strategis untuk mencari arah pertumbuhan bisnis berbasis produk dan pasar (Baru vs Lama).",
  "Blue Ocean Strategy (ERRC)": "Strategi keluar dari persaingan berdarah (Red Ocean) dengan menciptakan ruang pasar baru melalui kerangka ERRC (Eliminate, Reduce, Raise, Create).",
  "Value Disciplines Model": "Fokus strategis perusahaan dalam 1 dari 3 disiplin utama agar tidak menjadi 'medioker' di segala hal.",
  "Business Model Canvas (BMC)": "Alat visual yang memetakan elemen logika bagaimana bisnis menciptakan, memberikan, dan menangkap nilai (uang).",
  "Lean Canvas": "Adaptasi BMC berfokus pada startup oleh Ash Maurya, menggantikan blok operasional dengan Problem, Solution, Key Metrics, dan Unfair Advantage.",
  "Value Proposition Canvas": "Kerangka karya Strategyzer untuk memastikan kecocokan antara produk (Value Map) dan pasar (Customer Profile).",
  "Empathy Map": "Alat visual kolaboratif untuk membangun empati mendalam terhadap pengguna atau pembeli sasaran.",
  "STP Framework": "Kerangka kerja pemasaran klasik (Segmentation, Targeting, Positioning) untuk memilih segmen audiens yang paling menguntungkan dan memposisikan brand di benak mereka.",
  "4P/7P Marketing Mix": "Kombinasi taktis instrumen pemasaran (Product, Price, Place, Promotion + People, Process, Physical Evidence) untuk mempengaruhi permintaan pasar.",
  "Customer Journey Map (CJM)": "Visualisasi kronologis setiap titik sentuh (touchpoint) yang dialami pelanggan dari pertama kali mengenal brand hingga menjadi pembeli loyal.",
  "Kano Model": "Kerangka klasifikasi fitur produk karya Noriaki Kano berdasarkan pengaruhnya terhadap kepuasan pelanggan.",
  "Product Life Cycle (PLC)": "Siklus hidup produk di pasar yang terdiri dari 4 fase: Pengenalan (Introduction), Pertumbuhan (Growth), Kematangan (Maturity), dan Penurunan (Decline).",
  "Decision Tree Analysis": "Model visual grafis berbentuk pohon percabangan untuk memetakan alternatif keputusan, probabilitas ketidakpastian, dan Expected Monetary Value (EMV).",
  "Decision Matrix (Pugh)": "Matriks Pugh untuk membandingkan beberapa konsep/ide desain terhadap kriteria terbobot relatif terhadap satu solusi acuan (Baseline).",
  "Pareto Analysis (80/20)": "Prinsip Pareto yang menyatakan bahwa 80% hasil (atau masalah) berasal dari 20% penyebab penting (the vital few vs the trivial many).",
  "Analytical Hierarchy Process (AHP)": "Metode pengambilan keputusan multikriteria Thomas Saaty dengan memecah masalah kompleks menjadi hierarki dan menggunakan perbandingan berpasangan (pairwise comparison) serta rasio konsistensi (CR < 0.1).",
  "Six Thinking Hats": "Teknik berpikir paralel Edward de Bono menggunakan 6 topi warna metaforis: Putih (Fakta/Data), Merah (Emosi/Intuisi), Hitam (Kritik/Risiko), Kuning (Optimisme/Manfaat), Hijau (Kreativitas/Ide), Biru (Manajemen Proses).",
  "Supply-Demand Analysis": "Analisis mikroekonomi tentang interaksi antara kurva penawaran (produsen) dan permintaan (konsumen) dalam menentukan harga ekuilibrium pasar dan elastisitas kuantitas.",
  "Input-Output Analysis": "Model ekonomi kuantitatif Wassily Leontief yang memetakan keterkaitan saling ketergantungan (interdependencies) transaksi antar-sektor industri dalam suatu perekonomian atau rantai pasok perusahaan.",
  "Radar / Spider Chart": "Grafik visualisasi data dua dimensi multi-variabel untuk membandingkan performa atau profil kompetensi pada 5 hingga 8 dimensi metrik secara simultan.",
  "Product Vision Board": "Alat visual Roman Pichler untuk merangkum visi produk jangka panjang, target kelompok pengguna, kebutuhan mendalam, fitur pembeda, dan tujuan bisnis perusahaan.",
  "Kano Feature Prioritization": "Metode kuantitatif Noriaki Kano untuk memprioritaskan fitur produk berdasarkan kepuasan pelanggan: Basic/Must-be, Performance/One-dimensional, Attractive/Delighter, dan Indifferent.",
  "Scrum / Kanban Board": "Sistem manajemen kerja visual Agile untuk melacak alur tugas: Backlog -> To Do -> In Progress -> Code Review/Testing -> Done, dengan batasan Work-In-Progress (WIP).",
  "RICE Scoring Model": "Metode kuantitatif prioritas proyek karya Intercom: RICE Score = (Reach x Impact x Confidence) / Effort.",
  "MoSCoW Prioritization": "Teknik kategorisasi kebutuhan proyek ke dalam 4 kotak: Must Have (Kritis mutlak), Should Have (Penting tapi ada alternatif), Could Have (Bagus jika ada), Won't Have (Tidak sekarang).",
  "User Story Mapping": "Alat visualisasi Jeff Patton untuk menyusun backlog produk berdasarkan perjalanan pengguna (User Backbone) secara horizontal dan prioritas rilis (Walking Skeleton / MVP) secara vertikal.",
  "Opportunity Solution Tree": "Visualisasi Teresa Torres untuk menghubungkan Desired Outcome (Hasil Bisnis yang Diinginkan) dengan Opportunities (Masalah Pengguna), Solutions (Solusi Alternatif), dan Assumption Tests (Uji Asumsi).",
  "Dual-Track Agile Framework": "Model kerja produk yang menjalankan dua jalur paralel secara simultan: Discovery Track (Eksplorasi & Validasi apa yang harus dibuat) dan Delivery Track (Rekayasa software berkualitas produksi).",
  "Lean Startup Loop": "Siklus iteratif Build-Measure-Learn untuk memvalidasi ide bisnis baru dengan cepat dan meminimalkan pemborosan modal melalui Minimum Viable Product (MVP).",
  "Design Thinking": "Proses pemecahan masalah berpusat pada manusia (human-centered) melalui 5 tahap: Empathize, Define, Ideate, Prototype, dan Test.",
  "Fishbone Diagram (Ishikawa)": "Diagram sebab-akibat berbentuk tulang ikan untuk mengurai seluruh potensi akar penyebab masalah operasional ke dalam kategori 6M (Man, Machine, Method, Material, Measurement, Milieu/Environment).",
  "PDCA Cycle": "Siklus perbaikan berkelanjutan (Kaizen) 4 langkah berulang: Plan (Rencanakan), Do (Jalankan skala kecil), Check (Evaluasi hasil), Act (Standarisasi dan teruskan).",
  "House of Quality (HOQ / QFD)": "Matriks inti Quality Function Deployment (QFD) yang menerjemahkan Voice of Customer (keinginan pelanggan) menjadi karakteristik teknis dan spesifikasi rekayasa produk.",
  "McKinsey 7S Framework": "Model penyelarasan organisasi holistik yang menghubungkan 7 elemen: Tiga elemen keras/Hard (Strategy, Structure, Systems) dan empat elemen lunak/Soft (Shared Values, Style, Staff, Skills).",
  "Kotter's 8-Step Change": "Proses 8 langkah transformasi organisasi karya John Kotter untuk memimpin perubahan besar dan mengatasi resistensi internal secara bertahap.",
  "Force Field Analysis": "Alat analisis Kurt Lewin untuk menimbang keseimbangan antara Kekuatan Pendorong (Driving Forces yang mendukung perubahan) dan Kekuatan Penghambat (Restraining Forces yang menentang perubahan).",
  "Logical Framework Analysis": "Logframe / Matriks Logis adalah alat perencanaan dan manajemen proyek terstruktur yang merangkum Goal (Tujuan Jangka Panjang), Purpose (Hasil Langsung), Outputs (Keluaran), dan Activities (Aktivitas).",
  "Stakeholder Power-Interest": "Matriks 2x2 karya Mendelow untuk memetakan pemangku kepentingan berdasarkan tingkat Kekuatan/Pengaruh (Power) dan Kepentingan (Interest) mereka terhadap proyek.",
  "Analisis Kebijakan Public (Dunn)": "Metodologi analisis kebijakan William N. Dunn melalui 5 fase terintegrasi: Agenda Setting, Formulasi Kebijakan, Adopsi Kebijakan, Implementasi, dan Evaluasi Dampak.",
  "SMART Criteria": "Metode perumusan target sasaran yang efektif: Specific (Spesifik), Measurable (Terukur), Achievable (Dapat Dicapai), Relevant (Relevan), Time-bound (Batas Waktu Jelas).",
  "Six Sigma (DMAIC)": "Metodologi berbasis data untuk menghilangkan cacat (defects) dan variasi proses operasional melalui 5 fase: Define, Measure, Analyze, Improve, Control.",
  "SIPOC Diagram": "Alat visual level makro untuk memetakan alur Supplier, Input, Process, Output, Customer sebelum memulai perbaikan proses detail.",
  "RACI Matrix": "Matriks pembagian peran dan akuntabilitas proyek: Responsible (Pelaksana), Accountable (Penanggung Jawab Mutlak), Consulted (Konsultan), Informed (Penerima Info).",
  "Gantt Chart": "Representasi visual jadwal proyek berbentuk diagram batang horizontal yang menunjukkan urutan, durasi, ketergantungan (dependencies), dan milestone aktivitas.",
  "Balanced Scorecard (BSC)": "Sistem manajemen strategis yang mengukur performa organisasi dari 4 perspektif seimbang: Financial, Customer, Internal Business Processes, dan Learning & Growth.",
  "OKR Framework": "Kerangka penetapan sasaran terukur: Objective (Tujuan ambisius & kualitatif) dan Key Results (2-4 tolok ukur kuantitatif penentu keberhasilan).",
  "Analisis Rasio Keuangan": "Evaluasi kesehatan finansial bisnis melalui 4 klaster rasio: Likuiditas, Solvabilitas/Leverage, Aktivitas/Efisiensi, dan Profitabilitas.",
  "Capital Budgeting (ROI, NPV, IRR)": "Metode evaluasi kelayakan investasi modal jangka panjang menggunakan Return on Investment (ROI), Net Present Value (NPV), Internal Rate of Return (IRR), dan Payback Period.",
  "Break-Even Analysis (BEP)": "Analisis titik impas di mana total pendapatan sama persis dengan total biaya (biaya tetap + biaya variabel), sehingga laba sama dengan nol.",
  "Cost-Benefit Analysis (CBA)": "Pendekatan kuantitatif untuk membandingkan total manfaat moneter dan non-moneter yang diharapkan dari suatu keputusan dengan total biaya yang dikeluarkan.",
  "Business Case Analysis": "Dokumen komprehensif yang menjabarkan justifikasi bisnis, keselarasan strategis, analisis risiko, dan kalkulasi finansial untuk sebuah inisiatif besar.",
  "MEDDPICC Framework": "Metodologi kualifikasi penjualan B2B bernilai tinggi (enterprise sales): Metrics, Economic Buyer, Decision Criteria, Decision Process, Paper Process, Identify Pain, Champion, Competition.",
  "Pricing Matrix & Elasticity": "Matriks strategi penetapan harga berdasarkan nilai yang dirasakan (Perceived Value) dan sensitivitas harga pasar (Price Elasticity of Demand: Ed = % Perubahan Permintaan / % Perubahan Harga).",
  "Unit Economics (CLV/CAC)": "Fondasi kelayakan ekonomi bisnis: Customer Lifetime Value (CLV - Total laba kotor dari 1 pelanggan seumur hidup) dibanding Customer Acquisition Cost (CAC - Biaya pemasaran & sales untuk mendapatkan 1 pelanggan).",
  "SPIN Selling Framework": "Metode wawancara penjualan konsultatif karya Neil Rackham melalui 4 urutan pertanyaan strategis: Situation (Konteks), Problem (Masalah), Implication (Dampak Buruk), dan Need-Payoff (Nilai Solusi).",
  "BANT Framework": "Kerangka kualifikasi prospek klasik dari IBM: Budget (Ketersediaan Anggaran), Authority (Wewenang Pengambilan Keputusan), Need (Tingkat Kebutuhan Riil), dan Timeline (Jadwal Implementasi).",
  "Revenue Engine (Flywheel)": "Model pertumbuhan roda gila (Flywheel) karya Jim Collins & HubSpot yang menggantikan corong linier (Funnel): Attract (Tarik), Engage (Kaitkan), Delight (Puaskan), di mana pelanggan puas menjadi tenaga pendorong pertumbuhan baru.",
  "Value-Based Pricing Canvas": "Kanvas penetapan harga berbasis nilai diferensiasi: Harga ditentukan berdasarkan nilai ekonomi yang diterima pelanggan (Economic Value to Customer / EVC) relatif terhadap alternatif terbaik kompetitor, BUKAN berdasarkan biaya produksi (Cost-Plus).",
  "Churn Analysis Matrix": "Analisis retensi pelanggan menggunakan analisis kohort (Cohort Analysis) dan matriks penyebab hilangnya pelanggan (Voluntary vs Involuntary Churn).",
  "Technology Readiness (TRL)": "Skala 9 tingkat NASA untuk mengukur tingkat kesiapan dan kematangan teknologi: TRL 1-3 (Riset Dasar di Lab), TRL 4-6 (Pengujian Prototipe Lingkungan Relevan), TRL 7-9 (Komersialisasi & Terbukti di Operasional Riil).",
  "Horizon Scanning (Futures)": "Metode peramalan masa depan strategis untuk mendeteksi sinyal lemah (Weak Signals), tren baru (Emerging Trends), dan potensi disrupsi teknologi dalam 3 horizon waktu (H1: Sekarang, H2: 2-5 tahun, H3: > 5 tahun).",
  "Gartner Hype Cycle": "Representasi grafis kurva kedewasaan dan adopsi teknologi baru Gartner: 1. Innovation Trigger, 2. Peak of Inflated Expectations, 3. Trough of Disillusionment, 4. Slope of Enlightenment, 5. Plateau of Productivity.",
  "Doblin’s 10 Types Innovation": "Kerangka taksonomi inovasi Larry Keeley (Doblin) yang melampaui sekadar inovasi produk, terbagi dalam 3 klaster: Configuration (Profit Model, Network, Structure, Process), Offering (Product Performance, Product System), dan Experience (Service, Channel, Brand, Customer Engagement).",
  "SCAMPER Ideation Canvas": "Teknik pemantik kreativitas Bob Eberle untuk memodifikasi produk atau layanan eksisting menggunakan 7 pemicu aksi: Substitute (Ganti), Combine (Gabungkan), Adapt (Sesuaikan), Modify/Magnify (Ubah/Perbesar), Put to another use (Gunakan fungsi lain), Eliminate (Hapus), Reverse (Balikkan).",
  "MVP Canvas": "Kanvas satu halaman untuk merancang Minimum Viable Product: Masalah, Persona Pengguna, Proposisi Nilai, Bentuk MVP, Asumsi Paling Berisiko, Kriteria Keberhasilan, dan Rencana Pembelajaran.",
  "Open Innovation Model": "Paradigma Henry Chesbrough yang menyatakan bahwa perusahaan tidak boleh hanya mengandalkan riset internal; perusahaan harus memanfaatkan ide dan jalur pasar eksternal (Inbound & Outbound Innovation).",
  "Value Proposition Testing": "Metode eksperimen sistematis Strategyzer untuk memvalidasi hipotesis Value Proposition Canvas: Uji Masalah (Problem Test), Uji Solusi (Solution Test), dan Uji Model Bisnis (Price/Willingness-to-Pay Test).",
  "SCR Framework (Minto)": "Struktur komunikasi eksekutif Barbara Minto (Prinsip Piramida): Situation (Situasi yang disepakati bersama), Complication (Komplikasi/Masalah pemicu), dan Resolution (Resolusi/Rekomendasi solusi Anda).",
  "Crisis Communication (SCCT)": "Situational Crisis Communication Theory (SCCT) Timothy Coombs: Panduan memilih strategi respon krisis (Deny, Diminish, Rebuild, Bolster) berdasarkan tingkat atribusi tanggung jawab publik terhadap krisis yang terjadi.",
  "Brand Archetypes": "Model psikologi Carl Jung & Margaret Mark yang membagi kepribadian brand ke dalam 12 arketipe universal: Hero, Outlaw, Magician, Innocent, Explorer, Sage, Citizen/Everyman, Lover, Jester, Caregiver, Creator, Ruler.",
  "PESO Model": "Model strategi komunikasi pemasaran terintegrasi karya Gini Dietrich: Paid (Iklan berbayar), Earned (Liputan media massa & PR organik), Shared (Media sosial & interaksi komunitas), Owned (Website, blog, dan aset konten milik sendiri).",
  "Carroll’s CSR Pyramid": "Piramida Tanggung Jawab Sosial Perusahaan Archie Carroll yang terdiri dari 4 lapisan hierarki: 1. Economic (Harus Untung - Fondasi), 2. Legal (Patuhi Hukum), 3. Ethical (Berlaku Adil & Etis), 4. Philanthropic (Menjadi Warga Korporat yang Baik).",
  "Issue Life Cycle": "Siklus hidup perkembangan isu sosial/publik menjadi krisis melalui 4 fase: 1. Potential (Sinyal Awal), 2. Emerging (Mulai Membesar di Media Sosial), 3. Current / Crisis (Meledak Jadi Sorotan Utama), 4. Dormant / Regulatory (Mereda atau Berubah Menjadi Undang-Undang Baru).",
  "Stakeholder Engagement": "Kerangka keterlibatan pemangku kepentingan bertingkat karya AA1000SES: Inform (Satu Arah), Consult (Mendengarkan Masukan), Involve (Diskusi Interaktif), Collaborate (Bermitra Bersama), hingga Empower (Pemberdayaan Penuh).",
  "Press Release Canvas": "Kanvas struktur penulisan siaran pers jurnalistik standar baku: Piramida Terbalik (Headline Memikat, Dateline, Lead 5W+1H, Kutipan Eksekutif Berbobot, Body Data Pendukung, Boilerplate Perusahaan, Kontak Media).",
  "ESG Materiality Matrix": "Matriks prioritas isu Environmental, Social, and Governance (ESG) berdasarkan dua sumbu: Signifikansi bagi Stakeholder Eksternal vs Dampak terhadap Kesuksesan Bisnis.",
  "Risk Assessment Matrix": "Matriks 5x5 evaluasi risiko yang memetakan Tingkat Kemungkinan Kejadian (Likelihood) dengan Tingkat Keparahan Dampak (Severity/Impact) untuk menghasilkan Skor Risiko (Risk Score).",
  "Triple Bottom Line (TBL)": "Kerangka keberlanjutan John Elkington yang memperluas tolok ukur kesuksesan bisnis menjadi 3P yang seimbang: Profit (Kemakmuran Ekonomi), People (Keadilan Sosial), dan Planet (Kelestarian Lingkungan).",
  "Circular Economy (Butterfly)": "Model ekonomi sirkular Ellen MacArthur berbentuk diagram kupu-kupu yang memisahkan dua siklus: Siklus Biologis (bahan alami terurai kembali ke biosfer) dan Siklus Teknis (material diperbaiki, dipakai ulang, diproduksi ulang, dan didaur ulang).",
  "FMEA Framework": "Failure Mode and Effects Analysis (FMEA): Metode rekayasa sistematis untuk mengidentifikasi potensi modus kegagalan dan menghitung Risk Priority Number (RPN = Severity x Occurrence x Detection).",
  "ISO 31000 Risk Management": "Standar internasional manajemen risiko yang mencakup Prinsip (Principles), Kerangka Kerja (Framework), dan Proses (Process) yang terintegrasi di seluruh tata kelola organisasi.",
  "Carbon Footprint (Scope 1-3)": "Standar protokol gas rumah kaca (GHG Protocol) untuk mengukur total emisi karbon perusahaan: Scope 1 (Emisi langsung), Scope 2 (Emisi listrik tidak langsung), dan Scope 3 (Emisi seluruh rantai nilai hulu dan hilir).",
  "Business Continuity Plan (BCP)": "Rencana strategis dan operasional untuk memastikan kelangsungan fungsi bisnis kritis saat terjadi bencana, krisis siber, pandemi, atau disrupsi ekstrim lainnya.",
  "9-Box Talent Grid": "Alat evaluasi manajemen bakat karya McKinsey & GE yang memetakan karyawan ke dalam matriks 3x3 berdasarkan dua dimensi: Kinerja Masa Lalu (Performance) dan Potensi Pertumbuhan Masa Depan (Potential).",
  "Situational Leadership": "Model kepemimpinan Hersey & Blanchard yang menyatakan bahwa tidak ada gaya kepemimpinan terbaik tunggal; pemimpin harus menyesuaikan gayanya dengan tingkat Kematangan/Kesiapan Tim (Development Levels D1 s/d D4).",
  "Johari Window": "Alat psikologi komunikasi Joseph Luft & Harrington Ingham untuk meningkatkan kesadaran diri (self-awareness) dan kepercayaan tim melalui 4 kuadran: Open Area, Blind Spot, Hidden Area, dan Unknown Area.",
  "Culture Map": "Model Erin Meyer untuk menavigasi perbedaan lintas budaya dalam 8 skala perilaku: Communicating, Evaluating, Persuading, Leading, Deciding, Trusting, Disagreeing, dan Scheduling.",
  "Lencioni’s 5 Dysfunctions": "Model piramida Patrick Lencioni tentang 5 disfungsi pembunuh tim: 1. Absence of Trust (Ketiadaan Rasa Percaya), 2. Fear of Conflict (Takut Berkonflik), 3. Lack of Commitment (Kurang Komitmen), 4. Avoidance of Accountability (Menghindar Tanggung Jawab), 5. Inattention to Results (Abai pada Hasil Bersama).",
  "EVP Canvas": "Employee Value Proposition (EVP) Canvas untuk memetakan proposisi nilai perusahaan sebagai tempat kerja: Kompensasi, Tunjangan, Jenjang Karir, Lingkungan Kerja, dan Makna/Budaya Kerja.",
  "360-Degree Feedback": "Metode evaluasi kinerja multi-sumber di mana seorang individu dinilai secara anonim oleh Atasan, Rekan Sejawat (Peers), Bawahan Langsung, dan Evaluasi Diri Sendiri.",
  "Kirkpatrick 4-Level Model": "Standar emas evaluasi efektivitas pelatihan Donald Kirkpatrick melalui 4 level bertingkat: Level 1 - Reaction (Kepuasan), Level 2 - Learning (Peningkatan Ilmu), Level 3 - Behavior (Penerapan di Tempat Kerja), Level 4 - Results (Dampak Bisnis & ROI)."
};

for (const [a, b] of FRAMEWORK_ALIAS_PAIRS) {
  if (FRAMEWORK_DESCRIPTIONS[a] && !FRAMEWORK_DESCRIPTIONS[b]) {
    FRAMEWORK_DESCRIPTIONS[b] = FRAMEWORK_DESCRIPTIONS[a];
  }
  if (FRAMEWORK_DESCRIPTIONS[b] && !FRAMEWORK_DESCRIPTIONS[a]) {
    FRAMEWORK_DESCRIPTIONS[a] = FRAMEWORK_DESCRIPTIONS[b];
  }
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[\u2019']/g, "")
    .replace(/[()\/&,]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .trim();
}

export const slugToFrameworkMap: Record<string, string> = {};
export const SLUG_TO_FRAMEWORK_NAME = slugToFrameworkMap;

for (const name of Object.keys(FRAMEWORK_DESCRIPTIONS)) {
  slugToFrameworkMap[slugify(name)] = name;
}
for (const cat of CATEGORIES) {
  for (const name of cat.frameworks) {
    slugToFrameworkMap[slugify(name)] = name;
  }
}

export function getFrameworkDescription(nameOrSlug: string): string | undefined {
  if (FRAMEWORK_DESCRIPTIONS[nameOrSlug]) return FRAMEWORK_DESCRIPTIONS[nameOrSlug];
  const bySlug = slugToFrameworkMap[slugify(nameOrSlug)];
  if (bySlug && FRAMEWORK_DESCRIPTIONS[bySlug]) return FRAMEWORK_DESCRIPTIONS[bySlug];
  return undefined;
}

export const CATEGORY_TO_PILLAR: Record<string, string> = {};
for (const cat of CATEGORIES) {
  CATEGORY_TO_PILLAR[cat.name] = cat.pillar;
}

export function getPillarByCategory(categoryName: string): MBAPillar | undefined {
  const pillarName = CATEGORY_TO_PILLAR[categoryName];
  if (!pillarName) return undefined;
  return MBA_PILLARS.find((p) => p.name === pillarName);
}
