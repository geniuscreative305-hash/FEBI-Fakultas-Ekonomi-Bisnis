-- ============================================================
-- FEBI CMS: Migration Hero Slides (Non-Destructif)
-- Target: Neon Serverless PostgreSQL
-- ============================================================

-- Tabel hero_slides
CREATE TABLE IF NOT EXISTS hero_slides (
  id           SERIAL PRIMARY KEY,
  badge_label  VARCHAR(100)  NOT NULL DEFAULT '',
  title        VARCHAR(255)  NOT NULL,
  description  TEXT          NOT NULL DEFAULT '',
  image_url    TEXT          NOT NULL DEFAULT '',
  cta1_text    VARCHAR(80)   NOT NULL DEFAULT '',
  cta1_url     VARCHAR(500)  NOT NULL DEFAULT '/',
  cta2_text    VARCHAR(80)   NOT NULL DEFAULT '',
  cta2_url     VARCHAR(500)  NOT NULL DEFAULT '',
  order_index  INTEGER       NOT NULL DEFAULT 0,
  is_active    BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Index untuk performa query slide aktif
CREATE INDEX IF NOT EXISTS idx_hero_slides_order ON hero_slides (order_index) WHERE is_active = TRUE;

-- Data slide awal (tidak overwrite jika sudah ada)
INSERT INTO hero_slides (badge_label, title, description, image_url, cta1_text, cta1_url, cta2_text, cta2_url, order_index, is_active)
VALUES
  (
    'Fakultas Ekonomi dan Bisnis Islam',
    'Membangun Peradaban Ekonomi Syariah yang Unggul',
    'Pusat pendidikan tinggi ekonomi, perbankan, akuntansi, dan manajemen bisnis syariah berstandar nasional dan internasional.',
    '',
    'Pendaftaran Mahasiswa Baru',
    '/',
    'Jelajahi Profil Fakultas',
    '/halaman/profil',
    0,
    TRUE
  ),
  (
    'Program Studi Unggulan',
    'Empat Prodi Terakreditasi Unggul Siap Mencetak Ekonom Masa Depan',
    'S1 Ekonomi Syariah, S1 Perbankan Syariah, S1 Manajemen Bisnis Syariah, S1 Akuntansi Syariah.',
    '',
    'Lihat Program Studi',
    '/akademik/kalender',
    'Unduh Brosur',
    '/dokumen',
    1,
    TRUE
  ),
  (
    'Riset & Pengabdian',
    'Kolaborasi Akademik Berskala Nasional & Internasional',
    'Penelitian komprehensif di bidang ekonomi Islam, keuangan syariah, dan pemberdayaan masyarakat.',
    '',
    'Berita Terkini',
    '/berita',
    'Direktori Dosen',
    '/dosen',
    2,
    TRUE
  )
ON CONFLICT DO NOTHING;

