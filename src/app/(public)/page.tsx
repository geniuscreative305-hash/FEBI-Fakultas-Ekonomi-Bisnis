import Link from 'next/link';
import {
  ArrowRight,
  Bank,
  BookOpenText,
  Buildings,
  Certificate,
  ChalkboardTeacher,
  ChartLineUp,
  Desktop,
  GraduationCap,
  Handshake,
  Scales,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr';
import {
  getGalleryItems,
  getPostsPaginated,
  getPrograms,
  getSiteSettings,
} from '@/lib/public-data';

export const dynamic = 'force-dynamic';

const PILLAR_CARDS = [
  {
    title: 'Kurikulum Syariah Terintegrasi',
    desc: 'Memadukan teori ekonomi modern dengan prinsip fiqih muamalah.',
    icon: Scales,
  },
  {
    title: 'Dosen & Peneliti Berpengalaman',
    desc: 'Dibimbing akademisi bergelar Doktor dan praktisi industri halal.',
    icon: ChalkboardTeacher,
  },
  {
    title: 'Lab Bank Mini & Galeri Investasi',
    desc: 'Praktikum perbankan syariah dan pasar modal berbasis data riil.',
    icon: Bank,
  },
  {
    title: 'Karakter & Etika Profesional',
    desc: 'Pembinaan integritas moral, kepemimpinan, dan jiwa wirausaha.',
    icon: Certificate,
  },
  {
    title: 'Jejaring Industri & Global',
    desc: 'Kemitraan aktif dengan perbankan syariah, OJK, dan lembaga zakat.',
    icon: Handshake,
  },
];

const FACILITIES = [
  {
    title: 'Lab Bank Mini Syariah',
    desc: 'Simulasi operasional teller, customer service, dan pembiayaan akad syariah.',
    icon: Bank,
    tag: 'Praktikum Perbankan',
  },
  {
    title: 'Ruang Kelas Pintar',
    desc: 'Ruang kuliah interaktif dilengkapi perangkat multimedia dan konferensi video.',
    icon: Desktop,
    tag: 'Pembelajaran Digital',
  },
  {
    title: 'Perpustakaan Ekonomi Islam',
    desc: 'Koleksi literatur klasik muamalah, jurnal internasional, dan akses e-resources.',
    icon: BookOpenText,
    tag: 'Riset & Literasi',
  },
  {
    title: 'Galeri Investasi Syariah',
    desc: 'Akses langsung edukasi pasar modal syariah bekerja sama dengan BEI dan sekuritas.',
    icon: ChartLineUp,
    tag: 'Pasar Modal',
  },
];

export default async function HomePage() {
  const [settings, programs, gallery, postsData] = await Promise.all([
    getSiteSettings(),
    getPrograms(),
    getGalleryItems(5),
    getPostsPaginated({ page: 1, pageSize: 3 }),
  ]);

  const stats = [
    { label: 'Program Studi', value: settings.stat_programs || '4 Prodi', icon: GraduationCap },
    { label: 'Mahasiswa Aktif', value: settings.stat_students || '2.850+', icon: UsersThree },
    { label: 'Status Akreditasi', value: settings.stat_accreditation || 'Unggul', icon: Certificate },
    { label: 'Mitra Industri', value: settings.stat_partners || '45+ Mitra', icon: Buildings },
  ];

  return (
    <div className="bg-white">
      {/* 1. Hero Banner Full Width */}
      <section className="relative bg-febi-green text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#0B251C] via-[#11382B] to-[#1D5441]"
          aria-hidden="true"
        />
        {/* Subtle geometric architectural grid pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(245, 184, 65, 0.5) 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-28 lg:pt-24 lg:pb-36">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-febi-gold text-xs font-semibold uppercase tracking-wider mb-6">
              Fakultas Ekonomi dan Bisnis Islam
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] tracking-tight text-white">
              Membangun Peradaban{' '}
              <span className="text-febi-gold">Ekonomi Syariah</span> yang Unggul
            </h1>
            <p className="mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              {settings.site_tagline}. Pusat pendidikan tinggi ekonomi, perbankan, akuntansi,
              dan manajemen bisnis syariah berstandar nasional dan internasional.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={settings.pmb_url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-febi-gold hover:bg-febi-gold-hover text-febi-green font-bold text-sm shadow-md transition-all duration-200"
              >
                <span>Pendaftaran Mahasiswa Baru</span>
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </a>
              <Link
                href="/profil/visi-misi"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/35 bg-white/5 hover:bg-white/15 text-white font-semibold text-sm transition-all duration-200"
              >
                <span>Jelajahi Profil Fakultas</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Floating 5-Pillar Strip */}
      <section aria-label="Pilar Keunggulan FEBI" className="relative z-20 -mt-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-5 sm:p-6">
            {PILLAR_CARDS.map((pillar) => {
              const IconComponent = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3.5 p-2 rounded-xl hover:bg-febi-bg transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-febi-green-soft text-febi-green flex items-center justify-center shrink-0">
                    <IconComponent size={22} weight="duotone" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-sans text-sm font-bold text-febi-green leading-snug">
                      {pillar.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Welcome & Statistik Fakultas */}
      <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Kolom Kiri: Visual Kegiatan Akademik */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-febi-green p-8 text-white shadow-lg">
              <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-febi-green-light to-[#0B251C] border border-white/10 p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-febi-gold text-febi-green text-xs font-bold uppercase tracking-wider">
                    Kampus Ekonomi Islam
                  </span>
                  <Buildings size={28} className="text-febi-gold" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-serif text-2xl font-bold leading-snug">
                    Integrasi Keilmuan Ekonomi Modern &amp; Nilai Syariah
                  </p>
                  <p className="mt-2 text-sm text-white/80">
                    {settings.contact_address}
                  </p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-white/80 border-t border-white/10 pt-4">
                <span>{settings.dean_name}</span>
                <span className="text-febi-gold font-semibold">{settings.dean_title}</span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Sambutan Dekan + 4 Statistik */}
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-febi-gold">
              Sambutan Dekan
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-febi-green leading-tight">
              Fakultas Ekonomi dan Bisnis Islam
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              {settings.dean_welcome}
            </p>

            {/* 4 Angka Statistik */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {stats.map((item) => {
                const StatIcon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 bg-febi-bg p-4"
                  >
                    <StatIcon size={22} className="text-febi-green mb-2" weight="duotone" aria-hidden="true" />
                    <p className="font-serif text-xl sm:text-2xl font-bold text-febi-green">
                      {item.value}
                    </p>
                    <p className="text-xs font-medium text-slate-600 mt-0.5">{item.label}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/profil/visi-misi"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-febi-green hover:bg-febi-green-light text-white text-sm font-semibold transition-colors"
              >
                <span>Baca Profil Lengkap</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href="/profil/dosen"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 hover:border-febi-green text-febi-green text-sm font-semibold transition-colors"
              >
                <span>Direktori Dosen &amp; Tendik</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Eksplorasi Akademik & Program Studi */}
      <section className="py-16 bg-febi-bg border-y border-slate-200/70 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-febi-gold">
                Akademik Unggulan
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-febi-green">
                Program Studi &amp; Kurikulum
              </h2>
            </div>
            <Link
              href="/akademik/kalender"
              className="inline-flex items-center gap-2 text-sm font-semibold text-febi-green hover:underline"
            >
              <span>Lihat Kalender Akademik</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {programs.map((prodi) => (
              <Link
                key={prodi.id}
                href={`/akademik/${prodi.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-febi-green/40 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-febi-green-soft text-febi-green flex items-center justify-center group-hover:bg-febi-green group-hover:text-febi-gold transition-colors">
                      <GraduationCap size={24} weight="duotone" aria-hidden="true" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-febi-gold/20 text-febi-green text-xs font-bold">
                      {prodi.degree} · {prodi.accreditation}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-febi-green group-hover:text-febi-green-light">
                    {prodi.prodi_name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {prodi.vision_mission}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-febi-green">
                  <span>Detail Kurikulum</span>
                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Fasilitas & Sarana Prasarana (Grid 4 Kolom) */}
      <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-febi-gold">
              Sarana &amp; Prasarana
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-febi-green">
              Fasilitas Pembelajaran Modern
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Lingkungan akademik kondusif yang menunjang praktik perbankan, riset ekonomi Islam,
              dan inkubasi bisnis mahasiswa.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FACILITIES.map((fac) => {
              const FacIcon = fac.icon;
              return (
                <div
                  key={fac.title}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="h-36 bg-gradient-to-br from-febi-green to-febi-green-light p-5 flex flex-col justify-between text-white">
                    <span className="self-start px-2.5 py-1 rounded-md bg-white/15 text-[11px] font-semibold">
                      {fac.tag}
                    </span>
                    <FacIcon size={32} className="text-febi-gold" weight="duotone" aria-hidden="true" />
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-lg font-bold text-febi-green">
                      {fac.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {fac.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Galeri Aktivitas & Berita Terbaru */}
      <section className="py-16 bg-febi-bg border-t border-slate-200/70 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-14">
          {/* Galeri */}
          {gallery.length > 0 && (
            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-febi-gold">
                    Kehidupan Kampus
                  </p>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-febi-green">
                    Galeri Aktivitas Mahasiswa &amp; Fakultas
                  </h2>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm"
                  >
                    <div className="h-32 bg-febi-green-soft flex items-center justify-center p-4 text-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-febi-green">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <h3 className="text-sm font-bold text-slate-800 line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Berita Terbaru */}
          <div>
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-febi-gold">
                  Kabar Kampus
                </p>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-febi-green">
                  Berita &amp; Pengumuman Terbaru
                </h2>
              </div>
              <Link
                href="/berita"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-febi-green hover:underline"
              >
                <span>Semua Berita</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {postsData.posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/berita/${post.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-febi-green-soft text-febi-green font-semibold">
                        {post.category_name || 'Berita'}
                      </span>
                      <span>{String(post.published_at).slice(0, 10)}</span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-febi-green group-hover:text-febi-green-light line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-febi-green flex items-center gap-1">
                    <span>Baca Selengkapnya</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA Banner Hijau Tua Membulat */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto rounded-3xl bg-febi-green text-white px-6 py-12 sm:px-12 sm:py-14 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-febi-gold">
              Penerimaan Mahasiswa Baru
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
              Siap Menjadi Ekonom &amp; Pemimpin Bisnis Syariah Masa Depan?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/80">
              Akses panduan akademik, jadwal penerimaan, dan repositori dokumen resmi FEBI secara
              langsung tanpa perlu membuat akun.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={settings.pmb_url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-febi-gold hover:bg-febi-gold-hover text-febi-green font-bold text-sm transition-colors"
            >
              <span>Daftar PMB Online</span>
              <ArrowRight size={17} weight="bold" aria-hidden="true" />
            </a>
            <Link
              href="/dokumen"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
            >
              <span>Unduh Pedoman</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

