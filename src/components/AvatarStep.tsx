import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Wand2 } from 'lucide-react';
import { api } from '../lib/api';
import {
  downloadCanvasPng,
  PALETTE_PRESETS,
  renderAvatar,
  STUDIO_FONTS,
} from '../lib/canvasRender';
import { getInitials, slugifyFilename } from '../lib/storage';
import type {
  AvatarConfig,
  AvatarStyle,
  AvatarSymbol,
  ChannelProject,
  StepId,
  StudioFont,
} from '../types';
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

const AVATAR_STYLES: Array<{ id: AvatarStyle; label: string }> = [
  { id: 'monogram', label: 'Monogram' },
  { id: 'emblem', label: 'Emblem' },
  { id: 'split', label: 'Split' },
  { id: 'ring-minimal', label: 'Minimal' },
];

const SYMBOLS: Array<{ id: AvatarSymbol; label: string }> = [
  { id: 'play', label: 'Play' },
  { id: 'spark', label: 'Spark' },
  { id: 'bolt', label: 'Kilat' },
  { id: 'camera', label: 'Kamera' },
  { id: 'mic', label: 'Mic' },
  { id: 'book', label: 'Buku' },
  { id: 'chart', label: 'Grafik' },
  { id: 'code', label: 'Kode' },
  { id: 'flame', label: 'Api' },
  { id: 'compass', label: 'Kompas' },
];

