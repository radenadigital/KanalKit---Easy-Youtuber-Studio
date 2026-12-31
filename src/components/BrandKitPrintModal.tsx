import React, { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import { renderAvatar, renderBanner, renderThumbnail } from '../lib/canvasRender';
import { LAUNCH_CHECKLIST_TASKS } from '../lib/launchChecklist';
import type { ChannelProject } from '../types';
import { primaryBtnClass, secondaryBtnClass } from './ui';

export function BrandKitPrintModal({
  project,
  open,
  onClose,
}: {
  project: ChannelProject;
  open: boolean;
  onClose: () => void;
}) {
  const [bannerUrl, setBannerUrl] = useState<string>('');
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [thumbAUrl, setThumbAUrl] = useState<string>('');
  const [thumbBUrl, setThumbBUrl] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    let active = true;
    const build = async () => {
      await document.fonts.ready;
      if (!active) return;

      const bc = document.createElement('canvas');
      await renderBanner(bc, project.banner, false);
      if (active) setBannerUrl(bc.toDataURL('image/png'));

      const ac = document.createElement('canvas');
      await renderAvatar(ac, project.avatar);
      if (active) setAvatarUrl(ac.toDataURL('image/png'));

      const tac = document.createElement('canvas');
      await renderThumbnail(tac, project.thumbnail);
      if (active) setThumbAUrl(tac.toDataURL('image/png'));

      if (project.thumbnailAbEnabled) {
        const tbc = document.createElement('canvas');
        await renderThumbnail(tbc, project.thumbnailB);
        if (active) setThumbBUrl(tbc.toDataURL('image/png'));
      } else if (active) {
        setThumbBUrl('');
      }
    };
    void build();
    return () => {
      active = false;
    };
  }, [open, project.banner, project.avatar, project.thumbnail, project.thumbnailB, project.thumbnailAbEnabled]);

  if (!open) return null;

  const doneCount = LAUNCH_CHECKLIST_TASKS.filter((t) =>
    (project.launchChecklist || []).includes(t.id)
  ).length;

  const swatches = [
    { label: 'Utama', hex: project.banner.primaryColor },
    { label: 'Sekunder', hex: project.banner.secondaryColor },
    { label: 'Aksen', hex: project.banner.accentColor },
    { label: 'Teks', hex: project.banner.textColor },
  ];

  const sortedCalendar = [...(project.contentCalendar || [])].sort((a, b) => a.day - b.day);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-8 print:static print:bg-white print:p-0 print:backdrop-blur-none">
      {/* Toolbar hidden on print */}
      <div className="print:hidden max-w-[900px] mx-auto mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white border border-[#E6E5E0] px-5 py-3 shadow-lg">
        <div>
          <p className="text-sm font-bold text-[#111110]">Pratinjau Brand Kit (Siap Cetak / PDF)</p>
          <p className="text-xs text-[#575752]">
            Pada dialog cetak browser, pilih tujuan <strong>Simpan sebagai PDF</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => window.print()} className={primaryBtnClass}>
            <Printer className="w-4 h-4 text-[#F5C43D]" />
            <span>Cetak / Simpan PDF</span>
          </button>
          <button type="button" onClick={onClose} className={secondaryBtnClass}>
            <X className="w-4 h-4" />
            <span>Tutup</span>
          </button>
        </div>
      </div>

      {/* Printable A4 Sheet */}
      <article
        id="brand-kit-print-area"
        className="max-w-[900px] mx-auto bg-white rounded-xl border border-[#E6E5E0] shadow-xl overflow-hidden print:border-0 print:shadow-none print:rounded-none print:max-w-none"
      >
        {/* Brand Header */}
        <header className="bg-[#5C060B] text-white px-8 py-7 border-b-4 border-[#F5C43D] flex items-center justify-between gap-6">
          <div className="space-y-1.5 min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#F5C43D]">
              KanalKit Brand Kit · Ringkasan Channel YouTube
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">
              {project.channelName || project.banner.channelName || 'Nama Channel'}
            </h1>
            <p className="font-mono text-xs text-white/85">
              {project.handle || '@handle'} · {project.schedule || 'Jadwal fleksibel'}
            </p>
          </div>
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt="Avatar channel"
              className="w-20 h-20 rounded-full border-2 border-[#F5C43D] shrink-0 object-cover bg-[#111318]"
            />
          )}
        </header>

        <div className="p-8 space-y-7 text-[#111110]">
          {/* Identity Summary */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#E6E5E0] pb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7A7A73]">Niche / Topik</p>
              <p className="text-sm font-medium mt-1">{project.niche || '-'}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7A7A73]">Target Penonton</p>
              <p className="text-sm font-medium mt-1">{project.audience || '-'}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase text-[#7A7A73]">Tone & Progres Rilis</p>
              <p className="text-sm font-medium mt-1">
                {project.tone || '-'} · Checklist {doneCount}/{LAUNCH_CHECKLIST_TASKS.length}
              </p>
            </div>
          </section>

          {/* Visual Identity */}
          <section className="space-y-4">
            <h2 className="text-base font-bold text-[#5C060B] border-l-4 border-[#F5C43D] pl-3">
              Identitas Visual Channel
            </h2>

            {bannerUrl && (
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] text-[#575752]">Banner Channel (2560 × 1440 px)</p>
                <img
                  src={bannerUrl}
                  alt="Banner channel"
                  className="w-full rounded-lg border border-[#E6E5E0] aspect-video object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {thumbAUrl && (
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] text-[#575752]">
                    {project.thumbnailAbEnabled ? 'Thumbnail Versi A (1280 × 720 px)' : 'Thumbnail Video Pertama (1280 × 720 px)'}
                  </p>
                  <img
                    src={thumbAUrl}
                    alt="Thumbnail A"
                    className="w-full rounded-lg border border-[#E6E5E0] aspect-video object-cover"
                  />
                </div>
              )}
              {thumbBUrl && (
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] text-[#575752]">Thumbnail Versi B (1280 × 720 px)</p>
                  <img
                    src={thumbBUrl}
                    alt="Thumbnail B"
                    className="w-full rounded-lg border border-[#E6E5E0] aspect-video object-cover"
                  />
                </div>
              )}
            </div>

            {/* Palette & Typography */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#575752]">Palet Warna Utama</p>
                <div className="grid grid-cols-4 gap-2">
                  {swatches.map((sw) => (
                    <div key={sw.label} className="space-y-1">
                      <div
                        className="h-10 rounded-md border border-black/15"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <p className="text-[10px] font-semibold text-[#111110]">{sw.label}</p>
                      <p className="font-mono text-[10px] text-[#575752]">{sw.hex.toUpperCase()}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#575752]">Tipografi Studio</p>
                <div className="rounded-lg border border-[#E6E5E0] p-3 text-xs space-y-1">
                  <p>
                    <strong>Banner:</strong> {project.banner.fontFamily || 'Bricolage Grotesque'}
                  </p>
                  <p>
                    <strong>Avatar:</strong> {project.avatar.fontFamily || 'Bricolage Grotesque'}
                  </p>
                  <p>
                    <strong>Thumbnail:</strong> {project.thumbnail.fontFamily || 'Bricolage Grotesque'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Description & SEO */}
          {(project.description?.shortBio || project.description?.about) && (
            <section className="space-y-3 border-t border-[#E6E5E0] pt-6">
              <h2 className="text-base font-bold text-[#5C060B] border-l-4 border-[#F5C43D] pl-3">
                Deskripsi & SEO Channel
              </h2>
              {project.description.shortBio && (
                <p className="text-sm font-medium text-[#111110]">{project.description.shortBio}</p>
              )}
              {project.description.about && (
                <p className="text-xs leading-relaxed text-[#3A3A36] whitespace-pre-line bg-[#FAFAF8] border border-[#E6E5E0] rounded-lg p-4">
                  {project.description.about}
                </p>
              )}
              {project.description.channelKeywords?.length > 0 && (
                <p className="text-xs text-[#575752]">
                  <strong className="text-[#111110]">Kata Kunci:</strong>{' '}
                  {project.description.channelKeywords.join(', ')}
                </p>
              )}
            </section>
          )}

          {/* First Video Script Summary */}
          {project.script && (
            <section className="space-y-3 border-t border-[#E6E5E0] pt-6">
              <h2 className="text-base font-bold text-[#5C060B] border-l-4 border-[#F5C43D] pl-3">
                Ringkasan Video Pertama
              </h2>
              <p className="text-sm font-bold text-[#111110]">
                {project.script.title}{' '}
                <span className="font-mono text-xs font-normal text-[#575752]">
                  ({project.script.estimatedDuration})
                </span>
              </p>
              <div className="rounded-lg border border-[#E6E5E0] bg-[#FAFAF8] p-4 space-y-2 text-xs leading-relaxed">
                <p>
                  <strong className="text-[#8E0E14]">Hook Pembuka:</strong> {project.script.hook}
                </p>
                <p>
                  <strong>CTA Penutup:</strong> {project.script.cta}
                </p>
              </div>
            </section>
          )}

          {/* 30-Day Calendar Summary */}
          {sortedCalendar.length > 0 && (
            <section className="space-y-3 border-t border-[#E6E5E0] pt-6">
              <h2 className="text-base font-bold text-[#5C060B] border-l-4 border-[#F5C43D] pl-3">
                Kalender Konten 30 Hari ({sortedCalendar.length} Jadwal)
              </h2>
              <div className="overflow-hidden rounded-lg border border-[#E6E5E0]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F7F5] text-[#575752]">
                    <tr>
                      <th className="px-3 py-2 font-semibold w-16">Hari</th>
                      <th className="px-3 py-2 font-semibold">Judul</th>
                      <th className="px-3 py-2 font-semibold w-20">Format</th>
                      <th className="px-3 py-2 font-semibold w-20">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F0EC]">
                    {sortedCalendar.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-1.5 font-mono font-semibold text-[#5C060B]">
                          H-{item.day}
                        </td>
                        <td className="px-3 py-1.5">{item.title}</td>
                        <td className="px-3 py-1.5 uppercase text-[10px] font-semibold">
                          {item.format === 'short' ? 'Shorts' : 'Long'}
                        </td>
                        <td className="px-3 py-1.5 capitalize">{item.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <footer className="border-t border-[#E6E5E0] pt-4 flex items-center justify-between text-[11px] text-[#7A7A73]">
            <span>Dibuat dengan KanalKit - Easy Youtuber Studio</span>
            <span className="font-mono">mesindigital.web.id</span>
          </footer>
        </div>
      </article>
    </div>
  );
}
