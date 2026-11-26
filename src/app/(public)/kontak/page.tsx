import Link from 'next/link';
import {
  CaretRight,
  Clock,
  EnvelopeSimple,
  House,
  MapPin,
  Phone,
} from '@phosphor-icons/react/dist/ssr';
import { getSiteSettings } from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function KontakPage() {
  const settings = await getSiteSettings();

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
            <span className="text-febi-gold font-semibold">Kontak &amp; Layanan</span>
          </nav>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Hubungi Fakultas Ekonomi &amp; Bisnis Islam
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-febi-green-soft text-febi-green flex items-center justify-center mb-4">
              <MapPin size={24} weight="duotone" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-lg font-bold text-febi-green">Alamat Kampus</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {settings.contact_address}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-febi-green-soft text-febi-green flex items-center justify-center mb-4">
              <Phone size={24} weight="duotone" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-lg font-bold text-febi-green">Telepon Resmi</h2>
            <p className="mt-2 text-sm text-slate-600">{settings.contact_phone}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-febi-green-soft text-febi-green flex items-center justify-center mb-4">
              <EnvelopeSimple size={24} weight="duotone" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-lg font-bold text-febi-green">Email Humas</h2>
            <p className="mt-2 text-sm text-slate-600">{settings.contact_email}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-febi-green-soft text-febi-green flex items-center justify-center mb-4">
              <Clock size={24} weight="duotone" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-lg font-bold text-febi-green">Jam Layanan</h2>
            <p className="mt-2 text-sm text-slate-600">{settings.office_hours}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

