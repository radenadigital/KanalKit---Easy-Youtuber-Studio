import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { LAUNCH_CHECKLIST_TASKS } from '../lib/launchChecklist';
import type { ChannelProject, StepId } from '../types';
import { FieldLabel, inputClass, primaryBtnClass } from './ui';

interface StepItem {
  id: StepId;
  num: string;
  title: string;
  summary: string;
  done: boolean;
  meta: string;
}

export function OverviewStep({
  project,
  onUpdate,
  onNavigate,
}: {
  project: ChannelProject;
  onUpdate: (patch: Partial<ChannelProject>) => void;
  onNavigate: (step: StepId) => void;
}) {
  const steps: StepItem[] = [
    {
      id: 'names',
      num: '01',
      title: 'Ide Nama & Handle',
      summary: 'Temukan nama yang mudah diingat, handle @unik, dan tagline channel.',
      done: Boolean(project.channelName.trim()),
      meta: project.channelName ? project.channelName : 'Belum dipilih',
    },
    {
      id: 'description',
      num: '02',
      title: 'Deskripsi & Bio SEO',
      summary: 'Tulis halaman Tentang, jadwal upload, dan kata kunci YouTube Studio.',
      done: Boolean(project.description?.about),
      meta: project.description ? 'Siap tempel' : 'Belum dibuat',
    },
    {
      id: 'keywords',
      num: '03',
      title: 'Riset Kata Kunci Video 1',
      summary: 'Cari celah pencarian pemula, judul CTR tinggi, dan tren web terbaru.',
      done: Boolean(project.keywordResearch?.primaryKeyword),
      meta: project.keywordResearch?.primaryKeyword || 'Belum diriset',
    },
    {
      id: 'script',
      num: '04',
      title: 'Skrip Video Otomatis',
      summary: 'Susun hook 15 detik, isi per timestamp, arahan B-roll, dan CTA.',
      done: Boolean(project.script?.hook),
      meta: project.script ? project.script.estimatedDuration : 'Belum ditulis',
    },
    {
      id: 'banner',
      num: '05',
      title: 'Desain Banner Channel',
      summary: 'Atur tipografi, warna, dan panduan area aman HP sebelum ekspor PNG.',
      done: Boolean(project.banner.channelName && project.banner.channelName !== 'NAMA CHANNEL'),
      meta: '2560 × 1440 px',
    },
    {
      id: 'avatar',
      num: '06',
      title: 'Avatar Generator',
      summary: 'Buat foto profil monogram, simbol, atau bingkai foto siap unggah.',
      done: Boolean(project.channelName.trim() || project.avatar.bgImage),
      meta: '800 × 800 px',
    },
    {
      id: 'thumbnail',
      num: '07',
      title: 'Thumbnail Video Pertama',
      summary: 'Rancang visual kontras tinggi lengkap dengan pratinjau ukuran HP.',
      done: Boolean(project.thumbnail.headline && project.thumbnail.headline !== 'MULAI DARI NOL'),
      meta: '1280 × 720 px',
    },
    {
      id: 'calendar',
      num: '08',
      title: 'Kalender Konten 30 Hari',
      summary: 'Susun jadwal Video Panjang & Shorts dengan pelacak status produksi.',
      done: Boolean(project.contentCalendar && project.contentCalendar.length > 0),
      meta: project.contentCalendar?.length
        ? `${project.contentCalendar.length} jadwal`
        : 'Belum disusun',
    },
    {
      id: 'checklist',
      num: '09',
      title: 'Checklist YouTube Studio',
      summary: 'Pastikan keamanan akun, branding, SEO, dan kesiapan rilis video pertama.',
      done: LAUNCH_CHECKLIST_TASKS.every((t) => (project.launchChecklist || []).includes(t.id)),
      meta: `${LAUNCH_CHECKLIST_TASKS.filter((t) => (project.launchChecklist || []).includes(t.id)).length}/${LAUNCH_CHECKLIST_TASKS.length} selesai`,
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;

  const quickNiches = [
    'Tips produktivitas & kerja remote',
    'Masak rumahan praktis anak kos',
    'Review gadget & AI untuk pemula',
    'Belajar bahasa Inggris sehari-hari',
    'Keuangan pribadi gaji UMR',
    'Tutorial editing video di HP',
  ];

  return (
    <div className="space-y-10">
      {/* Hero setup area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pb-8 border-b border-[#E6E5E0]">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <p className="font-mono text-xs text-[#7A7A73] mb-2">
              Panduan {steps.length} Langkah · {completedCount}/{steps.length} selesai
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.1] tracking-tight text-[#111110] [text-wrap:balance]">
              Siapkan Channel YouTube pertamamu dari nol sampai siap tayang.
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#575752] max-w-xl">
              Mulai dari menentukan niche, ide nama, deskripsi SEO, riset kata kunci, skrip video
              otomatis berbasis Gemini, hingga mengunduh Banner, Avatar, dan Thumbnail beresolusi
              penuh sesuai ukuran resmi YouTube.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => onNavigate('names')} className={primaryBtnClass}>
              <span>Mulai dari Ide Nama</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('preview')}
              className="inline-flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[#5C060B] hover:text-[#8E0E14] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Lihat Pratinjau Channel</span>
            </button>
          </div>
        </div>

        {/* Brief Channel Card (flat, single elevation) */}
        <div className="lg:col-span-5 rounded-xl border border-[#E6E5E0] bg-white p-6 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-semibold text-[#111110] mb-1">Profil Dasar Channel</h2>
            <p className="text-xs text-[#7A7A73] mb-4">
              Data ini otomatis terisi ke semua generator teks dan desain agar hasilnya selaras.
            </p>

            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="ov-niche" label="Niche / Topik Utama" />
                <input
                  id="ov-niche"
                  type="text"
                  value={project.niche}
                  onChange={(e) => onUpdate({ niche: e.target.value })}
                  placeholder="Contoh: Tutorial editing video pakai HP"
                  className={inputClass}
                />
              </div>

              <div>
                <FieldLabel htmlFor="ov-audience" label="Target Penonton" />
                <input
                  id="ov-audience"
                  type="text"
                  value={project.audience}
                  onChange={(e) => onUpdate({ audience: e.target.value })}
                  placeholder="Contoh: Pemula, mahasiswa, UMKM"
                  className={inputClass}
                />
              </div>

              <div>
                <FieldLabel htmlFor="ov-name" label="Nama Channel (jika sudah ada)" />
                <input
                  id="ov-name"
                  type="text"
                  value={project.channelName}
                  onChange={(e) =>
                    onUpdate({
                      channelName: e.target.value,
                      banner: {
                        ...project.banner,
                        channelName: e.target.value || 'NAMA CHANNEL',
                      },
                    })
                  }
                  placeholder="Kosongkan jika ingin dicari AI di Langkah 01"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs text-[#7A7A73] mb-2">Atau pilih contoh niche cepat:</p>
            <div className="flex flex-wrap gap-1.5">
              {quickNiches.map((niche) => (
                <button
                  key={niche}
                  type="button"
                  onClick={() => onUpdate({ niche })}
                  className={`rounded-md px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    project.niche === niche
                      ? 'bg-[#8E0E14] text-white'
                      : 'bg-[#F1F0EC] text-[#575752] hover:bg-[#FEFCE8] hover:text-[#5C060B]'
                  }`}
                >
                  {niche}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Checklist Roadmap */}
      <div>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#111110]">Peta Persiapan Channel</h2>
          <span className="font-mono text-xs text-[#7A7A73]">
            Tersimpan otomatis di browser
          </span>
        </div>

        <div className="divide-y divide-[#E6E5E0] border-t border-b border-[#E6E5E0]">
          {steps.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={() => onNavigate(step.id)}
              className="group w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 px-2 text-left transition-colors hover:bg-white cursor-pointer"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <span
                  className={`font-mono text-xs w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                    step.done
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#F1F0EC] text-[#575752] group-hover:bg-[#8E0E14] group-hover:text-[#FDE68A]'
                  }`}
                >
                  {step.done ? <Check className="w-3.5 h-3.5" /> : step.num}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm font-semibold text-[#111110]">{step.title}</span>
                    <span className="text-xs text-[#7A7A73] font-mono truncate max-w-[260px]">
                      · {step.meta}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-[#575752] mt-0.5">{step.summary}</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#575752] group-hover:text-[#8E0E14] whitespace-nowrap shrink-0 pl-11 sm:pl-0">
                {step.done ? 'Ubah' : 'Kerjakan'}
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
