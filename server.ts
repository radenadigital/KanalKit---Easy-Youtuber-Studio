import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const app = express();
app.use(express.json({ limit: '2mb' }));

function extractErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'API key Gemini belum tersedia di server. Silakan periksa panel Settings > Secrets.',
    };
  }
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'API key Gemini tidak valid atau akses ditolak. Periksa API key di panel Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Kuota permintaan Gemini sedang penuh. Tunggu beberapa saat lalu coba lagi.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: 'Model Gemini tidak ditemukan. Pastikan konfigurasi model server sudah sesuai.',
    };
  }
  return {
    status: 500,
    message: `Gagal menghasilkan konten: ${raw.slice(0, 220)}`,
  };
}

function cleanStr(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function safeParseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim()) as T;
    }
    throw new Error('Format JSON dari AI tidak dapat dibaca.');
  }
}

async function generateStructured<T>(
  systemInstruction: string,
  userPrompt: string,
  schema: Record<string, unknown>
): Promise<T> {
  const interaction = await ai.interactions.create({
    model: MODEL,
    system_instruction: systemInstruction,
    input: userPrompt,
    generation_config: {
      thinking_level: 'low',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema,
    },
    store: false,
  });

  if (!interaction.output_text) {
    throw new Error('AI tidak mengembalikan teks keluaran.');
  }
  return safeParseJson<T>(interaction.output_text, null as unknown as T);
}

const YOUTUBE_MASTER_BASE =
  'Kamu adalah YouTube Master, kreator berpengalaman, dan ahli strategi branding/SEO YouTube Indonesia. ' +
  'Semua jawaban harus dalam bahasa Indonesia yang natural, tajam, praktis untuk pemula, tanpa basa-basi klise. ' +
  'Jangan pernah mengarang angka pencarian atau volume views yang diklaim sebagai data resmi YouTube Analytics; gunakan penilaian kualitatif seperti Rendah/Sedang/Tinggi.';

// 1. Channel Name Ideas
app.post('/api/generate/names', async (req, res) => {
  try {
    const niche = cleanStr(req.body?.niche, 200);
    const audience = cleanStr(req.body?.audience, 200);
    const style = cleanStr(req.body?.style, 100) || 'Modern & Mudah Diingat';
    const language = cleanStr(req.body?.language, 60) || 'Indonesia';
    const keywords = cleanStr(req.body?.keywords, 200);

    if (!niche) {
      return res.status(400).json({ error: 'Isi topik atau niche channel terlebih dahulu.' });
    }

    const prompt = [
      `Buatkan 6 ide nama Channel YouTube yang kuat, orisinal, dan mudah diucapkan untuk pemula.`,
      `Niche / Topik: ${niche}`,
      `Target Penonton: ${audience || 'Penonton Indonesia pemula & umum'}`,
      `Gaya Nama: ${style}`,
      `Bahasa Nama: ${language}`,
      keywords ? `Kata kunci opsional yang diinginkan: ${keywords}` : '',
      `Pastikan handle diawali "@" tanpa spasi, huruf kecil/titik/garis bawah, mudah diketik di HP.`,
    ]
      .filter(Boolean)
      .join('\n');

    const data = await generateStructured<{
      ideas: Array<{
        name: string;
        handle: string;
        tagline: string;
        angle: string;
        whyItWorks: string;
      }>;
    }>(YOUTUBE_MASTER_BASE, prompt, {
      type: 'object',
      properties: {
        ideas: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Nama channel YouTube yang ringkas dan catchy' },
              handle: { type: 'string', description: 'Handle YouTube diawali @ tanpa spasi' },
              tagline: { type: 'string', description: 'Slogan pendek 4-8 kata untuk banner' },
              angle: { type: 'string', description: 'Kategori pendekatan nama, mis. Personal, Brand, Deskriptif' },
              whyItWorks: { type: 'string', description: 'Alasan singkat 1 kalimat mengapa nama ini kuat untuk niche tersebut' },
            },
            required: ['name', 'handle', 'tagline', 'angle', 'whyItWorks'],
          },
        },
      },
      required: ['ideas'],
    });

    return res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// 2. Channel Description & Bio SEO
