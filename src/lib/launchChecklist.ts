import type { StepId } from '../types';

export type ChecklistCategoryId = 'akun' | 'branding' | 'seo' | 'rilis';

export interface ChecklistTask {
  id: string;
  category: ChecklistCategoryId;
  title: string;
  tip: string;
  actionStep?: StepId;
  actionLabel?: string;
}

export const CHECKLIST_CATEGORIES: Array<{
  id: ChecklistCategoryId;
  title: string;
  description: string;
}> = [
  {
    id: 'akun',
    title: 'Akun & Keamanan Channel',
    description: 'Fondasi wajib agar fitur thumbnail kustom dan video panjang di atas 15 menit aktif.',
  },
  {
    id: 'branding',
    title: 'Branding & Tampilan Channel',
    description: 'Lengkapi identitas visual di YouTube Studio > Penyesuaian > Branding.',
  },
  {
    id: 'seo',
    title: 'Pengaturan SEO & Default Upload',
    description: 'Bantu algoritma YouTube mengenali topik channel Anda sejak hari pertama.',
  },
  {
    id: 'rilis',
    title: 'Rilis Video Pertama & Retensi',
    description: 'Optimasi akhir sebelum dan sesudah menekan tombol Publikasikan.',
  },
];

export const LAUNCH_CHECKLIST_TASKS: ChecklistTask[] = [
  // Akun & Keamanan
  {
    id: 'acc_2fa',
    category: 'akun',
    title: 'Aktifkan Verifikasi 2 Langkah di akun Google',
    tip: 'Wajib untuk melindungi channel dari pembajakan dan syarat daftar Program Partner YouTube.',
  },
  {
    id: 'acc_phone',
    category: 'akun',
    title: 'Verifikasi nomor HP di YouTube Studio (Fitur Menengah)',
    tip: 'Buka Setelan > Channel > Kelayakan Fitur agar bisa unggah thumbnail kustom dan video >15 menit.',
  },
  {
    id: 'acc_handle',
    category: 'akun',
    title: 'Kunci Nama Channel dan @handle unik',
    tip: 'Pastikan singkat, mudah dieja, dan konsisten dengan media sosial lainnya.',
    actionStep: 'names',
    actionLabel: 'Buka Ide Nama',
  },

  // Branding
  {
    id: 'brand_avatar',
    category: 'branding',
    title: 'Unggah Foto Profil / Avatar (800 × 800 px)',
    tip: 'Gunakan versi kontras tinggi yang tetap jelas saat tampil kecil di kolom komentar.',
    actionStep: 'avatar',
    actionLabel: 'Buka Avatar',
  },
  {
    id: 'brand_banner',
    category: 'branding',
    title: 'Unggah Banner Channel (2560 × 1440 px)',
    tip: 'Pastikan teks utama berada di area aman tengah agar tidak terpotong di layar HP.',
    actionStep: 'banner',
    actionLabel: 'Buka Banner',
  },
  {
    id: 'brand_watermark',
    category: 'branding',
    title: 'Pasang Watermark Video (opsional: logo/tombol Subscribe)',
    tip: 'Setel waktu tampil ke "Seluruh video" di tab Branding agar mudah diklik penonton desktop.',
  },
  {
    id: 'brand_about',
    category: 'branding',
    title: 'Isi Deskripsi Tentang & jadwal upload rutin',
    tip: 'Masukkan 1–2 kalimat pertama yang langsung menjelaskan manfaat channel bagi penonton.',
    actionStep: 'description',
    actionLabel: 'Buka Deskripsi SEO',
  },
  {
    id: 'brand_links',
    category: 'branding',
    title: 'Tambahkan email bisnis & tautan media sosial',
    tip: 'Gunakan email kontak yang berbeda dari email login utama demi keamanan.',
  },

  // SEO & Default Upload
  {
    id: 'seo_country',
    category: 'seo',
    title: 'Pilih Negara Domisili di Setelan > Channel > Info Dasar',
    tip: 'Pilih Indonesia (atau negara target penonton utama Anda).',
  },
  {
    id: 'seo_keywords',
    category: 'seo',
    title: 'Masukkan Kata Kunci Channel (Channel Keywords)',
    tip: 'Tempel 8–12 kata kunci utama sesuai niche dari halaman Deskripsi SEO KanalKit.',
    actionStep: 'description',
    actionLabel: 'Salin Kata Kunci',
  },
  {
    id: 'seo_audience',
    category: 'seo',
    title: 'Atur audiens default: "Tidak, bukan untuk anak-anak"',
    tip: 'Jika konten bukan khusus anak, setelan ini menjaga kolom komentar dan fitur notifikasi aktif.',
  },
  {
    id: 'seo_defaults',
    category: 'seo',
    title: 'Atur bahasa video & kategori di Default Upload',
    tip: 'Tetapkan Bahasa Indonesia dan kategori yang tepat agar video baru otomatis rapi.',
  },

  // Rilis Video Pertama
  {
    id: 'rel_video_hd',
    category: 'rilis',
    title: 'Unggah video pertama minimal resolusi 1080p (Tidak Publik dulu)',
    tip: 'Biarkan status Tidak Publik 30–60 menit agar pemrosesan HD dan pemeriksaan hak cipta selesai.',
  },
  {
    id: 'rel_title_desc',
    category: 'rilis',
    title: 'Pasang judul CTR tinggi, deskripsi SEO, dan tag video',
    tip: 'Letakkan kata kunci utama di awal judul dan 2 baris pertama deskripsi.',
    actionStep: 'script',
    actionLabel: 'Buka Skrip & SEO',
  },
  {
    id: 'rel_thumbnail',
    category: 'rilis',
    title: 'Pasang Thumbnail kustom (1280 × 720 px)',
    tip: 'Pastikan maksimal 3–4 kata besar dan mudah dibaca di layar HP.',
    actionStep: 'thumbnail',
    actionLabel: 'Buka Thumbnail',
  },
  {
    id: 'rel_endscreen',
    category: 'rilis',
    title: 'Tambahkan Layar Akhir (End Screen) & Kartu Info',
    tip: 'Arahkan penonton ke tombol Subscribe atau playlist resmi channel Anda.',
  },
  {
    id: 'rel_pinned',
    category: 'rilis',
    title: 'Tulis & sematkan (pin) komentar pemancing diskusi',
    tip: 'Ajukan 1 pertanyaan mudah dijawab untuk memicu komentar awal setelah rilis.',
  },
  {
    id: 'rel_publish_share',
    category: 'rilis',
    title: 'Ubah status ke Publik & bagikan ke media sosial',
    tip: 'Unduh semua aset ZIP atau cetak Brand Kit sebagai arsip rilis channel Anda.',
    actionStep: 'preview',
    actionLabel: 'Buka Pratinjau & ZIP',
  },
];
