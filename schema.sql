-- ============================================================================
-- SKEMA DATABASE RESMI FEBI (Fakultas Ekonomi dan Bisnis Islam)
-- Target: Neon Serverless PostgreSQL
-- Non-Destructive (CREATE TABLE IF NOT EXISTS) + Obfuscated Table Prefixes
-- ============================================================================

-- 1. Operator / Pengelola Fakultas (Hanya untuk Stealth Admin Portal)
CREATE TABLE IF NOT EXISTS febi_core_operators (
  id SERIAL PRIMARY KEY,
  uuid VARCHAR(36) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'editor' CHECK (role IN ('superadmin', 'editor')),
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ NULL DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Halaman Statis / Profil / Fasilitas / Layanan
CREATE TABLE IF NOT EXISTS febi_core_pages (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  menu_group VARCHAR(20) NOT NULL DEFAULT 'profil' CHECK (menu_group IN ('profil', 'akademik', 'fasilitas', 'layanan')),
  content TEXT NOT NULL,
  banner_image VARCHAR(500) NULL DEFAULT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Program Studi
CREATE TABLE IF NOT EXISTS febi_core_programs (
  id SERIAL PRIMARY KEY,
  prodi_name VARCHAR(200) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  degree VARCHAR(20) NOT NULL,
  accreditation VARCHAR(50) NOT NULL,
  vision_mission TEXT NOT NULL,
  career_prospects TEXT NOT NULL,
  curriculum_summary TEXT NOT NULL,
  thumbnail VARCHAR(500) NULL DEFAULT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Direktori Dosen & Tenaga Kependidikan
CREATE TABLE IF NOT EXISTS febi_core_lecturers (
  id SERIAL PRIMARY KEY,
  nidn_nip VARCHAR(50) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  photo_url VARCHAR(500) NULL DEFAULT NULL,
  role_type VARCHAR(20) NOT NULL DEFAULT 'dosen' CHECK (role_type IN ('dosen', 'tendik')),
  program_id INTEGER NULL DEFAULT NULL REFERENCES febi_core_programs(id) ON DELETE SET NULL ON UPDATE CASCADE,
  functional_position VARCHAR(100) NOT NULL,
  expertise VARCHAR(255) NOT NULL,
  scholar_url VARCHAR(500) NULL DEFAULT NULL,
  sinta_url VARCHAR(500) NULL DEFAULT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_febi_lect_prog ON febi_core_lecturers (program_id);

-- 5. Agenda & Kalender Akademik
CREATE TABLE IF NOT EXISTS febi_core_events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  event_category VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL DEFAULT NULL,
  location_or_note VARCHAR(255) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_febi_event_dates ON febi_core_events (start_date, academic_year);

-- 6. Repositori Dokumen & SK Akademik
CREATE TABLE IF NOT EXISTS febi_core_documents (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  doc_category VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_size VARCHAR(50) NOT NULL,
  download_count INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Kategori Berita
CREATE TABLE IF NOT EXISTS febi_core_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE
);

-- 8. Portal Berita & Pengumuman
CREATE TABLE IF NOT EXISTS febi_core_posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  thumbnail VARCHAR(500) NULL DEFAULT NULL,
  category_id INTEGER NULL DEFAULT NULL REFERENCES febi_core_categories(id) ON DELETE SET NULL ON UPDATE CASCADE,
  author_id INTEGER NULL DEFAULT NULL REFERENCES febi_core_operators(id) ON DELETE SET NULL ON UPDATE CASCADE,
  views INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_febi_post_status ON febi_core_posts (status, published_at);

-- 9. Galeri Fasilitas & Aktivitas Mahasiswa
CREATE TABLE IF NOT EXISTS febi_core_gallery (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Pengaturan Situs (Sambutan Dekan, Statistik, Kontak, Link SIAKAD/PMB)
CREATE TABLE IF NOT EXISTS febi_core_settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Log Jebakan Honeypot & Blokir IP
CREATE TABLE IF NOT EXISTS febi_sec_honeypot_logs (
  id SERIAL PRIMARY KEY,
  ip_address VARCHAR(45) NOT NULL,
  user_agent TEXT NOT NULL,
  trap_endpoint VARCHAR(255) NOT NULL,
  attack_type VARCHAR(100) NOT NULL,
  payload_attempt TEXT NOT NULL,
  is_blocked BOOLEAN NOT NULL DEFAULT TRUE,
  blocked_until TIMESTAMPTZ NULL DEFAULT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_febi_sec_ip ON febi_sec_honeypot_logs (ip_address, is_blocked);

-- ============================================================================
-- SEEDER AWAL REALISTIS FEBI (Idempoten - ON CONFLICT DO NOTHING)
-- ============================================================================

-- Default Superadmin: admin@febi.ac.id / FebiAdmin2026! (bcrypt cost 10)
INSERT INTO febi_core_operators (id, uuid, name, email, password_hash, role) VALUES
(1, '7b9e4b10-3c4f-4d2e-9a1b-112233445566', 'Administrator Utama FEBI', 'admin@febi.ac.id', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'superadmin')
ON CONFLICT DO NOTHING;

-- Program Studi FEBI
INSERT INTO febi_core_programs (id, prodi_name, slug, degree, accreditation, vision_mission, career_prospects, curriculum_summary, thumbnail) VALUES
(1, 'Ekonomi Syariah', 'ekonomi-syariah', 'S1', 'Unggul (BAN-PT)', 'Menjadi Program Studi Ekonomi Syariah terkemuka dalam integrasi keilmuan ekonomi modern dan nilai-nilai syariah pada tahun 2030.', 'Analis Ekonomi Syariah, Peneliti Kebijakan Publik, Konsultan ZISWAF, Wirausaha Syariah, Praktisi Lembaga Keuangan Syariah.', '<p>Kurikulum berbasis Outcome-Based Education (OBE) 144 SKS mencakup Ekonomi Mikro & Makro Islam, Fiqh Muamalah Kontemporer, Ekonometrika, dan Manajemen Zakat & Wakaf Produktif.</p>', '/images/prodi-eksyar.jpg'),
(2, 'Perbankan Syariah', 'perbankan-syariah', 'S1', 'Unggul (LAMEMBA)', 'Mencetak bankir syariah profesional yang menguasai teknologi finansial (fintech) syariah dan tata kelola perbankan berstandar internasional.', 'Account Officer Bank Syariah, Risk Management Officer, Sharia Compliance Auditor, Manajer Operasional BPRS, Analis Pembiayaan.', '<p>Kurikulum terapan 144 SKS dilengkapi praktikum Laboratorium Bank Mini Syariah, Akuntansi Perbankan Syariah (PSAK 101-112), Manajemen Risiko, dan Fintech Syariah.</p>', '/images/prodi-pbs.jpg'),
(3, 'Manajemen Bisnis Syariah', 'manajemen-bisnis-syariah', 'S1', 'Baik Sekali (LAMEMBA)', 'Mengembangkan pemimpin bisnis yang beretika rabbani, inovatif dalam kewirausahaan digital, dan tangguh di pasar global.', 'Business Development Manager, Sharia Marketing Strategist, Halal Supply Chain Specialist, Entrepreneur, Konsultan Manajemen.', '<p>Kurikulum 144 SKS mencakup Manajemen Pemasaran Islami, Manajemen Operasi & Rantai Pasok Halal, Kewirausahaan Digital, dan Etika Bisnis Islam.</p>', '/images/prodi-mbs.jpg'),
(4, 'Akuntansi Syariah', 'akuntansi-syariah', 'S1', 'Baik Sekali (LAMEMBA)', 'Menghasilkan akuntan dan auditor syariah yang berintegritas tinggi, mahir sistem informasi akuntansi, dan berwawasan global.', 'Akuntan Publik & Syariah, Auditor Internal Lembaga Keuangan Syariah, Tax Consultant, Analis Laporan Keuangan, Dewan Pengawas Syariah.', '<p>Kurikulum 144 SKS mencakup Standar Akuntansi Keuangan Syariah, Audit Syariah, Perpajakan, Sistem Informasi Akuntansi, dan Forensik Akuntansi.</p>', '/images/prodi-aksyar.jpg')
ON CONFLICT DO NOTHING;

-- Halaman Profil & Layanan
INSERT INTO febi_core_pages (id, title, slug, menu_group, content, banner_image, is_published) VALUES
(1, 'Visi, Misi & Tujuan Fakultas', 'visi-misi', 'profil', '<h2>Visi Fakultas Ekonomi dan Bisnis Islam</h2><p>Menjadi Fakultas Ekonomi dan Bisnis Islam yang unggul, inovatif, dan bereputasi internasional dalam pengembangan ilmu ekonomi, keuangan, dan bisnis berbasis nilai-nilai keislaman pada tahun 2030.</p><h3>Misi Utama</h3><ul><li>Menyelenggarakan pendidikan tinggi ekonomi dan bisnis Islam berstandar mutu nasional dan internasional.</li><li>Mengembangkan penelitian terapan di bidang keuangan syariah, industri halal, dan pemberdayaan ekonomi umat.</li><li>Melaksanakan pengabdian kepada masyarakat berbasis riset dan kemitraan strategis.</li></ul>', NULL, TRUE),
(2, 'Sejarah & Tonggak Perkembangan', 'sejarah', 'profil', '<h2>Sejarah Berdirinya FEBI</h2><p>Fakultas Ekonomi dan Bisnis Islam (FEBI) lahir dari kebutuhan mendesak masyarakat dan industri keuangan syariah terhadap sumber daya manusia yang kompeten secara teknis sekaligus kokoh dalam etika muamalah.</p><p>Sejak berdirinya, FEBI terus bertransformasi dengan menghadirkan laboratorium Bank Mini Syariah, Galeri Investasi Syariah BEI, serta jejaring kemitraan dengan perbankan syariah nasional.</p>', NULL, TRUE),
(3, 'Struktur Organisasi & Pimpinan', 'struktur-organisasi', 'profil', '<h2>Struktur Pimpinan Fakultas</h2><p>Tata kelola FEBI dijalankan secara transparan dan akuntabel oleh Dekan, Wakil Dekan Bidang Akademik & Kelembagaan, Wakil Dekan Bidang Administrasi Umum & Keuangan, Wakil Dekan Bidang Kemahasiswaan & Kerja Sama, serta para Ketua Program Studi.</p>', NULL, TRUE),
(4, 'Laboratorium & Sarana Prasarana', 'fasilitas', 'fasilitas', '<h2>Fasilitas Unggulan FEBI</h2><p>FEBI menyediakan ekosistem pembelajaran modern: Laboratorium Bank Mini Syariah, Galeri Investasi Syariah bekerja sama dengan Bursa Efek Indonesia, Ruang Kelas Pintar (Smart Classroom), Perpustakaan Digital, dan Inkubator Bisnis Halal.</p>', NULL, TRUE)
ON CONFLICT DO NOTHING;

-- Direktori Dosen & Tendik
INSERT INTO febi_core_lecturers (id, nidn_nip, full_name, photo_url, role_type, program_id, functional_position, expertise, scholar_url, sinta_url, sort_order, is_active) VALUES
(1, '2015048201', 'Prof. Dr. H. Ahmad Fauzi, M.Ag.', NULL, 'dosen', 1, 'Guru Besar / Dekan FEBI', 'Ekonomi Moneter Islam & Kebijakan Fiskal Syariah', 'https://scholar.google.com', 'https://sinta.kemdikbud.go.id', 1, TRUE),
(2, '2018098502', 'Dr. Siti Nurhaliza, M.E.I.', NULL, 'dosen', 2, 'Lektor Kepala / Wakil Dekan I', 'Manajemen Risiko Perbankan Syariah & Fintech', 'https://scholar.google.com', 'https://sinta.kemdikbud.go.id', 2, TRUE),
(3, '2020118803', 'Muhammad Ridwan, M.Sc., CFP.', NULL, 'dosen', 3, 'Lektor / Kaprodi MBS', 'Pemasaran Syariah & Ekosistem Industri Halal', 'https://scholar.google.com', 'https://sinta.kemdikbud.go.id', 3, TRUE),
(4, '2019039004', 'Fitriani Rahmawati, M.Ak., SAS.', NULL, 'dosen', 4, 'Lektor / Kaprodi Akuntansi Syariah', 'Akuntansi ZISWAF & Audit Kepatuhan Syariah', 'https://scholar.google.com', 'https://sinta.kemdikbud.go.id', 4, TRUE),
(5, '19890514201801', 'Hendra Wijaya, S.Kom., M.M.', NULL, 'tendik', NULL, 'Kepala Bagian Tata Usaha & Akademik', 'Administrasi Akademik & Sistem Informasi SIAKAD', NULL, NULL, 5, TRUE)
ON CONFLICT DO NOTHING;

-- Agenda & Kalender Akademik
INSERT INTO febi_core_events (id, title, event_category, start_date, end_date, location_or_note, academic_year, is_published) VALUES
(1, 'Registrasi Ulang & Pengisian KRS Semester Genap', 'Pendaftaran', '2026-02-02', '2026-02-13', 'Portal SIAKAD Online & Bagian Akademik FEBI', '2025/2026', TRUE),
(2, 'Kuliah Perdana & Stadium Generale Ekonomi Syariah', 'Seminar', '2026-02-16', NULL, 'Auditorium Utama Gedung FEBI Lt. 3', '2025/2026', TRUE),
(3, 'Ujian Tengah Semester (UTS) Genap', 'Ujian UTS/UAS', '2026-04-06', '2026-04-17', 'Seluruh Ruang Kuliah FEBI', '2025/2026', TRUE),
(4, 'Batas Akhir Pendaftaran Seminar Proposal Skripsi', 'Skripsi & Yudisium', '2026-05-15', NULL, 'Sekretariat Program Studi Masing-masing', '2025/2026', TRUE),
(5, 'Ujian Akhir Semester (UAS) Genap', 'Ujian UTS/UAS', '2026-06-15', '2026-06-26', 'Seluruh Ruang Kuliah FEBI', '2025/2026', TRUE)
ON CONFLICT DO NOTHING;

-- Repositori Dokumen & SK Akademik
INSERT INTO febi_core_documents (id, title, slug, doc_category, description, file_url, file_size, download_count, published_at) VALUES
(1, 'Buku Pedoman Akademik FEBI Tahun 2025/2026', 'pedoman-akademik-2025-2026', 'Pedoman Akademik', 'Panduan lengkap peraturan akademik, sistem SKS, etika mahasiswa, dan tata cara penyusunan tugas akhir.', '/uploads/sample-pedoman-akademik.pdf', '2.4 MB', 342, '2025-09-01 08:00:00+07'),
(2, 'Jadwal Perkuliahan Semester Genap 2025/2026', 'jadwal-kuliah-genap-2025-2026', 'Jadwal Kuliah', 'Jadwal resmi mata kuliah, dosen pengampu, dan ruang kelas untuk seluruh Program Studi S1 FEBI.', '/uploads/sample-jadwal-kuliah.pdf', '1.1 MB', 518, '2026-01-20 09:30:00+07'),
(3, 'Formulir Pengajuan Judul & Pembimbing Skripsi', 'formulir-pengajuan-skripsi', 'Formulir Skripsi', 'Template resmi pengajuan judul proposal skripsi dan persetujuan dosen pembimbing.', '/uploads/sample-form-skripsi.pdf', '480 KB', 214, '2025-10-12 10:00:00+07'),
(4, 'Sertifikat Akreditasi Unggul Prodi Ekonomi Syariah', 'sertifikat-akreditasi-eksyar', 'Sertifikat Akreditasi', 'Salinan resmi SK dan Sertifikat Akreditasi Program Studi S1 Ekonomi Syariah dari BAN-PT.', '/uploads/sample-akreditasi-eksyar.pdf', '850 KB', 165, '2025-08-15 11:00:00+07')
ON CONFLICT DO NOTHING;

-- Kategori Berita
INSERT INTO febi_core_categories (id, name, slug) VALUES
(1, 'Berita Fakultas', 'berita-fakultas'),
(2, 'Prestasi Mahasiswa', 'prestasi-mahasiswa'),
(3, 'Penelitian & Pengabdian', 'penelitian-pengabdian'),
(4, 'Pengumuman Akademik', 'pengumuman-akademik')
ON CONFLICT DO NOTHING;

-- Berita Awal
INSERT INTO febi_core_posts (id, title, slug, excerpt, content, thumbnail, category_id, author_id, views, status, published_at) VALUES
(1, 'FEBI Gelar Seminar Nasional Ekosistem Keuangan Syariah dan Digitalisasi UMKM Halal', 'seminar-nasional-keuangan-syariah-umkm-halal', 'Ratusan akademisi, praktisi perbankan syariah, dan pelaku UMKM menghadiri forum tahunan FEBI membahas akselerasi pembiayaan syariah digital.', '<p>Fakultas Ekonomi dan Bisnis Islam (FEBI) sukses menyelenggarakan Seminar Nasional bertema <em>Akselerasi Ekosistem Keuangan Syariah untuk Pemberdayaan UMKM Halal</em> di Auditorium Utama.</p><p>Dekan FEBI menyampaikan bahwa sinergi antara perguruan tinggi, OJK, dan perbankan syariah menjadi kunci mencetak talenta digital yang memahami kepatuhan syariah.</p>', NULL, 1, 1, 245, 'published', '2026-02-10 09:00:00+07'),
(2, 'Mahasiswa Perbankan Syariah Raih Juara 1 Kompetisi Pasar Modal Syariah Nasional', 'juara-1-kompetisi-pasar-modal-syariah-nasional', 'Tim delegasi Galeri Investasi Syariah FEBI berhasil mengungguli 48 universitas dalam ajang Sharia Capital Market Competition.', '<p>Prestasi membanggakan kembali ditorehkan oleh mahasiswa Program Studi Perbankan Syariah FEBI. Tim analis saham syariah berhasil meraih Juara 1 Nasional dengan riset portofolio saham indeks ISSI.</p>', NULL, 2, 1, 189, 'published', '2026-01-28 14:15:00+07'),
(3, 'Penerimaan Mahasiswa Baru Jalur Prestasi Akademik & Tahfidz Resmi Dibuka', 'pmb-jalur-prestasi-tahfidz-dibuka', 'Calon mahasiswa berprestasi akademik maupun penghafal Al-Quran berkesempatan memperoleh beasiswa penuh kuliah di FEBI.', '<p>FEBI membuka kesempatan seluas-luasnya bagi putra-putri terbaik bangsa untuk bergabung melalui Jalur Prestasi Akademik dan Beasiswa Tahfidz untuk empat program studi unggulan.</p>', NULL, 4, 1, 412, 'published', '2026-01-15 08:30:00+07')
ON CONFLICT DO NOTHING;

-- Galeri Fasilitas & Aktivitas
INSERT INTO febi_core_gallery (id, title, category, description, image_url) VALUES
(1, 'Laboratorium Bank Mini Syariah', 'Fasilitas', 'Simulasi operasional teller, customer service, dan pembiayaan akad syariah secara langsung.', '/images/galeri-bank-mini.jpg'),
(2, 'Galeri Investasi Syariah BEI', 'Fasilitas', 'Pusat edukasi dan analisis pasar modal syariah terintegrasi data Bursa Efek Indonesia.', '/images/galeri-investasi.jpg'),
(3, 'Ruang Kelas Pintar (Smart Classroom)', 'Fasilitas', 'Ruang perkuliahan interaktif dilengkapi smart board, audio-visual modern, dan akses Wi-Fi cepat.', '/images/galeri-smart-class.jpg'),
(4, 'Perpustakaan & Islamic Economics Corner', 'Fasilitas', 'Koleksi ribuan referensi buku ekonomi Islam, jurnal internasional terindeks, dan ruang baca nyaman.', '/images/galeri-perpustakaan.jpg')
ON CONFLICT DO NOTHING;

-- Pengaturan Situs
INSERT INTO febi_core_settings (setting_key, setting_value) VALUES
('site_name', 'FEBI — Fakultas Ekonomi dan Bisnis Islam'),
('site_short_name', 'FEBI'),
('site_tagline', 'Membangun Peradaban Ekonomi Syariah yang Unggul & Berintegritas'),
('contact_phone', '(021) 7401-2345'),
('contact_email', 'humas@febi.ac.id'),
('contact_address', 'Jl. Ir. H. Juanda No. 95, Kampus Terpadu Ekonomi Islam'),
('office_hours', 'Senin – Jumat: 08.00 – 16.00 WIB'),
('dean_name', 'Prof. Dr. H. Ahmad Fauzi, M.Ag.'),
('dean_title', 'Dekan Fakultas Ekonomi dan Bisnis Islam'),
('dean_welcome', 'Selamat datang di portal resmi Fakultas Ekonomi dan Bisnis Islam (FEBI). Kami berkomitmen melahirkan generasi ekonom, bankir, akuntan, dan wirausahawan syariah yang tidak hanya unggul dalam penguasaan teknologi dan analisis bisnis modern, tetapi juga kokoh dalam integritas moral dan prinsip muamalah Islam.'),
('stat_programs', '4 Prodi'),
('stat_students', '2.850+'),
('stat_accreditation', 'Unggul'),
('stat_partners', '45+ Mitra'),
('siakad_url', 'https://siakad.febi.ac.id'),
('pmb_url', 'https://pmb.febi.ac.id')
ON CONFLICT (setting_key) DO NOTHING;

-- Sinkronisasi sequence SERIAL agar INSERT berikutnya tidak bentrok dengan ID seeder
SELECT setval(pg_get_serial_sequence('febi_core_operators', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_operators), 1));
SELECT setval(pg_get_serial_sequence('febi_core_programs', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_programs), 1));
SELECT setval(pg_get_serial_sequence('febi_core_pages', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_pages), 1));
SELECT setval(pg_get_serial_sequence('febi_core_lecturers', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_lecturers), 1));
SELECT setval(pg_get_serial_sequence('febi_core_events', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_events), 1));
SELECT setval(pg_get_serial_sequence('febi_core_documents', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_documents), 1));
SELECT setval(pg_get_serial_sequence('febi_core_categories', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_categories), 1));
SELECT setval(pg_get_serial_sequence('febi_core_posts', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_posts), 1));
SELECT setval(pg_get_serial_sequence('febi_core_gallery', 'id'), COALESCE((SELECT MAX(id) FROM febi_core_gallery), 1));
