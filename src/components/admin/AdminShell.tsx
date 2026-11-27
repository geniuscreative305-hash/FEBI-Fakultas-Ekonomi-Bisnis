'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Article,
  CalendarBlank,
  ChalkboardTeacher,
  FilePdf,
  FileText,
  GearSix,
  GraduationCap,
  Images,
  Layout,
  List,
  ListBullets,
  ShieldWarning,
  SignOut,
  Slideshow,
  SquaresFour,
  X,
} from '@phosphor-icons/react';

interface AdminShellProps {
  secretPath: string;
  operatorName: string;
  operatorRole: string;
  unreadSecurityCount: number;
  children: React.ReactNode;
}

export function AdminShell({
  secretPath,
  operatorName,
  operatorRole,
  unreadSecurityCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const base = `/${secretPath}`;

  const navItems = [
    { label: 'Dashboard', href: base, icon: SquaresFour },
    { label: 'Hero Slider', href: `${base}/hero`, icon: Slideshow },
    { label: 'Halaman (Pages)', href: `${base}/pages`, icon: Layout },
    { label: 'Manajemen Menu', href: `${base}/menus`, icon: ListBullets },
    { label: 'Halaman Profil', href: `${base}/halaman`, icon: FileText },
    { label: 'Program Studi', href: `${base}/prodi`, icon: GraduationCap },
    { label: 'Dosen & Tendik', href: `${base}/dosen`, icon: ChalkboardTeacher },
    { label: 'Kalender Akademik', href: `${base}/kalender`, icon: CalendarBlank },
    { label: 'Dokumen & SK', href: `${base}/dokumen`, icon: FilePdf },
    { label: 'Berita & Kategori', href: `${base}/berita`, icon: Article },
    { label: 'Galeri Fasilitas', href: `${base}/galeri`, icon: Images },
    { label: 'Galeri Sambutan Dekan', href: `${base}/galeri-dekan`, icon: Images },
    { label: 'Pengaturan Situs', href: `${base}/pengaturan`, icon: GearSix },
    {
      label: 'Audit Keamanan',
      href: `${base}/keamanan`,
      icon: ShieldWarning,
      badge: unreadSecurityCount,
    },
  ];

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.push(`${base}/login`);
    router.refresh();
  };

  const renderLinks = () => (
    <nav aria-label="Navigasi Panel Pengelola" className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === base ? pathname === base : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setDrawerOpen(false)}
            className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              active
                ? 'bg-febi-gold text-febi-green font-bold shadow-sm'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon size={18} weight={active ? 'bold' : 'regular'} aria-hidden="true" />
              <span>{item.label}</span>
            </span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-febi-green text-white shrink-0">
        <div className="p-5 border-b border-white/10">
          <p className="font-serif text-xl font-bold text-febi-gold">FEBI CMS</p>
          <p className="text-xs text-white/70 mt-0.5">Panel Kendali Terproteksi</p>
        </div>
        <div className="flex-1 p-3 overflow-y-auto">{renderLinks()}</div>
        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-white">{operatorName}</p>
            <p className="text-white/60 uppercase">{operatorRole}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-red-600/80 text-white text-xs font-semibold transition-colors"
          >
            <SignOut size={16} aria-hidden="true" />
            <span>Keluar Sesi</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-full bg-febi-green text-white flex flex-col h-full z-10">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-serif text-lg font-bold text-febi-gold">FEBI CMS</span>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 p-3 overflow-y-auto">{renderLinks()}</div>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/10 text-white text-xs font-semibold"
              >
                <SignOut size={16} aria-hidden="true" />
                <span>Keluar Sesi</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu panel"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              <List size={22} aria-hidden="true" />
            </button>
            <span className="text-sm font-semibold text-slate-700">
              Portal Pengelola Fakultas Ekonomi &amp; Bisnis Islam
            </span>
          </div>
          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-febi-green hover:bg-febi-green-soft transition-colors"
          >
            Lihat Situs Publik
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

