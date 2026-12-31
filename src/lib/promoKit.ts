import JSZip from 'jszip';

export interface PromoAsset {
  id: 'square' | 'story' | 'wide' | 'portrait';
  label: string;
  platform: string;
  width: number;
  height: number;
  aspectClass: string;
  bgSrc: string;
  eyebrow: string;
  headlineLines: string[];
  subline: string;
  features: string[];
  cta: string;
  caption: string;
  hashtags: string;
}

const APP_SCREENSHOT_SRC = '/assets/aistudio/image_6a5e6a33.png';

export const PROMO_ASSETS: PromoAsset[] = [
  {
    id: 'square',
    label: 'Feed Persegi (1:1)',
    platform: 'Instagram Feed · Facebook · WhatsApp',
    width: 1080,
    height: 1080,
    aspectClass: 'aspect-square',
    bgSrc: '/src/assets/images/promo_square_bg_1798742356009.jpg',
    eyebrow: 'TOOLS KREATOR PEMULA',
    headlineLines: ['MULAI CHANNEL', 'YOUTUBE DARI NOL'],
    subline: 'Nama, SEO, Skrip, Kalender 30 Hari, Banner, Avatar & Thumbnail dalam 1 Studio.',
    features: ['Riset & Skrip AI', 'Desain PNG HD', 'Cloud Sync Multi-Channel'],
    cta: 'SAYA MAU BIKIN CHANNEL YOUTUBE',
    caption:
      'Mau mulai channel YouTube tapi bingung mulai dari mana?\n\n' +
      'Sekarang nggak perlu pusing riset berjam-jam. Dengan KanalKit - Easy Youtuber Studio, semua persiapan channel pertamamu beres dalam satu tempat:\n' +
      '• Ide nama channel & @handle unik\n' +
      '• Deskripsi SEO & kata kunci video pertama\n' +
      '• Skrip video otomatis + teleprompter siap rekam\n' +
      '• Kalender konten 30 hari & checklist YouTube Studio\n' +
      '• Banner 2560×1440, Avatar 800×800 & Thumbnail 1280×720 siap unduh ZIP\n\n' +
      'Cocok banget buat pemula yang mau langsung gas upload tanpa ribet.\n\n' +
      'Coba sekarang di: https://mesindigital.web.id',
    hashtags:
      '#KanalKit #YouTuberPemula #TipsYouTube #KreatorIndonesia #BelajarYouTube #MesinDigital #ContentCreatorID #StudioYouTube',
  },
  {
    id: 'story',
    label: 'Story / Reels / TikTok (9:16)',
    platform: 'IG Story · Reels · TikTok · Status WA',
    width: 1080,
    height: 1920,
    aspectClass: 'aspect-[9/16]',
    bgSrc: '/src/assets/images/promo_story_bg_1798742357440.jpg',
    eyebrow: 'SIAP TAYANG LEBIH CEPAT',
    headlineLines: ['BIKIN CHANNEL', 'YOUTUBE', 'JADI GAMPANG'],
    subline: 'Dari ide nama sampai skrip & thumbnail profesional cukup dari satu dashboard.',
    features: [
      'Ide Nama & Deskripsi SEO Instan',
      'Skrip + Teleprompter Otomatis',
      'Uji Thumbnail A/B & Latar AI',
      'Ekspor Semua Aset 1 Klik (.ZIP)',
    ],
    cta: 'SAYA MAU BIKIN CHANNEL YOUTUBE',
    caption:
      'POV: Kamu akhirnya berhenti menunda bikin channel YouTube.\n\n' +
      'Dari bingung nama channel, riset kata kunci, bikin skrip, sampai desain banner & thumbnail — sekarang semua dikerjakan bareng di KanalKit - Easy Youtuber Studio.\n\n' +
      'Plus, proyekmu bisa disimpan di cloud dan dibuka dari laptop, tablet, maupun HP.\n\n' +
      'Cek langsung di mesindigital.web.id (link di bio).',
    hashtags:
      '#YouTubePemula #ReelsIndonesia #TikTokKreator #KanalKit #TipsKonten #MesinDigital #MulaiAjaDulu #KreatorDigital',
  },
  {
    id: 'wide',
    label: 'Banner Horizontal (16:9)',
    platform: 'YouTube · Facebook Cover · Website · Slide',
    width: 1920,
    height: 1080,
    aspectClass: 'aspect-video',
    bgSrc: '/src/assets/images/promo_wide_bg_1798742358700.jpg',
    eyebrow: 'KANALKIT - EASY YOUTUBER STUDIO',
    headlineLines: ['PERSIAPKAN CHANNEL', 'YOUTUBE PERTAMAMU', 'TANPA RIBET'],
    subline: 'Riset kata kunci, skrip AI & teleprompter, desain visual HD, kalender 30 hari & cloud sync.',
    features: ['9 Langkah Terarah', 'Resolusi Resmi YouTube', 'Unduh Paket ZIP'],
    cta: 'SAYA MAU BIKIN CHANNEL YOUTUBE',
    caption:
      'Bangun fondasi channel YouTube yang rapi sejak video pertama.\n\n' +
      'KanalKit - Easy Youtuber Studio membantu kreator pemula melewati 9 tahap penting — mulai dari branding nama, deskripsi SEO, riset kata kunci, penulisan skrip siap rekam, kalender konten 30 hari, checklist YouTube Studio, hingga ekspor Banner, Avatar, dan Thumbnail beresolusi penuh.\n\n' +
      'Siap luncurkan channel pertamamu? Kunjungi https://mesindigital.web.id',
    hashtags:
      '#KanalKit #EasyYoutuberStudio #StrategiYouTube #YouTubeSEO #KreatorIndonesia #MesinDigital',
  },
  {
    id: 'portrait',
    label: 'Portrait Feed (3:4)',
    platform: 'Instagram Portrait · Carousel · Pinterest',
    width: 1080,
    height: 1440,
    aspectClass: 'aspect-[3/4]',
    bgSrc: '/src/assets/images/promo_portrait_bg_1798742357396.jpg',
    eyebrow: 'CHECKLIST KREATOR 2026',
    headlineLines: ['9 LANGKAH', 'CHANNEL SIAP', 'TAYANG'],
    subline: 'Semua alat persiapan YouTube pemula dikemas praktis dalam satu studio.',
    features: [
      '01 · Nama & SEO Channel',
      '02 · Skrip & Teleprompter',
      '03 · Kalender 30 Hari',
      '04 · Visual HD & Checklist',
    ],
    cta: 'SAYA MAU BIKIN CHANNEL YOUTUBE',
    caption:
      'Jangan upload video pertama sebelum fondasi channelmu beres!\n\n' +
      '1. Nama channel & @handle mudah diingat\n' +
      '2. Deskripsi SEO & kata kunci channel\n' +
      '3. Riset kata kunci long-tail ramah pemula\n' +
      '4. Skrip dengan hook 15 detik + teleprompter otomatis\n' +
      '5. Kalender konten 30 hari & status produksi\n' +
      '6. Banner dengan area aman HP & Avatar tajam\n' +
      '7. Thumbnail kontras tinggi (bisa bandingkan A/B!)\n' +
      '8. Checklist YouTube Studio & Brand Kit PDF\n' +
      '9. Unduh seluruh aset sekaligus (.ZIP)\n\n' +
      'Semua bisa kamu kerjakan praktis di KanalKit - Easy Youtuber Studio.\n' +
      'Simpan postingan ini & langsung praktik di https://mesindigital.web.id',
    hashtags:
      '#ChecklistYouTube #BelajarYouTube #KanalKit #TipsKreator #ThumbnailYouTube #MesinDigital #YouTubePemula',
  },
];

