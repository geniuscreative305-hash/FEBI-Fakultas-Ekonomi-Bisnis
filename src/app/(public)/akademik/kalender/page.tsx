import Link from 'next/link';
import { CaretRight, House } from '@phosphor-icons/react/dist/ssr';
import { AcademicCalendar } from '@/components/public/AcademicCalendar';
import { getAllEvents } from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function KalenderAkademikPage() {
  const events = await getAllEvents();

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
            <span className="text-febi-gold font-semibold">Kalender Akademik</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Agenda &amp; Kalender Akademik
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/80 max-w-2xl">
            Jadwal perkuliahan, ujian, pendaftaran skripsi, yudisium, dan seminar ilmiah FEBI.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AcademicCalendar events={events} />
      </div>
    </div>
  );
}

