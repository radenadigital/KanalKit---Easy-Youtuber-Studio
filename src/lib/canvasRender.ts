import type {
  AvatarConfig,
  AvatarSymbol,
  BannerConfig,
  StudioFont,
  ThumbnailConfig,
} from '../types';

export const STUDIO_FONTS: Array<{ id: StudioFont; label: string; weight: number }> = [
  { id: 'Bricolage Grotesque', label: 'Bricolage (Modern)', weight: 700 },
  { id: 'Anton', label: 'Anton (Impact)', weight: 400 },
  { id: 'Bebas Neue', label: 'Bebas Neue (Tegas)', weight: 400 },
  { id: 'Montserrat', label: 'Montserrat (Geometris)', weight: 800 },
  { id: 'Space Grotesk', label: 'Space Grotesk (Tech)', weight: 700 },
  { id: 'Plus Jakarta Sans', label: 'Jakarta Sans (Bersih)', weight: 800 },
];

function getFontSpec(font: StudioFont | undefined, size: number, defaultWeight = 700): string {
  const chosen = STUDIO_FONTS.find((f) => f.id === font);
  const family = chosen ? chosen.id : 'Bricolage Grotesque';
  const weight = chosen ? chosen.weight : defaultWeight;
  return `${weight} ${Math.round(size)}px "${family}", sans-serif`;
}

function clampScale(scale: number | undefined): number {
  if (typeof scale !== 'number' || Number.isNaN(scale)) return 1;
  return Math.max(0.7, Math.min(1.35, scale));
}

export interface PalettePreset {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'spidy-gold',
    name: 'Spidy & Gold',
    primaryColor: '#5C060B',
    secondaryColor: '#9E1119',
    accentColor: '#F5C43D',
    textColor: '#FFFFFF',
  },
  {
    id: 'broadcast',
    name: 'Studio Red',
    primaryColor: '#111318',
    secondaryColor: '#1F2430',
    accentColor: '#B91C1C',
    textColor: '#FFFFFF',
  },
  {
    id: 'solar',
    name: 'Solar Contrast',
    primaryColor: '#0F172A',
    secondaryColor: '#1E293B',
    accentColor: '#F5B700',
    textColor: '#FFFFFF',
  },
  {
    id: 'forest',
    name: 'Editorial Green',
    primaryColor: '#0E241C',
    secondaryColor: '#193D30',
    accentColor: '#34D399',
    textColor: '#FFFFFF',
  },
  {
    id: 'cobalt',
    name: 'Cobalt Tech',
    primaryColor: '#0B1224',
    secondaryColor: '#172554',
    accentColor: '#38BDF8',
    textColor: '#FFFFFF',
  },
  {
    id: 'paper',
    name: 'Clean Paper',
    primaryColor: '#F6F5F0',
    secondaryColor: '#E8E5DC',
    accentColor: '#D92B2B',
    textColor: '#111110',
  },
  {
    id: 'terracotta',
    name: 'Warm Studio',
    primaryColor: '#1F1714',
    secondaryColor: '#362621',
    accentColor: '#FB923C',
    textColor: '#FFFFFF',
  },
];

const imageCache = new Map<string, HTMLImageElement>();

