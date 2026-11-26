import Link from 'next/link';
import { ArrowRight, CaretLeft, CaretRight, House, MagnifyingGlass } from '@phosphor-icons/react/dist/ssr';
import { SidebarWidget } from '@/components/layout/SidebarWidget';
import {
  getCategories,
  getPostsPaginated,
  getUpcomingEvents,
} from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function BeritaListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; kategori?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || 1) || 1);
  const pageSize = 6;
  const categorySlug = sp.kategori || 'all';
  const q = sp.q || '';

  const [{ posts, total }, recentData, categories, events] = await Promise.all([
    getPostsPaginated({ page, pageSize, categorySlug, q }),
    getPostsPaginated({ page: 1, pageSize: 4 }),
    getCategories(),
    getUpcomingEvents(3),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const buildPageUrl = (targetPage: number) => {
    const params = new URLSearchParams();
    params.set('page', String(targetPage));
    if (categorySlug !== 'all') params.set('kategori', categorySlug);
    if (q) params.set('q', q);
    return `/berita?${params.toString()}`;
  };

  return (
    <div className="bg-febi-bg min-h-screen">
      <div className="bg-febi-green text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-white/75 mb-3">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-febi-gold">
              <House size={14} aria-hidden="true" />
              <span>Beranda</span>
            </Link>
            <CaretRight size={12} aria-hidden="true" />
            <span className="text-febi-gold font-semibold">Berita &amp; Pengumuman</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Portal Berita &amp; Pengumuman FEBI
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            {/* Search & Filter Info */}
            <form
              action="/berita"
              method="GET"
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                name="website_url"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hp-trap-field"
              />
              <div className="relative flex-1">
                <MagnifyingGlass
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  name="q"
                  defaultValue={q}
                  placeholder="Cari judul atau ringkasan berita..."
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                />
              </div>
              <select
                name="kategori"
                defaultValue={categorySlug}
                aria-label="Filter kategori berita"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-febi-green focus:outline-none"
              >
                <option value="all">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-febi-green hover:bg-febi-green-light text-white text-sm font-semibold transition-colors"
              >
                Terapkan
              </button>
            </form>

            {/* Posts List */}
            {posts.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                Belum ada berita yang ditemukan.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-febi-green-soft text-febi-green font-semibold">
                          {post.category_name || 'Berita'}
                        </span>
                        <span>{String(post.published_at).slice(0, 10)}</span>
                      </div>
                      <Link href={`/berita/${post.slug}`}>
                        <h2 className="font-serif text-xl font-bold text-febi-green hover:text-febi-green-light line-clamp-2">
                          {post.title}
                        </h2>
                      </Link>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Oleh: {post.author_name || 'Humas FEBI'}</span>
                      <Link
                        href={`/berita/${post.slug}`}
                        className="inline-flex items-center gap-1 font-bold text-febi-green hover:underline"
                      >
                        <span>Baca</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Server-Side Pagination */}
            {totalPages > 1 && (
              <nav aria-label="Navigasi halaman berita" className="flex items-center justify-between pt-4">
                <Link
                  href={buildPageUrl(Math.max(1, page - 1))}
                  aria-disabled={page <= 1}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-semibold ${
                    page <= 1
                      ? 'pointer-events-none opacity-40 border-slate-200 bg-white text-slate-400'
                      : 'border-slate-300 bg-white text-febi-green hover:bg-febi-green-soft'
                  }`}
                >
                  <CaretLeft size={16} aria-hidden="true" />
                  <span>Sebelumnya</span>
                </Link>
                <span className="text-sm text-slate-600 font-medium">
                  Halaman {page} dari {totalPages}
                </span>
                <Link
                  href={buildPageUrl(Math.min(totalPages, page + 1))}
                  aria-disabled={page >= totalPages}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-semibold ${
                    page >= totalPages
                      ? 'pointer-events-none opacity-40 border-slate-200 bg-white text-slate-400'
                      : 'border-slate-300 bg-white text-febi-green hover:bg-febi-green-soft'
                  }`}
                >
                  <span>Berikutnya</span>
                  <CaretRight size={16} aria-hidden="true" />
                </Link>
              </nav>
            )}
          </div>

          <div className="lg:col-span-4">
            <SidebarWidget
              events={events}
              recentPosts={recentData.posts}
              categories={categories}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

