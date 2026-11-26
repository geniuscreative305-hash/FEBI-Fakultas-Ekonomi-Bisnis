import Link from 'next/link';
import {
  Article,
  CalendarBlank,
  ChalkboardTeacher,
  FilePdf,
  GraduationCap,
  ShieldWarning,
} from '@phosphor-icons/react/dist/ssr';
import { getAdminSecretPath } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function safeCount(table: string, where = '1=1'): Promise<number> {
  try {
    const rows = await query<{ total: number }>(
      `SELECT COUNT(*) AS total FROM ${table} WHERE ${where}`
    );
    return Number(rows[0]?.total || 0);
  } catch {
    return 0;
  }
}

export default async function AdminDashboardPage() {
  const base = `/${getAdminSecretPath()}`;

  const [posts, lecturers, docs, events, programs, unreadThreats] = await Promise.all([
    safeCount('febi_core_posts'),
    safeCount('febi_core_lecturers'),
    safeCount('febi_core_documents'),
    safeCount('febi_core_events'),
    safeCount('febi_core_programs'),
    safeCount('febi_sec_honeypot_logs', 'is_read = FALSE'),
  ]);

  const cards = [
    { label: 'Program Studi', count: programs, href: `${base}/prodi`, icon: GraduationCap },
    { label: 'Dosen & Tendik', count: lecturers, href: `${base}/dosen`, icon: ChalkboardTeacher },
    { label: 'Berita & Artikel', count: posts, href: `${base}/berita`, icon: Article },
    { label: 'Dokumen & SK PDF', count: docs, href: `${base}/dokumen`, icon: FilePdf },
    { label: 'Agenda Akademik', count: events, href: `${base}/kalender`, icon: CalendarBlank },
    {
      label: 'Serangan Baru (Honeypot)',
      count: unreadThreats,
      href: `${base}/keamanan`,
      icon: ShieldWarning,
      alert: unreadThreats > 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-febi-green">
          Dashboard Ringkasan CMS
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Kelola konten resmi Fakultas Ekonomi dan Bisnis Islam secara terpusat.
        </p>
      </div>

      {/* 3-Column Metric Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className={`rounded-2xl border p-6 shadow-sm hover:shadow-md transition-all flex items-center justify-between ${
                card.alert
                  ? 'border-red-200 bg-red-50/70'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p
                  className={`mt-2 font-serif text-3xl font-bold ${
                    card.alert ? 'text-red-600' : 'text-febi-green'
                  }`}
                >
                  {card.count}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  card.alert
                    ? 'bg-red-100 text-red-600'
                    : 'bg-febi-green-soft text-febi-green'
                }`}
              >
                <Icon size={26} weight="duotone" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

