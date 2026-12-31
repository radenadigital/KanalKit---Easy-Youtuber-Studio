import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Download,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  addAdminRecord,
  listAdminRecords,
  listAllProjectsForAdmin,
  PRIMARY_ADMIN_EMAIL,
  removeAdminRecord,
} from '../lib/admin';
import {
  downloadBackupFile,
  exportFullBackup,
  parseBackupFile,
  restoreBackupData,
  type KanalKitBackupFile,
} from '../lib/adminBackup';
import { deleteCloudProject } from '../lib/cloudProjects';
import type { AdminProjectItem, AdminRecord } from '../types';
import {
  ErrorBanner,
  FieldLabel,
  inputClass,
  LoadingInline,
  primaryBtnClass,
  SectionHeader,
  secondaryBtnClass,
} from './ui';
import { PromoKitPanel } from './PromoKitPanel';

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminStep({
  user,
  isPrimaryAdmin,
  onDeleteOwnProject,
}: {
  user: User;
  isPrimaryAdmin: boolean;
  onDeleteOwnProject: (projectId: string) => void;
}) {
  const [projects, setProjects] = useState<AdminProjectItem[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  const [backupBusy, setBackupBusy] = useState(false);
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<KanalKitBackupFile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const errors: string[] = [];

    const [projRes, adminRes] = await Promise.allSettled([
      listAllProjectsForAdmin(),
      isPrimaryAdmin ? listAdminRecords() : Promise.resolve([]),
    ]);

    if (projRes.status === 'fulfilled') {
      setProjects(projRes.value);
    } else {
      const raw = projRes.reason instanceof Error ? projRes.reason.message : String(projRes.reason);
      errors.push(`Gagal memuat daftar proyek: ${raw.slice(0, 180)}`);
    }

    if (adminRes.status === 'fulfilled') {
      setAdmins(adminRes.value);
    } else {
      const raw = adminRes.reason instanceof Error ? adminRes.reason.message : String(adminRes.reason);
      errors.push(`Gagal memuat daftar admin: ${raw.slice(0, 180)}`);
    }

    if (errors.length > 0) {
      setError(errors.join(' | '));
    }
    setLoading(false);
  }, [isPrimaryAdmin]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAddingAdmin(true);
    try {
      await addAdminRecord(newUid, newEmail);
      setNewUid('');
      setNewEmail('');
      const updated = await listAdminRecords();
      setAdmins(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan admin.');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    if (uid === user.uid) return;
    setError(null);
    try {
      await removeAdminRecord(uid);
      setAdmins((prev) => prev.filter((a) => a.uid !== uid));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus admin.');
    }
  };

  const handleDeleteProject = async (item: AdminProjectItem) => {
    setError(null);
    try {
      await deleteCloudProject(item.ownerId, item.id);
      setProjects((prev) => prev.filter((p) => !(p.ownerId === item.ownerId && p.id === item.id)));
      setConfirmDeleteKey(null);
      if (item.ownerId === user.uid) {
        onDeleteOwnProject(item.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus proyek channel.');
    }
  };

  const handleDownloadBackup = async () => {
    setError(null);
    setNotice(null);
    setBackupBusy(true);
    try {
      const backup = await exportFullBackup(user, isPrimaryAdmin);
      const filename = downloadBackupFile(backup);
      setNotice(
        `Backup berhasil diunduh (${filename}): ${backup.counts.projects} proyek channel${
          isPrimaryAdmin ? ` dan ${backup.counts.admins} admin` : ''
        }.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat file backup.');
    } finally {
      setBackupBusy(false);
    }
  };

  const handlePickBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setNotice(null);
    try {
      const parsed = await parseBackupFile(file);
      setPendingRestore(parsed);
    } catch (err) {
      setPendingRestore(null);
      setError(err instanceof Error ? err.message : 'File backup tidak dapat dibaca.');
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore) return;
    setError(null);
    setNotice(null);
    setRestoreBusy(true);
    try {
      const res = await restoreBackupData(pendingRestore, isPrimaryAdmin);
      setPendingRestore(null);
      setNotice(
        `Pemulihan selesai: ${res.restoredProjects} proyek channel${
          isPrimaryAdmin && res.restoredAdmins > 0 ? ` dan ${res.restoredAdmins} admin` : ''
        } berhasil dipulihkan.`
      );
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memulihkan data dari file backup.');
    } finally {
      setRestoreBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Akses Khusus · RBAC"
        title="Panel Admin Utama"
        description="Kelola peran administrator dan pantau seluruh proyek channel YouTube yang tersimpan di cloud KanalKit."
        action={
          <button
            type="button"
            onClick={() => void fetchData()}
            disabled={loading}
            className={secondaryBtnClass}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>
        }
      />

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm text-[#166534]"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="leading-relaxed">{notice}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[#166534]/70 hover:text-[#166534] cursor-pointer shrink-0"
            aria-label="Tutup pemberitahuan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Identity Summary */}
      <div className="rounded-xl border border-[#F5C43D]/70 bg-[#FEFCE8] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#8E0E14] text-[#F5C43D] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#5C060B]">
              {isPrimaryAdmin ? 'Admin Utama Terverifikasi' : 'Admin Terdaftar'}
            </p>
            <p className="font-mono text-xs text-[#575752] truncate">
              {user.email || PRIMARY_ADMIN_EMAIL} · UID: {user.uid}
            </p>
          </div>
        </div>
        <div className="font-mono text-xs text-[#5C060B] shrink-0">
          {projects.length} proyek cloud · {isPrimaryAdmin ? `${admins.length} admin` : 'Akses admin'}
        </div>
      </div>

      {/* Backup & Restore Card */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#111110]">Backup & Pemulihan Data</h2>
            <p className="text-xs text-[#575752] leading-relaxed max-w-xl">
              Unduh seluruh data proyek channel{isPrimaryAdmin ? ' dan daftar admin' : ''} dalam
              format <span className="font-mono">.json</span>. Pemulihan tidak menghapus data lain
              yang tidak ada di dalam file backup.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleDownloadBackup()}
              disabled={backupBusy || restoreBusy}
              className={primaryBtnClass}
            >
              <Download className="w-4 h-4 text-[#F5C43D]" />
              <span>{backupBusy ? 'Menyiapkan...' : 'Unduh Backup (.json)'}</span>
            </button>

            {isPrimaryAdmin && (
              <label className={`${secondaryBtnClass} ${restoreBusy ? 'opacity-50 pointer-events-none' : ''}`}>
                <Upload className="w-4 h-4 text-[#8E0E14]" />
                <span>Pulihkan dari File</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handlePickBackupFile(e)}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>

        {pendingRestore && (
          <div className="rounded-lg border border-[#F5C43D]/70 bg-[#FEFCE8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5 text-xs text-[#5C060B]">
              <p className="font-semibold">
                Siap memulihkan {pendingRestore.counts.projects} proyek channel
                {pendingRestore.counts.admins > 0
                  ? ` dan ${pendingRestore.counts.admins} admin`
                  : ''}
              </p>
              <p className="font-mono text-[11px] text-[#575752]">
                Diekspor: {formatDate(pendingRestore.exportedAt)} · Oleh:{' '}
                {pendingRestore.exportedBy.email}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleConfirmRestore()}
                disabled={restoreBusy}
                className={primaryBtnClass}
              >
                <span>{restoreBusy ? 'Memulihkan...' : 'Pulihkan Data'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                disabled={restoreBusy}
                className={secondaryBtnClass}
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Promo Kit (4 sizes + ready-to-post captions) */}
      <PromoKitPanel />

      {loading && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-6">
          <LoadingInline text="Memuat data cloud admin..." />
        </div>
      )}

      {/* All Cloud Projects Table */}
      {!loading && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E6E5E0] flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-base font-semibold text-[#111110]">Semua Proyek Channel Cloud</h2>
              <p className="text-xs text-[#7A7A73]">Menampilkan hingga 50 proyek terbaru</p>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#7A7A73]">
              Belum ada proyek channel tersimpan di cloud.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E5E0] bg-[#F7F7F5] text-xs font-medium text-[#575752]">
                    <th className="py-3 px-6">Channel</th>
                    <th className="py-3 px-4">Niche</th>
                    <th className="py-3 px-4">Pemilik (UID)</th>
                    <th className="py-3 px-4">Diperbarui</th>
                    <th className="py-3 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F0EC] text-sm">
                  {projects.map((item) => {
                    const rowKey = `${item.ownerId}:${item.id}`;
                    const confirming = confirmDeleteKey === rowKey;
                    return (
                      <tr key={rowKey} className="hover:bg-[#FAF9F7] transition-colors">
                        <td className="py-3 px-6">
                          <p className="font-semibold text-[#111110]">
                            {item.channelName || item.title || 'Channel Baru'}
                          </p>
                          <p className="font-mono text-xs text-[#7A7A73]">
                            {item.handle || item.id}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#575752] max-w-[240px] truncate">
                          {item.niche || '-'}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#575752] whitespace-nowrap">
                          {item.ownerId === user.uid
                            ? 'Anda'
                            : `${item.ownerId.slice(0, 8)}…`}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#7A7A73] whitespace-nowrap">
                          {formatDate(item.updatedAt)}
                        </td>
                        <td className="py-3 px-6 text-right whitespace-nowrap">
                          {!confirming ? (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(rowKey)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#E6E5E0] bg-white px-2.5 py-1 text-xs text-[#575752] hover:text-[#8E0E14] hover:border-[#FECACA] cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Hapus</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleDeleteProject(item)}
                                className="rounded-md bg-[#8E0E14] text-white px-2.5 py-1 text-xs font-semibold cursor-pointer"
                              >
                                Konfirmasi
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="rounded-md bg-[#F1F0EC] text-[#111110] px-2.5 py-1 text-xs cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Admin Role Management (Primary Admin Only) */}
      {!loading && isPrimaryAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => void handleAddAdmin(e)}
            className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-[#111110]">Tambah Admin Tambahan</h2>
              <p className="text-xs text-[#7A7A73] mt-0.5">
                Hanya Admin Utama ({PRIMARY_ADMIN_EMAIL}) yang dapat menambah atau mencabut hak admin.
              </p>
            </div>
            <div>
              <FieldLabel htmlFor="adm-uid" label="Firebase UID" />
              <input
                id="adm-uid"
                type="text"
                value={newUid}
                onChange={(e) => setNewUid(e.target.value)}
                placeholder="Tempel UID pengguna"
                className={`${inputClass} font-mono`}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="adm-email" label="Email Google" />
              <input
                id="adm-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="contoh@gmail.com"
                className={inputClass}
                required
              />
            </div>
            <button type="submit" disabled={addingAdmin} className={`${primaryBtnClass} w-full`}>
              <UserPlus className="w-4 h-4" />
              <span>{addingAdmin ? 'Menambahkan...' : 'Daftarkan Admin'}</span>
            </button>
          </form>

          <div className="lg:col-span-7 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6E5E0]">
              <h2 className="text-base font-semibold text-[#111110]">Daftar Administrator</h2>
            </div>
            <div className="divide-y divide-[#F1F0EC]">
              {admins.length === 0 ? (
                <p className="p-6 text-xs text-[#7A7A73]">
                  Belum ada catatan tambahan di koleksi admin.
                </p>
              ) : (
                admins.map((adm) => (
                  <div
                    key={adm.uid}
                    className="px-6 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111110] truncate">
                        {adm.email}
                      </p>
                      <p className="font-mono text-xs text-[#7A7A73] truncate">
                        {adm.role === 'primary_admin' ? 'Admin Utama' : 'Admin'} · {adm.uid}
                      </p>
                    </div>
                    {adm.uid !== user.uid && (
                      <button
                        type="button"
                        onClick={() => void handleRemoveAdmin(adm.uid)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E6E5E0] px-2.5 py-1 text-xs text-[#575752] hover:text-[#8E0E14] hover:border-[#FECACA] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Cabut</span>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
