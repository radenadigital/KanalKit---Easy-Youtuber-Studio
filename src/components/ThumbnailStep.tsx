import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, ArrowRight, Columns2, Copy, Download, Wand2 } from 'lucide-react';
import { api } from '../lib/api';
import {
  downloadCanvasPng,
  PALETTE_PRESETS,
  renderThumbnail,
  STUDIO_FONTS,
} from '../lib/canvasRender';
import { slugifyFilename } from '../lib/storage';
import type {
  ChannelProject,
  StepId,
  StudioFont,
  ThumbnailConfig,
  ThumbnailLayout,
} from '../types';
import { BackgroundStudioPanel } from './BackgroundStudioPanel';
import {
  CopyButton,
  ErrorBanner,
  FieldLabel,
  FontScaleControls,
  ImageUploadControl,
  inputClass,
  LoadingInline,
  primaryBtnClass,
  SectionHeader,
  secondaryBtnClass,
} from './ui';

const LAYOUTS: Array<{ id: ThumbnailLayout; label: string }> = [
  { id: 'impact', label: 'Impact Glow' },
  { id: 'split', label: 'Split Kontras' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'editorial', label: 'Editorial' },
];

export function ThumbnailStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const [activeVariant, setActiveVariant] = useState<'A' | 'B'>('A');
  const canvasARef = useRef<HTMLCanvasElement | null>(null);
  const canvasBRef = useRef<HTMLCanvasElement | null>(null);
  const mobileARef = useRef<HTMLCanvasElement | null>(null);
  const mobileBRef = useRef<HTMLCanvasElement | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abEnabled = project.thumbnailAbEnabled;
  const activeThumb = abEnabled && activeVariant === 'B' ? project.thumbnailB : project.thumbnail;

  const updateThumb = (patch: Partial<ThumbnailConfig>) => {
    if (abEnabled && activeVariant === 'B') {
      onUpdate({ thumbnailB: { ...project.thumbnailB, ...patch } });
    } else {
      onUpdate({ thumbnail: { ...project.thumbnail, ...patch } });
    }
  };

  useEffect(() => {
    let active = true;
    const draw = async () => {
      await document.fonts.ready;
      if (!active) return;
      if (canvasARef.current) await renderThumbnail(canvasARef.current, project.thumbnail);
      if (mobileARef.current) await renderThumbnail(mobileARef.current, project.thumbnail);
      if (abEnabled) {
        if (canvasBRef.current) await renderThumbnail(canvasBRef.current, project.thumbnailB);
        if (mobileBRef.current) await renderThumbnail(mobileBRef.current, project.thumbnailB);
      }
    };
    void draw();
    return () => {
      active = false;
    };
  }, [project.thumbnail, project.thumbnailB, abEnabled]);

  const handleDownload = async (variant: 'A' | 'B') => {
    const cfg = variant === 'B' ? project.thumbnailB : project.thumbnail;
    const offscreen = document.createElement('canvas');
    await document.fonts.ready;
    await renderThumbnail(offscreen, cfg);
    const suffix = abEnabled ? `-${variant}` : '';
    downloadCanvasPng(
      offscreen,
      `${slugifyFilename(cfg.headline, 'video-pertama')}-thumbnail${suffix}-1280x720.png`
    );
  };

  const handleToggleAb = () => {
    const next = !abEnabled;
    onUpdate({ thumbnailAbEnabled: next });
    if (!next) setActiveVariant('A');
  };

  const handleDuplicateToB = () => {
    onUpdate({
      thumbnailB: {
        ...project.thumbnail,
        accentColor: project.thumbnail.accentColor === '#F5C43D' ? '#B91C1C' : '#F5C43D',
        layout: project.thumbnail.layout === 'impact' ? 'diagonal' : 'impact',
      },
      thumbnailAbEnabled: true,
    });
    setActiveVariant('B');
  };

  const handleSwapVariants = () => {
    onUpdate({
      thumbnail: { ...project.thumbnailB },
      thumbnailB: { ...project.thumbnail },
    });
  };

  const handleAiDirection = async () => {
    if (!project.selectedVideoTitle.trim() && !project.niche.trim()) {
      setError('Isi judul video atau niche agar AI dapat meracik teks thumbnail CTR tinggi.');
      return;
    }
    setError(null);
    setAiLoading(true);
    try {
      const dir = await api.generateVisualDirection({
        channelName: project.channelName,
        niche: project.niche,
        videoTitle: project.selectedVideoTitle || activeThumb.headline,
        mood: project.tone,
      });
      const patch: Partial<ThumbnailConfig> = {
        primaryColor: dir.primaryColor,
        secondaryColor: dir.secondaryColor,
        accentColor: dir.accentColor,
        textColor: dir.textColor,
        headline: dir.thumbnailHeadline,
        subline: dir.thumbnailSubline,
        badge: dir.thumbnailBadge,
        layout: dir.thumbnailLayout || activeThumb.layout,
      };
      if (abEnabled && activeVariant === 'B') {
        onUpdate({
          visualDirection: dir,
          thumbnailB: { ...project.thumbnailB, ...patch },
        });
      } else {
        onUpdate({
          visualDirection: dir,
          thumbnail: { ...project.thumbnail, ...patch },
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat konsep thumbnail.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Langkah 07 · Visual Studio · 1280 × 720 px"
        title="Thumbnail Video Pertama"
        description="Gunakan maksimal 3–4 kata besar dengan kontras kuat. Aktifkan Bandingkan A/B untuk menguji dua gaya judul & warna berdampingan."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleAb}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                abEnabled
                  ? 'bg-[#FEFCE8] border-[#F5C43D] text-[#5C060B]'
                  : 'bg-white border-[#E6E5E0] text-[#111110] hover:border-[#8E0E14]/45'
              }`}
            >
              <Columns2 className="w-4 h-4" />
              <span>{abEnabled ? 'A/B Aktif' : 'Bandingkan A/B'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownload(abEnabled ? activeVariant : 'A')}
              className={primaryBtnClass}
            >
              <Download className="w-4 h-4" />
              <span>{abEnabled ? `Unduh PNG (${activeVariant})` : 'Unduh PNG'}</span>
            </button>
            <button type="button" onClick={() => onNavigate('preview')} className={secondaryBtnClass}>
              <span>Pratinjau Akhir</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Main Preview(s) */}
          {!abEnabled ? (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#575752]">
                <span>Pratinjau 1280 × 720 px (HD)</span>
                <span>{project.thumbnail.headline.split(/\s+/).filter(Boolean).length} kata utama</span>
              </div>
              <div className="overflow-hidden rounded-lg border border-[#E6E5E0] aspect-video w-full bg-[#101217]">
                <canvas ref={canvasARef} className="w-full h-full block" />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-xs font-medium text-[#575752]">
                  Klik salah satu versi untuk mengeditnya di panel kanan.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDuplicateToB}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E6E5E0] bg-white px-2.5 py-1 text-xs font-medium text-[#111110] hover:bg-[#FEFCE8] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Salin A ke B</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSwapVariants}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E6E5E0] bg-white px-2.5 py-1 text-xs font-medium text-[#111110] hover:bg-[#FEFCE8] cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    <span>Tukar A ↔ B</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Variant A */}
                <button
                  type="button"
                  onClick={() => setActiveVariant('A')}
                  className={`text-left rounded-xl border p-3 space-y-2.5 transition-colors cursor-pointer bg-white ${
                    activeVariant === 'A'
                      ? 'border-[#8E0E14] ring-2 ring-[#F5C43D]/50'
                      : 'border-[#E6E5E0] hover:border-[#8E0E14]/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={activeVariant === 'A' ? 'text-[#8E0E14] font-bold' : 'text-[#575752]'}>
                      Versi A {activeVariant === 'A' ? '· Diedit' : ''}
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDownload('A');
                      }}
                      className="inline-flex items-center gap-1 text-[#575752] hover:text-[#8E0E14]"
                    >
                      <Download className="w-3 h-3" />
                      PNG
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-[#E6E5E0] aspect-video w-full bg-[#101217]">
                    <canvas ref={canvasARef} className="w-full h-full block" />
                  </div>
                </button>

                {/* Variant B */}
                <button
                  type="button"
                  onClick={() => setActiveVariant('B')}
                  className={`text-left rounded-xl border p-3 space-y-2.5 transition-colors cursor-pointer bg-white ${
                    activeVariant === 'B'
                      ? 'border-[#8E0E14] ring-2 ring-[#F5C43D]/50'
                      : 'border-[#E6E5E0] hover:border-[#8E0E14]/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className={activeVariant === 'B' ? 'text-[#8E0E14] font-bold' : 'text-[#575752]'}>
                      Versi B {activeVariant === 'B' ? '· Diedit' : ''}
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDownload('B');
                      }}
                      className="inline-flex items-center gap-1 text-[#575752] hover:text-[#8E0E14]"
                    >
                      <Download className="w-3 h-3" />
                      PNG
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-[#E6E5E0] aspect-video w-full bg-[#101217]">
                    <canvas ref={canvasBRef} className="w-full h-full block" />
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Mobile Readability Check */}
          <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111110]">Uji Ukuran Kecil (Sidebar / HP)</h3>
              <p className="text-xs text-[#575752] leading-relaxed mt-0.5">
                Pastikan teks utama tetap jelas terbaca pada ukuran 180 px seperti di beranda YouTube HP.
              </p>
            </div>
            <div className="flex flex-wrap items-start gap-6">
              <div className="space-y-1.5">
                <div className="w-[180px] aspect-video rounded-md overflow-hidden border border-[#E6E5E0] bg-[#101217]">
                  <canvas ref={mobileARef} className="w-full h-full block" />
                </div>
                {abEnabled && <p className="font-mono text-[11px] text-[#575752]">Versi A · 180 px</p>}
              </div>
              {abEnabled && (
                <div className="space-y-1.5">
                  <div className="w-[180px] aspect-video rounded-md overflow-hidden border border-[#E6E5E0] bg-[#101217]">
                    <canvas ref={mobileBRef} className="w-full h-full block" />
                  </div>
                  <p className="font-mono text-[11px] text-[#575752]">Versi B · 180 px</p>
                </div>
              )}
            </div>
          </div>

          <BackgroundStudioPanel
            target="thumbnail"
            channelName={project.channelName}
            niche={project.niche}
            videoTitle={project.selectedVideoTitle || activeThumb.headline}
            mood={project.tone}
            activeRecipe={activeThumb.bgRecipe}
            hasBgImage={Boolean(activeThumb.bgImage)}
            syncToCloud={Boolean(project.cloudSyncOptions?.includeBackgrounds)}
            onToggleSyncToCloud={(includeBackgrounds) =>
              onUpdate({
                cloudSyncOptions: {
                  ...project.cloudSyncOptions,
                  includeBackgrounds,
                },
              })
            }
            onApplyRecipe={(bgRecipe, bgImage) => updateThumb({ bgRecipe, bgImage })}
            onClearBackground={() => updateThumb({ bgRecipe: null, bgImage: null })}
          />

          {aiLoading && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white px-5 py-3">
              <LoadingInline text="Gemini sedang merumuskan headline & komposisi thumbnail..." />
            </div>
          )}

          {project.visualDirection && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-sm font-semibold text-[#111110]">
                  Prompt Generator Gambar Eksternal (Thumbnail 16:9)
                </h3>
                <CopyButton text={project.visualDirection.thumbnailPrompt} label="Salin Prompt" />
              </div>
              <p className="text-xs font-mono text-[#7A7A73] bg-[#F7F7F5] rounded-lg px-3.5 py-2.5 border border-[#E6E5E0]">
                {project.visualDirection.thumbnailPrompt}
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="lg:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-4">
          {abEnabled && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F1F0EC]">
              {(['A', 'B'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setActiveVariant(v)}
                  className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    activeVariant === v
                      ? 'bg-[#8E0E14] text-white'
                      : 'text-[#575752] hover:text-[#111110]'
                  }`}
                >
                  Edit Versi {v}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleAiDirection}
            disabled={aiLoading}
            className={`${secondaryBtnClass} w-full border-[#8E0E14]/45 text-[#5C060B]`}
          >
            <Wand2 className="w-4 h-4 text-[#8E0E14]" />
            <span>Buat Konsep AI {abEnabled ? `(Versi ${activeVariant})` : ''}</span>
          </button>

          <div className="space-y-3.5 pt-2 border-t border-[#F1F0EC]">
            <div>
              <FieldLabel htmlFor="th-head" label="Teks Utama Besar" hint="2–4 kata ideal" />
              <input
                id="th-head"
                type="text"
                value={activeThumb.headline}
                onChange={(e) => updateThumb({ headline: e.target.value })}
                placeholder="Misal: GAJI 3 JUTA NABUNG?"
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="th-sub" label="Subteks Pendukung" />
              <input
                id="th-sub"
                type="text"
                value={activeThumb.subline}
                onChange={(e) => updateThumb({ subline: e.target.value })}
                placeholder="Misal: Rumus Praktis Pemula"
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="th-badge" label="Label Sudut" hint="opsional" />
              <input
                id="th-badge"
                type="text"
                value={activeThumb.badge}
                onChange={(e) => updateThumb({ badge: e.target.value })}
                placeholder="Misal: 2026 / PEMULA"
                className={inputClass}
              />
            </div>

            <FontScaleControls
              idPrefix={`th-${activeVariant}`}
              fontFamily={activeThumb.fontFamily || 'Bricolage Grotesque'}
              textScale={activeThumb.textScale ?? 1}
              fonts={STUDIO_FONTS}
              onFontChange={(font) => updateThumb({ fontFamily: font as StudioFont })}
              onScaleChange={(textScale) => updateThumb({ textScale })}
            />

            <div>
              <FieldLabel label="Tata Letak" />
              <div className="grid grid-cols-2 gap-1.5">
                {LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => updateThumb({ layout: l.id })}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      activeThumb.layout === l.id
                        ? 'bg-[#8E0E14] text-white'
                        : 'bg-[#F1F0EC] text-[#575752] hover:text-[#111110]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-[#575752]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeThumb.showArrow}
                  onChange={(e) => updateThumb({ showArrow: e.target.checked })}
                  className="accent-[#8E0E14]"
                />
                Panah fokus
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeThumb.showFrame}
                  onChange={(e) => updateThumb({ showFrame: e.target.checked })}
                  className="accent-[#8E0E14]"
                />
                Bingkai tegas
              </label>
            </div>

            <div>
              <FieldLabel label="Palet Warna" />
              <div className="grid grid-cols-3 gap-2">
                {PALETTE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      updateThumb({
                        primaryColor: p.primaryColor,
                        secondaryColor: p.secondaryColor,
                        accentColor: p.accentColor,
                        textColor: p.textColor,
                      })
                    }
                    className="flex items-center gap-2 rounded-lg border border-[#E6E5E0] p-2 hover:border-[#8E0E14] transition-colors cursor-pointer"
                  >
                    <span
                      className="w-4 h-4 rounded-sm shrink-0 border border-black/10"
                      style={{ backgroundColor: p.primaryColor }}
                    />
                    <span
                      className="w-3 h-4 rounded-sm shrink-0"
                      style={{ backgroundColor: p.accentColor }}
                    />
                    <span className="text-[11px] font-medium text-[#575752] truncate">
                      {p.name.split(' ')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel label="Warna Latar" />
                <input
                  type="color"
                  value={activeThumb.primaryColor}
                  onChange={(e) => updateThumb({ primaryColor: e.target.value })}
                  className="w-full h-9 rounded-lg border border-[#E6E5E0] bg-white p-1 cursor-pointer"
                />
              </div>
              <div>
                <FieldLabel label="Warna Sorotan" />
                <input
                  type="color"
                  value={activeThumb.accentColor}
                  onChange={(e) => updateThumb({ accentColor: e.target.value })}
                  className="w-full h-9 rounded-lg border border-[#E6E5E0] bg-white p-1 cursor-pointer"
                />
              </div>
            </div>

            <ImageUploadControl
              label="Foto Subjek / Ekspresi (Kanan)"
              hint="opsional"
              value={activeThumb.subjectImage}
              onChange={(subjectImage) => updateThumb({ subjectImage })}
            />

            <ImageUploadControl
              label="Foto Latar Penuh"
              hint="opsional"
              value={activeThumb.bgImage}
              onChange={(bgImage) => updateThumb({ bgImage })}
            />

            {activeThumb.bgImage && (
              <div>
                <FieldLabel
                  label="Kegelapan Lapisan Latar"
                  hint={`${Math.round(activeThumb.bgDim * 100)}%`}
                />
                <input
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={activeThumb.bgDim}
                  onChange={(e) => updateThumb({ bgDim: Number(e.target.value) })}
                  className="w-full accent-[#8E0E14]"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
