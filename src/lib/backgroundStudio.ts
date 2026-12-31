import type { BackgroundMotif, BackgroundRecipe } from '../types';

export const BACKGROUND_PRESETS: Array<BackgroundRecipe & { id: string; desc: string }> = [
  {
    id: 'spidy-cinema',
    name: 'Spidy & Gold Cinema',
    desc: 'Merah tua dramatis dengan sorot emas',
    baseColor: '#2B0407',
    midColor: '#6F0A11',
    endColor: '#120305',
    glowColorA: '#F5C43D',
    glowColorB: '#E11D48',
    motif: 'cinematic-rays',
    angleDeg: 132,
    glowIntensity: 0.72,
    grain: 0.14,
  },
  {
    id: 'gold-spotlight',
    name: 'Studio Spotlight',
    desc: 'Panggung gelap dengan cahaya fokus emas',
    baseColor: '#0E0D0C',
    midColor: '#1F1B15',
    endColor: '#09090B',
    glowColorA: '#F5C43D',
    glowColorB: '#D97706',
    motif: 'radial-spotlight',
    angleDeg: 160,
    glowIntensity: 0.65,
    grain: 0.12,
  },
  {
    id: 'tech-grid',
    name: 'Tech Horizon',
    desc: 'Grid perspektif futuristik biru elektrik',
    baseColor: '#060D1F',
    midColor: '#0D234A',
    endColor: '#040814',
    glowColorA: '#38BDF8',
    glowColorB: '#6366F1',
    motif: 'neon-grid',
    angleDeg: 145,
    glowIntensity: 0.78,
    grain: 0.1,
  },
  {
    id: 'bokeh-creator',
    name: 'Warm Bokeh',
    desc: 'Nuansa hangat sinematik untuk vlog & edukasi',
    baseColor: '#1D120F',
    midColor: '#3B1E16',
    endColor: '#110A08',
    glowColorA: '#FB923C',
    glowColorB: '#FACC15',
    motif: 'bokeh-glow',
    angleDeg: 125,
    glowIntensity: 0.7,
    grain: 0.16,
  },
  {
    id: 'diagonal-contrast',
    name: 'Impact Prism',
    desc: 'Bidang diagonal tajam kontras tinggi',
    baseColor: '#111827',
    midColor: '#1E293B',
    endColor: '#090D16',
    glowColorA: '#EF4444',
    glowColorB: '#F5C43D',
    motif: 'diagonal-prism',
    angleDeg: 115,
    glowIntensity: 0.74,
    grain: 0.11,
  },
  {
    id: 'emerald-wave',
    name: 'Emerald Growth',
    desc: 'Gelombang modern bernuansa finansial & bisnis',
    baseColor: '#061A14',
    midColor: '#0D3327',
    endColor: '#04100D',
    glowColorA: '#34D399',
    glowColorB: '#F5C43D',
    motif: 'wave-horizon',
    angleDeg: 140,
    glowIntensity: 0.68,
    grain: 0.12,
  },
];

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const VALID_MOTIFS: BackgroundMotif[] = [
  'cinematic-rays',
  'neon-grid',
  'bokeh-glow',
  'diagonal-prism',
  'radial-spotlight',
  'wave-horizon',
];

function safeHex(val: unknown, fallback: string): string {
  return typeof val === 'string' && HEX_RE.test(val.trim()) ? val.trim() : fallback;
}

function clamp(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, num));
}

