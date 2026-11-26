import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CaretRight, House } from '@phosphor-icons/react/dist/ssr';
import { SidebarWidget } from '@/components/layout/SidebarWidget';
import {
  getCategories,
  getDynamicPageBySlug,
  getPageBySlug,
  getPostsPaginated,
  getUpcomingEvents,
} from '@/lib/public-data';
import { sanitizeHtml } from '@/lib/sanitize';

export const dynamic = 'force-dynamic';

export default async function DynamicPageView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [dynamicPage, legacyPage, events, postsData, categories] = await Promise.all([
    getDynamicPageBySlug(slug),
    getPageBySlug(slug),
    getUpcomingEvents(3),
    getPostsPaginated({ page: 1, pageSize: 4 }),
    getCategories(),
  ]);

  const page = dynamicPage
    ? {
        title: dynamicPage.title,
        content: dynamicPage.content,
        banner_url: dynamicPage.banner_url,
      }
    : legacyPage
      ? {
          title: legacyPage.title,
          content: legacyPage.content,
          banner_url: legacyPage.banner_image,
        }
      : null;

  if (!page) {
    notFound();
  }

  const cleanContent = sanitizeHtml(page.content);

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
            <span>Halaman</span>
            <CaretRight size={12} aria-hidden="true" />
            <span className="text-febi-gold font-semibold line-clamp-1">{page.title}</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            {page.title}
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <article className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            {page.banner_url && (
              <img
                src={page.banner_url}
                alt={page.title}
                className="w-full max-h-80 object-cover rounded-xl mb-6 border border-slate-100"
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
              recentPosts={postsData.posts}
              categories={categories}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

