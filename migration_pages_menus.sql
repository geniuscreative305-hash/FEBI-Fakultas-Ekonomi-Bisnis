-- ============================================================================
-- MIGRASI NON-DESTRUKTIF: HALAMAN DINAMIS (pages) & NAVIGASI MENU (navigation_menus)
-- Target: Neon Serverless PostgreSQL
-- Aman dijalankan berulang kali (CREATE TABLE IF NOT EXISTS + ON CONFLICT DO NOTHING)
-- ============================================================================

-- 1. Tabel pages (Halaman Dinamis ala WordPress Pages)
CREATE TABLE IF NOT EXISTS pages (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  content TEXT NOT NULL DEFAULT '',
  banner_url TEXT NULL DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pages_status_slug ON pages (status, slug);

-- 2. Tabel navigation_menus (Struktur Menu & Dropdown Dinamis ala Appearance > Menus)
CREATE TABLE IF NOT EXISTS navigation_menus (
  id SERIAL PRIMARY KEY,
  label VARCHAR(120) NOT NULL,
  url VARCHAR(500) NOT NULL,
  target_type VARCHAR(40) NOT NULL DEFAULT 'internal' CHECK (target_type IN ('page', 'prodi', 'post_category', 'internal', 'custom')),
  parent_id INTEGER NULL DEFAULT NULL REFERENCES navigation_menus(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_nav_menus_parent_order ON navigation_menus (parent_id, order_index);

-- ============================================================================
-- SEEDER AWAL HALAMAN DINAMIS (Idempoten - ON CONFLICT DO NOTHING)
-- ============================================================================
INSERT INTO pages (id, title, slug, content, banner_url, status) VALUES
(1, 'Visi, Misi & Tujuan Fakultas', 'visi-misi', '<h2>Visi Fakultas Ekonomi dan Bisnis Islam</h2><p>Menjadi Fakultas Ekonomi dan Bisnis Islam yang unggul, inovatif, dan bereputasi internasional dalam pengembangan ilmu ekonomi, keuangan, dan bisnis berbasis nilai-nilai keislaman pada tahun 2030.</p><h3>Misi Utama</h3><ul><li>Menyelenggarakan pendidikan tinggi ekonomi dan bisnis Islam berstandar mutu nasional dan internasional.</li><li>Mengembangkan penelitian terapan di bidang keuangan syariah, industri halal, dan pemberdayaan ekonomi umat.</li><li>Melaksanakan pengabdian kepada masyarakat berbasis riset dan kemitraan strategis.</li></ul>', NULL, 'published'),
(2, 'Sejarah Fakultas', 'sejarah-fakultas', '<h2>Sejarah Berdirinya FEBI</h2><p>Fakultas Ekonomi dan Bisnis Islam (FEBI) lahir dari kebutuhan mendesak masyarakat dan industri keuangan syariah terhadap sumber daya manusia yang kompeten secara teknis sekaligus kokoh dalam etika muamalah.</p><p>Sejak berdirinya, FEBI terus bertransformasi dengan menghadirkan laboratorium Bank Mini Syariah, Galeri Investasi Syariah BEI, serta jejaring kemitraan dengan perbankan syariah nasional.</p>', NULL, 'published'),
(3, 'Struktur Organisasi', 'struktur-organisasi', '<h2>Struktur Pimpinan Fakultas</h2><p>Tata kelola FEBI dijalankan secara transparan dan akuntabel oleh Dekan, Wakil Dekan Bidang Akademik & Kelembagaan, Wakil Dekan Bidang Administrasi Umum & Keuangan, Wakil Dekan Bidang Kemahasiswaan & Kerja Sama, serta para Ketua Program Studi.</p>', NULL, 'published')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- SEEDER AWAL MENU NAVIGASI FEBI (Idempoten - ON CONFLICT DO NOTHING)
-- ============================================================================
INSERT INTO navigation_menus (id, label, url, target_type, parent_id, order_index, is_active, open_in_new_tab) VALUES
(1, 'Beranda', '/', 'internal', NULL, 1, TRUE, FALSE),
(2, 'Profil', '/halaman/visi-misi', 'page', NULL, 2, TRUE, FALSE),
(3, 'Akademik', '/akademik/ekonomi-syariah', 'internal', NULL, 3, TRUE, FALSE),
(4, 'Fasilitas', '/fasilitas', 'internal', NULL, 4, TRUE, FALSE),
(5, 'Dokumen', '/dokumen', 'internal', NULL, 5, TRUE, FALSE),
(6, 'Berita', '/berita', 'internal', NULL, 6, TRUE, FALSE),
(7, 'Kontak', '/kontak', 'internal', NULL, 7, TRUE, FALSE),
-- Dropdown Profil
(8, 'Visi, Misi & Tujuan', '/halaman/visi-misi', 'page', 2, 1, TRUE, FALSE),
(9, 'Sejarah Fakultas', '/halaman/sejarah-fakultas', 'page', 2, 2, TRUE, FALSE),
(10, 'Struktur Organisasi', '/halaman/struktur-organisasi', 'page', 2, 3, TRUE, FALSE),
(11, 'Direktori Dosen & Tendik', '/dosen', 'internal', 2, 4, TRUE, FALSE),
-- Dropdown Akademik
(12, 'S1 Ekonomi Syariah', '/prodi/ekonomi-syariah', 'prodi', 3, 1, TRUE, FALSE),
(13, 'S1 Perbankan Syariah', '/prodi/perbankan-syariah', 'prodi', 3, 2, TRUE, FALSE),
(14, 'S1 Manajemen Bisnis Syariah', '/prodi/manajemen-bisnis-syariah', 'prodi', 3, 3, TRUE, FALSE),
(15, 'S1 Akuntansi Syariah', '/prodi/akuntansi-syariah', 'prodi', 3, 4, TRUE, FALSE),
(16, 'Kalender Akademik', '/kalender-akademik', 'internal', 3, 5, TRUE, FALSE)
ON CONFLICT (id) DO NOTHING;

-- Sinkronisasi sequence SERIAL agar INSERT berikutnya tidak bentrok
SELECT setval(pg_get_serial_sequence('pages', 'id'), COALESCE((SELECT MAX(id) FROM pages), 1));
SELECT setval(pg_get_serial_sequence('navigation_menus', 'id'), COALESCE((SELECT MAX(id) FROM navigation_menus), 1));

