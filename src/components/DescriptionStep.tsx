import React, { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import type { ChannelProject, StepId } from '../types';
import {
  CopyButton,
  ErrorBanner,
  FieldLabel,
  inputClass,
  LoadingInline,
  primaryBtnClass,
  SectionHeader,
  secondaryBtnClass,
} from './ui';

export function DescriptionStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project.channelName.trim() || !project.niche.trim()) {
      setError('Pastikan Nama Channel dan Niche sudah diisi.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await api.generateDescription({
        channelName: project.channelName,
        niche: project.niche,
        audience: project.audience,
        tone: project.tone,
        schedule: project.schedule,
        valueProp: project.valueProp,
      });
      onUpdate({
        description: data,
        banner: {
          ...project.banner,
          tagline: data.bannerTagline || project.banner.tagline,
          schedule: data.uploadSchedule || project.banner.schedule,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat deskripsi channel.');
    } finally {
      setLoading(false);
    }
  };

  const desc = project.description;

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Langkah 02 · SEO Profil"
        title="Deskripsi Channel & Kata Kunci Studio"
        description="Bangun halaman Tentang (About) yang ramah mesin pencari YouTube sekaligus meyakinkan pengunjung baru untuk menekan Subscribe."
        action={
          desc ? (
            <button type="button" onClick={() => onNavigate('keywords')} className={secondaryBtnClass}>
              <span>Riset Kata Kunci</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4"
        >
          <div>
            <FieldLabel htmlFor="desc-name" label="Nama Channel" />
            <input
              id="desc-name"
              type="text"
              value={project.channelName}
              onChange={(e) => onUpdate({ channelName: e.target.value })}
              placeholder="Nama channel Anda"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="desc-niche" label="Niche / Topik" />
            <input
              id="desc-niche"
              type="text"
              value={project.niche}
              onChange={(e) => onUpdate({ niche: e.target.value })}
              placeholder="Misal: Keuangan pribadi gaji UMR"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="desc-audience" label="Target Penonton" />
            <input
              id="desc-audience"
              type="text"
              value={project.audience}
              onChange={(e) => onUpdate({ audience: e.target.value })}
              placeholder="Misal: Pekerja kantoran usia 20–30 tahun"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="desc-tone" label="Gaya Bahasa" />
            <input
              id="desc-tone"
              type="text"
              value={project.tone}
              onChange={(e) => onUpdate({ tone: e.target.value })}
              placeholder="Misal: Ramah, praktis, tidak menggurui"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="desc-schedule" label="Jadwal Upload" />
            <input
              id="desc-schedule"
              type="text"
              value={project.schedule}
              onChange={(e) => onUpdate({ schedule: e.target.value })}
              placeholder="Misal: Setiap Selasa & Jumat pukul 19.00"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="desc-value" label="Keunggulan Unik" hint="opsional" />
            <textarea
              id="desc-value"
              rows={3}
              value={project.valueProp}
              onChange={(e) => onUpdate({ valueProp: e.target.value })}
              placeholder="Misal: Semua tutorial bisa langsung dipraktikkan cukup pakai HP tanpa alat mahal."
              className={inputClass}
            />
          </div>

          <button type="submit" disabled={loading} className={`${primaryBtnClass} w-full`}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{desc ? 'Buat Ulang Deskripsi' : 'Susun Deskripsi SEO'}</span>
          </button>
        </form>

        <div className="lg:col-span-8 space-y-5">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />

          {loading && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-8">
              <LoadingInline text="Gemini sedang menulis deskripsi channel & kata kunci SEO..." />
            </div>
          )}

          {!loading && !desc && (
            <div className="rounded-xl border border-dashed border-[#D2D0C8] bg-white/60 p-10 text-center">
              <p className="text-sm font-medium text-[#111110]">Deskripsi channel belum disusun</p>
              <p className="mt-1.5 text-xs text-[#7A7A73] max-w-md mx-auto leading-relaxed">
                AI akan menyusun teks lengkap halaman Tentang, bio singkat, tagline banner, ajakan
                subscribe, serta daftar kata kunci siap salin ke YouTube Studio.
              </p>
            </div>
          )}

          {!loading && desc && (
            <div className="space-y-5">
              {/* Full About text */}
              <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#111110]">Deskripsi Lengkap (About)</h3>
                    <p className="font-mono text-xs text-[#7A7A73]">
                      {desc.about.length} / 1000 karakter batas YouTube
                    </p>
                  </div>
                  <CopyButton text={desc.about} label="Salin Deskripsi" />
                </div>
                <textarea
                  rows={8}
                  value={desc.about}
                  onChange={(e) =>
                    onUpdate({
                      description: { ...desc, about: e.target.value },
                    })
                  }
                  className={`${inputClass} leading-relaxed`}
                />
              </div>

              {/* Short Bio & Banner Tagline */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#111110]">Bio Singkat (Mobile)</h3>
                    <CopyButton text={desc.shortBio} />
                  </div>
                  <p className="text-sm text-[#575752] leading-relaxed">{desc.shortBio}</p>
                </div>

                <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#111110]">Tagline Banner</h3>
                    <CopyButton text={desc.bannerTagline} />
                  </div>
                  <p className="text-sm font-medium text-[#111110]">{desc.bannerTagline}</p>
                  <p className="font-mono text-xs text-[#7A7A73]">{desc.uploadSchedule}</p>
                </div>
              </div>

              {/* CTA */}
              <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#111110]">Kalimat Ajakan Subscribe (CTA)</h3>
                  <CopyButton text={desc.callToAction} />
                </div>
                <p className="text-sm text-[#575752] leading-relaxed">{desc.callToAction}</p>
              </div>

              {/* Channel Keywords */}
              <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="text-sm font-semibold text-[#111110]">
                      Kata Kunci Channel (YouTube Studio → Setelan → Channel)
                    </h3>
                    <p className="font-mono text-xs text-[#7A7A73]">
                      {desc.channelKeywords.length} kata kunci siap tempel dipisahkan koma
                    </p>
                  </div>
                  <CopyButton text={desc.channelKeywords.join(', ')} label="Salin Semua Tag" />
                </div>
                <p className="text-sm text-[#111110] leading-relaxed bg-[#F7F7F5] rounded-lg px-4 py-3 border border-[#E6E5E0]">
                  {desc.channelKeywords.join(' · ')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
