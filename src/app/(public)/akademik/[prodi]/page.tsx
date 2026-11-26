import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Briefcase,
  CaretRight,
  Certificate,
  GraduationCap,
  House,
  ListChecks,
} from '@phosphor-icons/react/dist/ssr';
import { SidebarWidget } from '@/components/layout/SidebarWidget';
import {
  getCategories,
  getPostsPaginated,
  getProgramBySlug,
  getUpcomingEvents,
} from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ prodi: string }>;
}) {
  const { prodi } = await params;

  const [program, events, postsData, categories] = await Promise.all([
    getProgramBySlug(prodi),
    getUpcomingEvents(3),
    getPostsPaginated({ page: 1, pageSize: 4 }),
    getCategories(),
  ]);

  if (!program) {
    notFound();
  }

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
            <span>Akademik</span>
            <CaretRight size={12} aria-hidden="true" />
            <span className="text-febi-gold font-semibold">{program.prodi_name}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-febi-gold text-febi-green text-xs font-bold">
              <GraduationCap size={15} weight="bold" aria-hidden="true" />
              <span>Jenjang {program.degree}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold">
              <Certificate size={15} aria-hidden="true" />
              <span>Akreditasi: {program.accreditation}</span>
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Program Studi {program.prodi_name}
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-febi-green mb-3">
                Visi &amp; Misi Program Studi
              </h2>
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                {program.vision_mission}
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-febi-green flex items-center gap-2 mb-3">
                <ListChecks size={24} className="text-febi-gold" aria-hidden="true" />
                <span>Ringkasan Kurikulum</span>
              </h2>
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                {program.curriculum_summary}
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-febi-green flex items-center gap-2 mb-3">
                <Briefcase size={24} className="text-febi-gold" aria-hidden="true" />
                <span>Prospek Karier Lulusan</span>
              </h2>
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">
                {program.career_prospects}
              </p>
            </section>
          </div>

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

