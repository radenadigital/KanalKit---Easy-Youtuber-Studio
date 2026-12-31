/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CalendarDays,
  Check,
  Eye,
  FileText,
  Image,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Menu,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Type,
  UserCircle2,
  X,
  Youtube,
} from 'lucide-react';
import {
  clearProject,
  createFreshProject,
  loadProject,
  saveProject,
} from './lib/storage';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import {
  createCloudProject,
  deleteCloudProject,
  listCloudProjects,
  loadCloudProject,
  saveCloudProject,
} from './lib/cloudProjects';
import {
  checkIsAdmin,
  ensurePrimaryAdminRecord,
  loadUserProfile,
  recordUserLogin,
  saveUserProfileDetails,
} from './lib/admin';
import {
  DEFAULT_HEADER_LOGO,
  DEFAULT_HEADER_TITLE,
  loadLocalUserProfile,
  saveLocalUserProfile,
} from './lib/userProfile';
import { LAUNCH_CHECKLIST_TASKS } from './lib/launchChecklist';
import type {
  ChannelProject,
  CloudProjectSummary,
  StepId,
  UserProfileDetails,
} from './types';
import { AccountBar, HeaderAuthButton } from './components/AccountBar';
import { UserProfileModal } from './components/UserProfileModal';
import { ErrorBanner } from './components/ui';
import { OverviewStep } from './components/OverviewStep';
import { NameStep } from './components/NameStep';
import { DescriptionStep } from './components/DescriptionStep';
import { KeywordStep } from './components/KeywordStep';
import { ScriptStep } from './components/ScriptStep';
import { CalendarStep } from './components/CalendarStep';
import { ChecklistStep } from './components/ChecklistStep';
import { BannerStep } from './components/BannerStep';
import { AvatarStep } from './components/AvatarStep';
import { ThumbnailStep } from './components/ThumbnailStep';
import { PreviewStep } from './components/PreviewStep';
import { AdminStep } from './components/AdminStep';

interface NavEntry {
  id: StepId;
  label: string;
  group: 'persiapan' | 'visual' | 'rilis';
  icon: React.ComponentType<{ className?: string }>;
  isDone?: (p: ChannelProject) => boolean;
}

const NAV_ITEMS: NavEntry[] = [
  { id: 'overview', label: 'Ringkasan', group: 'persiapan', icon: LayoutDashboard },
  {
    id: 'names',
    label: 'Ide Nama',
    group: 'persiapan',
    icon: Sparkles,
    isDone: (p) => Boolean(p.channelName.trim()),
  },
  {
    id: 'description',
    label: 'Deskripsi SEO',
    group: 'persiapan',
    icon: Type,
    isDone: (p) => Boolean(p.description?.about),
  },
  {
    id: 'keywords',
    label: 'Riset Kata Kunci',
    group: 'persiapan',
    icon: KeyRound,
    isDone: (p) => Boolean(p.keywordResearch?.primaryKeyword),
  },
  {
    id: 'script',
    label: 'Skrip Video',
    group: 'persiapan',
    icon: FileText,
    isDone: (p) => Boolean(p.script?.hook),
  },
  {
    id: 'calendar',
    label: 'Kalender 30 Hari',
    group: 'persiapan',
    icon: CalendarDays,
    isDone: (p) => Boolean(p.contentCalendar && p.contentCalendar.length > 0),
  },
  {
    id: 'banner',
    label: 'Banner Studio',
    group: 'visual',
    icon: Image,
    isDone: (p) => Boolean(p.banner.channelName && p.banner.channelName !== 'NAMA CHANNEL'),
  },
  {
    id: 'avatar',
    label: 'Avatar Generator',
    group: 'visual',
    icon: UserCircle2,
    isDone: (p) => Boolean(p.channelName.trim() || p.avatar.bgImage),
  },
  {
    id: 'thumbnail',
    label: 'Thumbnail Maker',
    group: 'visual',
    icon: Youtube,
    isDone: (p) => Boolean(p.thumbnail.headline && p.thumbnail.headline !== 'MULAI DARI NOL'),
  },
  {
    id: 'checklist',
    label: 'Checklist Rilis',
    group: 'rilis',
    icon: ListChecks,
    isDone: (p) =>
      LAUNCH_CHECKLIST_TASKS.length > 0 &&
      LAUNCH_CHECKLIST_TASKS.every((t) => (p.launchChecklist || []).includes(t.id)),
  },
  { id: 'preview', label: 'Pratinjau & Ekspor', group: 'rilis', icon: Eye },
];

