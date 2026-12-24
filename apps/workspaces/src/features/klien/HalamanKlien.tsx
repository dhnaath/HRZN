import React, { useMemo, useState } from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import {
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import { AppShell } from "@/app/app-shell";
import { Kosong, Pill } from "@/app/ui-bits";
import { can } from "@/core/permissions";
import { clientsRepo, type ClientRecord } from "@/core/repos";
import { useSession } from "@/core/session";
import { clientsQuery, projectsQuery, rupiahRingkas } from "@/lib/data";

type ClientFormState = {
  nama: string;
  industri: string;
  kbli: string;
  pic: string;
  email: string;
  telepon: string;
  kota: string;
  status: string;
  nilai_kontrak: string;
  catatan: string;
};

const EMPTY_FORM: ClientFormState = {
  nama: "",
  industri: "",
  kbli: "",
  pic: "",
  email: "",
  telepon: "",
  kota: "",
  status: "prospek",
  nilai_kontrak: "0",
  catatan: "",
};

const STATUS_OPTIONS = [
  { value: "aktif", label: "Aktif" },
  { value: "prospek", label: "Prospek" },
  { value: "selesai", label: "Selesai" },
] as const;

export function HalamanKlien() {
  const { session } = useSession();
  const queryClient = useQueryClient();
  const [clients, projects] = useQueries({
    queries: [clientsQuery, projectsQuery],
  });

  const daftar = clients.data ?? [];
  const proyek = projects.data ?? [];

  const canWrite = can(session, "write", "client");
  const canDelete = can(session, "delete", "client");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<ClientFormState>(EMPTY_FORM);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return daftar.filter((k) => {
      if (statusFilter !== "semua" && k.status !== statusFilter) return false;
      if (!q) return true;
      return (
        k.nama.toLowerCase().includes(q) ||
        k.industri.toLowerCase().includes(q) ||
        (k.kbli ?? "").toLowerCase().includes(q) ||
        (k.pic ?? "").toLowerCase().includes(q) ||
        (k.kota ?? "").toLowerCase().includes(q) ||
        (k.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [daftar, searchQuery, statusFilter]);

  const totalKontrak = useMemo(
    () => daftar.reduce((sum, k) => sum + (Number(k.nilai_kontrak) || 0), 0),
    [daftar],
  );
  const jumlahAktif = useMemo(
    () => daftar.filter((k) => k.status === "aktif").length,
    [daftar],
  );
  const jumlahProspek = useMemo(
    () => daftar.filter((k) => k.status === "prospek").length,
    [daftar],
  );

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (k: ClientRecord) => {
    setEditingId(k.id);
    setForm({
      nama: k.nama,
      industri: k.industri,
      kbli: k.kbli ?? "",
      pic: k.pic ?? "",
      email: k.email ?? "",
      telepon: k.telepon ?? "",
      kota: k.kota ?? "",
      status: k.status || "prospek",
      nilai_kontrak: String(Number(k.nilai_kontrak) || 0),
      catatan: k.catatan ?? "",
    });
    setFormError(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  const refreshClients = async () => {
    await queryClient.invalidateQueries({ queryKey: ["clients"] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nama = form.nama.trim();
    if (!nama) {
      setFormError("Nama perusahaan / akun klien wajib diisi.");
      return;
    }

    const parsedNilai = Number(form.nilai_kontrak);
    const payload = {
      nama,
      industri: form.industri.trim() || "Umum",
      kbli: form.kbli.trim() || null,
      pic: form.pic.trim() || null,
      email: form.email.trim() || null,
      telepon: form.telepon.trim() || null,
      kota: form.kota.trim() || null,
      status: form.status || "prospek",
      nilai_kontrak: Number.isFinite(parsedNilai) && parsedNilai >= 0 ? parsedNilai : 0,
      catatan: form.catatan.trim() || null,
    };

    try {
      if (editingId) {
        clientsRepo.update(session, editingId, payload);
      } else {
        clientsRepo.create(session, payload);
      }
      await refreshClients();
      closeForm();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan data klien.",
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      clientsRepo.remove(session, id);
      setConfirmDeleteId(null);
      await refreshClients();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menghapus data klien.",
      );
    }
  };

  return (
    <AppShell
      title="Workspace Klien (MBA)"
      subtitle="Portofolio akun klien korporasi, KBLI, PIC, nilai kontrak, dan keterkaitan proyek"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Total Akun Klien</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{daftar.length}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Klien Aktif</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {jumlahAktif}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Prospek</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
              {jumlahProspek}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Total Nilai Kontrak</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">
              {rupiahRingkas(totalKontrak)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari klien, industri, KBLI, PIC, atau kota..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-border bg-background text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border bg-background text-xs"
            >
              <option value="semua">Semua Status</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {canWrite && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 cursor-pointer shrink-0"
            >
              <Plus className="size-3.5" />
              Tambah Klien
            </button>
          )}
        </div>

        {isFormOpen && (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border bg-card p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h2 className="text-sm font-semibold">
                {editingId ? "Ubah Akun Klien" : "Tambah Akun Klien Baru"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Tutup form klien"
              >
                <X className="size-4" />
              </button>
            </div>

            {formError && (
              <p className="text-xs text-destructive">{formError}</p>
            )}

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Nama Perusahaan / Klien *
                </label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="PT Nusantara Maju"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Industri
                </label>
                <input
                  type="text"
                  value={form.industri}
                  onChange={(e) => setForm({ ...form, industri: e.target.value })}
                  placeholder="Manufaktur / Jasa / Teknologi"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Kode KBLI
                </label>
                <input
                  type="text"
                  value={form.kbli}
                  onChange={(e) => setForm({ ...form, kbli: e.target.value })}
                  placeholder="62019"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  PIC Klien
                </label>
                <input
                  type="text"
                  value={form.pic}
                  onChange={(e) => setForm({ ...form, pic: e.target.value })}
                  placeholder="Nama penanggung jawab"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Email Bisnis
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="kontak@perusahaan.co.id"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Telepon
                </label>
                <input
                  type="text"
                  value={form.telepon}
                  onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                  placeholder="021-xxxxxx / 08xx"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Kota
                </label>
                <input
                  type="text"
                  value={form.kota}
                  onChange={(e) => setForm({ ...form, kota: e.target.value })}
                  placeholder="Jakarta Selatan"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Status Kerja Sama
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  Nilai Kontrak (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={form.nilai_kontrak}
                  onChange={(e) =>
                    setForm({ ...form, nilai_kontrak: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-muted-foreground mb-1">
                Catatan Akun &amp; Ruang Lingkup
              </label>
              <textarea
                rows={2}
                value={form.catatan}
                onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                placeholder="Ringkasan kebutuhan komersial, SLA, atau informasi akun..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2 rounded-xl border border-border text-xs font-medium cursor-pointer hover:bg-muted"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold cursor-pointer hover:opacity-90"
              >
                {editingId ? "Simpan Perubahan" : "Simpan Klien"}
              </button>
            </div>
          </form>
        )}

        {daftar.length === 0 && !isFormOpen ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center">
            <Kosong pesan="Belum ada akun klien korporasi." />
            {canWrite && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold cursor-pointer hover:opacity-90"
              >
                <Plus className="size-3.5" />
                Tambah Klien Pertama
              </button>
            )}
          </div>
        ) : filteredClients.length === 0 && !isFormOpen ? (
          <Kosong pesan="Tidak ada klien yang cocok dengan pencarian atau filter." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredClients.map((k) => {
              const proyekKlien = proyek.filter((p) => p.client_id === k.id);
              const confirmingDelete = confirmDeleteId === k.id;
              return (
                <div
                  key={k.id}
                  className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold leading-tight truncate group-hover:text-primary">
                          {k.nama}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground truncate">
                          {k.industri}
                          {k.kbli ? ` · KBLI ${k.kbli}` : ""}
                        </p>
                      </div>
                      <Pill value={k.status} />
                    </div>

                    <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
                      {k.pic && (
                        <p className="flex items-center gap-2">
                          <User className="size-3.5 shrink-0" /> {k.pic}
                        </p>
                      )}
                      {k.kota && (
                        <p className="flex items-center gap-2">
                          <MapPin className="size-3.5 shrink-0" /> {k.kota}
                        </p>
                      )}
                      {k.email && (
                        <p className="flex items-center gap-2 truncate">
                          <Mail className="size-3.5 shrink-0" /> {k.email}
                        </p>
                      )}
                      {k.telepon && (
                        <p className="flex items-center gap-2">
                          <Phone className="size-3.5 shrink-0" /> {k.telepon}
                        </p>
                      )}
                    </div>

                    {k.catatan && (
                      <p className="mt-3 text-xs text-muted-foreground line-clamp-2 border-t border-border/50 pt-2.5">
                        {k.catatan}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 border-t border-border pt-3 space-y-2.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {proyekKlien.length} proyek
                      </span>
                      <span className="font-medium tabular-nums">
                        {rupiahRingkas(Number(k.nilai_kontrak) || 0)}
                      </span>
                    </div>

                    {(canWrite || canDelete) && (
                      <div className="flex items-center justify-end gap-2">
                        {confirmingDelete ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDelete(k.id)}
                              className="px-2.5 py-1 rounded-lg bg-destructive text-destructive-foreground text-xs font-medium cursor-pointer"
                            >
                              Konfirmasi Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded-lg border border-border text-xs cursor-pointer"
                            >
                              Batal
                            </button>
                          </>
                        ) : (
                          <>
                            {canWrite && (
                              <button
                                type="button"
                                onClick={() => openEditForm(k)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs hover:bg-muted cursor-pointer"
                              >
                                <Edit3 className="size-3" /> Ubah
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(k.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border text-xs text-destructive hover:bg-destructive/10 cursor-pointer"
                              >
                                <Trash2 className="size-3" /> Hapus
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
