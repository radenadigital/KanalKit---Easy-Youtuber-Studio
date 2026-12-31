import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Cloud,
  Download,
  FileText,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api';
import { slugifyFilename } from '../lib/storage';
import { buildCalendarCsv } from '../lib/zipExport';
import type {
  CalendarFormat,
  CalendarItem,
  CalendarStatus,
  ChannelProject,
  StepId,
} from '../types';
import {
  ErrorBanner,
  FieldLabel,
  inputClass,
  primaryBtnClass,
  SectionHeader,
  secondaryBtnClass,
} from './ui';

const STATUS_META: Record<
  CalendarStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  ide: {
    label: 'Ide',
    badgeClass: 'bg-[#F1F0EC] text-[#575752] border-[#E6E5E0]',
    dotClass: 'bg-[#9CA3AF]',
  },
  skrip: {
    label: 'Skrip',
    badgeClass: 'bg-[#FEFCE8] text-[#854D0E] border-[#F5C43D]/60',
    dotClass: 'bg-[#EAB308]',
  },
  rekam: {
    label: 'Rekam',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  edit: {
    label: 'Edit',
    badgeClass: 'bg-[#FEF2F2] text-[#8E0E14] border-[#8E0E14]/25',
    dotClass: 'bg-[#8E0E14]',
  },
  tayang: {
    label: 'Tayang',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
};

const STATUS_ORDER: CalendarStatus[] = ['ide', 'skrip', 'rekam', 'edit', 'tayang'];

export function CalendarStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const [mix, setMix] = useState<'balanced' | 'shorts-heavy' | 'long-heavy'>('balanced');
  const [focus, setFocus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | CalendarStatus>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | CalendarFormat>('all');

  // Inline add/edit form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDay, setNewDay] = useState(1);
  const [newTitle, setNewTitle] = useState('');
  const [newFormat, setNewFormat] = useState<CalendarFormat>('long');
  const [newPillar, setNewPillar] = useState('Tutorial');
  const [newHook, setNewHook] = useState('');

  const items = useMemo(
    () => [...(project.contentCalendar || [])].sort((a, b) => a.day - b.day),
    [project.contentCalendar]
  );

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (formatFilter !== 'all' && item.format !== formatFilter) return false;
        return true;
      }),
    [items, statusFilter, formatFilter]
  );

  const stats = useMemo(() => {
    const total = items.length;
    const published = items.filter((i) => i.status === 'tayang').length;
    const longCount = items.filter((i) => i.format === 'long').length;
    const shortCount = items.filter((i) => i.format === 'short').length;
    const pct = total > 0 ? Math.round((published / total) * 100) : 0;
    return { total, published, longCount, shortCount, pct };
  }, [items]);

  const handleGenerate = async () => {
    if (!project.niche.trim()) {
      setError('Isi topik atau niche channel di halaman Ringkasan terlebih dahulu.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.generateCalendar({
        channelName: project.channelName,
        niche: project.niche,
        audience: project.audience,
        tone: project.tone,
        mix,
        focus,
      });
      onUpdate({ contentCalendar: res.items.slice(0, 30) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat kalender konten.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) return;
    if (items.length >= 30) {
      setError('Maksimal 30 item konten dalam satu kalender bulanan.');
      return;
    }
    const created: CalendarItem = {
      id: `cal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      day: Math.max(1, Math.min(30, Number(newDay) || 1)),
      title: cleanTitle.slice(0, 180),
      format: newFormat,
      pillar: newPillar.trim().slice(0, 60) || 'Edukasi',
      hookIdea: newHook.trim().slice(0, 240),
      status: 'ide',
      notes: '',
    };
    onUpdate({ contentCalendar: [...items, created].sort((a, b) => a.day - b.day) });
    setNewTitle('');
    setNewHook('');
    setNewDay((d) => Math.min(30, d + 2));
    setShowAddForm(false);
  };

  const handleUpdateItem = (id: string, patch: Partial<CalendarItem>) => {
    onUpdate({
      contentCalendar: items
        .map((item) => (item.id === id ? { ...item, ...patch } : item))
        .sort((a, b) => a.day - b.day),
    });
  };

  const handleDeleteItem = (id: string) => {
    onUpdate({ contentCalendar: items.filter((item) => item.id !== id) });
  };

  const handleCreateScriptFromItem = (item: CalendarItem) => {
    onUpdate({
      selectedVideoTitle: item.title,
      topicIdea: item.hookIdea || item.title,
      contentCalendar: items.map((x) =>
        x.id === item.id && x.status === 'ide' ? { ...x, status: 'skrip' } : x
      ),
    });
    onNavigate('script');
  };

  const handleDownloadCsv = () => {
    const slug = slugifyFilename(project.channelName || project.banner.channelName, 'channel');
    const blob = new Blob([buildCalendarCsv(project)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-kalender-30-hari.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const itemsByDay = useMemo(() => {
    const map = new Map<number, CalendarItem[]>();
    for (const item of filteredItems) {
      const list = map.get(item.day) || [];
      list.push(item);
      map.set(item.day, list);
    }
    return map;
  }, [filteredItems]);

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Rencana Produksi · 30 Hari"
        title="Kalender Konten & Status Produksi"
        description="Susun jadwal Video Panjang dan YouTube Shorts selama 30 hari, pantau progres dari Ide hingga Tayang, dan langsung kirim judul pilihan ke studio Skrip."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {items.length > 0 && (
              <button type="button" onClick={handleDownloadCsv} className={secondaryBtnClass}>
                <Download className="w-4 h-4" />
                <span>Ekspor CSV</span>
              </button>
            )}
            <button type="button" onClick={() => onNavigate('banner')} className={primaryBtnClass}>
              <span>Studio Visual</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Generator & Cloud Option Card */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F0EC] pb-4">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-[#111110]">Rancang Otomatis 30 Hari dengan AI</h3>
            <p className="text-xs text-[#575752]">
              Niche aktif:{' '}
              <span className="font-medium text-[#111110]">
                {project.niche || '(belum diisi di Ringkasan)'}
              </span>
            </p>
          </div>

          <label className="inline-flex items-center gap-2 rounded-lg border border-[#F5C43D]/60 bg-[#FFFDF5] px-3 py-1.5 text-xs font-medium text-[#5C060B] cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={Boolean(project.cloudSyncOptions?.includeCalendar)}
              onChange={(e) =>
                onUpdate({
                  cloudSyncOptions: {
                    ...project.cloudSyncOptions,
                    includeCalendar: e.target.checked,
                  },
                })
              }
              className="accent-[#8E0E14]"
            />
            <Cloud className="w-3.5 h-3.5 text-[#8E0E14]" />
            <span>Simpan kalender ke Cloud</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <FieldLabel htmlFor="cal-mix" label="Komposisi Video" />
            <select
              id="cal-mix"
              value={mix}
              onChange={(e) => setMix(e.target.value as 'balanced' | 'shorts-heavy' | 'long-heavy')}
              className={inputClass}
            >
              <option value="balanced">Seimbang (Long + Shorts)</option>
              <option value="shorts-heavy">Fokus Shorts (Pertumbuhan Cepat)</option>
              <option value="long-heavy">Fokus Video Panjang (Edukasi Dalam)</option>
            </select>
          </div>

          <div className="md:col-span-5">
            <FieldLabel htmlFor="cal-focus" label="Fokus Bulan Ini" hint="opsional" />
            <input
              id="cal-focus"
              type="text"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              placeholder="Misal: seri pemula 0 subscriber, review alat hemat"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={loading}
              className={`${primaryBtnClass} w-full`}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#F5C43D]" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#F5C43D]" />
              )}
              <span>{loading ? 'Menyusun...' : 'Buat Kalender AI'}</span>
            </button>
          </div>
        </div>

        <ErrorBanner message={error} onDismiss={() => setError(null)} />
      </div>

      {/* Summary & Toolbar */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-lg border border-[#F1F0EC] bg-[#FAFAF8] p-3">
            <p className="text-[11px] text-[#575752]">Total Konten</p>
            <p className="font-mono text-xl font-bold text-[#111110]">{stats.total}</p>
          </div>
          <div className="rounded-lg border border-[#F1F0EC] bg-[#FAFAF8] p-3">
            <p className="text-[11px] text-[#575752]">Video Panjang / Shorts</p>
            <p className="font-mono text-xl font-bold text-[#111110]">
              {stats.longCount} <span className="text-sm font-normal text-[#7A7A73]">/</span>{' '}
              {stats.shortCount}
            </p>
          </div>
          <div className="rounded-lg border border-[#F1F0EC] bg-[#FAFAF8] p-3">
            <p className="text-[11px] text-[#575752]">Sudah Tayang</p>
            <p className="font-mono text-xl font-bold text-emerald-700">{stats.published}</p>
          </div>
          <div className="rounded-lg border border-[#F1F0EC] bg-[#FAFAF8] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#575752]">Progres</span>
              <span className="font-mono font-semibold text-[#8E0E14]">{stats.pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#E6E5E0] overflow-hidden">
              <div
                className="h-full bg-[#8E0E14] rounded-full transition-all duration-300"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F1F0EC]">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | CalendarStatus)}
              className="rounded-lg border border-[#E6E5E0] bg-white px-2.5 py-1.5 text-xs text-[#111110] cursor-pointer"
              aria-label="Filter status produksi"
            >
              <option value="all">Semua Status</option>
              {STATUS_ORDER.map((st) => (
                <option key={st} value={st}>
                  {STATUS_META[st].label}
                </option>
              ))}
            </select>

            <select
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as 'all' | CalendarFormat)}
              className="rounded-lg border border-[#E6E5E0] bg-white px-2.5 py-1.5 text-xs text-[#111110] cursor-pointer"
              aria-label="Filter format video"
            >
              <option value="all">Semua Format</option>
              <option value="long">Video Panjang</option>
              <option value="short">YouTube Shorts</option>
            </select>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className={secondaryBtnClass}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Jadwal</span>
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F1F0EC] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-[#8E0E14] shadow-xs' : 'text-[#575752]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Daftar
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-[#8E0E14] shadow-xs' : 'text-[#575752]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Grid 30 Hari
            </button>
          </div>
        </div>

        {/* Inline Add Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddItem}
            className="rounded-lg border border-[#F5C43D]/55 bg-[#FFFDF5] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="new-day" label="Hari (1–30)" />
              <input
                id="new-day"
                type="number"
                min={1}
                max={30}
                value={newDay}
                onChange={(e) => setNewDay(Number(e.target.value))}
                className={`${inputClass} bg-white`}
              />
            </div>
            <div className="sm:col-span-5">
              <FieldLabel htmlFor="new-title" label="Judul Video" />
              <input
                id="new-title"
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Misal: 5 Kesalahan Pemula Saat Mulai YouTube"
                className={`${inputClass} bg-white`}
              />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="new-fmt" label="Format" />
              <select
                id="new-fmt"
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value as CalendarFormat)}
                className={`${inputClass} bg-white`}
              >
                <option value="long">Long</option>
                <option value="short">Shorts</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <FieldLabel htmlFor="new-pillar" label="Pilar" />
              <input
                id="new-pillar"
                type="text"
                value={newPillar}
                onChange={(e) => setNewPillar(e.target.value)}
                className={`${inputClass} bg-white`}
              />
            </div>
            <div className="sm:col-span-9">
              <FieldLabel htmlFor="new-hook" label="Ide Hook Pembuka" hint="opsional" />
              <input
                id="new-hook"
                type="text"
                value={newHook}
                onChange={(e) => setNewHook(e.target.value)}
                placeholder="Kalimat 3–10 detik pertama..."
                className={`${inputClass} bg-white`}
              />
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <button type="submit" className={`${primaryBtnClass} flex-1`}>
                Simpan
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className={secondaryBtnClass}
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {/* Content Views */}
        {items.length === 0 ? (
          <div className="py-10 text-center space-y-2 border border-dashed border-[#E6E5E0] rounded-lg">
            <CalendarDays className="w-8 h-8 text-[#8E0E14]/60 mx-auto" />
            <p className="text-sm font-semibold text-[#111110]">Belum ada jadwal konten</p>
            <p className="text-xs text-[#575752]">
              Klik <strong>Buat Kalender AI</strong> atau <strong>Tambah Jadwal</strong> untuk mulai merencanakan 30 hari konten Anda.
            </p>
          </div>
        ) : viewMode === 'list' ? (
          <div className="divide-y divide-[#F1F0EC] border border-[#E6E5E0] rounded-lg overflow-hidden">
            {filteredItems.length === 0 ? (
              <p className="p-6 text-center text-xs text-[#575752]">
                Tidak ada konten yang sesuai filter.
              </p>
            ) : (
              filteredItems.map((item) => {
                const st = STATUS_META[item.status] || STATUS_META.ide;
                return (
                  <div
                    key={item.id}
                    className="p-4 bg-white hover:bg-[#FAFAF8] transition-colors flex flex-col lg:flex-row lg:items-center gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="font-mono text-xs font-bold text-[#5C060B] bg-[#FEFCE8] border border-[#F5C43D]/55 rounded-md px-2 py-1 shrink-0 w-16 text-center">
                        Hari {item.day}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                              item.format === 'short'
                                ? 'bg-[#8E0E14] text-white border-[#8E0E14]'
                                : 'bg-white text-[#5C060B] border-[#8E0E14]/35'
                            }`}
                          >
                            {item.format === 'short' ? 'Shorts' : 'Long'}
                          </span>
                          <span className="text-[11px] font-medium text-[#7A7A73]">
                            {item.pillar}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#111110] leading-snug">
                          {item.title}
                        </p>
                        {item.hookIdea && (
                          <p className="text-xs text-[#575752] line-clamp-1">
                            Hook: {item.hookIdea}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleUpdateItem(item.id, { status: e.target.value as CalendarStatus })
                        }
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${st.badgeClass}`}
                        aria-label={`Status untuk ${item.title}`}
                      >
                        {STATUS_ORDER.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_META[s].label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleCreateScriptFromItem(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E6E5E0] bg-white px-2.5 py-1 text-xs font-medium text-[#5C060B] hover:border-[#8E0E14] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Skrip</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 rounded-md text-[#7A7A73] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        aria-label={`Hapus ${item.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
              const dayItems = itemsByDay.get(day) || [];
              return (
                <div
                  key={day}
                  className={`min-h-[108px] rounded-lg border p-2.5 flex flex-col gap-1.5 ${
                    dayItems.length > 0
                      ? 'border-[#F5C43D]/60 bg-[#FFFDF5]'
                      : 'border-[#E6E5E0] bg-[#FAFAF8]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-[#5C060B]">
                      Hari {day}
                    </span>
                    {dayItems.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewDay(day);
                          setShowAddForm(true);
                          setViewMode('list');
                        }}
                        className="text-[#9CA3AF] hover:text-[#8E0E14] cursor-pointer"
                        aria-label={`Tambah jadwal hari ${day}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {dayItems.map((item) => {
                    const st = STATUS_META[item.status] || STATUS_META.ide;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleCreateScriptFromItem(item)}
                        title={`${item.title} (${st.label}) — klik untuk buat skrip`}
                        className="text-left rounded border border-[#E6E5E0] bg-white p-1.5 hover:border-[#8E0E14] transition-colors cursor-pointer space-y-1"
                      >
                        <div className="flex items-center gap-1">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${st.dotClass}`} />
                          <span className="text-[9px] font-bold uppercase text-[#575752]">
                            {item.format === 'short' ? 'Shorts' : 'Long'} · {st.label}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-[#111110] line-clamp-2 leading-tight">
                          {item.title}
                        </p>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
