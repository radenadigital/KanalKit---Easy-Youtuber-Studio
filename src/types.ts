export type StepId =
  | 'overview'
  | 'names'
  | 'description'
  | 'keywords'
  | 'script'
  | 'calendar'
  | 'checklist'
  | 'banner'
  | 'avatar'
  | 'thumbnail'
  | 'preview'
  | 'admin';

export interface NameIdea {
  name: string;
  handle: string;
  tagline: string;
  angle: string;
  whyItWorks: string;
}

export interface DescriptionData {
  about: string;
  shortBio: string;
  bannerTagline: string;
  uploadSchedule: string;
  callToAction: string;
  channelKeywords: string[];
}

export interface KeywordItem {
  term: string;
  intent: string;
  competition: string;
  opportunity: string;
  hookIdea: string;
}

export interface KeywordResearchData {
  primaryKeyword: string;
  searchIntent: string;
  firstVideoConcept: string;
  videoTitles: string[];
  keywords: KeywordItem[];
}

export interface TrendResult {
  summary: string;
  sources: Array<{ url: string; title?: string }>;
}

export interface ScriptSection {
  timestamp: string;
  heading: string;
  spokenScript: string;
  visualCue: string;
  patternInterrupt: string;
}

export interface ScriptData {
  title: string;
  estimatedDuration: string;
  hook: string;
  intro: string;
  sections: ScriptSection[];
  cta: string;
  recordingTips: string[];
  videoDescription: string;
  videoTags: string[];
}

export interface VisualDirection {
  paletteName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  bannerTagline: string;
  bannerSubtext: string;
  avatarInitials: string;
  avatarSymbol: AvatarSymbol;
  thumbnailHeadline: string;
  thumbnailSubline: string;
  thumbnailBadge: string;
  thumbnailLayout: ThumbnailLayout;
  designNotes: string;
  bannerPrompt: string;
  avatarPrompt: string;
  thumbnailPrompt: string;
}

export type BannerStyle = 'gradient-grid' | 'spotlight' | 'diagonal-bands' | 'minimal-studio' | 'wave-mesh';
export type AvatarStyle = 'monogram' | 'emblem' | 'split' | 'ring-minimal';
export type StudioFont =
  | 'Bricolage Grotesque'
  | 'Anton'
  | 'Bebas Neue'
  | 'Montserrat'
  | 'Space Grotesk'
  | 'Plus Jakarta Sans';
export type AvatarSymbol =
  | 'play'
  | 'spark'
  | 'bolt'
  | 'camera'
  | 'mic'
  | 'book'
  | 'chart'
  | 'code'
  | 'flame'
  | 'compass';
export type ThumbnailLayout = 'impact' | 'split' | 'diagonal' | 'editorial';
export type BackgroundMotif =
  | 'cinematic-rays'
  | 'neon-grid'
  | 'bokeh-glow'
  | 'diagonal-prism'
  | 'radial-spotlight'
  | 'wave-horizon';

export interface BackgroundRecipe {
  name: string;
  baseColor: string;
  midColor: string;
  endColor: string;
  glowColorA: string;
  glowColorB: string;
  motif: BackgroundMotif;
  angleDeg: number;
  glowIntensity: number;
  grain: number;
}

export type CalendarStatus = 'ide' | 'skrip' | 'rekam' | 'edit' | 'tayang';
export type CalendarFormat = 'long' | 'short';

export interface CalendarItem {
  id: string;
  day: number;
  title: string;
  format: CalendarFormat;
  pillar: string;
  hookIdea: string;
  status: CalendarStatus;
  notes: string;
}

export interface CloudSyncOptions {
  includeCalendar: boolean;
  includeBackgrounds: boolean;
}

export interface BannerConfig {
  channelName: string;
  tagline: string;
  schedule: string;
  ctaLabel: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  style: BannerStyle;
  showSafeZone: boolean;
  align: 'center' | 'left';
  bgImage: string | null;
  bgDim: number;
  bgRecipe?: BackgroundRecipe | null;
  fontFamily?: StudioFont;
  textScale?: number;
}

export interface AvatarConfig {
  initials: string;
  symbol: AvatarSymbol;
  showSymbol: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  style: AvatarStyle;
  ringWidth: number;
  bgImage: string | null;
  fontFamily?: StudioFont;
  textScale?: number;
}

export interface ThumbnailConfig {
  headline: string;
  subline: string;
  badge: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  layout: ThumbnailLayout;
  showArrow: boolean;
  showFrame: boolean;
  bgImage: string | null;
  bgDim: number;
  bgRecipe?: BackgroundRecipe | null;
  subjectImage: string | null;
  fontFamily?: StudioFont;
  textScale?: number;
}

export interface ChannelProject {
  id: string;
  title: string;
  niche: string;
  audience: string;
  channelName: string;
  handle: string;
  tone: string;
  schedule: string;
  valueProp: string;
  topicIdea: string;
  selectedVideoTitle: string;
  nameIdeas: NameIdea[];
  description: DescriptionData | null;
  keywordResearch: KeywordResearchData | null;
  trends: TrendResult | null;
  script: ScriptData | null;
  visualDirection: VisualDirection | null;
  banner: BannerConfig;
  avatar: AvatarConfig;
  thumbnail: ThumbnailConfig;
  thumbnailB: ThumbnailConfig;
  thumbnailAbEnabled: boolean;
  contentCalendar: CalendarItem[];
  cloudSyncOptions: CloudSyncOptions;
  launchChecklist: string[];
  createdAt?: string;
  updatedAt: string;
}

export interface CloudProjectSummary {
  id: string;
  title: string;
  channelName: string;
  handle: string;
  niche: string;
  updatedAt: string;
}

export interface AdminRecord {
  uid: string;
  email: string;
  role: 'primary_admin' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface AdminProjectItem extends CloudProjectSummary {
  ownerId: string;
}

export interface UserProfileDetails {
  displayName: string;
  phone: string;
  brandName: string;
  city: string;
  bio: string;
  customLogo: string | null;
}

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  phone?: string;
  brandName?: string;
  city?: string;
  bio?: string;
  customLogo?: string | null;
  loginCount: number;
  lastLoginAt: string;
  createdAt: string;
  updatedAt: string;
}


