import Link from 'next/link';
import {
  Clock,
  EnvelopeSimple,
  MapPin,
  Phone,
  ShieldCheck,
} from '@phosphor-icons/react/dist/ssr';
import type { ProgramRow, SiteSettingsMap } from '@/lib/types';

interface FooterProps {
  settings: SiteSettingsMap;
  programs: ProgramRow[];
}

export function Footer({ settings, programs }: FooterProps) {
  return (
    <footer className="bg-febi-green text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Kolom 1: Identitas */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-febi-gold">
                <ShieldCheck size={22} weight="duotone" aria-hidden="true" />
              </div>
              <div>
                <p className="font-serif text-lg font-bold tracking-tight">FEBI</p>
                <p className="text-[11px] uppercase tracking-wider text-white/70">
                  Fakultas Ekonomi &amp; Bisnis Islam
                </p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">
              {settings.site_tagline}
            </p>
          </div>

          {/* Kolom 2: Tautan Cepat */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-febi-gold mb-4">
              Navigasi Fakultas
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/profil/visi-misi" className="hover:text-febi-gold transition-colors">
                  Visi, Misi &amp; Tujuan
                </Link>
              </li>
              <li>
                <Link href="/profil/dosen" className="hover:text-febi-gold transition-colors">
                  Direktori Dosen &amp; Tendik
                </Link>
              </li>
              <li>
                <Link href="/akademik/kalender" className="hover:text-febi-gold transition-colors">
                  Kalender Akademik
                </Link>
              </li>
              <li>
                <Link href="/dokumen" className="hover:text-febi-gold transition-colors">
                  Repositori Dokumen &amp; SK
                </Link>
              </li>
              <li>
                <Link href="/berita" className="hover:text-febi-gold transition-colors">
                  Berita &amp; Pengumuman
                </Link>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Program Studi */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-febi-gold mb-4">
              Program Studi
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {programs.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/akademik/${p.slug}`}
                    className="hover:text-febi-gold transition-colors"
                  >
                    {p.degree} {p.prodi_name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 4: Kontak */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-febi-gold mb-4">
              Hubungi Kami
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin size={18} className="text-febi-gold shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.contact_address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={18} className="text-febi-gold shrink-0" aria-hidden="true" />
                <span>{settings.contact_phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <EnvelopeSimple size={18} className="text-febi-gold shrink-0" aria-hidden="true" />
                <span>{settings.contact_email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock size={18} className="text-febi-gold shrink-0" aria-hidden="true" />
                <span>{settings.office_hours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#0D2B21]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/65">
          <p>&copy; {new Date().getFullYear()} Fakultas Ekonomi dan Bisnis Islam (FEBI). Hak Cipta Dilindungi.</p>
          <p>Sistem Informasi Akademik &amp; Layanan Publik Terpadu</p>
        </div>
      </div>
    </footer>
  );
}