app.post('/api/generate/description', async (req, res) => {
  try {
    const channelName = cleanStr(req.body?.channelName, 120);
    const niche = cleanStr(req.body?.niche, 200);
    const audience = cleanStr(req.body?.audience, 200);
    const tone = cleanStr(req.body?.tone, 100) || 'Ramah & Edukatif';
    const schedule = cleanStr(req.body?.schedule, 120) || 'Setiap Selasa & Jumat';
    const valueProp = cleanStr(req.body?.valueProp, 300);

    if (!channelName || !niche) {
      return res.status(400).json({ error: 'Nama channel dan niche wajib diisi.' });
    }

    const prompt = [
      `Susun paket Deskripsi Channel YouTube (halaman Tentang / About) yang ramah SEO dan langsung memikat pengunjung baru agar Subscribe.`,
      `Nama Channel: ${channelName}`,
      `Niche / Topik: ${niche}`,
      `Target Penonton: ${audience || 'Pemula Indonesia'}`,
      `Gaya Bahasa: ${tone}`,
      `Jadwal Upload: ${schedule}`,
      valueProp ? `Keunggulan Unik: ${valueProp}` : '',
      `Paragraf pembuka 2 kalimat pertama harus sangat kuat karena tampil di cuplikan pencarian Google & YouTube.`,
      `Berikan 8-12 kata kunci channel (tags) yang relevan untuk diisi di YouTube Studio.`,
    ]
      .filter(Boolean)
      .join('\n');

    const data = await generateStructured<{
      about: string;
      shortBio: string;
      bannerTagline: string;
      uploadSchedule: string;
      callToAction: string;
      channelKeywords: string[];
    }>(YOUTUBE_MASTER_BASE, prompt, {
      type: 'object',
      properties: {
        about: { type: 'string', description: 'Deskripsi lengkap channel siap tempel (sekitar 500-900 karakter, dengan paragraf rapi)' },
        shortBio: { type: 'string', description: 'Bio ringkas 1-2 kalimat (maks 140 karakter) untuk profil mobile & sosial media' },
        bannerTagline: { type: 'string', description: 'Tagline padat 4-7 kata untuk dipasang di banner channel' },
        uploadSchedule: { type: 'string', description: 'Kalimat jadwal upload yang rapi untuk banner & deskripsi' },
        callToAction: { type: 'string', description: 'Kalimat ajakan subscribe & komentar yang natural' },
        channelKeywords: {
          type: 'array',
          items: { type: 'string' },
          description: '8-12 kata kunci SEO untuk setelan Channel di YouTube Studio',
        },
      },
      required: ['about', 'shortBio', 'bannerTagline', 'uploadSchedule', 'callToAction', 'channelKeywords'],
    });

    return res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// 3. First Video Keyword Research
app.post('/api/generate/keywords', async (req, res) => {
  try {
    const niche = cleanStr(req.body?.niche, 200);
    const channelName = cleanStr(req.body?.channelName, 120);
    const topicIdea = cleanStr(req.body?.topicIdea, 250);
    const audience = cleanStr(req.body?.audience, 200);

    if (!niche && !topicIdea) {
      return res.status(400).json({ error: 'Isi niche atau ide topik video pertama terlebih dahulu.' });
    }

    const prompt = [
      `Lakukan riset strategi kata kunci untuk VIDEO PERTAMA sebuah channel YouTube pemula (0 subscriber) agar berpeluang muncul di pencarian YouTube dan rekomendasi.`,
      channelName ? `Nama Channel: ${channelName}` : '',
      `Niche: ${niche}`,
      `Ide Topik Awal: ${topicIdea || 'Pilihkan topik video pertama terbaik untuk pemula di niche ini'}`,
      `Target Penonton: ${audience || 'Pemula Indonesia'}`,
      `Prioritaskan kata kunci long-tail yang spesifik dan memiliki niat pencarian jelas.`,
      `Sertakan 8 ide kata kunci terstruktur, 5 opsi judul video CTR tinggi (maks 65 karakter), serta 1 rekomendasi konsep video pertama paling strategis.`,
    ]
      .filter(Boolean)
      .join('\n');

    const data = await generateStructured<{
      primaryKeyword: string;
      searchIntent: string;
      firstVideoConcept: string;
      videoTitles: string[];
      keywords: Array<{
        term: string;
        intent: string;
        competition: string;
        opportunity: string;
        hookIdea: string;
      }>;
    }>(YOUTUBE_MASTER_BASE, prompt, {
      type: 'object',
      properties: {
        primaryKeyword: { type: 'string', description: 'Kata kunci utama terbaik untuk video pertama' },
        searchIntent: { type: 'string', description: 'Penjelasan singkat apa yang sebenarnya dicari penonton' },
        firstVideoConcept: { type: 'string', description: 'Ringkasan strategi 2-3 kalimat untuk video pertama' },
        videoTitles: {
          type: 'array',
          items: { type: 'string' },
          description: '5 judul video yang memancing klik tanpa clickbait palsu (maks 65 karakter)',
        },
        keywords: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              term: { type: 'string', description: 'Frasa kata kunci pencarian YouTube' },
              intent: { type: 'string', description: 'Tutorial, Perbandingan, Review, Solusi Cepat, atau Inspirasi' },
              competition: { type: 'string', description: 'Rendah, Sedang, atau Tinggi' },
              opportunity: { type: 'string', description: 'Alasan praktis peluang kata kunci ini untuk channel baru' },
              hookIdea: { type: 'string', description: 'Ide kalimat pembuka 5 detik pertama untuk kata kunci ini' },
            },
            required: ['term', 'intent', 'competition', 'opportunity', 'hookIdea'],
          },
        },
      },
      required: ['primaryKeyword', 'searchIntent', 'firstVideoConcept', 'videoTitles', 'keywords'],
    });

    return res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// 4. Web Trend Research (Google Search Grounding)
app.post('/api/generate/trends', async (req, res) => {
  try {
    const query = cleanStr(req.body?.query, 200);
    if (!query) {
      return res.status(400).json({ error: 'Masukkan topik untuk mencari tren web.' });
    }

    const interaction = await ai.interactions.create({
      model: MODEL,
      system_instruction:
        YOUTUBE_MASTER_BASE +
        ' Ringkas temuan tren terkini dari web secara padat dalam 4-6 poin praktis untuk ide video YouTube pertama.',
      input: `Apa tren, pertanyaan populer, dan sudut konten terbaru yang sedang banyak dicari penonton Indonesia terkait topik YouTube berikut: "${query}"? Berikan poin-poin praktis dan ide judul video.`,
      tools: [{ type: 'google_search' }],
      store: false,
    });

    const sources: Array<{ url: string; title?: string }> = [];
    const seen = new Set<string>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
                seen.add(ann.url);
                sources.push({ url: ann.url, title: ann.title });
              }
            }
          }
        }
      }
    }

    return res.json({
      summary: interaction.output_text || 'Tidak ada ringkasan tren yang dihasilkan.',
      sources: sources.slice(0, 6),
    });
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// 5. Automatic First Video Script Generator
app.post('/api/generate/script', async (req, res) => {
  try {
    const title = cleanStr(req.body?.title, 180);
    const channelName = cleanStr(req.body?.channelName, 120);
    const keyword = cleanStr(req.body?.keyword, 150);
    const duration = cleanStr(req.body?.duration, 60) || '5 menit';
    const format = cleanStr(req.body?.format, 80) || 'Talking Head / Edukasi';
    const tone = cleanStr(req.body?.tone, 80) || 'Santai & Jelas';
    const extraNotes = cleanStr(req.body?.extraNotes, 400);

    if (!title) {
      return res.status(400).json({ error: 'Isi judul video terlebih dahulu.' });
    }

    const prompt = [
      `Tulis skrip video YouTube siap rekam yang dirancang menjaga retensi penonton dari detik pertama sampai akhir.`,
      channelName ? `Nama Channel: ${channelName}` : '',
      `Judul Video: ${title}`,
      keyword ? `Kata Kunci Target: ${keyword}` : '',
      `Target Durasi: ${duration}`,
      `Format Video: ${format}`,
      `Gaya Penyampaian: ${tone}`,
      extraNotes ? `Catatan Tambahan: ${extraNotes}` : '',
      `Struktur wajib:`,
      `- Hook (00:00-00:15): langsung jawab rasa penasaran judul, tanpa "Halo guys welcome back to my channel".`,
      `- Intro singkat: janji nilai jelas dalam 2-3 kalimat.`,
      `- 4 bagian isi utama dengan perkiraan timestamp, naskah lisan natural yang enak dibacakan, arahan visual/B-roll, dan catatan pattern interrupt.`,
      `- Penutup & CTA spesifik: ajak nonton video berikutnya + subscribe dengan alasan kuat.`,
      `- Bonus: deskripsi video SEO siap tempel dan 10 tag video relevan.`,
    ]
      .filter(Boolean)
      .join('\n');

    const data = await generateStructured<{
      title: string;
      estimatedDuration: string;
      hook: string;
      intro: string;
      sections: Array<{
        timestamp: string;
        heading: string;
        spokenScript: string;
        visualCue: string;
        patternInterrupt: string;
      }>;
      cta: string;
      recordingTips: string[];
      videoDescription: string;
      videoTags: string[];
    }>(YOUTUBE_MASTER_BASE, prompt, {
      type: 'object',
      properties: {
        title: { type: 'string' },
        estimatedDuration: { type: 'string' },
        hook: { type: 'string', description: 'Naskah hook 00:00-00:15 yang langsung memikat' },
        intro: { type: 'string', description: 'Naskah intro singkat dan janji nilai video' },
        sections: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              timestamp: { type: 'string', description: 'Contoh: 00:45 - 02:00' },
              heading: { type: 'string', description: 'Judul bab / poin utama' },
              spokenScript: { type: 'string', description: 'Naskah lisan lengkap siap dibaca' },
              visualCue: { type: 'string', description: 'Arahan B-roll, teks layar, atau pergerakan kamera' },
              patternInterrupt: { type: 'string', description: 'Ide pemecah kebosanan mis. zoom, transisi, pertanyaan layar' },
            },
            required: ['timestamp', 'heading', 'spokenScript', 'visualCue', 'patternInterrupt'],
          },
        },
        cta: { type: 'string', description: 'Naskah penutup dan ajakan aksi natural' },
        recordingTips: {
          type: 'array',
          items: { type: 'string' },
          description: '3 tips singkat sebelum menekan tombol rekam',
        },
        videoDescription: { type: 'string', description: 'Deskripsi video YouTube siap tempel termasuk timestamp' },
        videoTags: {
          type: 'array',
          items: { type: 'string' },
          description: '8-12 tag video relevan',
        },
      },
      required: [
        'title',
        'estimatedDuration',
        'hook',
        'intro',
        'sections',
        'cta',
        'recordingTips',
        'videoDescription',
        'videoTags',
      ],
    });

    return res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// 6. Visual Direction Preset Generator (for Banner, Avatar & Thumbnail Studio)
