import Link from 'next/link';
import { CaretRight, House } from '@phosphor-icons/react/dist/ssr';
import { LecturerDirectory } from '@/components/public/LecturerDirectory';
import { getLecturers, getPrograms } from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function DosenDirectoryPage() {
  const [lecturers, programs] = await Promise.all([
    getLecturers(),
    getPrograms(),
  ]);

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
            <span>Profil</span>
            <CaretRight size={12} aria-hidden="true" />
            <span className="text-febi-gold font-semibold">Direktori Dosen &amp; Tendik</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Direktori Dosen &amp; Tenaga Kependidikan
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/80 max-w-2xl">
            Profil akademisi, peneliti, dan tenaga kependidikan Fakultas Ekonomi dan Bisnis Islam.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <LecturerDirectory lecturers={lecturers} programs={programs} />
      </div>
    </div>
  );
}

