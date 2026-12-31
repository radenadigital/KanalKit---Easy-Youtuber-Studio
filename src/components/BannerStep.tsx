import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Eye, EyeOff, Wand2 } from 'lucide-react';
import { api } from '../lib/api';
import {
  downloadCanvasPng,
  PALETTE_PRESETS,
  renderBanner,
  STUDIO_FONTS,
} from '../lib/canvasRender';
import { slugifyFilename } from '../lib/storage';
import type { BannerConfig, BannerStyle, ChannelProject, StepId, StudioFont } from '../types';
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

const BANNER_STYLES: Array<{ id: BannerStyle; label: string }> = [
  { id: 'gradient-grid', label: 'Grid Studio' },
  { id: 'spotlight', label: 'Spotlight' },
  { id: 'diagonal-bands', label: 'Diagonal' },
  { id: 'wave-mesh', label: 'Lingkaran' },
  { id: 'minimal-studio', label: 'Minimal' },
];

export function BannerStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const banner = project.banner;

  const updateBanner = (patch: Partial<BannerConfig>) => {
    onUpdate({ banner: { ...banner, ...patch } });
  };

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    let active = true;
    const draw = async () => {
      await document.fonts.ready;
      if (!active) return;
      await renderBanner(canvas, banner, banner.showSafeZone);
    };
    void draw();
    return () => {
      active = false;
    };
  }, [banner]);

  const handleDownload = async () => {
    const offscreen = document.createElement('canvas');
    await document.fonts.ready;
    await renderBanner(offscreen, banner, false);
    const filename = `${slugifyFilename(banner.channelName, 'channel')}-banner-2560x1440.png`;
    downloadCanvasPng(offscreen, filename);
  };

  const handleAiDirection = async () => {
    if (!project.niche.trim() && !project.channelName.trim()) {
      setError('Isi minimal nama channel atau niche agar Gemini dapat menyusun palet & teks banner.');
      return;
    }
    setError(null);
    setAiLoading(true);
    try {
      const dir = await api.generateVisualDirection({
        channelName: project.channelName || banner.channelName,
        niche: project.niche,
        videoTitle: project.selectedVideoTitle,
        mood: project.tone,
      });
      onUpdate({
        visualDirection: dir,
        banner: {
          ...banner,
          primaryColor: dir.primaryColor,
          secondaryColor: dir.secondaryColor,
          accentColor: dir.accentColor,
          textColor: dir.textColor,
          tagline: dir.bannerTagline,
          schedule: dir.bannerSubtext,
        },
        avatar: {
          ...project.avatar,
          primaryColor: dir.primaryColor,
          secondaryColor: dir.secondaryColor,
          accentColor: dir.accentColor,
          textColor: dir.textColor,
          initials: dir.avatarInitials || project.avatar.initials,
          symbol: dir.avatarSymbol || project.avatar.symbol,
        },
        thumbnail: {
          ...project.thumbnail,
          primaryColor: dir.primaryColor,
          secondaryColor: dir.secondaryColor,
          accentColor: dir.accentColor,
          textColor: dir.textColor,
          headline: dir.thumbnailHeadline,
          subline: dir.thumbnailSubline,
          badge: dir.thumbnailBadge,
          layout: dir.thumbnailLayout || project.thumbnail.layout,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat arahan desain.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Langkah 05 · Visual Studio · 2560 × 1440 px"
        title="Studio Banner Channel"
        description="Rancang sampul channel resmi YouTube lengkap dengan garis area aman HP (1546 × 423 px). Unduhan PNG selalu bersih tanpa garis panduan."
        action={
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleDownload} className={primaryBtnClass}>
              <Download className="w-4 h-4" />
              <span>Unduh PNG</span>
            </button>
            <button type="button" onClick={() => onNavigate('avatar')} className={secondaryBtnClass}>
              <span>Avatar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Live Canvas Preview */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-[#E6E5E0] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="font-mono text-xs text-[#575752]">
                Pratinjau 2560 × 1440 px · Rasio 16:9
              </p>
              <button
                type="button"
                onClick={() => updateBanner({ showSafeZone: !banner.showSafeZone })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111110] hover:text-[#8E0E14] cursor-pointer whitespace-nowrap"
              >
                {banner.showSafeZone ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Sembunyikan Garis Aman
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Tampilkan Garis Aman
                  </>
                )}
              </button>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E6E5E0] bg-[#111318] aspect-video w-full">
              <canvas ref={previewRef} className="w-full h-full block" />
            </div>

            <p className="text-xs text-[#7A7A73]">
              Teks di dalam kotak merah putus-putus dijamin tidak terpotong di layar HP, tablet,
              laptop, maupun TV.
            </p>
          </div>

          <BackgroundStudioPanel
            target="banner"
            channelName={project.channelName || banner.channelName}
            niche={project.niche}
            videoTitle={project.selectedVideoTitle}
            mood={project.tone}
            activeRecipe={banner.bgRecipe}
            hasBgImage={Boolean(banner.bgImage)}
            syncToCloud={Boolean(project.cloudSyncOptions?.includeBackgrounds)}
            onToggleSyncToCloud={(includeBackgrounds) =>
              onUpdate({
                cloudSyncOptions: {
                  ...project.cloudSyncOptions,
                  includeBackgrounds,
                },
              })
            }
            onApplyRecipe={(bgRecipe, bgImage) => updateBanner({ bgRecipe, bgImage })}
            onClearBackground={() => updateBanner({ bgRecipe: null, bgImage: null })}
          />

          {aiLoading && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white px-5 py-3">
              <LoadingInline text="Gemini sedang merancang palet warna & copywriting visual serasi..." />
            </div>
          )}

          {project.visualDirection && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-sm font-semibold text-[#111110]">
                    Konsep AI: {project.visualDirection.paletteName}
                  </h3>
                  <p className="text-xs text-[#575752] mt-0.5">
                    {project.visualDirection.designNotes}
                  </p>
                </div>
                <CopyButton text={project.visualDirection.bannerPrompt} label="Salin Prompt Latar" />
              </div>
              <p className="text-xs font-mono text-[#7A7A73] bg-[#F7F7F5] rounded-lg px-3.5 py-2.5 border border-[#E6E5E0]">
                {project.visualDirection.bannerPrompt}
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="lg:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-5">
          <button
            type="button"
            onClick={handleAiDirection}
            disabled={aiLoading}
            className={`${secondaryBtnClass} w-full border-[#111110] text-[#111110]`}
          >
            <Wand2 className="w-4 h-4 text-[#8E0E14]" />
            <span>Rancang Otomatis dengan AI</span>
          </button>

          <div className="space-y-3.5 pt-2 border-t border-[#F1F0EC]">
            <div>
              <FieldLabel htmlFor="bn-name" label="Teks Nama Channel" />
              <input
                id="bn-name"
                type="text"
                value={banner.channelName}
                onChange={(e) => updateBanner({ channelName: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="bn-tag" label="Tagline" />
              <input
                id="bn-tag"
                type="text"
                value={banner.tagline}
                onChange={(e) => updateBanner({ tagline: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <FieldLabel htmlFor="bn-sched" label="Jadwal Upload" />
              <input
                id="bn-sched"
                type="text"
                value={banner.schedule}
                onChange={(e) => updateBanner({ schedule: e.target.value })}
                className={inputClass}
              />
            </div>

            <FontScaleControls
              idPrefix="bn"
              fontFamily={banner.fontFamily || 'Bricolage Grotesque'}
              textScale={banner.textScale ?? 1}
              fonts={STUDIO_FONTS}
              onFontChange={(font) => updateBanner({ fontFamily: font as StudioFont })}
              onScaleChange={(textScale) => updateBanner({ textScale })}
            />

            <div>
              <FieldLabel label="Posisi Teks" />
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F1F0EC] rounded-lg">
                {(['center', 'left'] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => updateBanner({ align })}
                    className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      banner.align === align
                        ? 'bg-white text-[#111110] shadow-xs'
                        : 'text-[#575752] hover:text-[#111110]'
                    }`}
                  >
                    {align === 'center' ? 'Tengah' : 'Kiri + CTA'}
                  </button>
                ))}
              </div>
            </div>

            {banner.align === 'left' && (
              <div>
                <FieldLabel htmlFor="bn-cta" label="Teks Tombol CTA" />
                <input
                  id="bn-cta"
                  type="text"
                  value={banner.ctaLabel}
                  onChange={(e) => updateBanner({ ctaLabel: e.target.value })}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <FieldLabel label="Gaya Latar" />
              <div className="flex flex-wrap gap-1.5">
                {BANNER_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateBanner({ style: st.id })}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      banner.style === st.id
                        ? 'bg-[#8E0E14] text-white'
                        : 'bg-[#F1F0EC] text-[#575752] hover:text-[#111110]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <FieldLabel label="Palet Warna Cepat" />
              <div className="grid grid-cols-3 gap-2">
                {PALETTE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      updateBanner({
                        primaryColor: p.primaryColor,
                        secondaryColor: p.secondaryColor,
                        accentColor: p.accentColor,
                        textColor: p.textColor,
                      })
                    }
                    className="flex items-center gap-2 rounded-lg border border-[#E6E5E0] p-2 hover:border-[#111110] transition-colors cursor-pointer"
                    title={p.name}
                  >
                    <span
                      className="w-4 h-4 rounded-sm shrink-0 border border-black/10"
                      style={{ backgroundColor: p.primaryColor }}
                    />
                    <span
                      className="w-3 h-4 rounded-sm shrink-0"
                      style={{ backgroundColor: p.accentColor }}
                    />
                    <span className="text-[11px] font-medium text-[#575752] truncate">{p.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel label="Warna Latar" />
                <input
                  type="color"
                  value={banner.primaryColor}
                  onChange={(e) => updateBanner({ primaryColor: e.target.value })}
                  className="w-full h-9 rounded-lg border border-[#E6E5E0] bg-white p-1 cursor-pointer"
                />
              </div>
              <div>
                <FieldLabel label="Warna Aksen" />
                <input
                  type="color"
                  value={banner.accentColor}
                  onChange={(e) => updateBanner({ accentColor: e.target.value })}
                  className="w-full h-9 rounded-lg border border-[#E6E5E0] bg-white p-1 cursor-pointer"
                />
              </div>
            </div>

            <ImageUploadControl
              label="Foto Latar Kustom"
              hint="opsional"
              value={banner.bgImage}
              onChange={(bgImage) => updateBanner({ bgImage })}
            />

            {banner.bgImage && (
              <div>
                <FieldLabel label="Kegelapan Lapisan Foto" hint={`${Math.round(banner.bgDim * 100)}%`} />
                <input
                  type="range"
                  min={0}
                  max={0.85}
                  step={0.05}
                  value={banner.bgDim}
                  onChange={(e) => updateBanner({ bgDim: Number(e.target.value) })}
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