app.post('/api/generate/visual-direction', async (req, res) => {
  try {
    const channelName = cleanStr(req.body?.channelName, 120) || 'Channel Baru';
    const niche = cleanStr(req.body?.niche, 200);
    const videoTitle = cleanStr(req.body?.videoTitle, 180);
    const mood = cleanStr(req.body?.mood, 100) || 'Berani & Modern';

    if (!niche && !videoTitle) {
      return res.status(400).json({ error: 'Isi niche atau judul video untuk arahan desain visual.' });
    }

    const prompt = [
      `Sebagai Art Director YouTube, rancang konsep visual harmonis untuk Banner Channel, Avatar (Foto Profil), dan Thumbnail Video Pertama.`,
      `Nama Channel: ${channelName}`,
      `Niche: ${niche || 'Konten Kreator'}`,
      `Judul Video Pertama: ${videoTitle || 'Belum ditentukan'}`,
      `Mood Visual: ${mood}`,
      `Berikan kode warna HEX kontras tinggi (WCAG jelas) yang selaras untuk niche ini.`,
      `Teks thumbnail harus singkat, maksimal 3-4 kata besar agar mudah terbaca di layar HP kecil!`,
      `Sertakan pula prompt visual berbahasa Inggris yang detail (siap disalin ke tool gambar AI pilihan pengguna jika dibutuhkan).`,
    ].join('\n');

    const data = await generateStructured<{
      paletteName: string;
      primaryColor: string;
      secondaryColor: string;
      accentColor: string;
      textColor: string;
      bannerTagline: string;
      bannerSubtext: string;
      avatarInitials: string;
      avatarSymbol: string;
      thumbnailHeadline: string;
      thumbnailSubline: string;
      thumbnailBadge: string;
      thumbnailLayout: string;
      designNotes: string;
      bannerPrompt: string;
      avatarPrompt: string;
      thumbnailPrompt: string;
    }>(YOUTUBE_MASTER_BASE, prompt, {
      type: 'object',
      properties: {
        paletteName: { type: 'string' },
        primaryColor: { type: 'string', description: 'Kode warna hex latar utama mis. #12151C' },
        secondaryColor: { type: 'string', description: 'Kode warna hex gradasi kedua mis. #1F2937' },
        accentColor: { type: 'string', description: 'Kode warna hex aksen kuat mis. #F59E0B' },
        textColor: { type: 'string', description: 'Kode warna hex teks utama mis. #FFFFFF' },
        bannerTagline: { type: 'string', description: 'Tagline banner 4-7 kata' },
        bannerSubtext: { type: 'string', description: 'Jadwal atau subteks pendek banner' },
        avatarInitials: { type: 'string', description: '1-2 huruf inisial kuat untuk avatar' },
        avatarSymbol: { type: 'string', description: 'Pilih satu dari: play, spark, bolt, camera, mic, book, chart, code, flame, compass' },
        thumbnailHeadline: { type: 'string', description: 'Teks besar thumbnail 2-4 kata saja' },
        thumbnailSubline: { type: 'string', description: 'Subteks pendukung pendek 2-4 kata' },
        thumbnailBadge: { type: 'string', description: 'Label sudut pendek mis. PEMULA, 2026, PANDUAN, BARU' },
        thumbnailLayout: { type: 'string', description: 'Pilih satu dari: impact, split, diagonal, editorial' },
        designNotes: { type: 'string', description: 'Penjelasan singkat 2 kalimat mengapa kombinasi warna dan teks ini memicu klik' },
        bannerPrompt: { type: 'string', description: 'Prompt bahasa Inggris detail rasio 16:9 untuk generator gambar AI' },
        avatarPrompt: { type: 'string', description: 'Prompt bahasa Inggris detail rasio 1:1 untuk foto profil/logo AI' },
        thumbnailPrompt: { type: 'string', description: 'Prompt bahasa Inggris detail rasio 16:9 untuk latar thumbnail AI' },
      },
      required: [
        'paletteName',
        'primaryColor',
        'secondaryColor',
        'accentColor',
        'textColor',
        'bannerTagline',
        'bannerSubtext',
        'avatarInitials',
        'avatarSymbol',
        'thumbnailHeadline',
        'thumbnailSubline',
        'thumbnailBadge',
        'thumbnailLayout',
        'designNotes',
        'bannerPrompt',
        'avatarPrompt',
        'thumbnailPrompt',
      ],
    });

    return res.json(data);
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// 7. Procedural HD Background Recipe Generator (non-paid gemini-helium)
app.post('/api/generate/background-recipe', async (req, res) => {
  try {
    const target = cleanStr(req.body?.target, 40) || 'banner';
    const channelName = cleanStr(req.body?.channelName, 120);
    const niche = cleanStr(req.body?.niche, 240);
    const videoTitle = cleanStr(req.body?.videoTitle, 240);
    const mood = cleanStr(req.body?.mood, 200);
    const styleHint = cleanStr(req.body?.styleHint, 120);

    if (!niche && !channelName && !videoTitle && !styleHint) {
      return res.status(400).json({ error: 'Isi niche, nama channel, judul video, atau arahan suasana.' });
    }

    const prompt =
      `Rancang 3 resep latar belakang visual HD kontras tinggi untuk ${target === 'thumbnail' ? 'Thumbnail YouTube 16:9' : 'Banner Channel YouTube 16:9'}.\n` +
      `Channel: ${channelName || '-'}\n` +
      `Niche: ${niche || '-'}\n` +
      `Judul Video: ${videoTitle || '-'}\n` +
      `Mood/Tone: ${mood || '-'}\n` +
      `Arahan Tambahan: ${styleHint || '-'}\n\n` +
      'Buat 3 variasi visual yang berbeda secara jelas (misalnya 1 gelap sinematik berenergi, 1 modern futuristik, 1 kontras tinggi berani). Pastikan warna dasar cukup gelap agar teks putih/emas sangat mudah terbaca.';

    const data = await generateStructured<{
      recipes: Array<{
        name: string;
        baseColor: string;
        midColor: string;
        endColor: string;
        glowColorA: string;
        glowColorB: string;
        motif: string;
        angleDeg: number;
        glowIntensity: number;
        grain: number;
      }>;
    }>(YOUTUBE_MASTER_BASE, prompt, {
      type: 'object',
      properties: {
        recipes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Nama singkat gaya latar 2-3 kata' },
              baseColor: { type: 'string', description: 'Hex gelap awal #RRGGBB' },
              midColor: { type: 'string', description: 'Hex tengah gradasi #RRGGBB' },
              endColor: { type: 'string', description: 'Hex akhir gelap #RRGGBB' },
              glowColorA: { type: 'string', description: 'Hex cahaya aksen utama #RRGGBB' },
              glowColorB: { type: 'string', description: 'Hex cahaya aksen kedua #RRGGBB' },
              motif: {
                type: 'string',
                description:
                  'Pilih satu dari: cinematic-rays, neon-grid, bokeh-glow, diagonal-prism, radial-spotlight, wave-horizon',
              },
              angleDeg: { type: 'number', description: 'Sudut gradasi 0 sampai 360' },
              glowIntensity: { type: 'number', description: 'Intensitas cahaya 0.35 sampai 0.95' },
              grain: { type: 'number', description: 'Tekstur grain halus 0.05 sampai 0.22' },
            },
            required: [
              'name',
              'baseColor',
              'midColor',
              'endColor',
              'glowColorA',
              'glowColorB',
              'motif',
              'angleDeg',
              'glowIntensity',
              'grain',
            ],
          },
        },
      },
      required: ['recipes'],
    });

    return res.json({ recipes: Array.isArray(data.recipes) ? data.recipes.slice(0, 3) : [] });
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// 8. 30-Day YouTube Content Calendar Generator
app.post('/api/generate/calendar', async (req, res) => {
  try {
    const channelName = cleanStr(req.body?.channelName, 120);
    const niche = cleanStr(req.body?.niche, 240);
    const audience = cleanStr(req.body?.audience, 240);
    const tone = cleanStr(req.body?.tone, 160);
    const mix = cleanStr(req.body?.mix, 80) || 'balanced';
    const focus = cleanStr(req.body?.focus, 300);

    if (!niche) {
      return res.status(400).json({ error: 'Isi topik atau niche channel terlebih dahulu.' });
    }

    const mixGuide =
      mix === 'shorts-heavy'
        ? 'Fokus sekitar 4 video panjang (long) dan 10 YouTube Shorts (short) dalam 30 hari.'
        : mix === 'long-heavy'
        ? 'Fokus sekitar 8 video panjang (long) dan 4 YouTube Shorts (short) dalam 30 hari.'
        : 'Seimbang: sekitar 6 video panjang (long) dan 8 YouTube Shorts (short) tersebar rapi di hari 1 sampai 30.';

    const prompt =
      `Susun rencana Kalender Konten YouTube 30 Hari yang realistis dan siap eksekusi untuk kreator.\n` +
      `Nama Channel: ${channelName || '-'}\n` +
      `Niche: ${niche}\n` +
      `Target Penonton: ${audience || 'Pemula Indonesia'}\n` +
      `Gaya Bahasa: ${tone || 'Santai & Praktis'}\n` +
      `Fokus/Kampanye Bulan Ini: ${focus || 'Pertumbuhan channel baru & bangun kepercayaan penonton'}\n` +
      `Komposisi: ${mixGuide}\n\n` +
      'Buat tepat 12 sampai 15 item konten dengan nilai `day` unik antara 1 sampai 30 berurutan. Setiap judul harus tajam, memancing klik alami, dan tidak generik.';

    const data = await generateStructured<{
      items: Array<{
        day: number;
        title: string;
        format: string;
        pillar: string;
        hookIdea: string;
        notes: string;
      }>;
    }>(YOUTUBE_MASTER_BASE, prompt, {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              day: { type: 'integer', description: 'Hari 1 sampai 30' },
              title: { type: 'string', description: 'Judul video siap pakai' },
              format: { type: 'string', description: 'Pilih long atau short' },
              pillar: { type: 'string', description: 'Pilar konten mis. Tutorial, Studi Kasus, Mitos vs Fakta, Quick Tip' },
              hookIdea: { type: 'string', description: 'Kalimat pembuka 3-10 detik pertama' },
              notes: { type: 'string', description: 'Catatan singkat produksi atau CTA' },
            },
            required: ['day', 'title', 'format', 'pillar', 'hookIdea', 'notes'],
          },
        },
      },
      required: ['items'],
    });

    const items = (Array.isArray(data.items) ? data.items : [])
      .slice(0, 30)
      .map((item, idx) => ({
        id: `cal-${Date.now().toString(36)}-${idx}`,
        day: Math.max(1, Math.min(30, Math.round(Number(item.day) || idx + 1))),
        title: cleanStr(item.title, 180) || `Ide Konten #${idx + 1}`,
        format: item.format === 'short' ? 'short' : 'long',
        pillar: cleanStr(item.pillar, 60) || 'Edukasi',
        hookIdea: cleanStr(item.hookIdea, 240),
        status: 'ide',
        notes: cleanStr(item.notes, 240),
      }))
      .sort((a, b) => a.day - b.day);

    return res.json({ items });
  } catch (err) {
    const info = extractErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

// JSON 404 for unknown /api routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KanalKit server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
