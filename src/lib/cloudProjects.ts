import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { ChannelProject, CloudProjectSummary } from '../types';
import {
  renderBackgroundRecipeToDataUrl,
  sanitizeBackgroundRecipe,
} from './backgroundStudio';
import { db, handleFirestoreError, OperationType } from './firebase';
import { normalizeProject } from './storage';

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

function clip(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  return ID_PATTERN.test(cleaned) ? cleaned : `ch-${Date.now().toString(36)}`;
}

function stripVisualImages<
  T extends {
    bgImage: string | null;
    subjectImage?: string | null;
    bgRecipe?: ChannelProject['banner']['bgRecipe'];
  },
>(cfg: T, includeBgRecipe: boolean): T {
  const copy = {
    ...cfg,
    bgImage: null,
    bgRecipe: includeBgRecipe ? sanitizeBackgroundRecipe(cfg.bgRecipe) : null,
  };
  if ('subjectImage' in copy) {
    copy.subjectImage = null;
  }
  return copy;
}

function hydrateProjectBackgrounds(project: ChannelProject): ChannelProject {
  const bannerBg =
    !project.banner.bgImage && project.banner.bgRecipe
      ? renderBackgroundRecipeToDataUrl(project.banner.bgRecipe, 1600, 900, 0.78)
      : project.banner.bgImage;
  const thumbBg =
    !project.thumbnail.bgImage && project.thumbnail.bgRecipe
      ? renderBackgroundRecipeToDataUrl(project.thumbnail.bgRecipe, 1280, 720, 0.82)
      : project.thumbnail.bgImage;
  const thumbBBg =
    !project.thumbnailB.bgImage && project.thumbnailB.bgRecipe
      ? renderBackgroundRecipeToDataUrl(project.thumbnailB.bgRecipe, 1280, 720, 0.82)
      : project.thumbnailB.bgImage;

  return {
    ...project,
    banner: { ...project.banner, bgImage: bannerBg },
    thumbnail: { ...project.thumbnail, bgImage: thumbBg },
    thumbnailB: { ...project.thumbnailB, bgImage: thumbBBg },
  };
}

function toCloudPayload(project: ChannelProject, ownerId: string) {
  const id = sanitizeId(project.id);
  const title = clip(project.title || project.channelName || 'Channel Baru', 120) || 'Channel Baru';
  const includeCalendar = project.cloudSyncOptions?.includeCalendar !== false;
  const includeBackgrounds = project.cloudSyncOptions?.includeBackgrounds !== false;

  const calendar = includeCalendar
    ? (Array.isArray(project.contentCalendar) ? project.contentCalendar : [])
        .slice(0, 30)
        .map((item, idx) => ({
          id: sanitizeId(item.id || `cal-${idx + 1}`),
          day: Math.max(1, Math.min(30, Math.round(Number(item.day) || idx + 1))),
          title: clip(item.title, 180) || `Konten Hari ${idx + 1}`,
          format: item.format === 'short' ? 'short' : 'long',
          pillar: clip(item.pillar, 60) || 'Edukasi',
          hookIdea: clip(item.hookIdea, 240),
          status:
            item.status === 'skrip' ||
            item.status === 'rekam' ||
            item.status === 'edit' ||
            item.status === 'tayang'
              ? item.status
              : 'ide',
          notes: clip(item.notes, 240),
        }))
    : [];

  return {
    id,
    ownerId,
    title,
    niche: clip(project.niche, 300),
    audience: clip(project.audience, 300),
    channelName: clip(project.channelName, 120),
    handle: clip(project.handle, 80),
    tone: clip(project.tone, 200),
    schedule: clip(project.schedule, 200),
    valueProp: clip(project.valueProp, 600),
    topicIdea: clip(project.topicIdea, 400),
    selectedVideoTitle: clip(project.selectedVideoTitle, 240),
    nameIdeas: Array.isArray(project.nameIdeas) ? project.nameIdeas.slice(0, 12) : [],
    description: project.description ?? null,
    keywordResearch: project.keywordResearch ?? null,
    trends: project.trends ?? null,
    script: project.script ?? null,
    visualDirection: project.visualDirection ?? null,
    banner: stripVisualImages(project.banner, includeBackgrounds),
    avatar: stripVisualImages(project.avatar, false),
    thumbnail: stripVisualImages(project.thumbnail, includeBackgrounds),
    thumbnailB: stripVisualImages(project.thumbnailB, includeBackgrounds),
    thumbnailAbEnabled: Boolean(project.thumbnailAbEnabled),
    contentCalendar: calendar,
    cloudSyncOptions: {
      includeCalendar,
      includeBackgrounds,
    },
    launchChecklist: Array.isArray(project.launchChecklist)
      ? Array.from(new Set(project.launchChecklist.map((id) => sanitizeId(id)))).slice(0, 40)
      : [],
  };
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function listCloudProjects(uid: string): Promise<CloudProjectSummary[]> {
  const colPath = `users/${uid}/projects`;
  try {
    const q = query(
      collection(db, colPath),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    const items: CloudProjectSummary[] = [];
    snap.forEach((d) => {
      const data = d.data();
      items.push({
        id: d.id,
        title: typeof data.title === 'string' ? data.title : 'Channel Baru',
        channelName: typeof data.channelName === 'string' ? data.channelName : '',
        handle: typeof data.handle === 'string' ? data.handle : '',
        niche: typeof data.niche === 'string' ? data.niche : '',
        updatedAt: timestampToIso(data.updatedAt),
      });
    });
    return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function loadCloudProject(uid: string, projectId: string): Promise<ChannelProject | null> {
  const safeId = sanitizeId(projectId);
  const docPath = `users/${uid}/projects/${safeId}`;
  try {
    const snap = await getDoc(doc(db, docPath));
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<ChannelProject> & {
      createdAt?: unknown;
      updatedAt?: unknown;
    };
    return hydrateProjectBackgrounds(
      normalizeProject({
        ...data,
        id: snap.id,
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function createCloudProject(uid: string, project: ChannelProject): Promise<ChannelProject> {
  const payload = toCloudPayload(project, uid);
  const docPath = `users/${uid}/projects/${payload.id}`;
  try {
    await setDoc(doc(db, docPath), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return normalizeProject({
      ...project,
      id: payload.id,
      title: payload.title,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function saveCloudProject(uid: string, project: ChannelProject): Promise<void> {
  const payload = toCloudPayload(project, uid);
  const docPath = `users/${uid}/projects/${payload.id}`;
  try {
    const ref = doc(db, docPath);
    const { id: _id, ownerId: _ownerId, ...mutableFields } = payload;
    await updateDoc(ref, {
      ...mutableFields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    // If document doesn't exist yet in cloud, fall back to create with server timestamps
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('not-found') || msg.includes('no document to update')) {
      try {
        await setDoc(doc(db, docPath), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return;
      } catch (createErr) {
        handleFirestoreError(createErr, OperationType.CREATE, docPath);
      }
    }
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function renameCloudProject(
  uid: string,
  projectId: string,
  title: string
): Promise<void> {
  const safeId = sanitizeId(projectId);
  const docPath = `users/${uid}/projects/${safeId}`;
  const cleanTitle = clip(title, 120) || 'Channel Baru';
  try {
    await updateDoc(doc(db, docPath), {
      title: cleanTitle,
      channelName: cleanTitle,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteCloudProject(uid: string, projectId: string): Promise<void> {
  const safeId = sanitizeId(projectId);
  const docPath = `users/${uid}/projects/${safeId}`;
  try {
    await deleteDoc(doc(db, docPath));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