function hasMeaningfulContent(p: ChannelProject): boolean {
  return Boolean(
    p.channelName.trim() ||
      p.niche.trim() ||
      p.description ||
      p.keywordResearch ||
      p.script
  );
}

function summarizeProject(p: ChannelProject): CloudProjectSummary {
  return {
    id: p.id,
    title: p.title || p.channelName || 'Channel Baru',
    channelName: p.channelName,
    handle: p.handle,
    niche: p.niche,
    updatedAt: p.updatedAt,
  };
}

export default function App() {
  const [project, setProject] = useState<ChannelProject>(() => loadProject());
  const [activeStep, setActiveStep] = useState<StepId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Firebase Auth & Cloud Sync state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [cloudProjects, setCloudProjects] = useState<CloudProjectSummary[]>([]);
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [pendingLocalImport, setPendingLocalImport] = useState<ChannelProject | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPrimaryAdmin, setIsPrimaryAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileDetails>(() => loadLocalUserProfile());
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const cloudReadyRef = useRef(false);
  const skipNextCloudSaveRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const recordedLoginUidRef = useRef<string | null>(null);

  // Persist local cache whenever project updates
  useEffect(() => {
    saveProject(project);
  }, [project]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        cloudReadyRef.current = false;
        recordedLoginUidRef.current = null;
        setCloudProjects([]);
        setSyncState('idle');
        setPendingLocalImport(null);
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        setActiveStep((prev) => (prev === 'admin' ? 'overview' : prev));
        return;
      }

      if (!nextUser.emailVerified) {
        setCloudError('Email akun Google Anda belum terverifikasi untuk sinkronisasi cloud.');
        cloudReadyRef.current = false;
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        return;
      }

      try {
        setCloudError(null);
        const roleInfo = await checkIsAdmin(nextUser);
        setIsAdmin(roleInfo.isAdmin);
        setIsPrimaryAdmin(roleInfo.isPrimary);
        if (roleInfo.isPrimary) {
          void ensurePrimaryAdminRecord(nextUser).catch(() => {});
        }
        if (recordedLoginUidRef.current !== nextUser.uid) {
          recordedLoginUidRef.current = nextUser.uid;
          await recordUserLogin(nextUser).catch(() => {});
        }
        const remoteProfile = await loadUserProfile(nextUser.uid);
        if (remoteProfile) {
          const merged: UserProfileDetails = {
            displayName: remoteProfile.displayName || nextUser.displayName || '',
            phone: remoteProfile.phone || '',
            brandName: remoteProfile.brandName || '',
            city: remoteProfile.city || '',
            bio: remoteProfile.bio || '',
            customLogo: remoteProfile.customLogo ?? null,
          };
          setUserProfile(merged);
          saveLocalUserProfile(merged);
        }
        const list = await listCloudProjects(nextUser.uid);
        setCloudProjects(list);

        const localDraft = loadProject();

        if (list.length > 0) {
          const existsInCloud = list.some((item) => item.id === localDraft.id);
          if (hasMeaningfulContent(localDraft) && !existsInCloud) {
            setPendingLocalImport(localDraft);
          } else {
            setPendingLocalImport(null);
          }

          const latest = await loadCloudProject(nextUser.uid, list[0].id);
          if (latest) {
            skipNextCloudSaveRef.current = true;
            setProject(latest);
          }
          setSyncState('saved');
        } else {
          // First time signing in: upload the active draft to cloud automatically
          const created = await createCloudProject(nextUser.uid, localDraft);
          skipNextCloudSaveRef.current = true;
          setProject(created);
          setCloudProjects([summarizeProject(created)]);
          setPendingLocalImport(null);
          setSyncState('saved');
        }
        cloudReadyRef.current = true;
      } catch (err) {
        setSyncState('error');
        setCloudError(
          err instanceof Error
            ? 'Gagal memuat proyek dari cloud. Anda tetap bisa bekerja di mode lokal.'
            : 'Gagal menyambungkan ke cloud.'
        );
      }
    });

    return () => {
      unsubscribe();
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  // Debounced cloud sync (>= 1.5s) on project edits while signed in
  useEffect(() => {
    if (!user || !user.emailVerified || !cloudReadyRef.current) return;

    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }

    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setSyncState('saving');

    saveTimerRef.current = window.setTimeout(() => {
      void (async () => {
        try {
          await saveCloudProject(user.uid, project);
          setCloudProjects((prev) => {
            const summary = summarizeProject(project);
            const rest = prev.filter((item) => item.id !== summary.id);
            return [summary, ...rest].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
          });
          setSyncState('saved');
        } catch {
          setSyncState('error');
          setCloudError('Perubahan tersimpan di browser, tetapi gagal sinkronisasi ke cloud.');
        }
      })();
    }, 1500);

    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [project, user]);

  const handleSignIn = async () => {
    setCloudError(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      setCloudError('Proses masuk dengan Google dibatalkan atau gagal. Silakan coba lagi.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    try {
      await signOutUser();
    } catch {
      setCloudError('Gagal keluar dari akun Google.');
    }
  };

  const handleCreateCloudProject = async () => {
    if (!user) return;
    setCloudError(null);
    setSyncState('saving');
    try {
      const fresh = createFreshProject(`Channel ${cloudProjects.length + 1}`);
      const created = await createCloudProject(user.uid, fresh);
      skipNextCloudSaveRef.current = true;
      setProject(created);
      setCloudProjects((prev) => [summarizeProject(created), ...prev]);
      setSyncState('saved');
      setActiveStep('overview');
      setMobileMenuOpen(false);
    } catch {
      setSyncState('error');
      setCloudError('Gagal membuat channel baru di cloud.');
    }
  };

  const handleSelectCloudProject = async (id: string) => {
    if (!user || id === project.id) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    setCloudError(null);
    try {
      const loaded = await loadCloudProject(user.uid, id);
      if (loaded) {
        skipNextCloudSaveRef.current = true;
        setProject(loaded);
        setSyncState('saved');
        setMobileMenuOpen(false);
      }
    } catch {
      setSyncState('error');
      setCloudError('Gagal membuka proyek channel tersebut.');
    }
  };

  const handleDeleteCloudProject = async (id: string) => {
    if (!user || cloudProjects.length <= 1) return;
    setCloudError(null);
    try {
      await deleteCloudProject(user.uid, id);
      const remaining = cloudProjects.filter((p) => p.id !== id);
      setCloudProjects(remaining);
      if (project.id === id && remaining.length > 0) {
        const nextLoaded = await loadCloudProject(user.uid, remaining[0].id);
        if (nextLoaded) {
          skipNextCloudSaveRef.current = true;
          setProject(nextLoaded);
        }
      }
    } catch {
      setCloudError('Gagal menghapus proyek channel dari cloud.');
    }
  };

  const handleImportLocalToCloud = async () => {
    if (!user || !pendingLocalImport) return;
    setCloudError(null);
    setSyncState('saving');
    try {
      const imported = await createCloudProject(user.uid, pendingLocalImport);
      skipNextCloudSaveRef.current = true;
      setProject(imported);
      setCloudProjects((prev) => [summarizeProject(imported), ...prev]);
      setPendingLocalImport(null);
      setSyncState('saved');
    } catch {
      setSyncState('error');
      setCloudError('Gagal mengimpor draf lokal ke cloud.');
    }
  };

  const handleUpdate = (patch: Partial<ChannelProject>) => {
    setProject((prev) => {
      const nextName = patch.channelName !== undefined ? patch.channelName : prev.channelName;
      const nextTitle =
        patch.title !== undefined
          ? patch.title
          : nextName.trim()
          ? nextName.trim().slice(0, 120)
          : prev.title;
      return {
        ...prev,
        ...patch,
        title: nextTitle,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleSaveUserProfile = async (next: UserProfileDetails) => {
    setUserProfile(next);
    saveLocalUserProfile(next);
    if (user && user.emailVerified) {
      await saveUserProfileDetails(user, next);
    }
  };

  const headerLogo = userProfile.customLogo || DEFAULT_HEADER_LOGO;
  const headerBrandTitle = userProfile.brandName.trim() || DEFAULT_HEADER_TITLE;

  const handleNavigate = (step: StepId) => {
    setActiveStep(step);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleReset = () => {
    if (user && cloudReadyRef.current) {
      void handleCreateCloudProject();
      setConfirmReset(false);
      return;
    }
    const fresh = clearProject();
    setProject(fresh);
    setConfirmReset(false);
    setActiveStep('overview');
  };

  const activeEntry = NAV_ITEMS.find((n) => n.id === activeStep) ?? NAV_ITEMS[0];
  const trackable = NAV_ITEMS.filter((n) => n.isDone);
  const doneCount = trackable.filter((n) => n.isDone?.(project)).length;

  const renderGroup = (group: NavEntry['group'], heading: string) => {
    const items = NAV_ITEMS.filter((n) => n.group === group);
    return (
      <div className="space-y-1">
        <p className="px-3 text-xs font-medium text-[#F5C43D]/80 mb-1.5">{heading}</p>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeStep === item.id;
          const done = item.isDone?.(project) ?? false;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#F5C43D] text-[#5C060B] font-semibold'
                  : 'text-white/85 hover:bg-white/10 hover:text-[#FDE68A]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#5C060B]' : 'text-[#F5C43D]/85'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {done && (
                <Check
                  className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#5C060B]' : 'text-[#F5C43D]'}`}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-spidy-panel text-white border-r border-[#F5C43D]/35">
      <div className="px-5 py-4 flex items-center justify-between gap-2 border-b border-[#F5C43D]/30 shrink-0">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="text-left group cursor-pointer min-w-0 flex-1"
            >
              <img
                src={headerLogo}
                alt={headerBrandTitle}
                className="h-8 w-auto max-w-[168px] object-contain"
                referrerPolicy="no-referrer"
              />
            </button>
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              title="Ubah logo & detail pengguna"
              aria-label="Ubah logo header"
              className="p-1.5 rounded-md border border-[#F5C43D]/35 bg-black/20 text-[#F5C43D] hover:bg-[#F5C43D] hover:text-[#5C060B] transition-colors cursor-pointer shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="text-left block w-full cursor-pointer"
          >
            <span className="block font-display text-sm font-bold tracking-tight text-[#F5C43D] leading-tight truncate">
              {headerBrandTitle}
            </span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-white/80 hover:text-[#F5C43D] cursor-pointer shrink-0"
          aria-label="Tutup menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Multi-Channel Project Switcher (shown when signed in) */}
      <AccountBar
        user={user}
        projects={cloudProjects}
        activeProjectId={project.id}
        syncState={syncState}
        onSelectProject={(id) => void handleSelectCloudProject(id)}
        onCreateProject={() => void handleCreateCloudProject()}
        onDeleteProject={(id) => void handleDeleteCloudProject(id)}
        showImportLocal={Boolean(pendingLocalImport)}
        onImportLocal={() => void handleImportLocalToCloud()}
      />

      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {renderGroup('persiapan', 'Strategi & Konten AI')}
        {renderGroup('visual', 'Studio Visual (PNG)')}
        {renderGroup('rilis', 'Finalisasi')}
        {isAdmin && user && (
          <div className="space-y-1">
            <p className="px-3 text-xs font-medium text-[#F5C43D]/80 mb-1.5">Administrasi</p>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeStep === 'admin'
                  ? 'bg-[#F5C43D] text-[#5C060B] font-semibold'
                  : 'text-white/85 hover:bg-white/10 hover:text-[#FDE68A]'
              }`}
            >
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  activeStep === 'admin' ? 'text-[#5C060B]' : 'text-[#F5C43D]'
                }`}
              />
              <span className="truncate">Panel Admin</span>
            </button>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-[#F5C43D]/30 space-y-3 shrink-0">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/80">Progres Channel</span>
            <span className="font-mono text-[#F5C43D] font-medium">
              {doneCount}/{trackable.length}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-black/30 overflow-hidden border border-[#F5C43D]/20">
            <div
              className="h-full bg-[#F5C43D] transition-transform origin-left"
              style={{ width: `${Math.round((doneCount / trackable.length) * 100)}%` }}
            />
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F5C43D]/40 bg-black/15 px-3 py-2 text-xs font-medium text-white/90 hover:bg-[#F5C43D] hover:text-[#5C060B] hover:border-[#F5C43D] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Mulai Channel Baru</span>
          </button>
        ) : (
          <div className="rounded-lg border border-[#F5C43D]/50 bg-[#5C060B] p-2.5 space-y-2">
            <p className="text-[11px] text-white/90 leading-snug">
              {user
                ? 'Buat channel baru di cloud? Channel saat ini tetap tersimpan.'
                : 'Hapus draf channel saat ini dan mulai dari kosong?'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 rounded-md bg-[#F5C43D] py-1.5 text-[11px] font-semibold text-[#5C060B] cursor-pointer"
              >
                {user ? 'Buat Baru' : 'Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded-md bg-white/10 border border-white/25 py-1.5 text-[11px] font-medium text-white cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F7F5] text-[#111110]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[268px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[276px] max-w-[84vw] h-full shadow-xl">{sidebarContent}</div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/45 cursor-pointer"
            aria-label="Tutup latar menu"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Red Spidy & Gold) */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 bg-spidy-bar text-white border-b border-[#F5C43D]/45 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#F5C43D] hover:bg-white/10 rounded-lg cursor-pointer"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 text-sm min-w-0 truncate">
              {userProfile.customLogo && (
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  title="Ubah logo header"
                  className="hidden sm:inline-flex items-center shrink-0 cursor-pointer"
                >
                  <img
                    src={headerLogo}
                    alt={headerBrandTitle}
                    className="h-6 w-auto max-w-[96px] object-contain"
                    referrerPolicy="no-referrer"
                  />
                </button>
              )}
              <span className="font-display font-bold text-[#F5C43D] whitespace-nowrap truncate">
                {headerBrandTitle}
              </span>
              <span className="text-[#F5C43D]/60 hidden md:inline">/</span>
              <span className="font-medium text-white/95 hidden md:inline truncate">
                {activeStep === 'admin' ? 'Panel Admin' : activeEntry.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <HeaderAuthButton
              user={user}
              authReady={authReady}
              authLoading={authLoading}
              syncState={syncState}
              isAdmin={isAdmin}
              isPrimaryAdmin={isPrimaryAdmin}
              displayNameOverride={userProfile.displayName}
              onOpenProfile={() => setProfileModalOpen(true)}
              onSignIn={() => void handleSignIn()}
              onSignOut={() => void handleSignOut()}
            />
            <button
              type="button"
              onClick={() => handleNavigate('preview')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F5C43D] px-3.5 sm:px-4 py-2 text-xs font-bold text-[#5C060B] transition-colors hover:bg-[#FACC15] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Pratinjau Channel</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-6">
          <ErrorBanner message={cloudError} onDismiss={() => setCloudError(null)} />

          {activeStep === 'overview' && (
            <OverviewStep
              project={project}
              onUpdate={handleUpdate}
              onNavigate={handleNavigate}
            />
          )}
          {activeStep === 'names' && (
            <NameStep project={project} onUpdate={handleUpdate} onNavigate={handleNavigate} />
          )}
          {activeStep === 'description' && (
            <DescriptionStep
              project={project}
              onUpdate={handleUpdate}
              onNavigate={handleNavigate}
            />
          )}
          {activeStep === 'keywords' && (
            <KeywordStep project={project} onUpdate={handleUpdate} onNavigate={handleNavigate} />
          )}
          {activeStep === 'script' && (
            <ScriptStep project={project} onUpdate={handleUpdate} onNavigate={handleNavigate} />
          )}
          {activeStep === 'calendar' && (
            <CalendarStep project={project} onUpdate={handleUpdate} onNavigate={handleNavigate} />
          )}
          {activeStep === 'checklist' && (
            <ChecklistStep project={project} onUpdate={handleUpdate} onNavigate={handleNavigate} />
          )}
          {activeStep === 'banner' && (
            <BannerStep project={project} onUpdate={handleUpdate} onNavigate={handleNavigate} />
          )}
          {activeStep === 'avatar' && (
            <AvatarStep project={project} onUpdate={handleUpdate} onNavigate={handleNavigate} />
          )}
          {activeStep === 'thumbnail' && (
            <ThumbnailStep
              project={project}
              onUpdate={handleUpdate}
              onNavigate={handleNavigate}
            />
          )}
          {activeStep === 'preview' && (
            <PreviewStep project={project} onNavigate={handleNavigate} />
          )}
          {activeStep === 'admin' && isAdmin && user && (
            <AdminStep
              user={user}
              isPrimaryAdmin={isPrimaryAdmin}
              onDeleteOwnProject={(id) => {
                setCloudProjects((prev) => prev.filter((p) => p.id !== id));
              }}
            />
          )}
        </main>

        {/* Footer (Red Spidy & Gold) */}
        <footer className="bg-spidy-bar text-white border-t border-[#F5C43D]/45 mt-auto">
          <div className="w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={headerLogo}
                alt={headerBrandTitle}
                className="h-7 w-auto max-w-[140px] object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="h-5 w-px bg-[#F5C43D]/40 hidden sm:inline-block" aria-hidden="true" />
              <p className="text-xs text-white/85">
                <span className="font-semibold text-[#F5C43D]">{headerBrandTitle}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-white/85">
              <span>Explore WebApp/Tools lainnya di</span>
              <a
                href="https://mesindigital.web.id"
                target="_blank"
                rel="noreferrer"
                className="font-mono font-medium text-[#F5C43D] hover:text-[#FDE68A] underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                mesindigital.web.id
              </a>
            </div>
          </div>
        </footer>
      </div>

      <UserProfileModal
        open={profileModalOpen}
        user={user}
        profile={userProfile}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveUserProfile}
      />
    </div>
  );
}
