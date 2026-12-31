import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  RotateCcw,
  Save,
  UserRound,
  X,
} from 'lucide-react';
import type { UserProfileDetails } from '../types';
import {
  compressLogoImage,
  DEFAULT_HEADER_LOGO,
  DEFAULT_HEADER_TITLE,
  normalizeUserProfileDetails,
  sanitizeLogoUrl,
} from '../lib/userProfile';
import {
  ErrorBanner,
  FieldLabel,
  inputClass,
  primaryBtnClass,
  secondaryBtnClass,
} from './ui';

export function UserProfileModal({
  open,
  user,
  profile,
  onClose,
  onSave,
}: {
  open: boolean;
  user: User | null;
  profile: UserProfileDetails;
  onClose: () => void;
  onSave: (next: UserProfileDetails) => Promise<void>;
}) {
  const [form, setForm] = useState<UserProfileDetails>(profile);
  const [logoUrlInput, setLogoUrlInput] = useState('');
  const [processingLogo, setProcessingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const initialDisplayName = profile.displayName || user?.displayName || '';
    setForm({
      ...profile,
      displayName: initialDisplayName,
    });
    setLogoUrlInput(
      profile.customLogo && profile.customLogo.startsWith('https://')
        ? profile.customLogo
        : ''
    );
    setError(null);
    setSavedNotice(null);
  }, [open, profile, user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const previewLogo = sanitizeLogoUrl(form.customLogo) || DEFAULT_HEADER_LOGO;
  const previewTitle = form.brandName.trim() || DEFAULT_HEADER_TITLE;

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setSavedNotice(null);
    setProcessingLogo(true);
    try {
      const compressed = await compressLogoImage(file);
      setForm((prev) => ({ ...prev, customLogo: compressed }));
      setLogoUrlInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses file logo.');
    } finally {
      setProcessingLogo(false);
    }
  };

  const handleApplyLogoUrl = () => {
    setError(null);
    setSavedNotice(null);
    const trimmed = logoUrlInput.trim();
    if (!trimmed) {
      setError('Masukkan URL gambar logo berawalan https://');
      return;
    }
    const safe = sanitizeLogoUrl(trimmed);
    if (!safe) {
      setError('URL logo harus valid dan menggunakan protokol https://');
      return;
    }
    setForm((prev) => ({ ...prev, customLogo: safe }));
  };

  const handleResetLogo = () => {
    setError(null);
    setSavedNotice(null);
    setForm((prev) => ({ ...prev, customLogo: null }));
    setLogoUrlInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);
    setSaving(true);
    try {
      const cleaned = normalizeUserProfileDetails(form);
      await onSave(cleaned);
      setSavedNotice(
        user?.emailVerified
          ? 'Detail pengguna dan logo header tersimpan ke akun cloud Anda.'
          : 'Detail pengguna dan logo header tersimpan di browser ini.'
      );
      window.setTimeout(() => {
        onClose();
      }, 650);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan detail pengguna.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E6E5E0] bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#E6E5E0] bg-white px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#8E0E14] text-[#F5C43D] flex items-center justify-center shrink-0">
              <UserRound className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="user-profile-modal-title"
                className="text-base font-bold text-[#111110] truncate"
              >
                Profil Pengguna & Logo Header
              </h2>
              <p className="text-xs text-[#7A7A73] truncate">
                {user?.email
                  ? `${user.email} · Tersinkron ke akun & panel admin`
                  : 'Tersimpan lokal di browser (masuk Google untuk sinkronisasi cloud)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-1.5 text-[#575752] hover:bg-[#F1F0EC] hover:text-[#111110] cursor-pointer shrink-0"
            aria-label="Tutup jendela profil"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-6">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />

          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs font-medium text-[#166534]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          {/* Header Logo Customizer */}
          <div className="space-y-3 rounded-xl border border-[#E6E5E0] bg-[#FAF9F7] p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h3 className="text-sm font-semibold text-[#111110]">Logo di Header</h3>
                <p className="text-xs text-[#7A7A73]">
                  Pratinjau langsung pada warna latar header merah Spidy.
                </p>
              </div>
              {form.customLogo && (
                <button
                  type="button"
                  onClick={handleResetLogo}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E5E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#575752] hover:text-[#8E0E14] hover:border-[#FECACA] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Logo Default</span>
                </button>
              )}
            </div>

            {/* Live Header Preview */}
            <div className="rounded-lg bg-spidy-bar border border-[#F5C43D]/40 px-4 py-3 flex items-center gap-3">
              <img
                src={previewLogo}
                alt={previewTitle}
                className="h-9 w-auto max-w-[180px] object-contain shrink-0"
                referrerPolicy="no-referrer"
              />
              <span className="h-5 w-px bg-[#F5C43D]/40 shrink-0" aria-hidden="true" />
              <span className="font-display text-sm font-bold text-[#F5C43D] truncate">
                {previewTitle}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5">
                <label className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#8E0E14]/45 bg-white px-3 py-2.5 text-xs font-semibold text-[#8E0E14] hover:bg-[#FEF2F2] transition-colors cursor-pointer whitespace-nowrap">
                  {processingLogo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="w-3.5 h-3.5" />
                  )}
                  <span>{processingLogo ? 'Memproses...' : 'Unggah Logo (PNG/JPG/WebP)'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleUploadLogo(e)}
                    disabled={processingLogo}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="sm:col-span-7 flex items-center gap-2">
                <input
                  type="url"
                  value={logoUrlInput}
                  onChange={(e) => setLogoUrlInput(e.target.value)}
                  placeholder="Atau tempel URL logo https://..."
                  className={`${inputClass} py-2 text-xs`}
                />
                <button
                  type="button"
                  onClick={handleApplyLogoUrl}
                  className={`${secondaryBtnClass} py-2 px-3 text-xs`}
                >
                  Pakai
                </button>
              </div>
            </div>
            <p className="text-[11px] text-[#7A7A73]">
              Saran: gunakan PNG/WebP transparan lanskap (tinggi ideal 64–140px). File otomatis
              dikompres agar ringan di header dan cloud.
            </p>
          </div>

          {/* User Details Form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="prof-name" label="Nama Lengkap / Panggilan" hint="Maks 120" />
              <input
                id="prof-name"
                type="text"
                maxLength={120}
                value={form.displayName}
                onChange={(e) => setForm((prev) => ({ ...prev, displayName: e.target.value }))}
                placeholder="Contoh: Budi Santoso"
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="prof-brand" label="Nama Brand / Usaha / Studio" hint="Header" />
              <input
                id="prof-brand"
                type="text"
                maxLength={80}
                value={form.brandName}
                onChange={(e) => setForm((prev) => ({ ...prev, brandName: e.target.value }))}
                placeholder="Opsional, tampil di header"
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="prof-phone" label="No. WhatsApp / Telepon" hint="Opsional" />
              <input
                id="prof-phone"
                type="tel"
                maxLength={32}
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="Contoh: 0812xxxxxxxx"
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="prof-city" label="Kota / Domisili" hint="Opsional" />
              <input
                id="prof-city"
                type="text"
                maxLength={80}
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                placeholder="Contoh: Bandung"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <FieldLabel htmlFor="prof-bio" label="Catatan / Profil Singkat" hint="Maks 240" />
              <textarea
                id="prof-bio"
                rows={3}
                maxLength={240}
                value={form.bio}
                onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Ceritakan singkat fokus channel, usaha, atau kebutuhan konten Anda..."
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 pt-2 border-t border-[#E6E5E0]">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className={secondaryBtnClass}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || processingLogo}
              className={primaryBtnClass}
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#F5C43D]" />
              ) : (
                <Save className="w-4 h-4 text-[#F5C43D]" />
              )}
              <span>{saving ? 'Menyimpan...' : 'Simpan Profil & Logo'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
