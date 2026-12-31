import React, { useEffect, useRef, useState } from 'react';
import { Archive, CheckCircle2, Download, FileText, Loader2, Monitor, Printer, Smartphone } from 'lucide-react';
import {
  downloadCanvasPng,
  renderAvatar,
  renderBanner,
  renderThumbnail,
} from '../lib/canvasRender';
import { slugifyFilename } from '../lib/storage';
import {
  buildLaunchKitText,
  buildScriptText,
  downloadProjectZip,
  type ZipExportResult,
} from '../lib/zipExport';
import type { ChannelProject, StepId } from '../types';
import { BrandKitPrintModal } from './BrandKitPrintModal';
import { ErrorBanner, primaryBtnClass, SectionHeader, secondaryBtnClass } from './ui';

export function PreviewStep({
  project,
  onNavigate,
}: {
  project: ChannelProject;
  onNavigate: (step: StepId) => void;
}) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [zipLoading, setZipLoading] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);
  const [zipResult, setZipResult] = useState<ZipExportResult | null>(null);
  const [showBrandKit, setShowBrandKit] = useState(false);
  const bannerRef = useRef<HTMLCanvasElement | null>(null);
  const avatarRef = useRef<HTMLCanvasElement | null>(null);
  const thumbRef = useRef<HTMLCanvasElement | null>(null);
  const thumbBRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    const drawAll = async () => {
      await document.fonts.ready;
      if (!active) return;
      if (bannerRef.current) await renderBanner(bannerRef.current, project.banner, false);
      if (avatarRef.current) await renderAvatar(avatarRef.current, project.avatar);
      if (thumbRef.current) await renderThumbnail(thumbRef.current, project.thumbnail);
      if (project.thumbnailAbEnabled && thumbBRef.current) {
        await renderThumbnail(thumbBRef.current, project.thumbnailB);
      }
    };
    void drawAll();
    return () => {
      active = false;
    };
  }, [
    project.banner,
    project.avatar,
    project.thumbnail,
    project.thumbnailB,
    project.thumbnailAbEnabled,
    device,
  ]);

  const slug = slugifyFilename(project.channelName || project.banner.channelName, 'channel');

  const downloadBannerPng = async () => {
    const c = document.createElement('canvas');
    await document.fonts.ready;
    await renderBanner(c, project.banner, false);
    downloadCanvasPng(c, `${slug}-banner-2560x1440.png`);
  };

  const downloadAvatarPng = async () => {
    const c = document.createElement('canvas');
    await document.fonts.ready;
    await renderAvatar(c, project.avatar);
    downloadCanvasPng(c, `${slug}-avatar-800x800.png`);
  };

  const downloadThumbPng = async (variant: 'A' | 'B') => {
    const c = document.createElement('canvas');
    await document.fonts.ready;
    await renderThumbnail(c, variant === 'B' ? project.thumbnailB : project.thumbnail);
    const suffix = project.thumbnailAbEnabled ? `-${variant}` : '';
    downloadCanvasPng(c, `${slug}-thumbnail${suffix}-1280x720.png`);
  };

  const triggerTextDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadLaunchKitTxt = () => {
    triggerTextDownload(buildLaunchKitText(project), `${slug}-launch-kit.txt`);
  };

  const downloadScriptTxt = () => {
    triggerTextDownload(buildScriptText(project), `${slug}-skrip-video-pertama.txt`);
  };

  const handleDownloadZip = async () => {
    setZipError(null);
    setZipResult(null);
    setZipLoading(true);
    try {
      const result = await downloadProjectZip(project);
      setZipResult(result);
    } catch (err) {
      setZipError(err instanceof Error ? err.message : 'Gagal membuat file ZIP.');
    } finally {
      setZipLoading(false);
    }
  };

  const displayName = project.channelName || project.banner.channelName || 'Nama Channel';
  const displayHandle = project.handle || '@namachannel';
  const displayBio =
    project.description?.shortBio ||
    project.banner.tagline ||
    'Deskripsi singkat channel Anda akan muncul di sini.';
  const displayTitle =
    project.selectedVideoTitle || project.script?.title || 'Judul Video Pertama Anda';
  const estLabel = project.script?.estimatedDuration?.match(/\d+/)
    ? `0${project.script.estimatedDuration.match(/\d+/)?.[0]}:12`
    : '05:24';

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Pratinjau & Ekspor"
        title="Simulasi Halaman Channel YouTube"
        description="Periksa keserasian Banner, Avatar, Nama, Bio, dan Thumbnail video pertama, lalu unduh seluruh aset sekaligus dalam satu paket ZIP."
        action={
          <div className="flex items-center gap-1 p-1 bg-[#F1F0EC] rounded-lg">
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                device === 'desktop'
                  ? 'bg-white text-[#8E0E14] shadow-xs'
                  : 'text-[#575752] hover:text-[#111110]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                device === 'mobile'
                  ? 'bg-white text-[#8E0E14] shadow-xs'
                  : 'text-[#575752] hover:text-[#111110]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              HP
            </button>
          </div>
        }
      />

      {/* YouTube Channel Preview Frame */}
      <div className="flex justify-center">
        <div
          className={`w-full rounded-xl border border-[#E6E5E0] bg-white overflow-hidden transition-all ${
            device === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
          }`}
        >
          {/* Cropped Banner Band */}
          <div
            className={`relative w-full overflow-hidden bg-[#111318] ${
              device === 'mobile' ? 'aspect-[16/5]' : 'aspect-[6/1]'
            }`}
          >
            <canvas
              ref={bannerRef}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ objectPosition: 'center' }}
            />
          </div>

          {/* Channel Info Header */}
          <div className={device === 'mobile' ? 'p-4 space-y-4' : 'px-8 py-6 space-y-6'}>
            <div
              className={`flex gap-4 ${
                device === 'mobile' ? 'flex-col items-center text-center' : 'items-center'
              }`}
            >
              <div
                className={`rounded-full overflow-hidden border border-[#E6E5E0] shrink-0 bg-[#111318] ${
                  device === 'mobile' ? 'w-16 h-16' : 'w-24 h-24'
                }`}
              >
                <canvas ref={avatarRef} className="w-full h-full block" />
              </div>
              <div className={`min-w-0 flex-1 ${device === 'mobile' ? 'space-y-1' : 'space-y-1.5'}`}>
                <h2
                  className={`font-bold text-[#111110] ${
                    device === 'mobile' ? 'text-xl' : 'text-2xl'
                  }`}
                >
                  {displayName}
                </h2>
                <p className="text-xs text-[#575752] font-mono">
                  {displayHandle} · 0 subscriber · 1 video
                </p>
                <p className="text-xs text-[#575752] line-clamp-2 max-w-2xl">{displayBio}</p>
                <div className={`pt-1.5 ${device === 'mobile' ? 'flex justify-center' : ''}`}>
                  <span className="inline-flex items-center rounded-full bg-[#8E0E14] px-4 py-1.5 text-xs font-semibold text-white">
                    Subscribe
                  </span>
                </div>
              </div>
            </div>

            {/* Channel Tabs */}
            <div className="flex items-center gap-6 border-b border-[#E6E5E0] text-xs font-semibold text-[#575752]">
              <span className="pb-2.5 border-b-2 border-[#8E0E14] text-[#8E0E14]">Beranda</span>
              <span className="pb-2.5">Video</span>
              <span className="pb-2.5">Playlist</span>
            </div>

            {/* First Video Card(s) */}
            <div>
              <p className="text-xs font-semibold text-[#111110] mb-3">
                {project.thumbnailAbEnabled ? 'Uji A/B Video Perdana' : 'Video Perdana'}
              </p>
              <div
                className={`grid gap-4 ${
                  device === 'mobile'
                    ? 'grid-cols-1'
                    : project.thumbnailAbEnabled
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-3'
                }`}
              >
                <div className="space-y-2">
                  <div className="relative overflow-hidden rounded-lg border border-[#E6E5E0] aspect-video bg-[#101217]">
                    <canvas ref={thumbRef} className="w-full h-full block" />
                    {project.thumbnailAbEnabled && (
                      <span className="absolute top-1.5 left-1.5 rounded bg-[#F5C43D] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#5C060B]">
                        Versi A
                      </span>
                    )}
                    <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-white">
                      {estLabel}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#111110] leading-snug line-clamp-2">
                    {displayTitle}
                  </p>
                  <p className="text-xs text-[#7A7A73]">{displayName} · Baru diunggah</p>
                </div>

                {project.thumbnailAbEnabled && (
                  <div className="space-y-2">
                    <div className="relative overflow-hidden rounded-lg border border-[#E6E5E0] aspect-video bg-[#101217]">
                      <canvas ref={thumbBRef} className="w-full h-full block" />
                      <span className="absolute top-1.5 left-1.5 rounded bg-[#8E0E14] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        Versi B
                      </span>
                      <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] text-white">
                        {estLabel}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#111110] leading-snug line-clamp-2">
                      {displayTitle}
                    </p>
                    <p className="text-xs text-[#7A7A73]">{displayName} · Alternatif B</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Center */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#F1F0EC] pb-4">
          <div>
            <h3 className="text-base font-semibold text-[#111110]">Unduh Semua Aset Siap Upload</h3>
            <p className="text-xs text-[#575752] mt-0.5">
              Satu klik untuk mengunduh 1 file ZIP berisi Skrip Video, Banner, Avatar, Thumbnail{project.thumbnailAbEnabled ? ' A & B' : ''}, dan Launch Kit (.txt).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={zipLoading}
              className={primaryBtnClass}
            >
              {zipLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Archive className="w-4 h-4 text-[#F5C43D]" />
              )}
              <span>{zipLoading ? 'Mengemas ZIP...' : 'Unduh ZIP Semua Aset'}</span>
            </button>
            <button type="button" onClick={downloadScriptTxt} className={secondaryBtnClass}>
              <FileText className="w-4 h-4" />
              <span>Skrip (.txt)</span>
            </button>
            <button type="button" onClick={downloadLaunchKitTxt} className={secondaryBtnClass}>
              <FileText className="w-4 h-4" />
              <span>Launch Kit (.txt)</span>
            </button>
            <button type="button" onClick={() => setShowBrandKit(true)} className={secondaryBtnClass}>
              <Printer className="w-4 h-4 text-[#8E0E14]" />
              <span>Cetak / PDF</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border border-[#F5C43D]/40 bg-[#FFFDF5] px-4 py-2.5 text-xs text-[#5C060B]">
          <span className="font-semibold">Isi paket ZIP:</span>
          <span>• Banner (2560×1440 PNG)</span>
          <span>• Avatar (800×800 PNG)</span>
          <span>
            • Thumbnail{project.thumbnailAbEnabled ? ' A & B' : ''} (1280×720 PNG)
          </span>
          <span>
            • Skrip Video {project.script ? '(.txt)' : '(belum dibuat)'}
          </span>
          {project.contentCalendar?.length > 0 && (
            <span>• Kalender 30 Hari ({project.contentCalendar.length} jadwal .csv)</span>
          )}
          <span>• Launch Kit (.txt)</span>
        </div>

        {zipResult && (
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Paket <span className="font-mono">{zipResult.filename}</span> berhasil diunduh ({zipResult.files.length} file).
              </p>
              <p className="text-emerald-800/90 mt-0.5 font-mono text-[11px] break-all">
                {zipResult.files.join(', ')}
              </p>
            </div>
          </div>
        )}

        <ErrorBanner message={zipError} onDismiss={() => setZipError(null)} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={downloadBannerPng}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#E6E5E0] p-4 text-left hover:border-[#8E0E14] transition-colors cursor-pointer"
          >
            <div>
              <p className="text-sm font-semibold text-[#111110]">Banner Channel</p>
              <p className="font-mono text-xs text-[#7A7A73]">2560 × 1440 px</p>
            </div>
            <Download className="w-4 h-4 text-[#8E0E14] shrink-0" />
          </button>

          <button
            type="button"
            onClick={downloadAvatarPng}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#E6E5E0] p-4 text-left hover:border-[#8E0E14] transition-colors cursor-pointer"
          >
            <div>
              <p className="text-sm font-semibold text-[#111110]">Avatar Profil</p>
              <p className="font-mono text-xs text-[#7A7A73]">800 × 800 px</p>
            </div>
            <Download className="w-4 h-4 text-[#8E0E14] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => downloadThumbPng('A')}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#E6E5E0] p-4 text-left hover:border-[#8E0E14] transition-colors cursor-pointer"
          >
            <div>
              <p className="text-sm font-semibold text-[#111110]">
                {project.thumbnailAbEnabled ? 'Thumbnail A' : 'Thumbnail Video 1'}
              </p>
              <p className="font-mono text-xs text-[#7A7A73]">1280 × 720 px</p>
            </div>
            <Download className="w-4 h-4 text-[#8E0E14] shrink-0" />
          </button>

          {project.thumbnailAbEnabled && (
            <button
              type="button"
              onClick={() => downloadThumbPng('B')}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#E6E5E0] p-4 text-left hover:border-[#8E0E14] transition-colors cursor-pointer"
            >
              <div>
                <p className="text-sm font-semibold text-[#111110]">Thumbnail B</p>
                <p className="font-mono text-xs text-[#7A7A73]">1280 × 720 px</p>
              </div>
              <Download className="w-4 h-4 text-[#8E0E14] shrink-0" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <span className="text-xs text-[#7A7A73]">Perlu revisi?</span>
          <button type="button" onClick={() => onNavigate('banner')} className={secondaryBtnClass}>
            Edit Banner
          </button>
          <button type="button" onClick={() => onNavigate('avatar')} className={secondaryBtnClass}>
            Edit Avatar
          </button>
          <button type="button" onClick={() => onNavigate('thumbnail')} className={secondaryBtnClass}>
            Edit Thumbnail
          </button>
        </div>
      </div>

      <BrandKitPrintModal
        project={project}
        open={showBrandKit}
        onClose={() => setShowBrandKit(false)}
      />
    </div>
  );
}
