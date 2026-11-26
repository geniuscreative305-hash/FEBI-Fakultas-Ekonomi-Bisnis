import Link from 'next/link';
import { CalendarBlank, MagnifyingGlass, Newspaper } from '@phosphor-icons/react/dist/ssr';
import type { CategoryRow, EventRow, PostRow } from '@/lib/types';

interface SidebarWidgetProps {
  events: EventRow[];
  recentPosts: PostRow[];
  categories: CategoryRow[];
}

export function SidebarWidget({
  events,
  recentPosts,
  categories,
}: SidebarWidgetProps) {
  return (
    <aside className="space-y-6">
      {/* Search Widget */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-serif text-lg font-bold text-febi-green mb-3">
          Pencarian Berita
        </h3>
        <form action="/berita" method="GET" className="flex gap-2">
          <input
            type="text"
            name="q"
            placeholder="Kata kunci artikel..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none focus:ring-2 focus:ring-febi-green/20"
          />
          <button
            type="submit"
            aria-label="Cari berita"
            className="px-3.5 py-2 rounded-lg bg-febi-green text-white hover:bg-febi-green-light transition-colors"
          >
            <MagnifyingGlass size={18} aria-hidden="true" />
          </button>
        </form>
      </div>

      {/* 3 Agenda Akademik Terdekat */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-lg font-bold text-febi-green flex items-center gap-2">
            <CalendarBlank size={20} className="text-febi-gold" aria-hidden="true" />
            <span>Agenda Terdekat</span>
          </h3>
          <Link
            href="/akademik/kalender"
            className="text-xs font-semibold text-febi-green hover:underline"
          >
            Semua
          </Link>
        </div>
        <ul className="space-y-3">
          {events.length === 0 && (
            <li className="text-sm text-slate-500">Belum ada agenda terjadwal.</li>
          )}
          {events.map((ev) => (
            <li key={ev.id} className="border-l-2 border-febi-gold pl-3 py-0.5">
              <p className="text-xs font-semibold text-febi-green">
                {String(ev.start_date).slice(0, 10)}
              </p>
              <p className="text-sm font-medium text-slate-800 leading-snug">
                {ev.title}
              </p>
              <p className="text-xs text-slate-500">{ev.location_or_note}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Berita Terbaru */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-serif text-lg font-bold text-febi-green flex items-center gap-2 mb-4">
          <Newspaper size={20} className="text-febi-gold" aria-hidden="true" />
          <span>Berita Terbaru</span>
        </h3>
        <ul className="space-y-3">
          {recentPosts.map((post) => (
            <li key={post.id} className="pb-3 border-b border-slate-100 last:border-0 last:pb-0">
              <Link
                href={`/berita/${post.slug}`}
                className="text-sm font-semibold text-slate-800 hover:text-febi-green transition-colors line-clamp-2"
              >
                {post.title}
              </Link>
              <span className="block text-xs text-slate-500 mt-1">
                {String(post.published_at).slice(0, 10)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Kategori */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-serif text-lg font-bold text-febi-green mb-3">
          Kategori
        </h3>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/berita?kategori=${cat.slug}`}
              className="px-3 py-1.5 rounded-full bg-febi-bg border border-slate-200 text-xs font-medium text-slate-700 hover:border-febi-green hover:text-febi-green transition-colors"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
