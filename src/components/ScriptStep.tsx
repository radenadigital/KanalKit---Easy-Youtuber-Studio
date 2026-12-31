import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, FlipHorizontal, Pause, Play, RefreshCw, RotateCcw } from 'lucide-react';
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

const DURATIONS = ['3 menit (padat)', '5 menit (ideal pemula)', '8 menit (mendalam)', '60 detik (YouTube Shorts)'];
const FORMATS = [
  'Talking Head / Edukasi',
  'Rekam Layar / Tutorial',
  'Faceless / Voiceover + B-Roll',
  'Vlog Cerita & Pengalaman',
  'Review & Perbandingan',
];

export function ScriptStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const [duration, setDuration] = useState(DURATIONS[1]);
  const [format, setFormat] = useState(FORMATS[0]);
  const [extraNotes, setExtraNotes] = useState('');
  const [teleprompter, setTeleprompter] = useState(false);
  const [tpPlaying, setTpPlaying] = useState(false);
  const [tpSpeed, setTpSpeed] = useState(38);
  const [tpFontSize, setTpFontSize] = useState(24);
  const [tpMirror, setTpMirror] = useState(false);
  const tpContainerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teleprompter || !tpPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const el = tpContainerRef.current;
      if (el) {
        el.scrollTop += tpSpeed * dt;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
          setTpPlaying(false);
          return;
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [teleprompter, tpPlaying, tpSpeed]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project.selectedVideoTitle.trim()) {
      setError('Masukkan judul video pertama terlebih dahulu.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await api.generateScript({
        title: project.selectedVideoTitle,
        channelName: project.channelName,
        keyword: project.keywordResearch?.primaryKeyword || project.niche,
        duration,
        format,
        tone: project.tone,
        extraNotes,
      });
      onUpdate({ script: data });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat skrip video.');
    } finally {
      setLoading(false);
    }
  };

  const script = project.script;

  const fullScriptText = script
    ? [
        `JUDUL: ${script.title}`,
        `ESTIMASI DURASI: ${script.estimatedDuration}`,
        '',
        `[00:00 - 00:15] HOOK`,
        script.hook,
        '',
        `[INTRO]`,
        script.intro,
        '',
        ...script.sections.flatMap((s) => [
          `[${s.timestamp}] ${s.heading.toUpperCase()}`,
          s.spokenScript,
          `Visual/B-Roll: ${s.visualCue}`,
          `Pattern Interrupt: ${s.patternInterrupt}`,
          '',
        ]),
        `[PENUTUP & CTA]`,
        script.cta,
        '',
        `--- DESKRIPSI VIDEO ---`,
        script.videoDescription,
        '',
        `--- TAG VIDEO ---`,
        script.videoTags.join(', '),
      ].join('\n')
    : '';

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Langkah 04 · Produksi"
        title="Skrip Video Otomatis"
        description="Hasilkan naskah siap rekam lengkap dengan hook anti-skip, arahan visual/B-roll, pattern interrupt, serta deskripsi dan tag upload."
        action={
          script ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTpPlaying(false);
                  setTeleprompter((v) => !v);
                }}
                className={secondaryBtnClass}
              >
                <BookOpen className="w-4 h-4" />
                <span>{teleprompter ? 'Mode Edit' : 'Teleprompter'}</span>
              </button>
              <button type="button" onClick={() => onNavigate('banner')} className={secondaryBtnClass}>
                <span>Desain Banner</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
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
            <FieldLabel htmlFor="sc-title" label="Judul Video" />
            <input
              id="sc-title"
              type="text"
              value={project.selectedVideoTitle}
              onChange={(e) => onUpdate({ selectedVideoTitle: e.target.value })}
              placeholder="Misal: 5 Rumus Excel Wajib untuk Kerja Admin"
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="sc-duration" label="Target Durasi" />
            <select
              id="sc-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className={inputClass}
            >
              {DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="sc-format" label="Format Video" />
            <select
              id="sc-format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className={inputClass}
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="sc-tone" label="Gaya Penyampaian" />
            <input
              id="sc-tone"
              type="text"
              value={project.tone}
              onChange={(e) => onUpdate({ tone: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <FieldLabel htmlFor="sc-extra" label="Catatan / Poin Wajib" hint="opsional" />
            <textarea
              id="sc-extra"
              rows={3}
              value={extraNotes}
              onChange={(e) => setExtraNotes(e.target.value)}
              placeholder="Misal: Bahas kesalahan umum pemula di awal, lalu beri contoh nyata."
              className={inputClass}
            />
          </div>

          <button type="submit" disabled={loading} className={`${primaryBtnClass} w-full`}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{script ? 'Tulis Ulang Skrip' : 'Buat Skrip Otomatis'}</span>
          </button>
        </form>

        {/* Output */}
        <div className="lg:col-span-8 space-y-5">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />

          {loading && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-8">
              <LoadingInline text="Gemini sedang menulis skrip lengkap lengkap dengan arahan B-roll..." />
            </div>
          )}

          {!loading && !script && (
            <div className="rounded-xl border border-dashed border-[#D2D0C8] bg-white/60 p-10 text-center">
              <p className="text-sm font-medium text-[#111110]">Skrip video belum dibuat</p>
              <p className="mt-1.5 text-xs text-[#7A7A73] max-w-md mx-auto leading-relaxed">
                Masukkan judul video di panel kiri lalu tekan Buat Skrip Otomatis. Hasil bisa
                langsung dibaca menggunakan Mode Baca saat proses rekaman.
              </p>
            </div>
          )}

          {!loading && script && !teleprompter && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 flex-wrap rounded-xl border border-[#E6E5E0] bg-white px-6 py-4">
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-[#111110]">{script.title}</h2>
                  <p className="font-mono text-xs text-[#7A7A73] mt-0.5">
                    Estimasi {script.estimatedDuration} · {script.sections.length} bagian utama
                  </p>
                </div>
                <CopyButton text={fullScriptText} label="Salin Semua Skrip" />
              </div>

              {/* Hook & Intro */}
              <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
                <div>
                  <p className="font-mono text-xs text-[#8E0E14] font-semibold mb-1">00:00 – 00:15 · Hook Pembuka</p>
                  <p className="text-[15px] leading-relaxed text-[#111110] font-medium whitespace-pre-line">
                    {script.hook}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#F1F0EC]">
                  <p className="font-mono text-xs text-[#7A7A73] mb-1">Intro & Janji Nilai</p>
                  <p className="text-sm leading-relaxed text-[#3A3A36] whitespace-pre-line">
                    {script.intro}
                  </p>
                </div>
              </div>

              {/* Sections */}
              <div className="divide-y divide-[#E6E5E0] rounded-xl border border-[#E6E5E0] bg-white">
                {script.sections.map((sec, i) => (
                  <div key={`${sec.heading}-${i}`} className="p-6 space-y-3">
                    <div className="flex items-baseline justify-between gap-3 flex-wrap">
                      <h3 className="text-base font-bold text-[#111110]">{sec.heading}</h3>
                      <span className="font-mono text-xs text-[#7A7A73]">{sec.timestamp}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#222220] whitespace-pre-line">
                      {sec.spokenScript}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#575752]">
                      <div className="bg-[#F7F7F5] rounded-lg px-3.5 py-2.5">
                        <span className="font-semibold text-[#111110]">Visual / B-Roll: </span>
                        {sec.visualCue}
                      </div>
                      <div className="bg-[#F7F7F5] rounded-lg px-3.5 py-2.5">
                        <span className="font-semibold text-[#111110]">Pattern Interrupt: </span>
                        {sec.patternInterrupt}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA & Recording Tips */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#111110]">Penutup & CTA</h3>
                    <CopyButton text={script.cta} />
                  </div>
                  <p className="text-sm text-[#3A3A36] leading-relaxed whitespace-pre-line">
                    {script.cta}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-2">
                  <h3 className="text-sm font-semibold text-[#111110]">Tips Sebelum Rekam</h3>
                  <ul className="space-y-1.5 text-xs text-[#575752] leading-relaxed list-disc pl-4">
                    {script.recordingTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Video SEO Box */}
              <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-sm font-semibold text-[#111110]">Deskripsi & Tag Upload Video</h3>
                  <CopyButton text={script.videoDescription} label="Salin Deskripsi" />
                </div>
                <p className="text-xs leading-relaxed text-[#575752] whitespace-pre-line bg-[#F7F7F5] rounded-lg p-4 border border-[#E6E5E0]">
                  {script.videoDescription}
                </p>
                <div className="flex items-center justify-between gap-2 pt-2 flex-wrap">
                  <p className="text-xs text-[#575752] flex-1 min-w-[200px]">
                    {script.videoTags.join(' · ')}
                  </p>
                  <CopyButton text={script.videoTags.join(', ')} label="Salin Tag" />
                </div>
              </div>
            </div>
          )}

          {/* Auto-Scroll Teleprompter View */}
          {!loading && script && teleprompter && (
            <div className="rounded-xl bg-[#111110] text-[#F7F7F5] border border-[#F5C43D]/35 overflow-hidden">
              {/* Teleprompter Controls Bar */}
              <div className="px-5 py-3.5 bg-[#1C1B19] border-b border-white/10 flex flex-wrap items-center gap-3 justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTpPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5C43D] px-3.5 py-1.5 text-xs font-bold text-[#5C060B] hover:bg-[#FACC15] cursor-pointer"
                  >
                    {tpPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{tpPlaying ? 'Jeda' : 'Mulai Jalan'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTpPlaying(false);
                      if (tpContainerRef.current) tpContainerRef.current.scrollTop = 0;
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-2.5 py-1.5 text-xs text-white/85 hover:bg-white/10 cursor-pointer"
                    title="Kembali ke awal skrip"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Awal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTpMirror((m) => !m)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                      tpMirror
                        ? 'border-[#F5C43D] bg-[#F5C43D]/20 text-[#FDE68A]'
                        : 'border-white/20 text-white/85 hover:bg-white/10'
                    }`}
                    title="Balik horizontal untuk kaca teleprompter"
                  >
                    <FlipHorizontal className="w-3.5 h-3.5" />
                    <span>Cermin</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-white/80">
                  <label className="flex items-center gap-2">
                    <span className="font-mono whitespace-nowrap">Kecepatan {tpSpeed}</span>
                    <input
                      type="range"
                      min={12}
                      max={120}
                      step={2}
                      value={tpSpeed}
                      onChange={(e) => setTpSpeed(Number(e.target.value))}
                      className="w-24 accent-[#F5C43D]"
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    <span className="font-mono whitespace-nowrap">Teks {tpFontSize}px</span>
                    <input
                      type="range"
                      min={18}
                      max={40}
                      step={2}
                      value={tpFontSize}
                      onChange={(e) => setTpFontSize(Number(e.target.value))}
                      className="w-20 accent-[#F5C43D]"
                    />
                  </label>
                </div>
              </div>

              {/* Scrollable Script Area with subtle eye-line */}
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 top-[28%] h-px bg-[#F5C43D]/45 z-10"
                />
                <div
                  ref={tpContainerRef}
                  className="max-h-[540px] overflow-y-auto px-8 sm:px-12 py-12 space-y-8 scroll-auto"
                  style={{
                    fontSize: `${tpFontSize}px`,
                    lineHeight: 1.55,
                    transform: tpMirror ? 'scaleX(-1)' : undefined,
                  }}
                >
                  <div className="border-b border-white/15 pb-4">
                    <p className="font-mono text-xs text-[#F5C43D]">
                      {script.estimatedDuration} · Teleprompter Otomatis
                    </p>
                    <h2 className="font-bold mt-1" style={{ fontSize: `${Math.round(tpFontSize * 1.1)}px` }}>
                      {script.title}
                    </h2>
                  </div>

                  <div>
                    <p className="font-mono text-xs text-[#F5C43D]/80 mb-2">Hook (00:00)</p>
                    <p className="whitespace-pre-line">{script.hook}</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-[#F5C43D]/80 mb-2">Intro</p>
                    <p className="whitespace-pre-line">{script.intro}</p>
                  </div>
                  {script.sections.map((s, i) => (
                    <div key={i}>
                      <p className="font-mono text-xs text-[#F5C43D]/80 mb-2">
                        {s.timestamp} · {s.heading}
                      </p>
                      <p className="whitespace-pre-line">{s.spokenScript}</p>
                    </div>
                  ))}
                  <div>
                    <p className="font-mono text-xs text-[#F5C43D]/80 mb-2">Penutup & CTA</p>
                    <p className="whitespace-pre-line">{script.cta}</p>
                  </div>
                  <div className="h-48 flex items-end justify-center text-xs font-mono text-white/40">
                    — Akhir Skrip —
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
