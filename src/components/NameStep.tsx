import React, { useState } from 'react';
import { ArrowRight, Check, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { getInitials } from '../lib/storage';
import type { ChannelProject, NameIdea, StepId } from '../types';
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

const STYLES = [
  'Modern & Mudah Diingat',
  'Personal Branding (Nama Sendiri)',
  'Deskriptif & Jelas untuk SEO',
  'Unik, Santai & Akrab',
  'Profesional & Terpercaya',
];

const LANGUAGES = ['Indonesia', 'Inggris', 'Campuran Indonesia-Inggris'];

export function NameStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const [style, setStyle] = useState(STYLES[0]);
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [keywords, setKeywords] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project.niche.trim()) {
      setError('Isi topik atau niche channel terlebih dahulu agar ide nama lebih tepat sasaran.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.generateNames({
        niche: project.niche,
        audience: project.audience,
        style,
        language,
        keywords,
      });
      onUpdate({ nameIdeas: res.ideas });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat ide nama.');
    } finally {
      setLoading(false);
    }
  };

  const applyIdea = (idea: NameIdea) => {
    onUpdate({
      channelName: idea.name,
      handle: idea.handle,
      banner: {
        ...project.banner,
        channelName: idea.name,
        tagline: idea.tagline,
      },
      avatar: {
        ...project.avatar,
        initials: getInitials(idea.name),
      },
    });
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Langkah 01 · Branding"
        title="Ide Nama Channel & Handle"
        description="Hasilkan 6 pilihan nama channel yang mudah dieja, siap diingat penonton, dan langsung disinkronkan ke Banner serta Avatar Anda."
        action={
          project.channelName ? (
            <button type="button" onClick={() => onNavigate('description')} className={secondaryBtnClass}>
              <span>Lanjut ke Deskripsi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4"
        >
          <div>
            <FieldLabel htmlFor="name-niche" label="Niche / Topik Channel" />
            <input
              id="name-niche"
              type="text"
              value={project.niche}
              onChange={(e) => onUpdate({ niche: e.target.value })}
              placeholder="Misal: Masak simpel 10 menit"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="name-audience" label="Target Penonton" />
            <input
              id="name-audience"
              type="text"
              value={project.audience}
              onChange={(e) => onUpdate({ audience: e.target.value })}
              placeholder="Misal: Anak kos & pekerja sibuk"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="name-style" label="Gaya Nama" />
            <select
              id="name-style"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className={inputClass}
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="name-lang" label="Bahasa Nama" />
            <select
              id="name-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className={inputClass}
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="name-kw" label="Kata Wajib (Opsional)" hint="opsional" />
            <input
              id="name-kw"
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="Misal: Dapur, Raka, Lab"
              className={inputClass}
            />
          </div>

          <button type="submit" disabled={loading} className={`${primaryBtnClass} w-full`}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{project.nameIdeas.length > 0 ? 'Buat 6 Ide Baru' : 'Hasilkan Ide Nama'}</span>
          </button>

          {project.channelName && (
            <div className="pt-4 border-t border-[#E6E5E0]">
              <p className="text-xs text-[#7A7A73] mb-1">Channel aktif saat ini</p>
              <p className="text-sm font-semibold text-[#111110]">{project.channelName}</p>
              <p className="font-mono text-xs text-[#575752]">{project.handle || '@channel'}</p>
            </div>
          )}
        </form>

        {/* Results */}
        <div className="lg:col-span-8 space-y-4">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />

          {loading && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-8">
              <LoadingInline text="Gemini sedang meracik 6 ide nama & handle unik..." />
            </div>
          )}

          {!loading && project.nameIdeas.length === 0 && (
            <div className="rounded-xl border border-dashed border-[#D2D0C8] bg-white/60 p-10 text-center">
              <p className="text-sm font-medium text-[#111110]">Belum ada ide nama yang dibuat</p>
              <p className="mt-1.5 text-xs text-[#7A7A73] max-w-md mx-auto leading-relaxed">
                Lengkapi niche channel di sebelah kiri lalu klik Hasilkan Ide Nama. Pilih salah satu
                hasil untuk otomatis mengisi Nama Channel, Handle, Banner, dan Inisial Avatar.
              </p>
            </div>
          )}

          {!loading && project.nameIdeas.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.nameIdeas.map((idea, idx) => {
                const isSelected = project.channelName === idea.name;
                return (
                  <div
                    key={`${idea.handle}-${idx}`}
                    className={`rounded-xl border bg-white p-5 flex flex-col justify-between gap-4 transition-colors ${
                      isSelected
                        ? 'border-[#8E0E14] ring-1 ring-[#F5C43D]/60'
                        : 'border-[#E6E5E0] hover:border-[#8E0E14]/35'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#7A7A73] mb-1.5">
                        <span className="font-mono">{String(idx + 1).padStart(2, '0')} · {idea.angle}</span>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[#8E0E14] font-semibold">
                            <Check className="w-3.5 h-3.5" />
                            Dipilih
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-[#111110]">{idea.name}</h3>
                      <p className="font-mono text-xs text-[#575752] mt-0.5">{idea.handle}</p>
                      <p className="mt-3 text-sm font-medium text-[#111110]">“{idea.tagline}”</p>
                      <p className="mt-2 text-xs leading-relaxed text-[#575752]">{idea.whyItWorks}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-[#F1F0EC]">
                      <button
                        type="button"
                        onClick={() => applyIdea(idea)}
                        className={
                          isSelected
                            ? 'flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#8E0E14] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer'
                            : 'flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F1F0EC] px-3 py-2 text-xs font-semibold text-[#111110] hover:bg-[#8E0E14] hover:text-white transition-colors whitespace-nowrap cursor-pointer'
                        }
                      >
                        {isSelected ? 'Nama Digunakan' : 'Pakai Nama Ini'}
                      </button>
                      <CopyButton text={`${idea.name} (${idea.handle})`} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Manual override */}
          <div className="rounded-xl border border-[#E6E5E0] bg-white p-5">
            <p className="text-xs font-semibold text-[#111110] mb-3">
              Atau ketik nama & handle pilihan Anda sendiri
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="manual-name" label="Nama Channel" />
                <input
                  id="manual-name"
                  type="text"
                  value={project.channelName}
                  onChange={(e) =>
                    onUpdate({
                      channelName: e.target.value,
                      banner: {
                        ...project.banner,
                        channelName: e.target.value || 'NAMA CHANNEL',
                      },
                      avatar: {
                        ...project.avatar,
                        initials: getInitials(e.target.value),
                      },
                    })
                  }
                  placeholder="Nama channel resmi"
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel htmlFor="manual-handle" label="Handle YouTube" />
                <input
                  id="manual-handle"
                  type="text"
                  value={project.handle}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\s+/g, '');
                    onUpdate({ handle: v && !v.startsWith('@') ? `@${v}` : v });
                  }}
                  placeholder="@namachannel"
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
