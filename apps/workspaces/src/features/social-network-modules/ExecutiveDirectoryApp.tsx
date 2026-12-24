import React, { useMemo, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createWorkspaceStorage } from "@/core/persistStorage";
import { HeaderNavPills, ShellHeader } from "@/app/shell-header";
import { ArrowLeft, Download, Plus, Trash2 } from "lucide-react";
import {
  T01KpiStrip,
  T03MasterDetailShell,
  TemplateHeader,
} from "@/features/personal-life-modules/TemplatePrimitives";

export type ExecutiveDirectoryMode = "clients" | "partners";

interface ExecutiveClientContact {
  id: string;
  contactName: string;
  roleTitle: string;
  company: string;
  tier: "VIP" | "Prioritas" | "Reguler";
  preferredChannel: "Email" | "WhatsApp" | "Telepon" | "Pertemuan Langsung";
  contactDetail: string;
  lastContactDate: string;
  protocolNotes: string;
}

interface AdvisoryPartnerContact {
  id: string;
  organization: string;
  picName: string;
  partnerType:
    | "Mitra Strategis"
    | "Dewan Penasihat"
    | "Institusi / Asosiasi"
    | "Pakar Independen";
  domain: string;
  status: "Aktif" | "Penjajakan" | "Dormant";
  contactDetail: string;
  lastSyncDate: string;
  notes: string;
}

interface ExecutiveDirectoryState {
  clientContacts: ExecutiveClientContact[];
  partnerContacts: AdvisoryPartnerContact[];

  upsertClientContact: (item: ExecutiveClientContact) => void;
  deleteClientContact: (id: string) => void;

  upsertPartnerContact: (item: AdvisoryPartnerContact) => void;
  deletePartnerContact: (id: string) => void;
}

const useExecutiveDirectoryStore = create<ExecutiveDirectoryState>()(
  persist(
    (set) => ({
      clientContacts: [],
      partnerContacts: [],

      upsertClientContact: (item) =>
        set((s) => ({
          clientContacts: s.clientContacts.some((c) => c.id === item.id)
            ? s.clientContacts.map((c) => (c.id === item.id ? item : c))
            : [item, ...s.clientContacts],
        })),
      deleteClientContact: (id) =>
        set((s) => ({
          clientContacts: s.clientContacts.filter((c) => c.id !== id),
        })),

      upsertPartnerContact: (item) =>
        set((s) => ({
          partnerContacts: s.partnerContacts.some((p) => p.id === item.id)
            ? s.partnerContacts.map((p) => (p.id === item.id ? item : p))
            : [item, ...s.partnerContacts],
        })),
      deletePartnerContact: (id) =>
        set((s) => ({
          partnerContacts: s.partnerContacts.filter((p) => p.id !== id),
        })),
    }),
    {
      name: "social_net_executive_directory_v1",
      storage: createWorkspaceStorage(),
    },
  ),
);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export interface ExecutiveDirectoryAppProps {
  mode: ExecutiveDirectoryMode;
  onBackToHub: () => void;
}

