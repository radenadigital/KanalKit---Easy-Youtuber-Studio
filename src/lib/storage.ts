import type { ChannelProject } from '../types';
import { sanitizeBackgroundRecipe } from './backgroundStudio';

const STORAGE_KEY = 'kanalkit_project_v1';

export function createProjectId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `ch-${Date.now().toString(36)}-${rand}`;
}

export const DEFAULT_THUMBNAIL_B = {
  headline: 'JANGAN SALAH LANGKAH',
  subline: 'Tips Cepat Pemula',
  badge: 'WAJIB TAU',
  primaryColor: '#5C060B',
  secondaryColor: '#9E1119',
  accentColor: '#F5C43D',
  textColor: '#FFFFFF',
  layout: 'diagonal' as const,
  showArrow: false,
  showFrame: true,
  bgImage: null,
  bgDim: 0.42,
  subjectImage: null,
  fontFamily: 'Anton' as const,
  textScale: 1,
};

export const DEFAULT_PROJECT: ChannelProject = {
  id: 'default-local',
  title: 'Channel Baru',
  niche: '',
  audience: '',
  channelName: '',
  handle: '',
  tone: 'Santai, Jujur & Mudah Dipahami',
  schedule: 'Setiap Selasa & Jumat',
  valueProp: '',
  topicIdea: '',
  selectedVideoTitle: '',
  nameIdeas: [],
  description: null,
  keywordResearch: null,
  trends: null,
  script: null,
  visualDirection: null,
  banner: {
    channelName: 'NAMA CHANNEL',
    tagline: 'Ide, panduan, dan eksperimen praktis setiap minggu',
    schedule: 'VIDEO BARU · SELASA & JUMAT',
    ctaLabel: 'SUBSCRIBE',
    primaryColor: '#111318',
    secondaryColor: '#1D2230',
    accentColor: '#B91C1C',
    textColor: '#FFFFFF',
    style: 'gradient-grid',
    showSafeZone: true,
    align: 'center',
    bgImage: null,
    bgDim: 0.48,
    fontFamily: 'Bricolage Grotesque',
    textScale: 1,
  },
  avatar: {
    initials: 'KK',
    symbol: 'play',
    showSymbol: true,
    primaryColor: '#111318',
    secondaryColor: '#252B3A',
    accentColor: '#B91C1C',
    textColor: '#FFFFFF',
    style: 'monogram',
    ringWidth: 18,
    bgImage: null,
    fontFamily: 'Bricolage Grotesque',
    textScale: 1,
  },
  thumbnail: {
    headline: 'MULAI DARI NOL',
    subline: 'Panduan Lengkap Pemula',
    badge: '2026',
    primaryColor: '#101217',
    secondaryColor: '#222838',
    accentColor: '#F5C43D',
    textColor: '#FFFFFF',
    layout: 'impact',
    showArrow: true,
    showFrame: false,
    bgImage: null,
    bgDim: 0.42,
    subjectImage: null,
    fontFamily: 'Bricolage Grotesque',
    textScale: 1,
  },
  thumbnailB: DEFAULT_THUMBNAIL_B,
  thumbnailAbEnabled: false,
  contentCalendar: [],
  cloudSyncOptions: {
    includeCalendar: true,
    includeBackgrounds: true,
  },
  launchChecklist: [],
  updatedAt: new Date().toISOString(),
};

