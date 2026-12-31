import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ListChecks,
  RotateCcw,
} from 'lucide-react';
import {
  CHECKLIST_CATEGORIES,
  LAUNCH_CHECKLIST_TASKS,
  type ChecklistCategoryId,
} from '../lib/launchChecklist';
import type { ChannelProject, StepId } from '../types';
import { primaryBtnClass, SectionHeader, secondaryBtnClass } from './ui';

export function ChecklistStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const [filterCat, setFilterCat] = useState<'all' | ChecklistCategoryId>('all');
  const [showMode, setShowMode] = useState<'all' | 'pending' | 'done'>('all');

  const checkedSet = useMemo(
    () => new Set(project.launchChecklist || []),
    [project.launchChecklist]
  );

  const totalCount = LAUNCH_CHECKLIST_TASKS.length;
  const doneCount = LAUNCH_CHECKLIST_TASKS.filter((t) => checkedSet.has(t.id)).length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const toggleTask = (taskId: string) => {
    const next = new Set(checkedSet);
    if (next.has(taskId)) next.delete(taskId);
    else next.add(taskId);
    onUpdate({ launchChecklist: Array.from(next) });
  };

  const handleResetChecklist = () => {
    onUpdate({ launchChecklist: [] });
  };

  const visibleCategories = CHECKLIST_CATEGORIES.filter(
    (cat) => filterCat === 'all' || cat.id === filterCat
  );

  return (
    <div className="space-y-8">
      <SectionHeader
        stepLabel="Persiapan Rilis · YouTube Studio"
        title="Checklist Setup Channel Sampai Tayang"
        description="Centang setiap langkah pengaturan di YouTube Studio agar channel Anda aman, rapi, dan siap tampil optimal saat video pertama dipublikasikan."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {doneCount > 0 && (
              <button
                type="button"
                onClick={handleResetChecklist}
                className={secondaryBtnClass}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Ulangi Centang</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('preview')}
              className={primaryBtnClass}
            >
              <span>Pratinjau & PDF</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Progress Overview */}
      <div className="rounded-xl border border-[#F5C43D]/45 bg-[#FFFDF5] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#8E0E14] text-[#F5C43D] flex items-center justify-center shrink-0">
              {progressPct === 100 ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <ListChecks className="w-6 h-6" />
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-[#5C060B]">
                {progressPct === 100
                  ? 'Semua langkah selesai! Channel siap meluncur.'
                  : `${doneCount} dari ${totalCount} langkah sudah selesai (${progressPct}%)`}
              </p>
              <p className="text-xs text-[#7A5B47] mt-0.5">
                Progres otomatis tersimpan ke proyek ini dan ikut tersinkron ke Cloud saat Anda masuk dengan Google.
              </p>
            </div>
          </div>

          <span className="font-mono text-2xl font-bold text-[#8E0E14] shrink-0">
            {progressPct}%
          </span>
        </div>

        <div className="h-3 rounded-full bg-[#F1E8CE] overflow-hidden">
          <div
            className="h-full bg-[#8E0E14] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                filterCat === 'all'
                  ? 'bg-[#8E0E14] text-white'
                  : 'bg-white border border-[#E6E5E0] text-[#575752] hover:text-[#111110]'
              }`}
            >
              Semua Tahap
            </button>
            {CHECKLIST_CATEGORIES.map((cat) => {
              const catTasks = LAUNCH_CHECKLIST_TASKS.filter((t) => t.category === cat.id);
              const catDone = catTasks.filter((t) => checkedSet.has(t.id)).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCat(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    filterCat === cat.id
                      ? 'bg-[#8E0E14] text-white'
                      : 'bg-white border border-[#E6E5E0] text-[#575752] hover:text-[#111110]'
                  }`}
                >
                  {cat.title.split(' ')[0]} ({catDone}/{catTasks.length})
                </button>
              );
            })}
          </div>

          <select
            value={showMode}
            onChange={(e) => setShowMode(e.target.value as 'all' | 'pending' | 'done')}
            className="rounded-lg border border-[#E6E5E0] bg-white px-2.5 py-1.5 text-xs text-[#111110] cursor-pointer"
            aria-label="Filter status checklist"
          >
            <option value="all">Tampilkan Semua</option>
            <option value="pending">Belum Selesai</option>
            <option value="done">Sudah Selesai</option>
          </select>
        </div>
      </div>

      {/* Category Cards */}
      <div className="space-y-6">
        {visibleCategories.map((cat) => {
          const allCatTasks = LAUNCH_CHECKLIST_TASKS.filter((t) => t.category === cat.id);
          const catDone = allCatTasks.filter((t) => checkedSet.has(t.id)).length;
          const filteredTasks = allCatTasks.filter((t) => {
            const isDone = checkedSet.has(t.id);
            if (showMode === 'pending' && isDone) return false;
            if (showMode === 'done' && !isDone) return false;
            return true;
          });

          if (filteredTasks.length === 0) return null;

          return (
            <section
              key={cat.id}
              className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#F1F0EC] flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-base font-bold text-[#111110]">{cat.title}</h2>
                  <p className="text-xs text-[#575752] mt-0.5">{cat.description}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#5C060B] bg-[#FEFCE8] border border-[#F5C43D]/55 rounded-md px-2.5 py-1 shrink-0">
                  {catDone}/{allCatTasks.length} selesai
                </span>
              </div>

              <div className="divide-y divide-[#F1F0EC]">
                {filteredTasks.map((task) => {
                  const isDone = checkedSet.has(task.id);
                  return (
                    <div
                      key={task.id}
                      className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 transition-colors ${
                        isDone ? 'bg-emerald-50/35' : 'bg-white hover:bg-[#FAFAF8]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className="flex items-start gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            isDone
                              ? 'bg-[#8E0E14] border-[#8E0E14] text-[#F5C43D]'
                              : 'border-[#CFCBC2] bg-white'
                          }`}
                        >
                          {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p
                            className={`text-sm font-semibold leading-snug ${
                              isDone ? 'line-through text-[#7A7A73]' : 'text-[#111110]'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs text-[#575752] leading-relaxed">{task.tip}</p>
                        </div>
                      </button>

                      {task.actionStep && task.actionLabel && (
                        <button
                          type="button"
                          onClick={() => onNavigate(task.actionStep!)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#5C060B] hover:border-[#8E0E14] hover:bg-[#FEF2F2] transition-colors shrink-0 self-start sm:self-center cursor-pointer whitespace-nowrap"
                        >
                          <span>{task.actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
