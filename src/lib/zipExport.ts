import JSZip from 'jszip';
import type { ChannelProject } from '../types';
import { renderAvatar, renderBanner, renderThumbnail } from './canvasRender';
import { slugifyFilename } from './storage';

export function buildLaunchKitText(project: ChannelProject): string {
  const lines: string[] = [
    '========================================',
    'PAKET PERSIAPAN CHANNEL YOUTUBE — KANALKIT',
    '========================================',
    '',
    `Nama Channel : ${project.channelName || '-'}`,
    `Handle       : ${project.handle || '-'}`,
    `Niche        : ${project.niche || '-'}`,
    `Target       : ${project.audience || '-'}`,
    `Jadwal       : ${project.schedule || '-'}`,
    '',
    '--- BIO SINGKAT ---',
    project.description?.shortBio || '(Belum dibuat)',
    '',
    '--- DESKRIPSI CHANNEL (ABOUT) ---',
    project.description?.about || '(Belum dibuat)',
    '',
    '--- KATA KUNCI CHANNEL (YOUTUBE STUDIO) ---',
    project.description?.channelKeywords?.join(', ') || '(Belum dibuat)',
    '',
    '--- RISET KATA KUNCI VIDEO PERTAMA ---',
    `Kata Kunci Utama : ${project.keywordResearch?.primaryKeyword || '-'}`,
    `Konsep Strategi  : ${project.keywordResearch?.firstVideoConcept || '-'}`,
    '',
    'Pilihan Judul Video:',
    ...(project.keywordResearch?.videoTitles?.map((t, i) => `${i + 1}. ${t}`) || ['(Belum dibuat)']),
    '',
    '--- SKRIP VIDEO PERTAMA ---',
    project.script
      ? [
          `Judul   : ${project.script.title}`,
          `Durasi  : ${project.script.estimatedDuration}`,
          '',
          '[00:00 - 00:15] HOOK',
          project.script.hook,
          '',
          '[INTRO]',
          project.script.intro,
          '',
          ...project.script.sections.flatMap((s) => [
            `[${s.timestamp}] ${s.heading}`,
            s.spokenScript,
            `Visual/B-Roll: ${s.visualCue}`,
            `Pattern Interrupt: ${s.patternInterrupt}`,
            '',
          ]),
          '[PENUTUP & CTA]',
          project.script.cta,
          '',
          'Deskripsi Video:',
          project.script.videoDescription,
          '',
          `Tag Video: ${project.script.videoTags.join(', ')}`,
        ].join('\n')
      : '(Belum dibuat)',
  ];

  if (project.visualDirection) {
    lines.push(
      '',
      '--- PROMPT VISUAL AI (OPSIONAL) ---',
      `Banner (16:9)    : ${project.visualDirection.bannerPrompt}`,
      `Avatar (1:1)     : ${project.visualDirection.avatarPrompt}`,
      `Thumbnail (16:9) : ${project.visualDirection.thumbnailPrompt}`
    );
  }

  if (Array.isArray(project.contentCalendar) && project.contentCalendar.length > 0) {
    lines.push(
      '',
      '--- KALENDER KONTEN 30 HARI ---',
      ...[...project.contentCalendar]
        .sort((a, b) => a.day - b.day)
        .map(
          (item) =>
            `Hari ${item.day} [${item.format === 'short' ? 'Shorts' : 'Long'} | ${item.status.toUpperCase()}] ${item.title} (${item.pillar})`
        )
    );
  }

  return lines.join('\n');
}

function escapeCsvCell(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}

export function buildCalendarCsv(project: ChannelProject): string {
  const header = ['Hari', 'Judul Video', 'Format', 'Pilar', 'Status', 'Ide Hook', 'Catatan'].join(',');
  const rows = [...(project.contentCalendar || [])]
    .sort((a, b) => a.day - b.day)
    .map((item) =>
      [
        String(item.day),
        escapeCsvCell(item.title),
        escapeCsvCell(item.format === 'short' ? 'YouTube Shorts' : 'Video Panjang'),
        escapeCsvCell(item.pillar),
        escapeCsvCell(item.status),
        escapeCsvCell(item.hookIdea),
        escapeCsvCell(item.notes),
      ].join(',')
    );
  return [header, ...rows].join('\n');
}