export function loadImageCached(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const existing = imageCache.get(src);
  if (existing && existing.complete) return Promise.resolve(existing);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(17, 17, 16, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function isLightColor(hex: string): boolean {
  const cleaned = hex.replace('#', '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return false;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const remaining = words.slice(usedWords).join(' ');
  if (remaining) lines.push(remaining);
  return lines.slice(0, maxLines);
}

function drawSymbolPath(
  ctx: CanvasRenderingContext2D,
  symbol: AvatarSymbol,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const s = size / 2;

  switch (symbol) {
    case 'play': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, -s * 0.65);
      ctx.lineTo(s * 0.72, 0);
      ctx.lineTo(-s * 0.45, s * 0.65);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'bolt': {
      ctx.beginPath();
      ctx.moveTo(s * 0.15, -s * 0.85);
      ctx.lineTo(-s * 0.55, s * 0.08);
      ctx.lineTo(0, s * 0.08);
      ctx.lineTo(-s * 0.15, s * 0.85);
      ctx.lineTo(s * 0.55, -s * 0.08);
      ctx.lineTo(0, -s * 0.08);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'spark': {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? s * 0.85 : s * 0.28;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'camera': {
      ctx.lineWidth = Math.max(4, size * 0.1);
      roundRect(ctx, -s * 0.75, -s * 0.42, s * 1.5, s * 0.96, s * 0.18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, s * 0.06, s * 0.27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillRect(-s * 0.3, -s * 0.62, s * 0.6, s * 0.2);
      break;
    }
    case 'mic': {
      roundRect(ctx, -s * 0.28, -s * 0.75, s * 0.56, s * 0.95, s * 0.28);
      ctx.fill();
      ctx.lineWidth = Math.max(4, size * 0.1);
      ctx.beginPath();
      ctx.arc(0, s * 0.02, s * 0.52, 0, Math.PI, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, s * 0.54);
      ctx.lineTo(0, s * 0.82);
      ctx.moveTo(-s * 0.3, s * 0.82);
      ctx.lineTo(s * 0.3, s * 0.82);
      ctx.stroke();
      break;
    }
    case 'book': {
      ctx.lineWidth = Math.max(4, size * 0.09);
      roundRect(ctx, -s * 0.75, -s * 0.55, s * 0.72, s * 1.1, s * 0.08);
      ctx.stroke();
      roundRect(ctx, s * 0.03, -s * 0.55, s * 0.72, s * 1.1, s * 0.08);
      ctx.stroke();
      break;
    }
    case 'chart': {
      ctx.fillRect(-s * 0.68, s * 0.05, s * 0.34, s * 0.65);
      ctx.fillRect(-s * 0.17, -s * 0.3, s * 0.34, s * 1.0);
      ctx.fillRect(s * 0.34, -s * 0.7, s * 0.34, s * 1.4);
      break;
    }
    case 'code': {
      ctx.lineWidth = Math.max(5, size * 0.11);
      ctx.beginPath();
      ctx.moveTo(-s * 0.28, -s * 0.45);
      ctx.lineTo(-s * 0.72, 0);
      ctx.lineTo(-s * 0.28, s * 0.45);
      ctx.moveTo(s * 0.28, -s * 0.45);
      ctx.lineTo(s * 0.72, 0);
      ctx.lineTo(s * 0.28, s * 0.45);
      ctx.stroke();
      break;
    }
    case 'flame': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.quadraticCurveTo(s * 0.85, -s * 0.05, s * 0.45, s * 0.55);
      ctx.quadraticCurveTo(0, s * 0.95, -s * 0.45, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.85, -s * 0.05, 0, -s * 0.85);
      ctx.fill();
      break;
    }
    case 'compass': {
      ctx.lineWidth = Math.max(4, size * 0.1);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.36, -s * 0.36);
      ctx.lineTo(s * 0.08, s * 0.08);
      ctx.lineTo(-s * 0.36, s * 0.36);
      ctx.lineTo(-s * 0.08, -s * 0.08);
      ctx.closePath();
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

// ==========================================
// 1. BANNER RENDERER (2560 x 1440 px)
// ==========================================
export async function renderBanner(
  canvas: HTMLCanvasElement,
  config: BannerConfig,
  includeSafeZoneOverlay: boolean
) {
  const W = 2560;
  const H = 1440;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, config.primaryColor);
  grad.addColorStop(1, config.secondaryColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Background image if provided
  const bgImg = await loadImageCached(config.bgImage);
  if (bgImg) {
    drawCoverImage(ctx, bgImg, 0, 0, W, H);
    ctx.fillStyle = hexToRgba(config.primaryColor, config.bgDim);
    ctx.fillRect(0, 0, W, H);
  } else {
    // Style decorations
    if (config.style === 'gradient-grid') {
      ctx.strokeStyle = hexToRgba(config.textColor, 0.055);
      ctx.lineWidth = 2;
      for (let x = 0; x <= W; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 80) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      const glow = ctx.createRadialGradient(W * 0.82, H * 0.5, 40, W * 0.82, H * 0.5, 760);
      glow.addColorStop(0, hexToRgba(config.accentColor, 0.42));
      glow.addColorStop(1, hexToRgba(config.accentColor, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    } else if (config.style === 'spotlight') {
      const glow = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1050);
      glow.addColorStop(0, hexToRgba(config.accentColor, 0.34));
      glow.addColorStop(0.55, hexToRgba(config.secondaryColor, 0.1));
      glow.addColorStop(1, hexToRgba('#000000', 0.35));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
    } else if (config.style === 'diagonal-bands') {
      ctx.save();
      ctx.fillStyle = hexToRgba(config.accentColor, 0.22);
      ctx.beginPath();
      ctx.moveTo(W * 0.72, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, H);
      ctx.lineTo(W * 0.56, H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = hexToRgba(config.textColor, 0.05);
      ctx.beginPath();
      ctx.moveTo(W * 0.08, 0);
      ctx.lineTo(W * 0.18, 0);
      ctx.lineTo(W * 0.02, H);
      ctx.lineTo(-W * 0.08, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (config.style === 'wave-mesh') {
      ctx.fillStyle = hexToRgba(config.accentColor, 0.28);
      ctx.beginPath();
      ctx.arc(W * 0.15, H * 0.85, 520, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hexToRgba(config.accentColor, 0.18);
      ctx.beginPath();
      ctx.arc(W * 0.86, H * 0.18, 480, 0, Math.PI * 2);
      ctx.fill();
    } else if (config.style === 'minimal-studio') {
      ctx.fillStyle = config.accentColor;
      ctx.fillRect(0, 508, 22, 424);
      ctx.fillRect(W - 22, 508, 22, 424);
      ctx.strokeStyle = hexToRgba(config.textColor, 0.08);
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, W - 96, H - 96);
    }
  }

  // Safe area coordinates (YouTube standard: 1546 x 423 centered)
  const safeX = (W - 1546) / 2; // 507
  const safeY = (H - 423) / 2; // 508.5
  const safeW = 1546;
  const safeH = 423;

  // Typography inside safe zone
  ctx.save();
  const isCenter = config.align === 'center';
  const anchorX = isCenter ? W / 2 : safeX + 76;
  ctx.textAlign = isCenter ? 'center' : 'left';
  ctx.textBaseline = 'middle';

  // Schedule eyebrow
  if (config.schedule.trim()) {
    ctx.font = '600 28px "JetBrains Mono", monospace';
    ctx.fillStyle = config.accentColor;
    ctx.fillText(config.schedule.toUpperCase(), anchorX, safeY + 86);
  }

  // Main channel name
  const titleText = (config.channelName || 'NAMA CHANNEL').trim().toUpperCase();
  const titleScale = clampScale(config.textScale);
  let fontSize = Math.round(128 * titleScale);
  ctx.font = getFontSpec(config.fontFamily, fontSize, 700);
  const maxTitleWidth = isCenter ? safeW - 120 : safeW - 420;
  while (ctx.measureText(titleText).width > maxTitleWidth && fontSize > 52) {
    fontSize -= 4;
    ctx.font = getFontSpec(config.fontFamily, fontSize, 700);
  }
  ctx.fillStyle = config.textColor;
  ctx.fillText(titleText, anchorX, safeY + 198);

  // Tagline
  if (config.tagline.trim()) {
    ctx.font = '500 38px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = hexToRgba(config.textColor, 0.82);
    const maxTagW = isCenter ? safeW - 180 : safeW - 440;
    const tagLines = wrapLines(ctx, config.tagline, maxTagW, 1);
    if (tagLines[0]) {
      ctx.fillText(tagLines[0], anchorX, safeY + 294);
    }
  }

  // Accent underline bar
  const barW = 120;
  const barX = isCenter ? W / 2 - barW / 2 : safeX + 76;
  ctx.fillStyle = config.accentColor;
  roundRect(ctx, barX, safeY + 344, barW, 8, 4);
  ctx.fill();

  // Optional right CTA label in left-align mode
  if (!isCenter && config.ctaLabel.trim()) {
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    const label = config.ctaLabel.toUpperCase();
    const tw = ctx.measureText(label).width;
    const bw = tw + 68;
    const bh = 68;
    const bx = safeX + safeW - bw - 56;
    const by = safeY + safeH / 2 - bh / 2;
    ctx.fillStyle = config.accentColor;
    roundRect(ctx, bx, by, bw, bh, 10);
    ctx.fill();
    ctx.fillStyle = isLightColor(config.accentColor) ? '#111110' : '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(label, bx + bw / 2, by + bh / 2 + 1);
  }
  ctx.restore();

  // Optional Safe Zone Guide (only for preview, never on exported file)
  if (includeSafeZoneOverlay) {
    ctx.save();
    // Desktop band (2560 x 423)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(2, safeY, W - 4, safeH);

    // Safe all-device box (1546 x 423)
    ctx.strokeStyle = '#D92B2B';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(safeX, safeY, safeW, safeH);

    ctx.setLineDash([]);
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillStyle = '#D92B2B';
    ctx.fillText('AREA AMAN HP & DESKTOP (1546 x 423)', safeX + 18, safeY - 18);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('AREA TV (2560 x 1440)', 36, 48);
    ctx.restore();
  }
}

// ==========================================
// 2. AVATAR RENDERER (800 x 800 px)
// ==========================================
export async function renderAvatar(canvas: HTMLCanvasElement, config: AvatarConfig) {
  const S = 800;
  if (canvas.width !== S) canvas.width = S;
  if (canvas.height !== S) canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base background
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, config.primaryColor);
  grad.addColorStop(1, config.secondaryColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  const bgImg = await loadImageCached(config.bgImage);
  if (bgImg) {
    drawCoverImage(ctx, bgImg, 0, 0, S, S);
  } else {
    if (config.style === 'split') {
      ctx.fillStyle = config.accentColor;
      ctx.beginPath();
      ctx.moveTo(S * 0.56, 0);
      ctx.lineTo(S, 0);
      ctx.lineTo(S, S);
      ctx.lineTo(S * 0.34, S);
      ctx.closePath();
      ctx.fill();
    } else if (config.style === 'emblem') {
      ctx.fillStyle = hexToRgba(config.accentColor, 0.22);
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, 270, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = config.accentColor;
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, 200, 0, Math.PI * 2);
      ctx.fill();
    } else if (config.style === 'monogram') {
      const glow = ctx.createRadialGradient(S / 2, S * 0.25, 30, S / 2, S / 2, 460);
      glow.addColorStop(0, hexToRgba(config.accentColor, 0.32));
      glow.addColorStop(1, hexToRgba(config.accentColor, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, S, S);
    }

    // Center mark
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const initials = (config.initials || 'YT').trim().slice(0, 3).toUpperCase();
    const avatarScale = clampScale(config.textScale);
    if (config.style === 'emblem') {
      const emblemTextColor = isLightColor(config.accentColor) ? '#111110' : '#FFFFFF';
      if (config.showSymbol) {
        drawSymbolPath(ctx, config.symbol, S / 2, S / 2 - 42, 118, emblemTextColor);
        ctx.font = getFontSpec(config.fontFamily, 84 * avatarScale, 700);
        ctx.fillStyle = emblemTextColor;
        ctx.fillText(initials, S / 2, S / 2 + 86);
      } else {
        ctx.font = getFontSpec(config.fontFamily, 185 * avatarScale, 700);
        ctx.fillStyle = emblemTextColor;
        ctx.fillText(initials, S / 2, S / 2 + 8);
      }
    } else if (config.showSymbol) {
      drawSymbolPath(ctx, config.symbol, S / 2, S / 2 - 120, 92, config.accentColor);
      ctx.font = getFontSpec(config.fontFamily, 220 * avatarScale, 700);
      ctx.fillStyle = config.textColor;
      ctx.fillText(initials, S / 2, S / 2 + 56);
    } else {
      ctx.font = getFontSpec(config.fontFamily, 290 * avatarScale, 700);
      ctx.fillStyle = config.textColor;
      ctx.fillText(initials, S / 2, S / 2 + 12);
    }
    ctx.restore();
  }

  // Outer ring frame
  if (config.ringWidth > 0) {
    ctx.save();
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = config.ringWidth * 2;
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, S / 2 - config.ringWidth, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

// ==========================================
// 3. THUMBNAIL RENDERER (1280 x 720 px)
// ==========================================
export async function renderThumbnail(canvas: HTMLCanvasElement, config: ThumbnailConfig) {
  const W = 1280;
  const H = 720;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, config.primaryColor);
  grad.addColorStop(1, config.secondaryColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Background photo
  const bgImg = await loadImageCached(config.bgImage);
  if (bgImg) {
    drawCoverImage(ctx, bgImg, 0, 0, W, H);
    const scrim = ctx.createLinearGradient(0, 0, W, 0);
    scrim.addColorStop(0, hexToRgba(config.primaryColor, Math.min(0.95, config.bgDim + 0.3)));
    scrim.addColorStop(0.65, hexToRgba(config.primaryColor, config.bgDim));
    scrim.addColorStop(1, hexToRgba(config.primaryColor, Math.max(0.15, config.bgDim - 0.15)));
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  } else {
    // Layout artwork accents
    if (config.layout === 'diagonal') {
      ctx.fillStyle = config.accentColor;
      ctx.beginPath();
      ctx.moveTo(W * 0.68, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, H);
      ctx.lineTo(W * 0.52, H);
      ctx.closePath();
      ctx.fill();
    } else if (config.layout === 'split') {
      ctx.fillStyle = hexToRgba(config.accentColor, 0.92);
      ctx.fillRect(W * 0.62, 0, W * 0.38, H);
      ctx.fillStyle = hexToRgba('#000000', 0.1);
      ctx.fillRect(W * 0.62 - 6, 0, 6, H);
    } else if (config.layout === 'impact') {
      const glow = ctx.createRadialGradient(W * 0.78, H * 0.48, 30, W * 0.78, H * 0.48, 520);
      glow.addColorStop(0, hexToRgba(config.accentColor, 0.45));
      glow.addColorStop(1, hexToRgba(config.accentColor, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      // Subtle grid lines
      ctx.strokeStyle = hexToRgba(config.textColor, 0.05);
      ctx.lineWidth = 2;
      for (let x = 0; x <= W; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
    } else if (config.layout === 'editorial') {
      ctx.fillStyle = config.accentColor;
      ctx.fillRect(0, H - 18, W, 18);
      ctx.strokeStyle = hexToRgba(config.textColor, 0.12);
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 42, W - 84, H - 96);
    }
  }

  // Optional subject image on the right side
  const subjectImg = await loadImageCached(config.subjectImage);
  if (subjectImg) {
    ctx.save();
    roundRect(ctx, W * 0.61, 70, W * 0.34, H - 140, 26);
    ctx.clip();
    drawCoverImage(ctx, subjectImg, W * 0.61, 70, W * 0.34, H - 140);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = 8;
    roundRect(ctx, W * 0.61, 70, W * 0.34, H - 140, 26);
    ctx.stroke();
    ctx.restore();
  } else if (config.layout === 'split' || config.layout === 'diagonal') {
    // Crisp visual anchor shape when no subject photo uploaded
    ctx.save();
    ctx.translate(W * 0.81, H * 0.5);
    ctx.fillStyle = isLightColor(config.accentColor)
      ? 'rgba(17, 17, 16, 0.12)'
      : 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.fill();
    const iconColor = isLightColor(config.accentColor) ? '#111110' : '#FFFFFF';
    drawSymbolPath(ctx, 'play', 8, 0, 132, iconColor);
    ctx.restore();
  }

  // Top badge (e.g. 2026 / PEMULA)
  if (config.badge.trim()) {
    const label = config.badge.trim().toUpperCase();
    ctx.save();
    ctx.font = '700 30px "JetBrains Mono", monospace';
    const tw = ctx.measureText(label).width;
    const bx = 72;
    const by = 72;
    const bw = tw + 46;
    const bh = 58;
    ctx.fillStyle = config.accentColor;
    roundRect(ctx, bx, by, bw, bh, 8);
    ctx.fill();
    ctx.fillStyle = isLightColor(config.accentColor) ? '#111110' : '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + 23, by + bh / 2 + 1);
    ctx.restore();
  }

  // Big CTR Headline
  ctx.save();
  const maxTextW = config.layout === 'editorial' && !subjectImg ? W - 150 : W * 0.56;
  const headline = (config.headline || 'MULAI DARI NOL').trim().toUpperCase();
  const thumbScale = clampScale(config.textScale);
  const baseSize = config.layout === 'editorial' ? 112 : 106;
  const fontSize = Math.round(baseSize * thumbScale);
  ctx.font = getFontSpec(config.fontFamily, fontSize, 700);
  const lines = wrapLines(ctx, headline, maxTextW, 3);
  const lineHeight = fontSize * 1.04;
  const startY = config.badge.trim() ? 220 : 185;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  lines.forEach((line, idx) => {
    const ly = startY + idx * lineHeight;
    // Highlight last line with accent bar
    const isHighlight = idx === lines.length - 1 && lines.length > 1;
    if (isHighlight) {
      const lw = ctx.measureText(line).width;
      ctx.fillStyle = config.accentColor;
      roundRect(ctx, 62, ly - 4, lw + 28, fontSize + 10, 10);
      ctx.fill();
      ctx.fillStyle = isLightColor(config.accentColor) ? '#111110' : '#FFFFFF';
      ctx.fillText(line, 76, ly + 2);
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = config.textColor;
      ctx.fillText(line, 72, ly);
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
  });

  // Subline below headline
  if (config.subline.trim()) {
    const subY = startY + lines.length * lineHeight + 36;
    ctx.font = '600 40px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = hexToRgba(config.textColor, 0.9);
    const subLines = wrapLines(ctx, config.subline, maxTextW, 2);
    subLines.forEach((s, i) => {
      ctx.fillText(s, 72, subY + i * 50);
    });
  }
  ctx.restore();

  // Optional directional CTR arrow
  if (config.showArrow && (config.layout === 'impact' || config.layout === 'editorial') && !subjectImg) {
    ctx.save();
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(860, 500);
    ctx.quadraticCurveTo(960, 420, 1040, 310);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(985, 310);
    ctx.lineTo(1045, 305);
    ctx.lineTo(1038, 368);
    ctx.stroke();
    ctx.restore();
  }

  // Optional bold border frame
  if (config.showFrame) {
    ctx.save();
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, W - 22, H - 22);
    ctx.restore();
  }
}

export function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