const imgCache = new Map<string, HTMLImageElement>();

function loadImg(src: string): Promise<HTMLImageElement | null> {
  const cached = imgCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) return Promise.resolve(cached);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusX = 0.5,
  focusY = 0.5
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) * focusX;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * focusY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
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

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const cand = current ? `${current} ${w}` : w;
    if (ctx.measureText(cand).width <= maxWidth) {
      current = cand;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawScreenGlare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const glare = ctx.createLinearGradient(x, y, x + w * 0.65, y + h * 0.75);
  glare.addColorStop(0, 'rgba(255,255,255,0.12)');
  glare.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  glare.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(x, y, w, h);
}

/**
 * Draws a studio-grade Laptop + Tablet + Smartphone trio showcasing the real app screenshot.
 * Coordinates fit cleanly inside the bounding box (boxX, boxY, boxW, boxH).
 */
function drawDeviceTrio(
  ctx: CanvasRenderingContext2D,
  screenshot: HTMLImageElement | null,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
) {
  // Maintain ideal 1.95:1 composition ratio centered inside the box
  const targetRatio = 1.92;
  let W = boxW;
  let H = W / targetRatio;
  if (H > boxH) {
    H = boxH;
    W = H * targetRatio;
  }
  const ox = boxX + (boxW - W) / 2;
  const oy = boxY + (boxH - H) / 2;

  // Ambient gold glow beneath device group
  ctx.save();
  const glow = ctx.createRadialGradient(
    ox + W * 0.5,
    oy + H * 0.55,
    W * 0.05,
    ox + W * 0.5,
    oy + H * 0.55,
    W * 0.52
  );
  glow.addColorStop(0, 'rgba(245, 196, 61, 0.28)');
  glow.addColorStop(0.6, 'rgba(185, 28, 28, 0.14)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(ox - W * 0.08, oy - H * 0.15, W * 1.16, H * 1.3);
  ctx.restore();

  // Floor contact shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.filter = 'blur(12px)';
  ctx.beginPath();
  ctx.ellipse(ox + W * 0.5, oy + H * 0.94, W * 0.44, H * 0.055, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ---------- 1. LAPTOP (Center Back) ----------
  const lapScreenW = W * 0.66;
  const lapScreenH = lapScreenW * 0.56;
  const lapX = ox + (W - lapScreenW) / 2;
  const lapY = oy + H * 0.06;
  const lapRadius = Math.max(8, W * 0.015);
  const lapPadX = lapScreenW * 0.022;
  const lapPadTop = lapScreenW * 0.028;
  const lapPadBot = lapScreenW * 0.022;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.52)';
  ctx.shadowBlur = Math.max(12, W * 0.028);
  ctx.shadowOffsetY = Math.max(6, H * 0.02);

  // Outer lid
  const lidGrad = ctx.createLinearGradient(lapX, lapY, lapX, lapY + lapScreenH);
  lidGrad.addColorStop(0, '#2C2C30');
  lidGrad.addColorStop(1, '#121215');
  ctx.fillStyle = lidGrad;
  roundRect(ctx, lapX, lapY, lapScreenW, lapScreenH, lapRadius);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Metallic rim highlight
  ctx.strokeStyle = 'rgba(245, 196, 61, 0.42)';
  ctx.lineWidth = Math.max(1.2, W * 0.002);
  roundRect(ctx, lapX, lapY, lapScreenW, lapScreenH, lapRadius);
  ctx.stroke();

  // Webcam dot
  ctx.fillStyle = '#3F3F46';
  ctx.beginPath();
  ctx.arc(lapX + lapScreenW / 2, lapY + lapPadTop * 0.52, Math.max(2, W * 0.0035), 0, Math.PI * 2);
  ctx.fill();

  // Inner display
  const lsx = lapX + lapPadX;
  const lsy = lapY + lapPadTop;
  const lsw = lapScreenW - lapPadX * 2;
  const lsh = lapScreenH - lapPadTop - lapPadBot;
  ctx.save();
  roundRect(ctx, lsx, lsy, lsw, lsh, Math.max(3, lapRadius * 0.35));
  ctx.clip();
  ctx.fillStyle = '#F7F7F5';
  ctx.fillRect(lsx, lsy, lsw, lsh);
  if (screenshot) {
    drawCover(ctx, screenshot, lsx, lsy, lsw, lsh, 0.35, 0.15);
  }
  drawScreenGlare(ctx, lsx, lsy, lsw, lsh);
  ctx.restore();

  // Laptop Base Deck
  const baseW = lapScreenW * 1.15;
  const baseH = Math.max(10, H * 0.044);
  const baseX = ox + (W - baseW) / 2;
  const baseY = lapY + lapScreenH - 1;
  const baseGrad = ctx.createLinearGradient(baseX, baseY, baseX + baseW, baseY);
  baseGrad.addColorStop(0, '#4B4B52');
  baseGrad.addColorStop(0.5, '#D4D4D8');
  baseGrad.addColorStop(1, '#4B4B52');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.moveTo(baseX + baseW * 0.03, baseY);
  ctx.lineTo(baseX + baseW * 0.97, baseY);
  ctx.lineTo(baseX + baseW, baseY + baseH * 0.55);
  ctx.quadraticCurveTo(baseX + baseW, baseY + baseH, baseX + baseW * 0.96, baseY + baseH);
  ctx.lineTo(baseX + baseW * 0.04, baseY + baseH);
  ctx.quadraticCurveTo(baseX, baseY + baseH, baseX, baseY + baseH * 0.55);
  ctx.closePath();
  ctx.fill();

  // Center thumb notch
  ctx.fillStyle = '#71717A';
  roundRect(ctx, baseX + baseW * 0.43, baseY + 1, baseW * 0.14, baseH * 0.36, 3);
  ctx.fill();
  ctx.restore();

  // ---------- 2. TABLET (Front Left) ----------
  const tabW = W * 0.285;
  const tabH = tabW * 1.24;
  const tabX = ox + W * 0.025;
  const tabY = oy + H * 0.91 - tabH;
  const tabR = Math.max(10, tabW * 0.07);
  const tabPad = tabW * 0.055;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.58)';
  ctx.shadowBlur = Math.max(14, W * 0.03);
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = '#18181B';
  roundRect(ctx, tabX, tabY, tabW, tabH, tabR);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Gold-tinted bezel stroke
  ctx.strokeStyle = 'rgba(245, 196, 61, 0.55)';
  ctx.lineWidth = Math.max(1.5, W * 0.0022);
  roundRect(ctx, tabX, tabY, tabW, tabH, tabR);
  ctx.stroke();

  // Tablet camera dot
  ctx.fillStyle = '#3F3F46';
  ctx.beginPath();
  ctx.arc(tabX + tabW / 2, tabY + tabPad * 0.52, Math.max(1.8, tabW * 0.012), 0, Math.PI * 2);
  ctx.fill();

  // Tablet screen focused on Channel Preview header + banner + avatar + thumbnail
  const tsx = tabX + tabPad;
  const tsy = tabY + tabPad * 1.05;
  const tsw = tabW - tabPad * 2;
  const tsh = tabH - tabPad * 2.1;
  ctx.save();
  roundRect(ctx, tsx, tsy, tsw, tsh, Math.max(4, tabR * 0.52));
  ctx.clip();
  ctx.fillStyle = '#F7F7F5';
  ctx.fillRect(tsx, tsy, tsw, tsh);
  if (screenshot) {
    drawCover(ctx, screenshot, tsx, tsy, tsw, tsh, 0.45, 0.25);
  }
  drawScreenGlare(ctx, tsx, tsy, tsw, tsh);
  ctx.restore();
  ctx.restore();

  // ---------- 3. SMARTPHONE / HP (Front Right) ----------
  const phW = W * 0.165;
  const phH = phW * 2.02;
  const phX = ox + W * 0.81;
  const phY = oy + H * 0.925 - phH;
  const phR = Math.max(10, phW * 0.15);
  const phPad = phW * 0.068;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.62)';
  ctx.shadowBlur = Math.max(14, W * 0.03);
  ctx.shadowOffsetX = -3;
  ctx.shadowOffsetY = 9;

  ctx.fillStyle = '#111114';
  roundRect(ctx, phX, phY, phW, phH, phR);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = 'rgba(245, 196, 61, 0.65)';
  ctx.lineWidth = Math.max(1.5, W * 0.0022);
  roundRect(ctx, phX, phY, phW, phH, phR);
  ctx.stroke();

  // Phone screen focused neatly on avatar/banner/thumbnail preview area
  const psx = phX + phPad;
  const psy = phY + phPad * 1.1;
  const psw = phW - phPad * 2;
  const psh = phH - phPad * 2.2;
  ctx.save();
  roundRect(ctx, psx, psy, psw, psh, Math.max(6, phR * 0.66));
  ctx.clip();
  ctx.fillStyle = '#F7F7F5';
  ctx.fillRect(psx, psy, psw, psh);
  if (screenshot) {
    drawCover(ctx, screenshot, psx, psy, psw, psh, 0.42, 0.55);
  }
  drawScreenGlare(ctx, psx, psy, psw, psh);
  ctx.restore();

  // Dynamic Island pill notch
  const notchW = phW * 0.34;
  const notchH = Math.max(4, phW * 0.085);
  ctx.fillStyle = '#09090B';
  roundRect(ctx, phX + (phW - notchW) / 2, psy + Math.max(3, phW * 0.04), notchW, notchH, notchH / 2);
  ctx.fill();

  // Home indicator bar
  const indW = phW * 0.38;
  const indH = Math.max(2, phW * 0.025);
  ctx.fillStyle = 'rgba(17,17,16,0.35)';
  roundRect(ctx, phX + (phW - indW) / 2, psy + psh - indH * 2.6, indW, indH, indH / 2);
  ctx.fill();
  ctx.restore();
}

