import React, { useMemo, useState } from 'react';
import { Cloud, Loader2, Sparkles, X } from 'lucide-react';
import { api } from '../lib/api';
import {
  BACKGROUND_PRESETS,
  renderBackgroundRecipeToDataUrl,
  sanitizeBackgroundRecipe,
} from '../lib/backgroundStudio';
import type { BackgroundRecipe } from '../types';
import { ErrorBanner, inputClass } from './ui';

export function BackgroundStudioPanel({
  target,
  channelName,
  niche,
  videoTitle,
  mood,
  activeRecipe,
  hasBgImage,
  syncToCloud,
  onToggleSyncToCloud,
  onApplyRecipe,
  onClearBackground,
}: {
  target: 'banner' | 'thumbnail';
  channelName: string;
  niche: string;
  videoTitle: string;
  mood: string;
  activeRecipe?: BackgroundRecipe | null;
  hasBgImage: boolean;
  syncToCloud: boolean;
  onToggleSyncToCloud: (next: boolean) => void;
  onApplyRecipe: (recipe: BackgroundRecipe, dataUrl: string) => void;
  onClearBackground: () => void;
}) {
  const [styleHint, setStyleHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiRecipes, setAiRecipes] = useState<BackgroundRecipe[]>([]);

  const presetThumbs = useMemo(
    () =>
      BACKGROUND_PRESETS.map((preset) => ({
        preset,
        previewUrl: renderBackgroundRecipeToDataUrl(preset, 320, 180, 0.72),
      })),
    []
  );

  const aiThumbs = useMemo(
    () =>
      aiRecipes.map((recipe) => ({
        recipe,
        previewUrl: renderBackgroundRecipeToDataUrl(recipe, 320, 180, 0.75),
      })),
    [aiRecipes]
  );

  const applyRecipe = (raw: BackgroundRecipe) => {
    const clean = sanitizeBackgroundRecipe(raw);
    if (!clean) return;
    // Keep JPEG size compact (<400KB) for localStorage while staying crisp inside canvas
    const width = target === 'banner' ? 1600 : 1280;
    const height = target === 'banner' ? 900 : 720;
    const quality = target === 'banner' ? 0.78 : 0.82;
    const dataUrl = renderBackgroundRecipeToDataUrl(clean, width, height, quality);
    onApplyRecipe(clean, dataUrl);
  };

  const handleGenerate = async () => {
    if (!niche.trim() && !channelName.trim() && !videoTitle.trim() && !styleHint.trim()) {
      setError('Isi nama channel, niche, atau tulis arahan suasana latar terlebih dahulu.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.generateBackgroundRecipes({
        target,
        channelName,
        niche,
        videoTitle,
        mood,
        styleHint,
      });
      const cleaned = res.recipes
        .map((r) => sanitizeBackgroundRecipe(r))
        .filter((r): r is BackgroundRecipe => r !== null);
      if (cleaned.length === 0) {
        setError('AI belum menghasilkan variasi latar. Coba ulangi dengan arahan berbeda.');
      } else {
        setAiRecipes(cleaned);
        applyRecipe(cleaned[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat latar dengan AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#F5C43D]/45 bg-[#FFFDF5] p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#5C060B] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#8E0E14]" />
            <span>
              Studio Latar AI ({target === 'banner' ? 'Banner 16:9' : 'Thumbnail 16:9'})
            </span>
          </h3>
          <p className="text-xs text-[#7A5B47] mt-0.5">
            Buat latar grafis HD prosedural dari resep AI — langsung tampil di kanvas tanpa perlu API key gambar berbayar.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 rounded-lg border border-[#F5C43D]/55 bg-white px-3 py-1.5 text-[11px] font-medium text-[#5C060B] cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={syncToCloud}
            onChange={(e) => onToggleSyncToCloud(e.target.checked)}
            className="accent-[#8E0E14]"
          />
          <Cloud className="w-3.5 h-3.5 text-[#8E0E14]" />
          <span>Simpan resep latar ke Cloud</span>
        </label>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={styleHint}
          onChange={(e) => setStyleHint(e.target.value)}
          placeholder="Arahan suasana (mis. gelap sinematik merah emas, futuristik biru neon, hangat podcast)"
          className={`${inputClass} flex-1 bg-white`}
        />
        <button
          type="button"
          onClick={() => void handleGenerate()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8E0E14] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0910] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F5C43D]" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[#F5C43D]" />
          )}
          <span>{loading ? 'Merancang...' : 'Buat 3 Latar AI'}</span>
        </button>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {aiThumbs.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-[#5C060B]">Hasil Rancangan AI</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {aiThumbs.map(({ recipe, previewUrl }, idx) => {
              const isSelected = activeRecipe?.name === recipe.name && activeRecipe?.motif === recipe.motif;
              return (
                <button
                  key={`${recipe.name}-${idx}`}
                  type="button"
                  onClick={() => applyRecipe(recipe)}
                  className={`group rounded-lg border overflow-hidden text-left bg-white transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#8E0E14] ring-2 ring-[#F5C43D]/60'
                      : 'border-[#E6E5E0] hover:border-[#8E0E14]/50'
                  }`}
                >
                  <div className="aspect-video w-full overflow-hidden bg-[#111318]">
                    <img
                      src={previewUrl}
                      alt={recipe.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="px-2.5 py-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#111110] truncate">
                      {recipe.name}
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: recipe.glowColorA }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold text-[#575752]">Preset Studio HD (1-Klik)</p>
          {hasBgImage && (
            <button
              type="button"
              onClick={onClearBackground}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8E0E14] hover:underline cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Hapus Latar</span>
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {presetThumbs.map(({ preset, previewUrl }) => {
            const isSelected = activeRecipe?.name === preset.name;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyRecipe(preset)}
                title={preset.desc}
                className={`group rounded-lg border overflow-hidden text-left bg-white transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#8E0E14] ring-2 ring-[#F5C43D]/60'
                    : 'border-[#E6E5E0] hover:border-[#8E0E14]/50'
                }`}
              >
                <div className="aspect-video w-full overflow-hidden bg-[#111318]">
                  <img
                    src={previewUrl}
                    alt={preset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="px-1.5 py-1 text-[10px] font-medium text-[#111110] truncate">
                  {preset.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