export function AvatarStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const avatar = project.avatar;

  const updateAvatar = (patch: Partial<AvatarConfig>) => {
    onUpdate({ avatar: { ...avatar, ...patch } });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;
    const draw = async () => {
      await document.fonts.ready;
      if (!active) return;
      await renderAvatar(canvas, avatar);
    };
    void draw();
    return () => {
      active = false;
    };
  }, [avatar]);

  const handleDownload = async () => {
    const offscreen = document.createElement('canvas');
    await document.fonts.ready;
    await renderAvatar(offscreen, avatar);
    downloadCanvasPng(
      offscreen,
      `${slugifyFilename(project.channelName || avatar.initials, 'channel')}-avatar-800x800.png`
    );
  };

  const handleAiDirection = async () => {
    if (!project.niche.trim() && !project.channelName.trim()) {
      setError('Isi nama channel atau niche agar Gemini dapat menyarankan simbol & warna avatar.');
      return;
    }
    setError(null);
    setAiLoading(true);
    try {
      const dir = await api.generateVisualDirection({
        channelName: project.channelName,
        niche: project.niche,
        videoTitle: project.selectedVideoTitle,
        mood: project.tone,
      });
      onUpdate({
        visualDirection: dir,
        avatar: {
          ...avatar,
          primaryColor: dir.primaryColor,
          secondaryColor: dir.secondaryColor,
          accentColor: dir.accentColor,
          textColor: dir.textColor,
          initials: dir.avatarInitials || getInitials(project.channelName),
          symbol: dir.avatarSymbol || avatar.symbol,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat konsep avatar.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Langkah 06 · Visual Studio · 800 × 800 px"
        title="Avatar & Foto Profil Generator"
        description="Buat identitas profil yang tetap jelas terbaca meski diperkecil menjadi ikon bulat 36 px di kolom komentar YouTube."
        action={
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleDownload} className={primaryBtnClass}>
              <Download className="w-4 h-4" />
              <span>Unduh PNG</span>
            </button>
            <button type="button" onClick={() => onNavigate('thumbnail')} className={secondaryBtnClass}>
              <span>Thumbnail</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        }
      />

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-xl border border-[#E6E5E0] bg-white p-8 flex flex-col items-center gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-8">
              <div className="text-center space-y-2">
                <div className="w-56 h-56 rounded-full overflow-hidden border border-[#E6E5E0] bg-[#111318]">
                  <canvas ref={canvasRef} className="w-full h-full block" />
                </div>
                <p className="font-mono text-xs text-[#7A7A73]">Potongan Bulat YouTube</p>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-medium text-[#575752]">Uji keterbacaan ukuran asli:</p>
                <div className="flex items-center gap-3">
                  <AvatarMiniPreview avatar={avatar} size={64} />
                  <div className="text-xs">
                    <p className="font-semibold text-[#111110]">
                      {project.channelName || 'Nama Channel'}
                    </p>
                    <p className="font-mono text-[#7A7A73]">64 px · Halaman Channel</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <AvatarMiniPreview avatar={avatar} size={36} />
                  <div className="text-xs">
                    <p className="font-semibold text-[#111110]">
                      {project.handle || '@channel'} · baru saja
                    </p>
                    <p className="text-[#7A7A73]">36 px · Kolom komentar & feed HP</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {aiLoading && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white px-5 py-3">
              <LoadingInline text="Gemini sedang merancang konsep simbol & palet avatar..." />
            </div>
          )}

          {project.visualDirection && (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="text-sm font-semibold text-[#111110]">
                  Prompt Generator Gambar Eksternal (Avatar 1:1)
                </h3>
                <CopyButton text={project.visualDirection.avatarPrompt} label="Salin Prompt" />
              </div>
              <p className="text-xs font-mono text-[#7A7A73] bg-[#F7F7F5] rounded-lg px-3.5 py-2.5 border border-[#E6E5E0]">
                {project.visualDirection.avatarPrompt}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-5">
          <button
            type="button"
            onClick={handleAiDirection}
            disabled={aiLoading}
            className={`${secondaryBtnClass} w-full border-[#111110] text-[#111110]`}
          >
            <Wand2 className="w-4 h-4 text-[#8E0E14]" />
            <span>Rancang Konsep Avatar AI</span>
          </button>

          <div className="space-y-4 pt-2 border-t border-[#F1F0EC]">
            <div>
              <FieldLabel htmlFor="av-init" label="Inisial / Huruf Logo" hint="maks 3 huruf" />
              <input
                id="av-init"
                type="text"
                maxLength={3}
                value={avatar.initials}
                onChange={(e) => updateAvatar({ initials: e.target.value.toUpperCase() })}
                className={`${inputClass} font-mono tracking-wider`}
              />
            </div>

            <FontScaleControls
              idPrefix="av"
              fontFamily={avatar.fontFamily || 'Bricolage Grotesque'}
              textScale={avatar.textScale ?? 1}
              fonts={STUDIO_FONTS}
              onFontChange={(font) => updateAvatar({ fontFamily: font as StudioFont })}
              onScaleChange={(textScale) => updateAvatar({ textScale })}
            />

            <div>
              <FieldLabel label="Gaya Avatar" />
              <div className="grid grid-cols-2 gap-1.5">
                {AVATAR_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateAvatar({ style: st.id })}
                    className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      avatar.style === st.id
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
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-[#111110]">Simbol Pendamping</span>
                <label className="inline-flex items-center gap-1.5 text-xs text-[#575752] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={avatar.showSymbol}
                    onChange={(e) => updateAvatar({ showSymbol: e.target.checked })}
                    className="accent-[#8E0E14]"
                  />
                  Tampilkan
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SYMBOLS.map((sym) => (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => updateAvatar({ symbol: sym.id, showSymbol: true })}
                    className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                      avatar.symbol === sym.id && avatar.showSymbol
                        ? 'bg-[#8E0E14] text-white'
                        : 'bg-[#F1F0EC] text-[#575752] hover:text-[#111110]'
                    }`}
                  >
                    {sym.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <FieldLabel label="Palet Warna" />
              <div className="grid grid-cols-3 gap-2">
                {PALETTE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      updateAvatar({
                        primaryColor: p.primaryColor,
                        secondaryColor: p.secondaryColor,
                        accentColor: p.accentColor,
                        textColor: p.textColor,
                      })
                    }
                    className="flex items-center gap-2 rounded-lg border border-[#E6E5E0] p-2 hover:border-[#111110] transition-colors cursor-pointer"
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
                  value={avatar.primaryColor}
                  onChange={(e) => updateAvatar({ primaryColor: e.target.value })}
                  className="w-full h-9 rounded-lg border border-[#E6E5E0] bg-white p-1 cursor-pointer"
                />
              </div>
              <div>
                <FieldLabel label="Warna Aksen" />
                <input
                  type="color"
                  value={avatar.accentColor}
                  onChange={(e) => updateAvatar({ accentColor: e.target.value })}
                  className="w-full h-9 rounded-lg border border-[#E6E5E0] bg-white p-1 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <FieldLabel label="Ketebalan Bingkai Lingkar" hint={`${avatar.ringWidth} px`} />
              <input
                type="range"
                min={0}
                max={36}
                step={2}
                value={avatar.ringWidth}
                onChange={(e) => updateAvatar({ ringWidth: Number(e.target.value) })}
                className="w-full accent-[#8E0E14]"
              />
            </div>

            <ImageUploadControl
              label="Unggah Foto Sendiri"
              hint="opsional"
              value={avatar.bgImage}
              onChange={(bgImage) => updateAvatar({ bgImage })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AvatarMiniPreview({ avatar, size }: { avatar: AvatarConfig; size: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    void renderAvatar(canvas, avatar);
  }, [avatar]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size }}
      className="rounded-full border border-[#E6E5E0] shrink-0 block"
    />
  );
}