function drawCtaButton(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  fontSize: number,
  height: number,
  maxW: number,
  alignLeft = false
) {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  const tw = ctx.measureText(text).width;
  const bw = Math.min(maxW, tw + 74);
  const bx = alignLeft ? cx : cx - bw / 2;

  ctx.shadowColor = 'rgba(0,0,0,0.42)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#F5C43D';
  roundRect(ctx, bx, y, bw, height, 14);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#5C060B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + bw / 2, y + height / 2 + 1, bw - 34);
  ctx.restore();

  return { bx, bw, height };
}

export async function renderPromoPoster(
  canvas: HTMLCanvasElement,
  asset: PromoAsset
): Promise<void> {
  const { width: W, height: H } = asset;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base fallback gradient
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, '#5C060B');
  baseGrad.addColorStop(1, '#2D0306');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Load background, logo, and app screenshot in parallel
  const [bg, logo, screenshot] = await Promise.all([
    loadImg(asset.bgSrc),
    loadImg('/assets/radena-digital-logo.png'),
    loadImg(APP_SCREENSHOT_SRC),
  ]);
  if (bg) {
    drawCover(ctx, bg, 0, 0, W, H, 0.5, 0.5);
  }

  // Tailored readability scrim per layout
  if (asset.id === 'wide') {
    const scrim = ctx.createLinearGradient(0, 0, W, 0);
    scrim.addColorStop(0, 'rgba(30, 2, 4, 0.9)');
    scrim.addColorStop(0.48, 'rgba(30, 2, 4, 0.72)');
    scrim.addColorStop(1, 'rgba(30, 2, 4, 0.35)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  } else {
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, 'rgba(32, 2, 4, 0.8)');
    scrim.addColorStop(0.45, 'rgba(32, 2, 4, 0.45)');
    scrim.addColorStop(0.8, 'rgba(32, 2, 4, 0.6)');
    scrim.addColorStop(1, 'rgba(22, 1, 3, 0.86)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  }

  // Crisp gold border frame
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 196, 61, 0.38)';
  ctx.lineWidth = asset.id === 'wide' ? 6 : 5;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.restore();

  if (asset.id === 'wide') {
    // -------- BANNER HORIZONTAL 16:9 (1920 × 1080) --------
    const padX = 92;
    let curY = 108;

    if (logo) {
      const lh = 52;
      const lw = (logo.width / logo.height) * lh;
      ctx.drawImage(logo, padX, curY, lw, lh);
      curY += lh + 26;
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillStyle = '#F5C43D';
    ctx.fillText(asset.eyebrow, padX, curY);
    curY += 46;

    // Headline scaled to leave generous room for device trio on right
    ctx.font = '400 84px "Anton", sans-serif';
    asset.headlineLines.forEach((line, idx) => {
      ctx.fillStyle = idx === asset.headlineLines.length - 1 ? '#F5C43D' : '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 16;
      ctx.fillText(line, padX, curY, 790);
      ctx.shadowBlur = 0;
      curY += 90;
    });

    // Subline wrapped cleanly to 2 lines
    curY += 20;
    ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    const subLines = wrapTextLines(ctx, asset.subline, 760, 2);
    subLines.forEach((ln) => {
      ctx.fillText(ln, padX, curY);
      curY += 38;
    });

    // Feature row
    curY += 26;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    let fx = padX;
    asset.features.forEach((feat) => {
      ctx.fillStyle = '#F5C43D';
      ctx.fillText('✦', fx, curY);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(feat, fx + 24, curY);
      fx += ctx.measureText(feat).width + 52;
    });

    // CTA button
    const btnY = H - 216;
    drawCtaButton(ctx, asset.cta, padX, btnY, 24, 68, 760, true);

    // Subtle website URL below button
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('mesindigital.web.id', padX + 4, btnY + 86);

    // Right side Device Trio showcase (Laptop + Tablet + HP)
    drawDeviceTrio(ctx, screenshot, 880, 150, 965, 760);
    return;
  }

  // -------- CENTERED VERTICAL / SQUARE LAYOUTS --------
  const isStory = asset.id === 'story';
  const isSquare = asset.id === 'square';
  const cx = W / 2;
  let curY = isStory ? 118 : isSquare ? 54 : 74;

  // Logo
  if (logo) {
    const lh = isStory ? 60 : isSquare ? 42 : 48;
    const lw = (logo.width / logo.height) * lh;
    ctx.drawImage(logo, cx - lw / 2, curY, lw, lh);
    curY += lh + (isStory ? 18 : 10);
  }

  // Studio name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `700 ${isStory ? 25 : isSquare ? 19 : 22}px "Bricolage Grotesque", sans-serif`;
  ctx.fillStyle = '#FDE68A';
  ctx.fillText('KanalKit - Easy Youtuber Studio', cx, curY);
  curY += isStory ? 50 : isSquare ? 34 : 40;

  // Eyebrow
  ctx.font = `700 ${isStory ? 22 : isSquare ? 16 : 18}px "JetBrains Mono", monospace`;
  ctx.fillStyle = '#F5C43D';
  ctx.fillText(asset.eyebrow, cx, curY);
  curY += isStory ? 44 : isSquare ? 28 : 34;

  // Headline
  const hSize = isStory ? 96 : isSquare ? 68 : 84;
  const hStep = Math.round(hSize * 1.05);
  ctx.font = `400 ${hSize}px "Anton", sans-serif`;
  asset.headlineLines.forEach((line, idx) => {
    ctx.fillStyle = idx === asset.headlineLines.length - 1 ? '#F5C43D' : '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 16;
    ctx.fillText(line, cx, curY, W - 110);
    ctx.shadowBlur = 0;
    curY += hStep;
  });

  // Subline
  curY += isStory ? 20 : isSquare ? 10 : 14;
  ctx.font = `500 ${isStory ? 27 : isSquare ? 20 : 23}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const subLines = wrapTextLines(ctx, asset.subline, W - 150, 2);
  subLines.forEach((ln) => {
    ctx.fillText(ln, cx, curY);
    curY += isStory ? 38 : isSquare ? 28 : 32;
  });

  if (isSquare) {
    // Compact gold feature line above device trio
    curY += 10;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText(asset.features.join('  ✦  '), cx, curY, W - 110);
    curY += 32;

    // Prominent Laptop + Tablet + HP trio
    const trioH = 445;
    drawDeviceTrio(ctx, screenshot, 60, curY, W - 120, trioH);

    // Bottom CTA button + URL
    const btnY = H - 154;
    drawCtaButton(ctx, asset.cta, cx, btnY, 22, 62, W - 130);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('mesindigital.web.id', cx, btnY + 76);
  } else if (asset.id === 'portrait') {
    // Portrait 3:4 (1080 × 1440)
    curY += 16;
    const trioH = 435;
    drawDeviceTrio(ctx, screenshot, 58, curY, W - 116, trioH);
    curY += trioH + 26;

    // Compact 2x2 Feature Cards
    const gap = 14;
    const gridW = W - 136;
    const cardW = (gridW - gap) / 2;
    const cardH = 62;
    const startX = cx - gridW / 2;
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    asset.features.slice(0, 4).forEach((feat, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = startX + col * (cardW + gap);
      const by = curY + row * (cardH + gap);

      ctx.fillStyle = 'rgba(20, 2, 4, 0.62)';
      ctx.strokeStyle = 'rgba(245, 196, 61, 0.45)';
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, cardW, cardH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(feat, bx + cardW / 2, by + cardH / 2 + 1, cardW - 24);
    });

    // CTA button + URL
    const btnY = H - 178;
    drawCtaButton(ctx, asset.cta, cx, btnY, 23, 68, W - 130);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('mesindigital.web.id', cx, btnY + 84);
  } else {
    // Story 9:16 (1080 × 1920)
    curY += 28;
    const trioH = 470;
    drawDeviceTrio(ctx, screenshot, 50, curY, W - 100, trioH);
    curY += trioH + 38;

    // Stacked Feature Cards
    const listWidth = W - 170;
    const boxH = 60;
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    asset.features.forEach((feat) => {
      const bx = cx - listWidth / 2;
      ctx.fillStyle = 'rgba(20, 2, 4, 0.6)';
      ctx.strokeStyle = 'rgba(245, 196, 61, 0.45)';
      ctx.lineWidth = 2;
      roundRect(ctx, bx, curY, listWidth, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(feat, cx, curY + boxH / 2 + 1, listWidth - 40);
      curY += boxH + 16;
    });

    // CTA button + URL
    const btnY = H - 236;
    drawCtaButton(ctx, asset.cta, cx, btnY, 24, 74, W - 130);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FDE68A';
    ctx.fillText('mesindigital.web.id', cx, btnY + 94);
  }
}

export async function downloadPromoPng(asset: PromoAsset): Promise<void> {
  await document.fonts.ready;
  const c = document.createElement('canvas');
  await renderPromoPoster(c, asset);
  const link = document.createElement('a');
  link.download = `kanalkit-promo-${asset.id}-${asset.width}x${asset.height}.png`;
  link.href = c.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function buildAllCaptionsText(): string {
  return PROMO_ASSETS.map((a) =>
    [
      `========================================`,
      `${a.label.toUpperCase()} (${a.width} × ${a.height} px)`,
      `Platform: ${a.platform}`,
      `========================================`,
      '',
      a.caption,
      '',
      a.hashtags,
      '',
    ].join('\n')
  ).join('\n');
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Gagal mengonversi poster promosi ke PNG.'));
    }, 'image/png');
  });
}

export async function downloadAllPromoZip(): Promise<void> {
  await document.fonts.ready;
  const zip = new JSZip();

  for (const asset of PROMO_ASSETS) {
    const c = document.createElement('canvas');
    await renderPromoPoster(c, asset);
    zip.file(
      `kanalkit-promo-${asset.id}-${asset.width}x${asset.height}.png`,
      await canvasToBlob(c)
    );
  }

  zip.file('captions-promosi-kanalkit.txt', buildAllCaptionsText());

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kanalkit-materi-promosi.zip';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
