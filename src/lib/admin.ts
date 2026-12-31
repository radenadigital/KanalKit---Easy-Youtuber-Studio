import type { User } from 'firebase/auth';
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import type { AdminProjectItem, AdminRecord } from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

export const PRIMARY_ADMIN_EMAIL = 'radena.digital@gmail.com';
const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function isPrimaryAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
}

export async function checkIsAdmin(user: User | null): Promise<{
  isAdmin: boolean;
  isPrimary: boolean;
}> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, isPrimary: false };
  }
  if (isPrimaryAdminUser(user)) {
    return { isAdmin: true, isPrimary: true };
  }
  const docPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, docPath));
    return { isAdmin: snap.exists(), isPrimary: false };
  } catch {
    return { isAdmin: false, isPrimary: false };
  }
}

export async function ensurePrimaryAdminRecord(user: User): Promise<void> {
  if (!isPrimaryAdminUser(user)) return;
  const docPath = `admins/${user.uid}`;
  try {
    const ref = doc(db, docPath);
    const snap = await getDoc(ref);
    if (snap.exists()) return;
    await setDoc(ref, {
      uid: user.uid,
      email: PRIMARY_ADMIN_EMAIL,
      role: 'primary_admin',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function listAdminRecords(): Promise<AdminRecord[]> {
  const colPath = 'admins';
  try {
    const q = query(collection(db, colPath), limit(30));
    const snap = await getDocs(q);
    const items: AdminRecord[] = [];
    snap.forEach((d) => {
      const data = d.data();
      items.push({
        uid: d.id,
        email: typeof data.email === 'string' ? data.email : '',
        role: data.role === 'primary_admin' ? 'primary_admin' : 'admin',
        createdAt: timestampToIso(data.createdAt),
        updatedAt: timestampToIso(data.updatedAt),
      });
    });
    return items.sort((a, b) => (a.role === 'primary_admin' ? -1 : b.role === 'primary_admin' ? 1 : a.email.localeCompare(b.email)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function addAdminRecord(uid: string, email: string): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (!ID_PATTERN.test(cleanUid)) {
    throw new Error('UID admin tidak valid (gunakan huruf, angka, garis bawah, atau strip).');
  }
  if (!cleanEmail || !cleanEmail.includes('@') || cleanEmail.length > 160) {
    throw new Error('Masukkan alamat email yang valid.');
  }
  const docPath = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, docPath), {
      uid: cleanUid,
      email: cleanEmail,
      role: cleanEmail === PRIMARY_ADMIN_EMAIL ? 'primary_admin' : 'admin',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function removeAdminRecord(uid: string): Promise<void> {
  const cleanUid = uid.trim();
  if (!ID_PATTERN.test(cleanUid)) {
    throw new Error('UID admin tidak valid.');
  }
  const docPath = `admins/${cleanUid}`;
  try {
    await deleteDoc(doc(db, docPath));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function listAllProjectsForAdmin(): Promise<AdminProjectItem[]> {
  const colPath = 'projects';
  try {
    const q = query(collectionGroup(db, colPath), limit(50));
    const snap = await getDocs(q);
    const items: AdminProjectItem[] = [];
    snap.forEach((d) => {
      const data = d.data();
      items.push({
        id: d.id,
        ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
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