export function sanitizeBackgroundRecipe(raw: unknown): BackgroundRecipe | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const motif = VALID_MOTIFS.includes(obj.motif as BackgroundMotif)
    ? (obj.motif as BackgroundMotif)
    : 'cinematic-rays';

  return {
    name: typeof obj.name === 'string' ? obj.name.trim().slice(0, 60) || 'Studio AI' : 'Studio AI',
    baseColor: safeHex(obj.baseColor, '#2B0407'),
    midColor: safeHex(obj.midColor, '#6F0A11'),
    endColor: safeHex(obj.endColor, '#120305'),
    glowColorA: safeHex(obj.glowColorA, '#F5C43D'),
    glowColorB: safeHex(obj.glowColorB, '#E11D48'),
    motif,
    angleDeg: Math.round(clamp(obj.angleDeg, 0, 360, 135)),
    glowIntensity: Number(clamp(obj.glowIntensity, 0.15, 1, 0.72).toFixed(2)),
    grain: Number(clamp(obj.grain, 0, 0.35, 0.12).toFixed(2)),
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '');
  const r = parseInt(cleaned.slice(0, 2), 16) || 0;
  const g = parseInt(cleaned.slice(2, 4), 16) || 0;
  const b = parseInt(cleaned.slice(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

// Deterministic pseudo-random generator for repeatable cloud re-hydration
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashRecipe(recipe: BackgroundRecipe): number {
  const str = `${recipe.name}-${recipe.baseColor}-${recipe.glowColorA}-${recipe.motif}-${recipe.angleDeg}`;
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) || 1337;
}

export function renderBackgroundRecipeToDataUrl(
  rawRecipe: BackgroundRecipe,
  width = 1280,
  height = 720,
  quality = 0.86
): string {
  const recipe = sanitizeBackgroundRecipe(rawRecipe) ?? BACKGROUND_PRESETS[0];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const rand = seededRandom(hashRecipe(recipe));
  const rad = (recipe.angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * (width * 0.6);
  const dy = Math.sin(rad) * (height * 0.6);

  // 1. Base multi-stop gradient
  const grad = ctx.createLinearGradient(
    width * 0.5 - dx,
    height * 0.5 - dy,
    width * 0.5 + dx,
    height * 0.5 + dy
  );
  grad.addColorStop(0, recipe.baseColor);
  grad.addColorStop(0.52, recipe.midColor);
  grad.addColorStop(1, recipe.endColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const glow = recipe.glowIntensity;

  // 2. Ambient corner glows
  const drawGlow = (cx: number, cy: number, r: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, hexToRgba(color, alpha));
    g.addColorStop(0.55, hexToRgba(color, alpha * 0.28));
    g.addColorStop(1, hexToRgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  };

  drawGlow(width * (0.18 + rand() * 0.14), height * (0.2 + rand() * 0.15), width * 0.58, recipe.glowColorA, 0.38 * glow);
  drawGlow(width * (0.76 + rand() * 0.12), height * (0.68 + rand() * 0.16), width * 0.55, recipe.glowColorB, 0.42 * glow);

  // 3. Signature motif
  ctx.save();
  if (recipe.motif === 'cinematic-rays') {
    const ox = width * 0.5;
    const oy = -height * 0.2;
    for (let i = 0; i < 9; i++) {
      const a1 = 0.22 + i * 0.125 + (rand() - 0.5) * 0.03;
      const a2 = a1 + 0.04 + rand() * 0.03;
      const rayGrad = ctx.createLinearGradient(ox, oy, ox + Math.cos(a1) * width * 1.4, oy + Math.sin(a1) * height * 1.8);
      rayGrad.addColorStop(0, hexToRgba(i % 2 === 0 ? recipe.glowColorA : recipe.glowColorB, 0.18 * glow));
      rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a1) * width * 1.6, oy + Math.sin(a1) * width * 1.6);
      ctx.lineTo(ox + Math.cos(a2) * width * 1.6, oy + Math.sin(a2) * width * 1.6);
      ctx.closePath();
      ctx.fill();
    }
  } else if (recipe.motif === 'neon-grid') {
    const horizonY = height * 0.58;
    ctx.strokeStyle = hexToRgba(recipe.glowColorA, 0.22 * glow);
    ctx.lineWidth = Math.max(1.2, width * 0.0014);
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const xBottom = (t - 0.5) * width * 2.1 + width * 0.5;
      ctx.beginPath();
      ctx.moveTo(width * 0.5 + (t - 0.5) * width * 0.18, horizonY);
      ctx.lineTo(xBottom, height);
      ctx.stroke();
    }
    for (let j = 0; j < 10; j++) {
      const y = horizonY + Math.pow(j / 9, 1.75) * (height - horizonY);
      ctx.strokeStyle = hexToRgba(recipe.glowColorA, (0.08 + (j / 10) * 0.22) * glow);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    drawGlow(width * 0.5, horizonY, width * 0.36, recipe.glowColorA, 0.36 * glow);
  } else if (recipe.motif === 'bokeh-glow') {
    for (let i = 0; i < 22; i++) {
      const bx = rand() * width;
      const by = rand() * height;
      const br = width * (0.025 + rand() * 0.085);
      const col = i % 2 === 0 ? recipe.glowColorA : recipe.glowColorB;
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      bg.addColorStop(0, hexToRgba(col, (0.08 + rand() * 0.16) * glow));
      bg.addColorStop(0.7, hexToRgba(col, 0.04 * glow));
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (recipe.motif === 'diagonal-prism') {
    for (let i = 0; i < 7; i++) {
      const x = (i / 6) * width * 1.25 - width * 0.2;
      const w = width * (0.06 + rand() * 0.09);
      ctx.fillStyle = hexToRgba(i % 2 === 0 ? recipe.glowColorA : recipe.glowColorB, (0.06 + rand() * 0.1) * glow);
      ctx.beginPath();
      ctx.moveTo(x, height);
      ctx.lineTo(x + height * 0.55, 0);
      ctx.lineTo(x + height * 0.55 + w, 0);
      ctx.lineTo(x + w, height);
      ctx.closePath();
      ctx.fill();
    }
  } else if (recipe.motif === 'radial-spotlight') {
    drawGlow(width * 0.5, height * 0.35, width * 0.45, recipe.glowColorA, 0.46 * glow);
    ctx.strokeStyle = hexToRgba(recipe.glowColorA, 0.16 * glow);
    ctx.lineWidth = Math.max(1.5, width * 0.002);
    for (let r = 1; r <= 4; r++) {
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.5, width * (0.14 * r), 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (recipe.motif === 'wave-horizon') {
    for (let w = 0; w < 4; w++) {
      const baseY = height * (0.5 + w * 0.11);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += width / 24) {
        const y = baseY + Math.sin(x * 0.0045 + w * 1.4) * (height * 0.085);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(w % 2 === 0 ? recipe.glowColorA : recipe.glowColorB, (0.07 + w * 0.03) * glow);
      ctx.fill();
    }
  }
  ctx.restore();

  // 4. Subtle vignette for text readability
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    width * 0.18,
    width * 0.5,
    height * 0.5,
    width * 0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // 5. Fine film grain / sparkle dust
  if (recipe.grain > 0.01) {
    const dots = Math.floor(240 + recipe.grain * 900);
    for (let i = 0; i < dots; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const sz = rand() < 0.85 ? 1.2 : 2.2;
      ctx.fillStyle = `rgba(255,255,255,${(rand() * recipe.grain * 0.45).toFixed(3)})`;
      ctx.fillRect(x, y, sz, sz);
    }
  }

  // JPEG keeps local data URL compact while preserving crisp HD background look
  return canvas.toDataURL('image/jpeg', quality);
}
