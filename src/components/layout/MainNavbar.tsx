'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  CaretDown,
  List,
  MagnifyingGlass,
  ShieldCheck,
  X,
} from '@phosphor-icons/react';
import type { ProgramRow } from '@/lib/types';

interface MainNavbarProps {
  programs: ProgramRow[];
}

export function MainNavbar({ programs }: MainNavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'profil' | 'akademik' | null>(null);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Logo FEBI */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-11 h-11 rounded-lg bg-febi-green flex items-center justify-center text-febi-gold shadow-sm group-hover:bg-febi-green-light transition-colors">
            <ShieldCheck size={24} weight="duotone" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-xl font-bold text-febi-green tracking-tight">
              FEBI
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Ekonomi &amp; Bisnis Islam
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
          <Link
            href="/"
            className={`px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
              isActive('/')
                ? 'text-febi-green bg-febi-green-soft'
                : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
            }`}
          >
            Beranda
          </Link>

          {/* Dropdown Profil */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('profil')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'profil' ? null : 'profil')}
              aria-expanded={openDropdown === 'profil'}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                isActive('/profil')
                  ? 'text-febi-green bg-febi-green-soft'
                  : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
              }`}
            >
              <span>Profil</span>
              <CaretDown size={14} weight="bold" aria-hidden="true" />
            </button>
            {openDropdown === 'profil' && (
              <div className="absolute left-0 top-full pt-1.5 w-60 z-50">
                <div className="rounded-xl bg-white border border-slate-200 shadow-lg py-2">
                  <Link
                    href="/profil/visi-misi"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-febi-green-soft hover:text-febi-green transition-colors"
                  >
                    Visi, Misi &amp; Tujuan
                  </Link>
                  <Link
                    href="/profil/sejarah"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-febi-green-soft hover:text-febi-green transition-colors"
                  >
                    Sejarah Fakultas
                  </Link>
                  <Link
                    href="/profil/struktur-organisasi"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-febi-green-soft hover:text-febi-green transition-colors"
                  >
                    Struktur Organisasi
                  </Link>
                  <Link
                    href="/profil/dosen"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-sm font-semibold text-febi-green hover:bg-febi-green-soft transition-colors border-t border-slate-100 mt-1 pt-2.5"
                  >
                    Direktori Dosen &amp; Tendik
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Dropdown Akademik */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('akademik')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'akademik' ? null : 'akademik')}
              aria-expanded={openDropdown === 'akademik'}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                isActive('/akademik')
                  ? 'text-febi-green bg-febi-green-soft'
                  : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
              }`}
            >
              <span>Akademik</span>
              <CaretDown size={14} weight="bold" aria-hidden="true" />
            </button>
            {openDropdown === 'akademik' && (
              <div className="absolute left-0 top-full pt-1.5 w-64 z-50">
                <div className="rounded-xl bg-white border border-slate-200 shadow-lg py-2">
                  <div className="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Program Studi
                  </div>
                  {programs.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/akademik/${p.slug}`}
                      onClick={() => setOpenDropdown(null)}
                      className="block px-4 py-2 text-sm text-slate-700 hover:bg-febi-green-soft hover:text-febi-green transition-colors"
                    >
                      {p.degree} {p.prodi_name}
                    </Link>
                  ))}
                  <Link
                    href="/akademik/kalender"
                    onClick={() => setOpenDropdown(null)}
                    className="block px-4 py-2.5 text-sm font-semibold text-febi-green hover:bg-febi-green-soft transition-colors border-t border-slate-100 mt-1 pt-2.5"
                  >
                    Kalender Akademik
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/profil/fasilitas"
            className={`px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
              pathname === '/profil/fasilitas'
                ? 'text-febi-green bg-febi-green-soft'
                : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
            }`}
          >
            Fasilitas
          </Link>

          <Link
            href="/dokumen"
            className={`px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
              isActive('/dokumen')
                ? 'text-febi-green bg-febi-green-soft'
                : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
            }`}
          >
            Dokumen
          </Link>

          <Link
            href="/berita"
            className={`px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
              isActive('/berita')
                ? 'text-febi-green bg-febi-green-soft'
                : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
            }`}
          >
            Berita
          </Link>

          <Link
            href="/kontak"
            className={`px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
              isActive('/kontak')
                ? 'text-febi-green bg-febi-green-soft'
                : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
            }`}
          >
            Kontak
          </Link>

          <Link
            href="/berita"
            aria-label="Cari berita dan informasi"
            className="ml-2 p-2.5 rounded-full text-slate-600 hover:text-febi-green hover:bg-febi-green-soft transition-colors"
          >
            <MagnifyingGlass size={18} weight="bold" aria-hidden="true" />
          </Link>
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={mobileOpen}
          className="lg:hidden p-2.5 rounded-lg border border-slate-200 text-febi-green hover:bg-slate-50 transition-colors"
        >
          {mobileOpen ? <X size={22} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-febi-green-soft"
          >
            Beranda
          </Link>
          <div className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
            Profil
          </div>
          <Link
            href="/profil/visi-misi"
            onClick={() => setMobileOpen(false)}
            className="block pl-6 pr-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-febi-green-soft"
          >
            Visi, Misi &amp; Tujuan
          </Link>
          <Link
            href="/profil/sejarah"
            onClick={() => setMobileOpen(false)}
            className="block pl-6 pr-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-febi-green-soft"
          >
            Sejarah Fakultas
          </Link>
          <Link
            href="/profil/dosen"
            onClick={() => setMobileOpen(false)}
            className="block pl-6 pr-3 py-2 rounded-lg text-sm font-semibold text-febi-green hover:bg-febi-green-soft"
          >
            Direktori Dosen &amp; Tendik
          </Link>
          <div className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-400">
            Akademik
          </div>
          {programs.map((p) => (
            <Link
              key={p.slug}
              href={`/akademik/${p.slug}`}
              onClick={() => setMobileOpen(false)}
              className="block pl-6 pr-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-febi-green-soft"
            >
              {p.degree} {p.prodi_name}
            </Link>
          ))}
          <Link
            href="/akademik/kalender"
            onClick={() => setMobileOpen(false)}
            className="block pl-6 pr-3 py-2 rounded-lg text-sm font-semibold text-febi-green hover:bg-febi-green-soft"
          >
            Kalender Akademik
          </Link>
          <Link
            href="/profil/fasilitas"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-febi-green-soft"
          >
            Fasilitas &amp; Layanan
          </Link>
          <Link
            href="/dokumen"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-febi-green-soft"
          >
            Repositori Dokumen
          </Link>
          <Link
            href="/berita"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-febi-green-soft"
          >
            Portal Berita
          </Link>
          <Link
            href="/kontak"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-febi-green-soft"
          >
            Kontak
          </Link>
        </div>
      )}
    </header>
  );
}
