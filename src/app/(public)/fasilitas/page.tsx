import Link from 'next/link';
import { CaretRight, House, Images } from '@phosphor-icons/react/dist/ssr';
import { getGalleryItems } from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function FasilitasPage() {
  const items = await getGalleryItems(24);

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
            <span className="text-febi-gold font-semibold">Fasilitas &amp; Galeri</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Fasilitas &amp; Sarana Prasarana FEBI
          </h1>
          <p className="text-sm text-white/80 mt-2 max-w-2xl">
            Ekosistem pembelajaran modern untuk mendukung praktik perbankan syariah,
            riset pasar modal, dan inkubasi bisnis halal.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-febi-green-soft text-febi-green flex items-center justify-center mb-4">
              <Images size={28} weight="duotone" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-xl font-bold text-febi-green mb-2">
              Belum Ada Data Fasilitas
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Daftar fasilitas dan galeri kampus belum ditambahkan oleh administrator.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-video bg-febi-green-soft overflow-hidden">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-febi-green/40">
                      <Images size={40} aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-febi-green-soft text-febi-green text-xs font-bold mb-2">
                    {item.category}
                  </span>
                  <h2 className="font-serif text-lg font-bold text-febi-green mb-1.5">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

