import React, { useState } from 'react';
import {
  Check,
  FolderPlus,
  Loader2,
  LogIn,
  LogOut,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CloudProjectSummary } from '../types';

export function HeaderAuthButton({
  user,
  authReady,
  authLoading,
  syncState,
  isAdmin = false,
  isPrimaryAdmin = false,
  displayNameOverride,
  onOpenProfile,
  onSignIn,
  onSignOut,
}: {
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  syncState: 'idle' | 'saving' | 'saved' | 'error';
  isAdmin?: boolean;
  isPrimaryAdmin?: boolean;
  displayNameOverride?: string;
  onOpenProfile: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}) {
  if (!authReady) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5C43D]/35 bg-black/15 px-3 py-2 text-xs text-white/80 whitespace-nowrap shrink-0">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#F5C43D]" />
      </span>
    );
  }

  if (!user) {
    return (
      <div className="inline-flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenProfile}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-2.5 sm:px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0 cursor-pointer"
          title="Isi profil & ubah logo header"
        >
          <span className="hidden sm:inline">Profil & Logo</span>
          <span className="sm:hidden">Logo</span>
        </button>
        <button
          type="button"
          onClick={onSignIn}
          disabled={authLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#F5C43D]/70 bg-black/20 px-3 sm:px-3.5 py-2 text-xs font-semibold text-[#FDE68A] transition-colors hover:bg-white/15 hover:text-white disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {authLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogIn className="w-3.5 h-3.5 text-[#F5C43D]" />
          )}
          <span className="hidden sm:inline">Masuk dengan Google</span>
          <span className="sm:hidden">Masuk</span>
        </button>
      </div>
    );
  }

  const shownName = displayNameOverride?.trim() || user.displayName || 'Kreator';
  const syncTitle =
    syncState === 'saving'
      ? 'Menyimpan ke cloud...'
      : syncState === 'saved'
      ? 'Tersimpan di cloud'
      : syncState === 'error'
      ? 'Gagal sinkronisasi'
      : 'Siap sinkronisasi';

  return (
    <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5C43D]/45 bg-black/20 pl-1.5 pr-1 py-1 text-xs text-white shrink-0">
      <button
        type="button"
        onClick={onOpenProfile}
        title="Edit detail pengguna & ubah logo header"
        className="inline-flex items-center gap-2 rounded-md pl-0.5 pr-1.5 py-0.5 hover:bg-white/10 transition-colors cursor-pointer min-w-0"
      >
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={shownName}
            className="w-6 h-6 rounded-full border border-[#F5C43D]/60 shrink-0 object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-6 h-6 rounded-full bg-[#F5C43D] text-[#5C060B] font-bold text-[11px] flex items-center justify-center shrink-0">
            {(shownName || user.email || 'U')[0].toUpperCase()}
          </div>
        )}
        <div className="hidden md:flex flex-col leading-tight text-left min-w-0 max-w-[140px]">
          <span className="text-[11px] font-semibold text-white truncate">{shownName}</span>
          <span className="text-[10px] text-[#F5C43D]/95 truncate">
            {isPrimaryAdmin ? 'Admin Utama' : isAdmin ? 'Admin' : syncTitle}
          </span>
        </div>
      </button>
      <button
        type="button"
        onClick={onSignOut}
        title="Keluar akun Google"
        aria-label="Keluar akun Google"
        className="p-1.5 rounded-md text-white/75 hover:text-[#F5C43D] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
      >
        <LogOut className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function AccountBar({
  user,
  projects,
  activeProjectId,
  syncState,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
  showImportLocal,
  onImportLocal,
}: {
  user: User | null;
  projects: CloudProjectSummary[];
  activeProjectId: string;
  syncState: 'idle' | 'saving' | 'saved' | 'error';
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onDeleteProject: (id: string) => void;
  showImportLocal: boolean;
  onImportLocal: () => void;
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  return (
    <div className="p-4 border-b border-[#F5C43D]/25 space-y-2.5">
      {showImportLocal && (
        <button
          type="button"
          onClick={onImportLocal}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-md border border-[#F5C43D]/50 bg-[#F5C43D]/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#FDE68A] hover:bg-[#F5C43D]/25 transition-colors cursor-pointer"
        >
          <UploadCloud className="w-3.5 h-3.5" />
          <span>Impor Draf Lokal ke Cloud</span>
        </button>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-[#F5C43D]/85">
            Channel Saya ({projects.length})
          </span>
          <div className="flex items-center gap-1.5">
            {syncState === 'saving' && (
              <Loader2 className="w-3 h-3 animate-spin text-[#F5C43D]" aria-label="Menyimpan" />
            )}
            <button
              type="button"
              onClick={onCreateProject}
              className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-[#F5C43D] hover:text-[#5C060B] px-2 py-1 text-[10px] font-semibold text-white transition-colors cursor-pointer"
            >
              <FolderPlus className="w-3 h-3" />
              <span>Baru</span>
            </button>
          </div>
        </div>

        <div className="max-h-[156px] overflow-y-auto space-y-1 pr-0.5">
          {projects.length === 0 ? (
            <p className="text-[11px] text-white/60 py-1.5">
              Belum ada channel tersimpan. Klik Baru untuk mulai.
            </p>
          ) : (
            projects.map((p) => {
              const isActive = p.id === activeProjectId;
              const isConfirming = confirmDeleteId === p.id;

              if (isConfirming) {
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-1.5 rounded-md bg-[#4A0509] border border-[#F5C43D]/45 px-2 py-1.5"
                  >
                    <span className="text-[10px] text-white/90 truncate">Hapus?</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProject(p.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded bg-[#F5C43D] text-[#5C060B] px-1.5 py-0.5 text-[10px] font-bold cursor-pointer"
                      >
                        Ya
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded bg-white/10 text-white px-1.5 py-0.5 text-[10px] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={p.id}
                  className={`group flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-xs transition-colors ${
                    isActive
                      ? 'bg-white/15 text-[#FDE68A] border border-[#F5C43D]/40'
                      : 'text-white/80 hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProject(p.id)}
                    className="flex-1 flex items-center gap-1.5 text-left min-w-0 cursor-pointer"
                  >
                    {isActive && <Check className="w-3 h-3 text-[#F5C43D] shrink-0" />}
                    <span className="truncate font-medium">
                      {p.channelName || p.title || 'Channel Baru'}
                    </span>
                  </button>
                  {projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(p.id)}
                      className="opacity-70 group-hover:opacity-100 p-0.5 text-white/60 hover:text-[#FCA5A5] cursor-pointer shrink-0"
                      aria-label={`Hapus ${p.title}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