export function ExecutiveDirectoryApp({
  mode,
  onBackToHub,
}: ExecutiveDirectoryAppProps) {
  const store = useExecutiveDirectoryStore();
  const [notice, setNotice] = useState<string | null>(null);

  // Client Directory state
  const [clientSearch, setClientSearch] = useState("");
  const [clientTierFilter, setClientTierFilter] = useState("ALL");
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isCreatingClient, setIsCreatingClient] = useState(false);
  const [cName, setCName] = useState("");
  const [cRole, setCRole] = useState("");
  const [cCompany, setCCompany] = useState("");
  const [cTier, setCTier] = useState<ExecutiveClientContact["tier"]>("Prioritas");
  const [cChannel, setCChannel] =
    useState<ExecutiveClientContact["preferredChannel"]>("Email");
  const [cDetail, setCDetail] = useState("");
  const [cNotes, setCNotes] = useState("");

  // Partner Directory state
  const [partnerSearch, setPartnerSearch] = useState("");
  const [partnerStatusFilter, setPartnerStatusFilter] = useState("ALL");
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [isCreatingPartner, setIsCreatingPartner] = useState(false);
  const [pOrg, setPOrg] = useState("");
  const [pPic, setPPic] = useState("");
  const [pType, setPType] =
    useState<AdvisoryPartnerContact["partnerType"]>("Mitra Strategis");
  const [pDomain, setPDomain] = useState("");
  const [pStatus, setPStatus] =
    useState<AdvisoryPartnerContact["status"]>("Aktif");
  const [pDetail, setPDetail] = useState("");
  const [pNotes, setPNotes] = useState("");

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return store.clientContacts.filter((c) => {
      if (clientTierFilter !== "ALL" && c.tier !== clientTierFilter) return false;
      if (!q) return true;
      return (
        c.contactName.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.roleTitle.toLowerCase().includes(q) ||
        c.contactDetail.toLowerCase().includes(q)
      );
    });
  }, [store.clientContacts, clientSearch, clientTierFilter]);

  const filteredPartners = useMemo(() => {
    const q = partnerSearch.trim().toLowerCase();
    return store.partnerContacts.filter((p) => {
      if (partnerStatusFilter !== "ALL" && p.status !== partnerStatusFilter)
        return false;
      if (!q) return true;
      return (
        p.organization.toLowerCase().includes(q) ||
        p.picName.toLowerCase().includes(q) ||
        p.domain.toLowerCase().includes(q) ||
        p.contactDetail.toLowerCase().includes(q)
      );
    });
  }, [store.partnerContacts, partnerSearch, partnerStatusFilter]);

  const handleExport = () => {
    const payload =
      mode === "clients"
        ? { type: "es-client-directory", records: store.clientContacts }
        : { type: "es-partner-directory", records: store.partnerContacts };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `es-${mode}-directory-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isClients = mode === "clients";

  return (
    <div className="w-full max-w-[1520px] mx-auto px-3 sm:px-6 pt-3 pb-16 space-y-6">
      <ShellHeader>
        <HeaderNavPills
          items={[
            {
              id: isClients ? "client-directory" : "partner-directory",
              label: isClients ? "Client Directory" : "Partner Directory",
            },
          ]}
          activeId={isClients ? "client-directory" : "partner-directory"}
          onSelect={() => {}}
        />
        <div
          data-floating-icon-bar="true"
          className="pointer-events-auto flex items-center h-[46px] p-1 rounded-full liquid-glass-header-pill shrink-0 gap-1"
        >
          <button
            type="button"
            onClick={onBackToHub}
            title="Kembali ke ES: Executive Secretary"
            aria-label="Kembali ke ES: Executive Secretary"
            className="size-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={handleExport}
            title="Ekspor JSON Direktori"
            aria-label="Ekspor JSON Direktori"
            className="size-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
          >
            <Download className="size-4" />
          </button>
        </div>
      </ShellHeader>

      <TemplateHeader
        breadcrumb={
          isClients
            ? "ES: Executive Secretary · Contact Directory"
            : "ES: Executive Secretary · Advisory Networks"
        }
        templateCode="T03 Collection & Master-Detail"
        title={isClients ? "Client Directory" : "Partner Directory"}
        subtitle={
          isClients
            ? "Direktori narahubung klien untuk korespondensi eksekutif, prioritas relasi, kanal komunikasi utama, dan catatan protokol. Terpisah dari portofolio kontrak klien MBA."
            : "Direktori mitra strategis, institusi pendamping, dan jejaring dewan penasihat untuk kolaborasi eksekutif. Terpisah dari portofolio klien dan portal peran."
        }
      />

      {notice && (
        <div className="rounded-xl border border-border bg-card px-4 py-2.5 flex items-center justify-between text-xs text-foreground">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {isClients ? (
        <div className="space-y-6">
          <T01KpiStrip
            items={[
              {
                label: "Total Kontak Klien",
                value: `${store.clientContacts.length}`,
                sublabel: "Narahubung eksekutif",
              },
              {
                label: "Prioritas VIP",
                value: `${store.clientContacts.filter((c) => c.tier === "VIP").length}`,
                sublabel: "Perlu respon cepat",
                tone: "positive",
              },
              {
                label: "Prioritas Tinggi",
                value: `${store.clientContacts.filter((c) => c.tier === "Prioritas").length}`,
                sublabel: "Korespondensi aktif",
              },
              {
                label: "Sudah Dihubungi",
                value: `${store.clientContacts.filter((c) => Boolean(c.lastContactDate)).length}`,
                sublabel: "Punya riwayat kontak",
              },
            ]}
          />

          <T03MasterDetailShell
            items={filteredClients}
            selectedId={selectedClientId}
            onSelect={(id) => {
              setSelectedClientId(id);
              setIsCreatingClient(false);
            }}
            searchQuery={clientSearch}
            onSearchChange={setClientSearch}
            searchPlaceholder="Cari nama, perusahaan, jabatan, atau kontak..."
            filterSlot={
              <select
                value={clientTierFilter}
                onChange={(e) => setClientTierFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs"
              >
                <option value="ALL">Semua Prioritas</option>
                <option value="VIP">VIP</option>
                <option value="Prioritas">Prioritas</option>
                <option value="Reguler">Reguler</option>
              </select>
            }
            onNewClick={() => {
              setIsCreatingClient(true);
              setSelectedClientId(null);
            }}
            newLabel="Tambah Kontak Klien"
            emptyTitle="Belum ada kontak klien di direktori eksekutif"
            emptyDesc="Simpan narahubung kunci klien, kanal komunikasi favorit, serta catatan protokol untuk memudahkan korespondensi."
            renderRow={(c) => (
              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {c.contactName}
                    {c.roleTitle ? ` · ${c.roleTitle}` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {c.company || "Tanpa institusi"} · Kanal {c.preferredChannel}
                  </p>
                </div>
                <span className="text-xs font-medium text-muted-foreground shrink-0">
                  {c.tier}
                </span>
              </div>
            )}
            renderInspector={(c) => (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {c.tier} · {c.preferredChannel}
                  </p>
                  <h3 className="text-lg font-bold text-foreground mt-0.5">
                    {c.contactName}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {[c.roleTitle, c.company].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
                <div className="space-y-3 text-xs border-t border-border/60 pt-3">
                  <div>
                    <p className="text-muted-foreground">Detail Kontak</p>
                    <p className="font-semibold text-foreground mt-0.5 break-all">
                      {c.contactDetail || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Kontak Terakhir</p>
                    <p className="font-semibold text-foreground tabular-nums mt-0.5">
                      {c.lastContactDate || "Belum dicatat"}
                    </p>
                  </div>
                  {c.protocolNotes && (
                    <div>
                      <p className="text-muted-foreground">
                        Catatan Protokol &amp; Preferensi
                      </p>
                      <p className="text-foreground mt-0.5 whitespace-pre-wrap">
                        {c.protocolNotes}
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      store.upsertClientContact({
                        ...c,
                        lastContactDate: todayIso(),
                      });
                      setNotice(`Kontak dengan ${c.contactName} dicatat hari ini.`);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-muted cursor-pointer"
                  >
                    Catat Dihubungi Hari Ini
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      store.deleteClientContact(c.id);
                      setSelectedClientId(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-destructive hover:underline cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            )}
            isCreating={isCreatingClient}
            renderCreateForm={() => (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cName.trim()) return;
                  const item: ExecutiveClientContact = {
                    id: uid("es-cli"),
                    contactName: cName.trim(),
                    roleTitle: cRole.trim(),
                    company: cCompany.trim(),
                    tier: cTier,
                    preferredChannel: cChannel,
                    contactDetail: cDetail.trim(),
                    lastContactDate: "",
                    protocolNotes: cNotes.trim(),
                  };
                  store.upsertClientContact(item);
                  setCName("");
                  setCRole("");
                  setCCompany("");
                  setCDetail("");
                  setCNotes("");
                  setIsCreatingClient(false);
                  setSelectedClientId(item.id);
                  setNotice("Kontak klien eksekutif ditambahkan.");
                }}
                className="space-y-3"
              >
                <h2 className="text-sm font-semibold text-foreground">
                  Tambah Kontak Klien
                </h2>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Nama Narahubung
                  </label>
                  <input
                    type="text"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      Perusahaan / Organisasi
                    </label>
                    <input
                      type="text"
                      value={cCompany}
                      onChange={(e) => setCCompany(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      Jabatan / Peran
                    </label>
                    <input
                      type="text"
                      value={cRole}
                      onChange={(e) => setCRole(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      Prioritas Relasi
                    </label>
                    <select
                      value={cTier}
                      onChange={(e) =>
                        setCTier(e.target.value as ExecutiveClientContact["tier"])
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    >
                      <option value="VIP">VIP</option>
                      <option value="Prioritas">Prioritas</option>
                      <option value="Reguler">Reguler</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      Kanal Utama
                    </label>
                    <select
                      value={cChannel}
                      onChange={(e) =>
                        setCChannel(
                          e.target.value as ExecutiveClientContact["preferredChannel"],
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    >
                      <option value="Email">Email</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Telepon">Telepon</option>
                      <option value="Pertemuan Langsung">
                        Pertemuan Langsung
                      </option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Email / Nomor Telepon
                  </label>
                  <input
                    type="text"
                    value={cDetail}
                    onChange={(e) => setCDetail(e.target.value)}
                    placeholder="nama@perusahaan.id / 08xx"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Catatan Protokol &amp; Preferensi
                  </label>
                  <textarea
                    rows={2}
                    value={cNotes}
                    onChange={(e) => setCNotes(e.target.value)}
                    placeholder="Jam komunikasi ideal, sapaan, atau asisten penghubung..."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="size-4" />
                    Simpan Kontak
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingClient(false)}
                    className="px-3 py-2.5 rounded-xl border border-border text-xs cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <T01KpiStrip
            items={[
              {
                label: "Total Mitra Jejaring",
                value: `${store.partnerContacts.length}`,
                sublabel: "Institusi & penasihat",
              },
              {
                label: "Relasi Aktif",
                value: `${store.partnerContacts.filter((p) => p.status === "Aktif").length}`,
                sublabel: "Kolaborasi berjalan",
                tone: "positive",
              },
              {
                label: "Tahap Penjajakan",
                value: `${store.partnerContacts.filter((p) => p.status === "Penjajakan").length}`,
                sublabel: "Potensi kemitraan",
              },
              {
                label: "Dewan Penasihat",
                value: `${store.partnerContacts.filter((p) => p.partnerType === "Dewan Penasihat").length}`,
                sublabel: "Afiliasi advisory",
              },
            ]}
          />

          <T03MasterDetailShell
            items={filteredPartners}
            selectedId={selectedPartnerId}
            onSelect={(id) => {
              setSelectedPartnerId(id);
              setIsCreatingPartner(false);
            }}
            searchQuery={partnerSearch}
            onSearchChange={setPartnerSearch}
            searchPlaceholder="Cari lembaga, PIC, bidang kolaborasi..."
            filterSlot={
              <select
                value={partnerStatusFilter}
                onChange={(e) => setPartnerStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs"
              >
                <option value="ALL">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Penjajakan">Penjajakan</option>
                <option value="Dormant">Dormant</option>
              </select>
            }
            onNewClick={() => {
              setIsCreatingPartner(true);
              setSelectedPartnerId(null);
            }}
            newLabel="Tambah Mitra Jejaring"
            emptyTitle="Belum ada mitra di direktori penasihat"
            emptyDesc="Catat institusi mitra strategis, asosiasi, dan perwakilan dewan penasihat dalam ekosistem jejaring Anda."
            renderRow={(p) => (
              <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {p.organization}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {p.picName ? `PIC ${p.picName} · ` : ""}
                    {p.partnerType}
                    {p.domain ? ` · ${p.domain}` : ""}
                  </p>
                </div>
                <span className="text-xs font-medium text-muted-foreground shrink-0">
                  {p.status}
                </span>
              </div>
            )}
            renderInspector={(p) => (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {p.partnerType} · {p.status}
                  </p>
                  <h3 className="text-lg font-bold text-foreground mt-0.5">
                    {p.organization}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {p.picName ? `PIC: ${p.picName}` : "PIC belum ditentukan"}
                  </p>
                </div>
                <div className="space-y-3 text-xs border-t border-border/60 pt-3">
                  <div>
                    <p className="text-muted-foreground">Bidang / Domain</p>
                    <p className="font-semibold text-foreground mt-0.5">
                      {p.domain || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Kontak</p>
                    <p className="font-semibold text-foreground mt-0.5 break-all">
                      {p.contactDetail || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Koordinasi Terakhir</p>
                    <p className="font-semibold text-foreground tabular-nums mt-0.5">
                      {p.lastSyncDate || "Belum dicatat"}
                    </p>
                  </div>
                  {p.notes && (
                    <div>
                      <p className="text-muted-foreground">Catatan Relasi</p>
                      <p className="text-foreground mt-0.5 whitespace-pre-wrap">
                        {p.notes}
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      store.upsertPartnerContact({
                        ...p,
                        lastSyncDate: todayIso(),
                      });
                      setNotice(`Koordinasi dengan ${p.organization} dicatat hari ini.`);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-muted cursor-pointer"
                  >
                    Catat Koordinasi Hari Ini
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      store.deletePartnerContact(p.id);
                      setSelectedPartnerId(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-destructive hover:underline cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            )}
            isCreating={isCreatingPartner}
            renderCreateForm={() => (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!pOrg.trim()) return;
                  const item: AdvisoryPartnerContact = {
                    id: uid("es-prt"),
                    organization: pOrg.trim(),
                    picName: pPic.trim(),
                    partnerType: pType,
                    domain: pDomain.trim(),
                    status: pStatus,
                    contactDetail: pDetail.trim(),
                    lastSyncDate: "",
                    notes: pNotes.trim(),
                  };
                  store.upsertPartnerContact(item);
                  setPOrg("");
                  setPPic("");
                  setPDomain("");
                  setPDetail("");
                  setPNotes("");
                  setIsCreatingPartner(false);
                  setSelectedPartnerId(item.id);
                  setNotice("Mitra jejaring berhasil ditambahkan.");
                }}
                className="space-y-3"
              >
                <h2 className="text-sm font-semibold text-foreground">
                  Tambah Mitra Jejaring
                </h2>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Nama Mitra / Lembaga
                  </label>
                  <input
                    type="text"
                    value={pOrg}
                    onChange={(e) => setPOrg(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      PIC / Perwakilan
                    </label>
                    <input
                      type="text"
                      value={pPic}
                      onChange={(e) => setPPic(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      Tipe Mitra
                    </label>
                    <select
                      value={pType}
                      onChange={(e) =>
                        setPType(
                          e.target.value as AdvisoryPartnerContact["partnerType"],
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    >
                      <option value="Mitra Strategis">Mitra Strategis</option>
                      <option value="Dewan Penasihat">Dewan Penasihat</option>
                      <option value="Institusi / Asosiasi">
                        Institusi / Asosiasi
                      </option>
                      <option value="Pakar Independen">Pakar Independen</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      Domain Kolaborasi
                    </label>
                    <input
                      type="text"
                      value={pDomain}
                      onChange={(e) => setPDomain(e.target.value)}
                      placeholder="Hukum / Riset / Bisnis"
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">
                      Status Relasi
                    </label>
                    <select
                      value={pStatus}
                      onChange={(e) =>
                        setPStatus(
                          e.target.value as AdvisoryPartnerContact["status"],
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Penjajakan">Penjajakan</option>
                      <option value="Dormant">Dormant</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Email / Kontak
                  </label>
                  <input
                    type="text"
                    value={pDetail}
                    onChange={(e) => setPDetail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">
                    Catatan Relasi
                  </label>
                  <textarea
                    rows={2}
                    value={pNotes}
                    onChange={(e) => setPNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="size-4" />
                    Simpan Mitra
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingPartner(false)}
                    className="px-3 py-2.5 rounded-xl border border-border text-xs cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          />
        </div>
      )}
    </div>
  );
}

export default ExecutiveDirectoryApp;
