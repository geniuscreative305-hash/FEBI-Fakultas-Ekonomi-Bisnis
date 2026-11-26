import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarBlank, CaretRight, Eye, House, User } from '@phosphor-icons/react/dist/ssr';
import { SidebarWidget } from '@/components/layout/SidebarWidget';
import { execute } from '@/lib/db';
import {
  getCategories,
  getPostBySlug,
  getPostsPaginated,
  getUpcomingEvents,
} from '@/lib/public-data';
import { sanitizeHtml } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [post, recentData, categories, events] = await Promise.all([
    getPostBySlug(slug),
    getPostsPaginated({ page: 1, pageSize: 4 }),
    getCategories(),
    getUpcomingEvents(3),
  ]);

  if (!post) {
    notFound();
  }

  // Increment views asynchronously (safe parameterized query)
  execute('UPDATE febi_core_posts SET views = views + 1 WHERE id = $1', [post.id]).catch(() => {});

  const cleanContent = sanitizeHtml(post.content);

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
            <Link href="/berita" className="hover:text-febi-gold">
              Berita
            </Link>
            <CaretRight size={12} aria-hidden="true" />
            <span className="text-febi-gold font-semibold line-clamp-1">{post.title}</span>
          </nav>

          <span className="inline-block px-3 py-1 rounded-full bg-febi-gold text-febi-green text-xs font-bold mb-3">
            {post.category_name || 'Berita FEBI'}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight max-w-4xl">
            {post.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-white/80">
            <span className="inline-flex items-center gap-1.5">
              <User size={15} className="text-febi-gold" aria-hidden="true" />
              <span>{post.author_name || 'Humas FEBI'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarBlank size={15} className="text-febi-gold" aria-hidden="true" />
              <span>{String(post.published_at).slice(0, 10)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye size={15} className="text-febi-gold" aria-hidden="true" />
              <span>{Number(post.views) + 1} kali dibaca</span>
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <article className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {post.thumbnail && (
              <img
                src={post.thumbnail}
                alt={post.title}
                className="w-full max-h-96 object-cover rounded-xl mb-6 border border-slate-100"
              />
            )}
            <div
              className="prose-febi"
              dangerouslySetInnerHTML={{ __html: cleanContent }}
            />
          </article>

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