export function createFreshProject(title = 'Channel Baru'): ChannelProject {
  return {
    ...DEFAULT_PROJECT,
    id: createProjectId(),
    title,
    banner: { ...DEFAULT_PROJECT.banner },
    avatar: { ...DEFAULT_PROJECT.avatar },
    thumbnail: { ...DEFAULT_PROJECT.thumbnail },
    thumbnailB: { ...DEFAULT_THUMBNAIL_B },
    contentCalendar: [],
    cloudSyncOptions: { ...DEFAULT_PROJECT.cloudSyncOptions },
    launchChecklist: [],
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeProject(parsed: Partial<ChannelProject>): ChannelProject {
  return {
    ...DEFAULT_PROJECT,
    ...parsed,
    id:
      typeof parsed.id === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(parsed.id)
        ? parsed.id
        : createProjectId(),
    title:
      (parsed.title || parsed.channelName || 'Channel Baru').trim().slice(0, 120) || 'Channel Baru',
    banner: {
      ...DEFAULT_PROJECT.banner,
      ...(parsed.banner ?? {}),
      bgRecipe: sanitizeBackgroundRecipe(parsed.banner?.bgRecipe),
      fontFamily: parsed.banner?.fontFamily ?? DEFAULT_PROJECT.banner.fontFamily,
      textScale: typeof parsed.banner?.textScale === 'number' ? parsed.banner.textScale : 1,
    },
    avatar: {
      ...DEFAULT_PROJECT.avatar,
      ...(parsed.avatar ?? {}),
      fontFamily: parsed.avatar?.fontFamily ?? DEFAULT_PROJECT.avatar.fontFamily,
      textScale: typeof parsed.avatar?.textScale === 'number' ? parsed.avatar.textScale : 1,
    },
    thumbnail: {
      ...DEFAULT_PROJECT.thumbnail,
      ...(parsed.thumbnail ?? {}),
      bgRecipe: sanitizeBackgroundRecipe(parsed.thumbnail?.bgRecipe),
      fontFamily: parsed.thumbnail?.fontFamily ?? DEFAULT_PROJECT.thumbnail.fontFamily,
      textScale: typeof parsed.thumbnail?.textScale === 'number' ? parsed.thumbnail.textScale : 1,
    },
    thumbnailB: {
      ...DEFAULT_THUMBNAIL_B,
      ...(parsed.thumbnailB ?? {}),
      bgRecipe: sanitizeBackgroundRecipe(parsed.thumbnailB?.bgRecipe),
      fontFamily: parsed.thumbnailB?.fontFamily ?? DEFAULT_THUMBNAIL_B.fontFamily,
      textScale: typeof parsed.thumbnailB?.textScale === 'number' ? parsed.thumbnailB.textScale : 1,
    },
    thumbnailAbEnabled: Boolean(parsed.thumbnailAbEnabled),
    contentCalendar: Array.isArray(parsed.contentCalendar)
      ? parsed.contentCalendar
          .slice(0, 30)
          .filter((item): item is ChannelProject['contentCalendar'][number] =>
            Boolean(item && typeof item === 'object' && typeof item.title === 'string')
          )
          .map((item, idx) => ({
            id:
              typeof item.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(item.id)
                ? item.id
                : `cal-${idx + 1}`,
            day: Math.max(1, Math.min(30, Math.round(Number(item.day) || idx + 1))),
            title: item.title.trim().slice(0, 180),
            format: item.format === 'short' ? 'short' : 'long',
            pillar: typeof item.pillar === 'string' ? item.pillar.trim().slice(0, 60) : 'Edukasi',
            hookIdea: typeof item.hookIdea === 'string' ? item.hookIdea.trim().slice(0, 240) : '',
            status:
              item.status === 'skrip' ||
              item.status === 'rekam' ||
              item.status === 'edit' ||
              item.status === 'tayang'
                ? item.status
                : 'ide',
            notes: typeof item.notes === 'string' ? item.notes.trim().slice(0, 240) : '',
          }))
      : [],
    cloudSyncOptions: {
      includeCalendar:
        typeof parsed.cloudSyncOptions?.includeCalendar === 'boolean'
          ? parsed.cloudSyncOptions.includeCalendar
          : true,
      includeBackgrounds:
        typeof parsed.cloudSyncOptions?.includeBackgrounds === 'boolean'
          ? parsed.cloudSyncOptions.includeBackgrounds
          : true,
    },
    launchChecklist: Array.isArray(parsed.launchChecklist)
      ? Array.from(
          new Set(
            parsed.launchChecklist
              .filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(id))
          )
        ).slice(0, 40)
      : [],
    nameIdeas: Array.isArray(parsed.nameIdeas) ? parsed.nameIdeas.slice(0, 12) : [],
    updatedAt: parsed.updatedAt || new Date().toISOString(),
  };
}

export function loadProject(): ChannelProject {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshProject();
    const parsed = JSON.parse(raw) as Partial<ChannelProject>;
    return normalizeProject(parsed);
  } catch {
    return createFreshProject();
  }
}

export function saveProject(project: ChannelProject): void {
  try {
    const safeProject: ChannelProject = {
      ...project,
      updatedAt: new Date().toISOString(),
      // Avoid exceeding localStorage quota with very large base64 images
      banner: {
        ...project.banner,
        bgImage:
          project.banner.bgImage && project.banner.bgImage.length < 400_000
            ? project.banner.bgImage
            : null,
      },
      avatar: {
        ...project.avatar,
        bgImage:
          project.avatar.bgImage && project.avatar.bgImage.length < 400_000
            ? project.avatar.bgImage
            : null,
      },
      thumbnail: {
        ...project.thumbnail,
        bgImage:
          project.thumbnail.bgImage && project.thumbnail.bgImage.length < 400_000
            ? project.thumbnail.bgImage
            : null,
        subjectImage:
          project.thumbnail.subjectImage && project.thumbnail.subjectImage.length < 400_000
            ? project.thumbnail.subjectImage
            : null,
      },
      thumbnailB: {
        ...project.thumbnailB,
        bgImage:
          project.thumbnailB.bgImage && project.thumbnailB.bgImage.length < 400_000
            ? project.thumbnailB.bgImage
            : null,
        subjectImage:
          project.thumbnailB.subjectImage && project.thumbnailB.subjectImage.length < 400_000
            ? project.thumbnailB.subjectImage
            : null,
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeProject));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function clearProject(): ChannelProject {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return createFreshProject();
}

export function getInitials(name: string): string {
  const cleaned = name.trim().replace(/[^a-zA-Z0-9\s]/g, '');
  if (!cleaned) return 'YT';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function slugifyFilename(name: string, fallback: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}
