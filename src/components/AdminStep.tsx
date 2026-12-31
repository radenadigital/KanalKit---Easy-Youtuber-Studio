import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  addAdminRecord,
  listAdminRecords,
  listAllProjectsForAdmin,
  listLoggedInUsers,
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
import type { AdminProjectItem, AdminRecord, UserProfileRecord } from '../types';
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

function getUserInitials(name: string, email: string): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/[\s.@_-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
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
  const [users, setUsers] = useState<UserProfileRecord[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [copiedUid, setCopiedUid] = useState<string | null>(null);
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

    const [projRes, adminRes, usersRes] = await Promise.allSettled([
      listAllProjectsForAdmin(),
      isPrimaryAdmin ? listAdminRecords() : Promise.resolve([]),
      listLoggedInUsers(),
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

    if (usersRes.status === 'fulfilled') {
      setUsers(usersRes.value);
    } else {
      const raw = usersRes.reason instanceof Error ? usersRes.reason.message : String(usersRes.reason);
      errors.push(`Gagal memuat daftar pengguna: ${raw.slice(0, 180)}`);
    }

    if (errors.length > 0) {
      setError(errors.join(' | '));
    }
    setLoading(false);
  }, [isPrimaryAdmin]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const userByUid = useMemo(() => {
    const map = new Map<string, UserProfileRecord>();
    for (const u of users) {
      map.set(u.uid, u);
    }
    return map;
  }, [users]);

  const adminRoleByUid = useMemo(() => {
    const map = new Map<string, 'primary_admin' | 'admin'>();
    for (const a of admins) {
      map.set(a.uid, a.role);
    }
    return map;
  }, [admins]);

  const projectCountByUid = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of projects) {
      map.set(p.ownerId, (map.get(p.ownerId) || 0) + 1);
    }
    return map;
  }, [projects]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q) ||
        (u.brandName || '').toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q) ||
        (u.city || '').toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(uid);
      window.setTimeout(() => {
        setCopiedUid((prev) => (prev === uid ? null : prev));
      }, 1500);
    } catch {
      // ignore clipboard errors silently
    }
  };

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
        `Backup berhasil diunduh (${filename}): ${backup.counts.users ?? 0} pengguna, ${
          backup.counts.projects
        } proyek channel${isPrimaryAdmin ? `, dan ${backup.counts.admins} admin` : ''}.`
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
      const parts: string[] = [`${res.restoredProjects} proyek channel`];
      if (isPrimaryAdmin && res.restoredUsers > 0) {
        parts.push(`${res.restoredUsers} pengguna`);
      }
      if (isPrimaryAdmin && res.restoredAdmins > 0) {
        parts.push(`${res.restoredAdmins} admin`);
      }
      setNotice(`Pemulihan selesai: ${parts.join(', ')} berhasil dipulihkan.`);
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
          {users.length} pengguna · {projects.length} proyek cloud ·{' '}
          {isPrimaryAdmin ? `${admins.length} admin` : 'Akses admin'}
        </div>
      </div>

      {/* Backup & Restore Card */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#111110]">Backup & Pemulihan Data</h2>
            <p className="text-xs text-[#575752] leading-relaxed max-w-xl">
              Unduh data pengguna login, seluruh proyek channel
              {isPrimaryAdmin ? ', dan daftar admin' : ''} dalam format{' '}
              <span className="font-mono">.json</span>. Pemulihan tidak menghapus data lain yang
              tidak ada di dalam file backup.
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
                {(pendingRestore.counts.users ?? 0) > 0
                  ? `, ${pendingRestore.counts.users} pengguna`
                  : ''}
                {pendingRestore.counts.admins > 0
                  ? `, dan ${pendingRestore.counts.admins} admin`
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

      {/* Logged-in Users Table */}
      {!loading && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E6E5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#FEF2F2] text-[#8E0E14] flex items-center justify-center shrink-0 mt-0.5">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#111110]">
                  Pengguna yang Pernah Login
                </h2>
                <p className="text-xs text-[#7A7A73]">
                  {users.length} akun tercatat · Menampilkan hingga 100 pengguna terbaru
                </p>
              </div>
            </div>

            {users.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#7A7A73] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Cari nama, email, atau UID..."
                  className="w-full rounded-lg border border-[#E6E5E0] bg-[#FAF9F7] pl-8 pr-3 py-1.5 text-xs text-[#111110] placeholder:text-[#9A9A92] focus:border-[#8E0E14] focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </div>

          {users.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#7A7A73]">
              Belum ada pengguna yang tercatat login. Data akan tersimpan otomatis saat pengguna
              masuk dengan akun Google terverifikasi.
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#7A7A73]">
              Tidak ada pengguna yang cocok dengan pencarian &ldquo;{userSearch}&rdquo;.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E5E0] bg-[#F7F7F5] text-xs font-medium text-[#575752]">
                    <th className="py-3 px-6">Pengguna</th>
                    <th className="py-3 px-4">Kontak & Brand</th>
                    <th className="py-3 px-4 text-center">Login</th>
                    <th className="py-3 px-4 text-center">Proyek</th>
                    <th className="py-3 px-4">Terakhir Login</th>
                    <th className="py-3 px-6 text-right">UID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F0EC] text-sm">
                  {filteredUsers.map((usr) => {
                    const isPrimary =
                      usr.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
                    const role = isPrimary ? 'primary_admin' : adminRoleByUid.get(usr.uid);
                    const projCount = projectCountByUid.get(usr.uid) || 0;
                    const isCopied = copiedUid === usr.uid;

                    return (
                      <tr key={usr.uid} className="hover:bg-[#FAF9F7] transition-colors">
                        <td className="py-3 px-6">
                          <div className="flex items-center gap-3 min-w-[180px]">
                            {usr.photoURL ? (
                              <img
                                src={usr.photoURL}
                                alt={usr.displayName || usr.email}
                                className="w-8 h-8 rounded-full object-cover border border-[#E6E5E0] shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#8E0E14] text-[#F5C43D] text-xs font-bold flex items-center justify-center shrink-0">
                                {getUserInitials(usr.displayName, usr.email)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="font-semibold text-[#111110] truncate max-w-[180px]">
                                  {usr.displayName || usr.email.split('@')[0] || 'Pengguna'}
                                </p>
                                {usr.uid === user.uid && (
                                  <span className="text-[10px] font-medium text-[#575752] bg-[#F1F0EC] px-1.5 py-0.5 rounded">
                                    Anda
                                  </span>
                                )}
                                {role && (
                                  <span
                                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                      role === 'primary_admin'
                                        ? 'bg-[#FEF3C7] text-[#92400E]'
                                        : 'bg-[#FEE2E2] text-[#8E0E14]'
                                    }`}
                                  >
                                    {role === 'primary_admin' ? 'Admin Utama' : 'Admin'}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#7A7A73]">
                                Gabung {formatDate(usr.createdAt)}
                              </p>
                              {usr.bio && (
                                <p
                                  className="text-[11px] text-[#575752] truncate max-w-[210px] mt-0.5"
                                  title={usr.bio}
                                >
                                  {usr.bio}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#575752]">
                          <p className="whitespace-nowrap">{usr.email || '-'}</p>
                          {(usr.brandName || usr.phone || usr.city || usr.customLogo) && (
                            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-[#7A7A73]">
                              {usr.brandName && (
                                <span className="font-medium text-[#111110]">{usr.brandName}</span>
                              )}
                              {usr.phone && <span className="font-mono">{usr.phone}</span>}
                              {usr.city && <span>{usr.city}</span>}
                              {usr.customLogo && (
                                <span
                                  className="inline-flex items-center rounded bg-[#8E0E14] px-1.5 py-0.5"
                                  title="Pengguna menggunakan logo header kustom"
                                >
                                  <img
                                    src={usr.customLogo}
                                    alt="Logo kustom"
                                    className="h-3.5 w-auto max-w-[52px] object-contain"
                                    referrerPolicy="no-referrer"
                                  />
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-xs text-[#111110] whitespace-nowrap">
                          {usr.loginCount}×
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-xs text-[#575752] whitespace-nowrap">
                          {projCount}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#7A7A73] whitespace-nowrap">
                          {formatDate(usr.lastLoginAt)}
                        </td>
                        <td className="py-3 px-6 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void handleCopyUid(usr.uid)}
                            title={`Salin UID: ${usr.uid}`}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E5E0] bg-white px-2 py-1 font-mono text-[11px] text-[#575752] hover:text-[#111110] hover:border-[#D4D2CA] cursor-pointer"
                          >
                            <span>{usr.uid.slice(0, 8)}…</span>
                            {isCopied ? (
                              <Check className="w-3 h-3 text-[#16A34A]" />
                            ) : (
                              <Copy className="w-3 h-3 text-[#7A7A73]" />
                            )}
                          </button>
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
                    <th className="py-3 px-4">Pemilik</th>
                    <th className="py-3 px-4">Diperbarui</th>
                    <th className="py-3 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F0EC] text-sm">
                  {projects.map((item) => {
                    const rowKey = `${item.ownerId}:${item.id}`;
                    const confirming = confirmDeleteKey === rowKey;
                    const ownerProfile = userByUid.get(item.ownerId);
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
                        <td className="py-3 px-4 whitespace-nowrap">
                          {ownerProfile ? (
                            <div>
                              <p className="text-xs font-semibold text-[#111110]">
                                {item.ownerId === user.uid
                                  ? `${ownerProfile.displayName || 'Anda'} (Anda)`
                                  : ownerProfile.displayName || ownerProfile.email.split('@')[0]}
                              </p>
                              <p className="font-mono text-[11px] text-[#7A7A73]">
                                {ownerProfile.email}
                              </p>
                            </div>
                          ) : (
                            <span className="font-mono text-xs text-[#575752]">
                              {item.ownerId === user.uid
                                ? 'Anda'
                                : `${item.ownerId.slice(0, 8)}…`}
                            </span>
                          )}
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
