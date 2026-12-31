import React, { useEffect, useRef, useState } from 'react';
import { Archive, Download, Loader2 } from 'lucide-react';
import {
  buildAllCaptionsText,
  downloadAllPromoZip,
  downloadPromoPng,
  PROMO_ASSETS,
  renderPromoPoster,
  type PromoAsset,
} from '../lib/promoKit';
import { CopyButton, ErrorBanner, primaryBtnClass, secondaryBtnClass } from './ui';

function PromoCard({ asset }: { asset: PromoAsset }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    const draw = async () => {
      await document.fonts.ready;
      if (!active || !canvasRef.current) return;
      await renderPromoPoster(canvasRef.current, asset);
    };
    void draw();
    return () => {
      active = false;
    };
  }, [asset]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadPromoPng(asset);
    } finally {
      setDownloading(false);
    }
  };

  const fullCaption = `${asset.caption}\n\n${asset.hashtags}`;

  return (
    <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-[#111110]">{asset.label}</h3>
          <p className="font-mono text-[11px] text-[#7A7A73] mt-0.5">
            {asset.width} × {asset.height} px · {asset.platform}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleDownload()}
          disabled={downloading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#8E0E14] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5C060B] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
        >
          {downloading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5 text-[#F5C43D]" />
          )}
          <span>PNG</span>
        </button>
      </div>

      {/* Preview Canvas */}
      <div className="flex justify-center rounded-lg bg-[#F7F7F5] border border-[#E6E5E0] p-3">
        <div
          className={`w-full overflow-hidden rounded-md bg-[#4A0509] shadow-sm ${asset.aspectClass} ${
            asset.id === 'story' ? 'max-w-[220px]' : asset.id === 'portrait' ? 'max-w-[280px]' : ''
          }`}
        >
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>
      </div>

      {/* Ready-to-post Caption */}
      <div className="space-y-2 pt-2 border-t border-[#F1F0EC] flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#111110]">Caption Siap Posting</span>
            <CopyButton text={fullCaption} label="Salin Caption" />
          </div>
          <p className="text-xs text-[#3A3A36] leading-relaxed whitespace-pre-line bg-[#F7F7F5] rounded-lg p-3 border border-[#E6E5E0] max-h-[180px] overflow-y-auto">
            {asset.caption}
          </p>
        </div>
        <p className="font-mono text-[11px] text-[#8E0E14] leading-relaxed">{asset.hashtags}</p>
      </div>
    </div>
  );
}

export function PromoKitPanel() {
  const [zipLoading, setZipLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownloadAll = async () => {
    setError(null);
    setZipLoading(true);
    try {
      await downloadAllPromoZip();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat file ZIP materi promosi.');
    } finally {
      setZipLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#111110]">
            Materi Promosi (4 Ukuran + Caption)
          </h2>
          <p className="text-xs text-[#575752] leading-relaxed max-w-2xl">
            Poster promosi resolusi tinggi bertema Red Spidy & Gold lengkap dengan mockup{' '}
            <strong className="text-[#111110]">Laptop, Tablet & HP</strong>, tombol ajakan{' '}
            <strong className="text-[#5C060B]">SAYA MAU BIKIN CHANNEL YOUTUBE</strong>, dan alamat{' '}
            <span className="font-mono text-[#8E0E14]">mesindigital.web.id</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleDownloadAll()}
            disabled={zipLoading}
            className={primaryBtnClass}
          >
            {zipLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Archive className="w-4 h-4 text-[#F5C43D]" />
            )}
            <span>{zipLoading ? 'Mengemas ZIP...' : 'Unduh Semua (.zip)'}</span>
          </button>
          <CopyButton
            text={buildAllCaptionsText()}
            label="Salin Semua Caption"
            className={secondaryBtnClass}
          />
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {PROMO_ASSETS.map((asset) => (
          <PromoCard key={asset.id} asset={asset} />
        ))}
      </div>
    </div>
  );
}
