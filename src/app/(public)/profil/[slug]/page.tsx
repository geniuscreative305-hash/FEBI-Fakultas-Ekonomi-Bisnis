import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CaretRight, House } from '@phosphor-icons/react/dist/ssr';
import { SidebarWidget } from '@/components/layout/SidebarWidget';
import {
  getCategories,
  getPageBySlug,
  getPostsPaginated,
  getUpcomingEvents,
} from '@/lib/public-data';
import { sanitizeHtml } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export default async function ProfilSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [page, events, postsData, categories] = await Promise.all([
    getPageBySlug(slug),
    getUpcomingEvents(3),
    getPostsPaginated({ page: 1, pageSize: 4 }),
    getCategories(),
  ]);

  if (!page) {
    notFound();
  }

  const cleanContent = sanitizeHtml(page.content);

  return (
    <div className="bg-febi-bg min-h-screen">
      {/* Header Banner */}
      <div className="bg-febi-green text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-white/75 mb-3">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-febi-gold">
              <House size={14} aria-hidden="true" />
              <span>Beranda</span>
            </Link>
            <CaretRight size={12} aria-hidden="true" />
            <span className="capitalize">{page.menu_group}</span>
            <CaretRight size={12} aria-hidden="true" />
            <span className="text-febi-gold font-semibold">{page.title}</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            {page.title}
          </h1>
        </div>
      </div>

      {/* 2-Column Layout: 70% Main Content + 30% Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <article className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div
              className="prose-febi"
              dangerouslySetInnerHTML={{ __html: cleanContent }}
            />
          </article>

          <div className="lg:col-span-4">
            <SidebarWidget
              events={events}
              recentPosts={postsData.posts}
              categories={categories}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

