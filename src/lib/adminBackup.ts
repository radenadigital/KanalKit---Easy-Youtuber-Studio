import type { User } from 'firebase/auth';
import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import type { AdminRecord, ChannelProject, UserProfileRecord } from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';
import { normalizeProject } from './storage';
import { sanitizeLogoUrl } from './userProfile';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export interface BackupProjectEntry {
  ownerId: string;
  id: string;
  data: Omit<ChannelProject, 'createdAt' | 'updatedAt'> & {
    createdAt?: string;
    updatedAt: string;
  };
}

export interface KanalKitBackupFile {
  app: 'KanalKit - Easy Youtuber Studio';
  version: 1;
  exportedAt: string;
  exportedBy: {
    uid: string;
    email: string;
  };
  counts: {
    projects: number;
    admins: number;
    users?: number;
  };
  projects: BackupProjectEntry[];
  admins: AdminRecord[];
  users?: UserProfileRecord[];
}

function clip(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function stripImages<T extends { bgImage: string | null; subjectImage?: string | null }>(
  cfg: T
): T {
  const copy = { ...cfg, bgImage: null };
  if ('subjectImage' in copy) {
    copy.subjectImage = null;
  }
  return copy;
}

export async function exportFullBackup(
  user: User,
  isPrimaryAdmin: boolean
): Promise<KanalKitBackupFile> {
  const projects: BackupProjectEntry[] = [];
  const admins: AdminRecord[] = [];
  const users: UserProfileRecord[] = [];

  try {
    const projSnap = await getDocs(query(collectionGroup(db, 'projects'), limit(200)));
    projSnap.forEach((d) => {
      const raw = d.data() as Record<string, unknown>;
      const ownerId =
        typeof raw.ownerId === 'string' && ID_PATTERN.test(raw.ownerId)
          ? raw.ownerId
          : d.ref.parent.parent?.id || '';
      if (!ownerId || !ID_PATTERN.test(d.id)) return;

      const normalized = normalizeProject({
        ...(raw as Partial<ChannelProject>),
        id: d.id,
        createdAt: toIso(raw.createdAt),
        updatedAt: toIso(raw.updatedAt),
      });

      projects.push({
        ownerId,
        id: d.id,
        data: {
          ...normalized,
          banner: stripImages(normalized.banner),
          avatar: stripImages(normalized.avatar),
          thumbnail: stripImages(normalized.thumbnail),
          thumbnailB: stripImages(normalized.thumbnailB),
        },
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'projects');
  }

  if (isPrimaryAdmin) {
    try {
      const admSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
      admSnap.forEach((d) => {
        const raw = d.data();
        admins.push({
          uid: d.id,
          email: typeof raw.email === 'string' ? raw.email : '',
          role: raw.role === 'primary_admin' ? 'primary_admin' : 'admin',
          createdAt: toIso(raw.createdAt),
          updatedAt: toIso(raw.updatedAt),
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admins');
    }
  }

  try {
    const userSnap = await getDocs(query(collection(db, 'users'), limit(200)));
    userSnap.forEach((d) => {
      const raw = d.data();
      users.push({
        uid: d.id,
        email: typeof raw.email === 'string' ? raw.email : '',
        displayName: typeof raw.displayName === 'string' ? raw.displayName : '',
        photoURL: typeof raw.photoURL === 'string' ? raw.photoURL : null,
        phone: typeof raw.phone === 'string' ? raw.phone : '',
        brandName: typeof raw.brandName === 'string' ? raw.brandName : '',
        city: typeof raw.city === 'string' ? raw.city : '',
        bio: typeof raw.bio === 'string' ? raw.bio : '',
        customLogo: sanitizeLogoUrl(raw.customLogo),
        loginCount: typeof raw.loginCount === 'number' && raw.loginCount >= 1 ? raw.loginCount : 1,
        lastLoginAt: toIso(raw.lastLoginAt),
        createdAt: toIso(raw.createdAt),
        updatedAt: toIso(raw.updatedAt),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  return {
    app: 'KanalKit - Easy Youtuber Studio',
    version: 1,
    exportedAt: new Date().toISOString(),
    exportedBy: {
      uid: user.uid,
      email: user.email || '',
    },
    counts: {
      projects: projects.length,
      admins: admins.length,
      users: users.length,
    },
    projects,
    admins,
    users,
  };
}

export function downloadBackupFile(backup: KanalKitBackupFile): string {
  const stamp = backup.exportedAt.slice(0, 16).replace('T', '-').replace(':', '');
  const filename = `kanalkit-backup-${stamp}.json`;
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export async function parseBackupFile(file: File): Promise<KanalKitBackupFile> {
  if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
    throw new Error('Pilih file backup berformat .json hasil ekspor KanalKit.');
  }
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('File JSON tidak valid atau rusak.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Struktur file backup tidak dikenali.');
  }

  const obj = parsed as Partial<KanalKitBackupFile>;
  if (obj.version !== 1 || !Array.isArray(obj.projects)) {
    throw new Error('Versi atau format file backup tidak sesuai dengan KanalKit.');
  }

  const validProjects: BackupProjectEntry[] = [];
  for (const entry of obj.projects) {
    if (
      !entry ||
      typeof entry !== 'object' ||
      typeof entry.ownerId !== 'string' ||
      typeof entry.id !== 'string' ||
      !ID_PATTERN.test(entry.ownerId) ||
      !ID_PATTERN.test(entry.id) ||
      !entry.data ||
      typeof entry.data !== 'object'
    ) {
      continue;
    }
    validProjects.push(entry);
  }

  const validAdmins: AdminRecord[] = Array.isArray(obj.admins)
    ? obj.admins.filter(
        (a): a is AdminRecord =>
          Boolean(a) &&
          typeof a.uid === 'string' &&
          ID_PATTERN.test(a.uid) &&
          typeof a.email === 'string' &&
          a.email.includes('@')
      )
    : [];

  const validUsers: UserProfileRecord[] = Array.isArray(obj.users)
    ? obj.users.filter(
        (u): u is UserProfileRecord =>
          Boolean(u) &&
          typeof u.uid === 'string' &&
          ID_PATTERN.test(u.uid) &&
          typeof u.email === 'string' &&
          u.email.includes('@')
      )
    : [];

  return {
    app: 'KanalKit - Easy Youtuber Studio',
    version: 1,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    exportedBy:
      obj.exportedBy && typeof obj.exportedBy.email === 'string'
        ? { uid: String(obj.exportedBy.uid || ''), email: obj.exportedBy.email }
        : { uid: '', email: '-' },
    counts: {
      projects: validProjects.length,
      admins: validAdmins.length,
      users: validUsers.length,
    },
    projects: validProjects,
    admins: validAdmins,
    users: validUsers,
  };
}

export async function restoreBackupData(
  backup: KanalKitBackupFile,
  isPrimaryAdmin: boolean
): Promise<{ restoredProjects: number; restoredAdmins: number; restoredUsers: number }> {
  let restoredProjects = 0;
  let restoredAdmins = 0;
  let restoredUsers = 0;

  for (const entry of backup.projects) {
    const normalized = normalizeProject({
      ...entry.data,
      id: entry.id,
    });
    const docPath = `users/${entry.ownerId}/projects/${entry.id}`;
    const payload = {
      id: entry.id,
      ownerId: entry.ownerId,
      title: clip(normalized.title || normalized.channelName || 'Channel Baru', 120) || 'Channel Baru',
      niche: clip(normalized.niche, 300),
      audience: clip(normalized.audience, 300),
      channelName: clip(normalized.channelName, 120),
      handle: clip(normalized.handle, 80),
      tone: clip(normalized.tone, 200),
      schedule: clip(normalized.schedule, 200),
      valueProp: clip(normalized.valueProp, 600),
      topicIdea: clip(normalized.topicIdea, 400),
      selectedVideoTitle: clip(normalized.selectedVideoTitle, 240),
      nameIdeas: Array.isArray(normalized.nameIdeas) ? normalized.nameIdeas.slice(0, 12) : [],
      description: normalized.description ?? null,
      keywordResearch: normalized.keywordResearch ?? null,
      trends: normalized.trends ?? null,
      script: normalized.script ?? null,
      visualDirection: normalized.visualDirection ?? null,
      banner: stripImages(normalized.banner),
      avatar: stripImages(normalized.avatar),
      thumbnail: stripImages(normalized.thumbnail),
      thumbnailB: stripImages(normalized.thumbnailB),
      thumbnailAbEnabled: Boolean(normalized.thumbnailAbEnabled),
      contentCalendar: Array.isArray(normalized.contentCalendar)
        ? normalized.contentCalendar.slice(0, 30)
        : [],
      cloudSyncOptions: {
        includeCalendar: normalized.cloudSyncOptions?.includeCalendar !== false,
        includeBackgrounds: normalized.cloudSyncOptions?.includeBackgrounds !== false,
      },
      launchChecklist: Array.isArray(normalized.launchChecklist)
        ? normalized.launchChecklist.slice(0, 40)
        : [],
    };

    try {
      const ref = doc(db, docPath);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const { id: _id, ownerId: _ownerId, ...mutableFields } = payload;
        await updateDoc(ref, {
          ...mutableFields,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      restoredProjects += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  }

  if (isPrimaryAdmin && backup.admins.length > 0) {
    for (const adm of backup.admins) {
      const cleanEmail = clip(adm.email, 160).toLowerCase();
      if (!ID_PATTERN.test(adm.uid) || !cleanEmail.includes('@')) continue;
      const docPath = `admins/${adm.uid}`;
      try {
        const ref = doc(db, docPath);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            email: cleanEmail,
            role: adm.role === 'primary_admin' ? 'primary_admin' : 'admin',
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            uid: adm.uid,
            email: cleanEmail,
            role: adm.role === 'primary_admin' ? 'primary_admin' : 'admin',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        restoredAdmins += 1;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      }
    }
  }

  if (isPrimaryAdmin && Array.isArray(backup.users) && backup.users.length > 0) {
    for (const usr of backup.users) {
      const cleanEmail = clip(usr.email, 160).toLowerCase();
      if (!ID_PATTERN.test(usr.uid) || !cleanEmail.includes('@')) continue;
      const cleanName = clip(usr.displayName, 120);
      const cleanPhone = clip(usr.phone, 32);
      const cleanBrand = clip(usr.brandName, 80);
      const cleanCity = clip(usr.city, 80);
      const cleanBio = clip(usr.bio, 240);
      const cleanCustomLogo = sanitizeLogoUrl(usr.customLogo);
      const rawPhoto = typeof usr.photoURL === 'string' ? usr.photoURL.trim() : '';
      const cleanPhoto = rawPhoto && rawPhoto.length <= 500 ? rawPhoto : null;
      const cleanCount =
        typeof usr.loginCount === 'number' && Number.isFinite(usr.loginCount) && usr.loginCount >= 1
          ? Math.min(1000000, Math.floor(usr.loginCount))
          : 1;
      const docPath = `users/${usr.uid}`;
      try {
        const ref = doc(db, docPath);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const existingCount =
            typeof snap.data().loginCount === 'number' ? snap.data().loginCount : 1;
          await updateDoc(ref, {
            email: cleanEmail,
            displayName: cleanName,
            photoURL: cleanPhoto,
            phone: cleanPhone,
            brandName: cleanBrand,
            city: cleanCity,
            bio: cleanBio,
            customLogo: cleanCustomLogo,
            loginCount: Math.max(existingCount, cleanCount),
            lastLoginAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            uid: usr.uid,
            email: cleanEmail,
            displayName: cleanName,
            photoURL: cleanPhoto,
            phone: cleanPhone,
            brandName: cleanBrand,
            city: cleanCity,
            bio: cleanBio,
            customLogo: cleanCustomLogo,
            loginCount: cleanCount,
            lastLoginAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        restoredUsers += 1;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      }
    }
  }

  return { restoredProjects, restoredAdmins, restoredUsers };
}
