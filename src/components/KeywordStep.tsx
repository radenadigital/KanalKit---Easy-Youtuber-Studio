import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Globe, Search } from 'lucide-react';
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

export function KeywordStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [trendLoading, setTrendLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project.niche.trim() && !project.topicIdea.trim()) {
      setError('Isi niche atau ide topik video pertama terlebih dahulu.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await api.generateKeywords({
        niche: project.niche,
        channelName: project.channelName,
        topicIdea: project.topicIdea,
        audience: project.audience,
      });
      onUpdate({
        keywordResearch: data,
        selectedVideoTitle: project.selectedVideoTitle || data.videoTitles[0] || '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal melakukan riset kata kunci.');
    } finally {
      setLoading(false);
    }
  };

  const handleTrends = async () => {
    const query = project.topicIdea.trim() || project.niche.trim();
    if (!query) {
      setError('Isi niche atau topik untuk mengecek tren web.');
      return;
    }
    setError(null);
    setTrendLoading(true);
    try {
      const data = await api.generateTrends({ query });
      onUpdate({ trends: data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengambil tren web.');
    } finally {
      setTrendLoading(false);
    }
  };

  const useTitleForScript = (title: string) => {
    onUpdate({
      selectedVideoTitle: title,
      thumbnail: {
        ...project.thumbnail,
        headline: title.split(/\s+/).slice(0, 4).join(' ').toUpperCase(),
      },
    });
    onNavigate('script');
  };

  const data = project.keywordResearch;

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Langkah 03 · Strategi Video 1"
        title="Riset Kata Kunci Video Pertama"
        description="Temukan kata kunci long-tail ramah channel baru (0 subscriber), sudut konten yang jelas, dan pilihan judul CTR tinggi."
        action={
          data ? (
            <button type="button" onClick={() => onNavigate('script')} className={secondaryBtnClass}>
              <span>Buat Skrip Video</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null
        }
      />

      {/* Search bar form */}
      <form
        onSubmit={handleResearch}
        className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="kw-niche" label="Niche Channel" />
            <input
              id="kw-niche"
              type="text"
              value={project.niche}
              onChange={(e) => onUpdate({ niche: e.target.value })}
              placeholder="Misal: Belajar Excel untuk pemula"
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel htmlFor="kw-topic" label="Ide Topik Video Pertama" hint="opsional" />
            <input
              id="kw-topic"
              type="text"
              value={project.topicIdea}
              onChange={(e) => onUpdate({ topicIdea: e.target.value })}
              placeholder="Misal: Rumus Excel dasar buat kerja admin"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={loading} className={primaryBtnClass}>
            <Search className="w-4 h-4" />
            <span>{data ? 'Riset Ulang Kata Kunci' : 'Mulai Riset Kata Kunci'}</span>
          </button>
          <button
            type="button"
            onClick={handleTrends}
            disabled={trendLoading}
            className={secondaryBtnClass}
          >
            <Globe className="w-4 h-4 text-[#575752]" />
            <span>Cek Tren Web (Google Search)</span>
          </button>
        </div>
      </form>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {(loading || trendLoading) && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-6">
          <LoadingInline
            text={
              trendLoading
                ? 'Mencari tren & pertanyaan populer dari web...'
                : 'Gemini sedang memetakan kata kunci long-tail untuk video pertama...'
            }
          />
        </div>
      )}

      {/* Web Trends Panel */}
      {project.trends && !trendLoading && (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-[#111110]">Ringkasan Tren Web Terkini</h3>
              <p className="text-xs text-[#7A7A73]">Diperkaya sumber pencarian web aktif</p>
            </div>
            <CopyButton text={project.trends.summary} label="Salin Ringkasan" />
          </div>
          <div className="text-sm text-[#3A3A36] leading-relaxed whitespace-pre-line">
            {project.trends.summary}
          </div>
          {project.trends.sources.length > 0 && (
            <div className="pt-3 border-t border-[#F1F0EC]">
              <p className="text-xs font-medium text-[#7A7A73] mb-2">Sumber referensi:</p>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {project.trends.sources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#111110] hover:text-[#8E0E14] underline underline-offset-2"
                  >
                    <span className="max-w-[240px] truncate">{src.title || src.url}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!loading && !data && !project.trends && (
        <div className="rounded-xl border border-dashed border-[#D2D0C8] bg-white/60 p-10 text-center">
          <p className="text-sm font-medium text-[#111110]">Belum ada data riset kata kunci</p>
          <p className="mt-1.5 text-xs text-[#7A7A73] max-w-md mx-auto leading-relaxed">
            Klik Mulai Riset Kata Kunci untuk mendapatkan 8 frasa target, evaluasi persaingan
            kualitatif, ide hook 5 detik pertama, dan 5 opsi judul siap klik.
          </p>
        </div>
      )}

      {!loading && data && (
        <div className="space-y-6">
          {/* Primary Strategy Highlight */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-3">
              <p className="font-mono text-xs text-[#8E0E14] font-semibold">Kata Kunci Utama</p>
              <h2 className="text-xl font-bold text-[#111110]">{data.primaryKeyword}</h2>
              <p className="text-sm text-[#575752] leading-relaxed">{data.firstVideoConcept}</p>
              <div className="pt-3 border-t border-[#F1F0EC]">
                <p className="text-xs font-medium text-[#7A7A73]">Niat pencarian penonton</p>
                <p className="text-xs text-[#111110] mt-1 leading-relaxed">{data.searchIntent}</p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-[#E6E5E0] bg-white p-6">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-base font-semibold text-[#111110]">
                  5 Pilihan Judul Siap Pakai
                </h3>
                <span className="font-mono text-xs text-[#7A7A73]">Pilih untuk skrip</span>
              </div>
              <div className="divide-y divide-[#F1F0EC]">
                {data.videoTitles.map((title, i) => {
                  const selected = project.selectedVideoTitle === title;
                  return (
                    <div key={`${title}-${i}`} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className={`text-sm font-medium ${selected ? 'text-[#8E0E14]' : 'text-[#111110]'}`}>
                          {title}
                        </p>
                        <p className="font-mono text-xs text-[#7A7A73] mt-0.5">
                          {title.length} karakter
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => useTitleForScript(title)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F1F0EC] px-3 py-1.5 text-xs font-semibold text-[#111110] hover:bg-[#8E0E14] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Pakai
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Keywords Table */}
          <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6E5E0] flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-base font-semibold text-[#111110]">Peta Kata Kunci Turunan</h3>
              <CopyButton
                text={data.keywords.map((k) => k.term).join(', ')}
                label="Salin Semua Kata Kunci"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E5E0] bg-[#F7F7F5] text-xs font-medium text-[#575752]">
                    <th className="py-3 px-6">Frasa Kata Kunci</th>
                    <th className="py-3 px-4">Tipe</th>
                    <th className="py-3 px-4">Persaingan*</th>
                    <th className="py-3 px-6">Peluang & Ide Hook 5 Detik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F0EC] text-sm">
                  {data.keywords.map((kw, idx) => (
                    <tr key={`${kw.term}-${idx}`} className="hover:bg-[#FAF9F7] transition-colors align-top">
                      <td className="py-3.5 px-6 font-medium text-[#111110] whitespace-nowrap">
                        {kw.term}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#575752] whitespace-nowrap">
                        {kw.intent}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono whitespace-nowrap">
                        <span
                          className={
                            kw.competition.toLowerCase().includes('rendah')
                              ? 'text-[#15803D] font-semibold'
                              : kw.competition.toLowerCase().includes('tinggi')
                              ? 'text-[#B91C1C]'
                              : 'text-[#B45309]'
                          }
                        >
                          {kw.competition}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 min-w-[260px]">
                        <p className="text-xs text-[#575752] leading-relaxed">{kw.opportunity}</p>
                        <p className="text-xs text-[#111110] mt-1">
                          <span className="font-semibold">Hook:</span> “{kw.hookIdea}”
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="px-6 py-3 bg-[#F7F7F5] border-t border-[#E6E5E0] text-xs text-[#7A7A73]">
              *Estimasi persaingan bersifat kualitatif berdasarkan strategi konten YouTube, bukan data
              volume pencarian resmi YouTube Analytics.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
