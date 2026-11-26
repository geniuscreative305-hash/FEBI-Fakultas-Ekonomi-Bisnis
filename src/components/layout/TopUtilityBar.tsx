import Link from 'next/link';
import { EnvelopeSimple, MapPin, Phone } from '@phosphor-icons/react/dist/ssr';
import type { SiteSettingsMap } from '@/lib/types';

export function TopUtilityBar({ settings }: { settings: SiteSettingsMap }) {
  return (
    <div className="bg-febi-green text-white text-xs border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 py-2">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-white/90">
          <span className="inline-flex items-center gap-1.5">
            <Phone size={14} weight="bold" aria-hidden="true" className="text-febi-gold" />
            <span>{settings.contact_phone}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <EnvelopeSimple size={14} weight="bold" aria-hidden="true" className="text-febi-gold" />
            <span>{settings.contact_email}</span>
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-white/80">
            <MapPin size={14} weight="bold" aria-hidden="true" className="text-febi-gold" />
            <span className="truncate max-w-xs">{settings.contact_address}</span>
          </span>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <nav aria-label="Tautan cepat" className="hidden sm:flex items-center gap-4 text-white/85">
            <Link href="/akademik/kalender" className="hover:text-febi-gold transition-colors">
              Kalender Akademik
            </Link>
            <Link href="/dokumen" className="hover:text-febi-gold transition-colors">
              Dokumen
            </Link>
            <Link href="/profil/dosen" className="hover:text-febi-gold transition-colors">
              Direktori Dosen
            </Link>
            <a
              href={settings.siakad_url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-febi-gold transition-colors"
            >
              SIAKAD
            </a>
          </nav>

          <a
            href={settings.pmb_url || '/kontak'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3.5 py-1.5 rounded bg-febi-gold hover:bg-febi-gold-hover text-febi-green font-semibold tracking-wide transition-all duration-200"
          >
            Pendaftaran PMB
          </a>
        </div>
      </div>
    </div>
  );
}