export function buildScriptText(project: ChannelProject): string {
  const lines: string[] = [
    '========================================',
    'SKRIP VIDEO PERTAMA — KANALKIT',
    '========================================',
    '',
    `Nama Channel : ${project.channelName || project.banner.channelName || '-'}`,
    `Handle       : ${project.handle || '-'}`,
    `Judul Video  : ${project.script?.title || project.selectedVideoTitle || '-'}`,
    `Durasi       : ${project.script?.estimatedDuration || '-'}`,
    '',
  ];

  if (!project.script) {
    lines.push('Skrip video pertama belum dibuat. Silakan buat skrip terlebih dahulu di langkah Skrip Video.');
    return lines.join('\n');
  }

  lines.push(
    '[00:00 - 00:15] HOOK',
    project.script.hook,
    '',
    '[INTRO]',
    project.script.intro,
    '',
    ...project.script.sections.flatMap((s) => [
      `[${s.timestamp}] ${s.heading}`,
      s.spokenScript,
      `Visual/B-Roll: ${s.visualCue}`,
      `Pattern Interrupt: ${s.patternInterrupt}`,
      '',
    ]),
    '[PENUTUP & CTA]',
    project.script.cta,
    '',
    '--- DESKRIPSI VIDEO ---',
    project.script.videoDescription,
    '',
    `Tag Video: ${project.script.videoTags.join(', ')}`
  );

  return lines.join('\n');
}

export interface ZipExportResult {
  filename: string;
  files: string[];
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Gagal mengonversi gambar kanvas ke PNG.'));
    }, 'image/png');
  });
}

export async function downloadProjectZip(project: ChannelProject): Promise<ZipExportResult> {
  await document.fonts.ready;
  const zip = new JSZip();
  const slug = slugifyFilename(project.channelName || project.banner.channelName, 'channel');
  const files: string[] = [];

  const bannerName = `${slug}-banner-2560x1440.png`;
  const bannerCanvas = document.createElement('canvas');
  await renderBanner(bannerCanvas, project.banner, false);
  zip.file(bannerName, await canvasToBlob(bannerCanvas));
  files.push(bannerName);

  const avatarName = `${slug}-avatar-800x800.png`;
  const avatarCanvas = document.createElement('canvas');
  await renderAvatar(avatarCanvas, project.avatar);
  zip.file(avatarName, await canvasToBlob(avatarCanvas));
  files.push(avatarName);

  const thumbACanvas = document.createElement('canvas');
  await renderThumbnail(thumbACanvas, project.thumbnail);
  const thumbNameA = project.thumbnailAbEnabled
    ? `${slug}-thumbnail-A-1280x720.png`
    : `${slug}-thumbnail-1280x720.png`;
  zip.file(thumbNameA, await canvasToBlob(thumbACanvas));
  files.push(thumbNameA);

  if (project.thumbnailAbEnabled) {
    const thumbNameB = `${slug}-thumbnail-B-1280x720.png`;
    const thumbBCanvas = document.createElement('canvas');
    await renderThumbnail(thumbBCanvas, project.thumbnailB);
    zip.file(thumbNameB, await canvasToBlob(thumbBCanvas));
    files.push(thumbNameB);
  }

  const scriptName = `${slug}-skrip-video-pertama.txt`;
  zip.file(scriptName, buildScriptText(project));
  files.push(scriptName);

  if (Array.isArray(project.contentCalendar) && project.contentCalendar.length > 0) {
    const calendarName = `${slug}-kalender-30-hari.csv`;
    zip.file(calendarName, buildCalendarCsv(project));
    files.push(calendarName);
  }

  const launchKitName = `${slug}-launch-kit.txt`;
  zip.file(launchKitName, buildLaunchKitText(project));
  files.push(launchKitName);

  const filename = `${slug}-kanalkit-assets.zip`;
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { filename, files };
}
