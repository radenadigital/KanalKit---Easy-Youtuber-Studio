import React, { useState } from 'react';
import { Check, Copy, AlertCircle, Loader2, Upload, X } from 'lucide-react';

export function SectionHeader({
  stepLabel,
  title,
  description,
  action,
}: {
  stepLabel: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 border-b border-[#E6E5E0]">
      <div className="max-w-2xl">
        <p className="font-mono text-xs text-[#7A7A73] tracking-normal mb-1.5">{stepLabel}</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111110] [text-wrap:balance]">
          {title}
        </h1>
        <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#575752]">
          {description}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function FieldLabel({
  label,
  hint,
  htmlFor,
}: {
  label: string;
  hint?: string;
  htmlFor?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 mb-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-[#111110]">
        {label}
      </label>
      {hint && <span className="text-xs text-[#7A7A73] font-mono">{hint}</span>}
    </div>
  );
}

export const inputClass =
  'w-full rounded-lg border border-[#E6E5E0] bg-white px-3.5 py-2.5 text-sm text-[#111110] placeholder:text-[#9A9991] transition-colors focus:border-[#8E0E14] focus:outline-none focus:ring-2 focus:ring-[#F5C43D]/40';

export const primaryBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-[#8E0E14] px-4 py-2.5 text-sm font-semibold text-white border border-[#F5C43D]/35 transition-colors hover:bg-[#5C060B] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';

export const secondaryBtnClass =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-[#E6E5E0] bg-white px-3.5 py-2 text-sm font-medium text-[#111110] transition-colors hover:border-[#8E0E14]/45 hover:bg-[#FEFCE8] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';

export function CopyButton({
  text,
  label = 'Salin',
  className = '',
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E6E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#111110] transition-colors hover:bg-[#F1F0EC] whitespace-nowrap shrink-0 cursor-pointer ${className}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-[#15803D]" />
          <span className="text-[#15803D]">Tersalin</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 text-[#575752]" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function ErrorBanner({ message, onDismiss }: { message: string | null; onDismiss?: () => void }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
        <p className="leading-relaxed">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-[#991B1B]/70 hover:text-[#991B1B] cursor-pointer shrink-0"
          aria-label="Tutup pesan kesalahan"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function LoadingInline({ text = 'Sedang menyusun dengan Gemini...' }: { text?: string }) {
  return (
    <div className="flex items-center gap-2.5 text-sm text-[#575752] py-2">
      <Loader2 className="w-4 h-4 animate-spin text-[#8E0E14]" />
      <span>{text}</span>
    </div>
  );
}

export function ImageUploadControl({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  hint?: string;
}) {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div>
      <FieldLabel label={label} hint={hint} />
      <div className="flex items-center gap-2">
        <label className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-dashed border-[#D2D0C8] bg-[#F7F7F5] px-3 py-2 text-xs font-medium text-[#111110] transition-colors hover:bg-[#F1F0EC] cursor-pointer whitespace-nowrap">
          <Upload className="w-3.5 h-3.5 text-[#575752]" />
          <span>{value ? 'Ganti Gambar' : 'Unggah Foto'}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="sr-only" />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center justify-center rounded-lg border border-[#E6E5E0] bg-white px-2.5 py-2 text-xs text-[#575752] hover:text-[#D92B2B] hover:border-[#FECACA] cursor-pointer"
            title="Hapus gambar"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export function FontScaleControls({
  fontFamily,
  textScale,
  fonts,
  onFontChange,
  onScaleChange,
  idPrefix,
}: {
  fontFamily: string;
  textScale: number;
  fonts: Array<{ id: string; label: string }>;
  onFontChange: (font: string) => void;
  onScaleChange: (scale: number) => void;
  idPrefix: string;
}) {
  return (
    <div className="space-y-3">
      <div>
        <FieldLabel htmlFor={`${idPrefix}-font`} label="Gaya Font Judul" />
        <select
          id={`${idPrefix}-font`}
          value={fontFamily}
          onChange={(e) => onFontChange(e.target.value)}
          className={inputClass}
        >
          {fonts.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <FieldLabel
          htmlFor={`${idPrefix}-scale`}
          label="Ukuran Teks Utama"
          hint={`${Math.round(textScale * 100)}%`}
        />
        <input
          id={`${idPrefix}-scale`}
          type="range"
          min={0.75}
          max={1.3}
          step={0.05}
          value={textScale}
          onChange={(e) => onScaleChange(Number(e.target.value))}
          className="w-full accent-[#8E0E14]"
        />
      </div>
    </div>
  );
}
