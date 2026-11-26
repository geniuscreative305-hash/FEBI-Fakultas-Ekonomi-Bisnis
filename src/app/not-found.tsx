import Link from 'next/link';
import { ArrowLeft, Compass, House } from '@phosphor-icons/react/dist/ssr';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-febi-bg flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center shadow-sm">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-febi-green-soft text-febi-green flex items-center justify-center mb-5">
          <Compass size={36} weight="duotone" aria-hidden="true" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-febi-gold mb-2">
          Halaman Tidak Ditemukan (404)
        </p>
        <h1 className="font-serif text-3xl font-bold text-febi-green mb-3">
          Konten Tidak Tersedia
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-7">
          Maaf, halaman atau artikel yang Anda cari tidak ditemukan, telah dipindahkan,
          atau masih berstatus draf.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-febi-green text-white text-sm font-semibold hover:bg-febi-green-light transition-colors"
          >
            <House size={17} weight="bold" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Lihat Berita</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

