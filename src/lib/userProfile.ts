import type { UserProfileDetails } from '../types';

export const DEFAULT_HEADER_LOGO = '/assets/radena-digital-logo.png';
export const DEFAULT_HEADER_TITLE = 'KanalKit - Easy Youtuber Studio';
export const MAX_CUSTOM_LOGO_LENGTH = 200_000;

const PROFILE_STORAGE_KEY = 'kanalkit_user_profile_v1';
const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

export const EMPTY_USER_PROFILE_DETAILS: UserProfileDetails = {
  displayName: '',
  phone: '',
  brandName: '',
  city: '',
  bio: '',
  customLogo: null,
};

export function sanitizeLogoUrl(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed) return null;

  if (SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed.length <= MAX_CUSTOM_LOGO_LENGTH ? trimmed : null;
  }

  if (trimmed.length <= 500 && trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:') {
        return trimmed;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function normalizeUserProfileDetails(
  input?: Partial<UserProfileDetails> | null
): UserProfileDetails {
  if (!input) return { ...EMPTY_USER_PROFILE_DETAILS };
  return {
    displayName: typeof input.displayName === 'string' ? input.displayName.trim().slice(0, 120) : '',
    phone: typeof input.phone === 'string' ? input.phone.trim().slice(0, 32) : '',
    brandName: typeof input.brandName === 'string' ? input.brandName.trim().slice(0, 80) : '',
    city: typeof input.city === 'string' ? input.city.trim().slice(0, 80) : '',
    bio: typeof input.bio === 'string' ? input.bio.trim().slice(0, 240) : '',
    customLogo: sanitizeLogoUrl(input.customLogo),
  };
}

export function loadLocalUserProfile(): UserProfileDetails {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { ...EMPTY_USER_PROFILE_DETAILS };
    const parsed = JSON.parse(raw) as Partial<UserProfileDetails>;
    return normalizeUserProfileDetails(parsed);
  } catch {
    return { ...EMPTY_USER_PROFILE_DETAILS };
  }
}

export function saveLocalUserProfile(details: UserProfileDetails): void {
  try {
    const safe = normalizeUserProfileDetails(details);
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(safe));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function hasProfileDetails(details: UserProfileDetails): boolean {
  return Boolean(
    details.displayName.trim() ||
      details.phone.trim() ||
      details.brandName.trim() ||
      details.city.trim() ||
      details.bio.trim() ||
      details.customLogo
  );
}

/**
 * Resize and compress uploaded logo image so it stays crisp on the header
 * while fitting comfortably inside localStorage and Firestore document bounds.
 */
export async function compressLogoImage(file: File): Promise<string> {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Format logo harus PNG, JPG, atau WebP.');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('Ukuran file logo maksimal 6 MB.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Gambar logo tidak dapat diproses.'));
    el.src = dataUrl;
  });

  const maxW = 420;
  const maxH = 140;
  const scale = Math.min(1, maxW / img.width, maxH / img.height);
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar.');
  }
  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Preserve PNG transparency first when compact
  if (file.type === 'image/png') {
    const pngUrl = canvas.toDataURL('image/png');
    if (pngUrl.length <= MAX_CUSTOM_LOGO_LENGTH) {
      return pngUrl;
    }
  }

  // Fallback to WebP (keeps alpha channel while staying compact)
  for (const quality of [0.88, 0.76, 0.62, 0.48]) {
    const webpUrl = canvas.toDataURL('image/webp', quality);
    if (webpUrl.startsWith('data:image/webp;') && webpUrl.length <= MAX_CUSTOM_LOGO_LENGTH) {
      return webpUrl;
    }
  }

  // Final fallback to JPEG if WebP encoding isn't supported
  for (const quality of [0.84, 0.7, 0.56]) {
    const jpegCanvas = document.createElement('canvas');
    jpegCanvas.width = targetW;
    jpegCanvas.height = targetH;
    const jCtx = jpegCanvas.getContext('2d');
    if (!jCtx) break;
    jCtx.fillStyle = '#8E0E14';
    jCtx.fillRect(0, 0, targetW, targetH);
    jCtx.drawImage(img, 0, 0, targetW, targetH);
    const jpegUrl = jpegCanvas.toDataURL('image/jpeg', quality);
    if (jpegUrl.length <= MAX_CUSTOM_LOGO_LENGTH) {
      return jpegUrl;
    }
  }

  throw new Error('Gambar logo terlalu kompleks. Coba gunakan logo yang lebih sederhana atau resolusi lebih kecil.');
}
