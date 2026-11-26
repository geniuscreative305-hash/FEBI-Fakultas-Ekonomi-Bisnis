'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  CaretDown,
  List,
  MagnifyingGlass,
  ShieldCheck,
  X,
} from '@phosphor-icons/react';
import type { NavigationMenuNode, ProgramRow } from '@/lib/types';

interface MainNavbarProps {
  programs: ProgramRow[];
  menus?: NavigationMenuNode[];
}

export function MainNavbar({ programs, menus = [] }: MainNavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [mobileAccordionId, setMobileAccordionId] = useState<number | null>(null);

  const fallbackMenus: NavigationMenuNode[] = useMemo(
    () => [
      {
        id: 1,
        label: 'Beranda',
        url: '/',
        target_type: 'internal',
        parent_id: null,
        order_index: 1,
        is_active: true,
        open_in_new_tab: false,
        children: [],
      },
      {
        id: 2,
        label: 'Profil',
        url: '/profil/visi-misi',
        target_type: 'page',
        parent_id: null,
        order_index: 2,
        is_active: true,
        open_in_new_tab: false,
        children: [
          {
            id: 21,
            label: 'Visi, Misi & Tujuan',
            url: '/profil/visi-misi',
            target_type: 'page',
            parent_id: 2,
            order_index: 1,
            is_active: true,
            open_in_new_tab: false,
            children: [],
          },
          {
            id: 22,
            label: 'Sejarah Fakultas',
            url: '/profil/sejarah',
            target_type: 'page',
            parent_id: 2,
            order_index: 2,
            is_active: true,
            open_in_new_tab: false,
            children: [],
          },
          {
            id: 23,
            label: 'Struktur Organisasi',
            url: '/profil/struktur-organisasi',
            target_type: 'page',
            parent_id: 2,
            order_index: 3,
            is_active: true,
            open_in_new_tab: false,
            children: [],
          },
          {
            id: 24,
            label: 'Direktori Dosen & Tendik',
            url: '/dosen',
            target_type: 'internal',
            parent_id: 2,
            order_index: 4,
            is_active: true,
            open_in_new_tab: false,
            children: [],
          },
        ],
      },
      {
        id: 3,
        label: 'Akademik',
        url: '/akademik/ekonomi-syariah',
        target_type: 'internal',
        parent_id: null,
        order_index: 3,
        is_active: true,
        open_in_new_tab: false,
        children: [
          ...programs.map((p, idx) => ({
            id: 300 + idx,
            label: `${p.degree} ${p.prodi_name}`,
            url: `/prodi/${p.slug}`,
            target_type: 'prodi' as const,
            parent_id: 3,
            order_index: idx + 1,
            is_active: true,
            open_in_new_tab: false,
            children: [],
          })),
          {
            id: 399,
            label: 'Kalender Akademik',
            url: '/kalender-akademik',
            target_type: 'internal',
            parent_id: 3,
            order_index: 99,
            is_active: true,
            open_in_new_tab: false,
            children: [],
          },
        ],
      },
      {
        id: 4,
        label: 'Fasilitas',
        url: '/fasilitas',
        target_type: 'internal',
        parent_id: null,
        order_index: 4,
        is_active: true,
        open_in_new_tab: false,
        children: [],
      },
      {
        id: 5,
        label: 'Dokumen',
        url: '/dokumen',
        target_type: 'internal',
        parent_id: null,
        order_index: 5,
        is_active: true,
        open_in_new_tab: false,
        children: [],
      },
      {
        id: 6,
        label: 'Berita',
        url: '/berita',
        target_type: 'internal',
        parent_id: null,
        order_index: 6,
        is_active: true,
        open_in_new_tab: false,
        children: [],
      },
      {
        id: 7,
        label: 'Kontak',
        url: '/kontak',
        target_type: 'internal',
        parent_id: null,
        order_index: 7,
        is_active: true,
        open_in_new_tab: false,
        children: [],
      },
    ],
    [programs]
  );

  const activeMenus = menus.length > 0 ? menus : fallbackMenus;

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : href.startsWith('/') && pathname.startsWith(href);

  const isNodeActive = (node: NavigationMenuNode) =>
    isActive(node.url) || node.children.some((child) => isActive(child.url));

  const renderNavLink = (
    node: NavigationMenuNode,
    className: string,
    onClick?: () => void
  ) => {
    const external = /^https?:\/\//i.test(node.url);
    const newTab = Boolean(node.open_in_new_tab);

    if (external || newTab) {
      return (
        <a
          href={node.url}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noopener noreferrer' : undefined}
          onClick={onClick}
          className={className}
        >
          {node.label}
        </a>
      );
    }

    return (
      <Link href={node.url} onClick={onClick} className={className}>
        {node.label}
      </Link>
    );
  };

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

        {/* Desktop Navigation (Dinamis dari navigation_menus) */}
        <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-1">
          {activeMenus.map((node) => {
            const hasChildren = node.children && node.children.length > 0;
            const active = isNodeActive(node);

            if (!hasChildren) {
              return (
                <div key={node.id}>
                  {renderNavLink(
                    node,
                    `px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 inline-block ${
                      active
                        ? 'text-febi-green bg-febi-green-soft'
                        : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
                    }`
                  )}
                </div>
              );
            }

            return (
              <div
                key={node.id}
                className="relative"
                onMouseEnter={() => setOpenDropdownId(node.id)}
                onMouseLeave={() => setOpenDropdownId(null)}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdownId(openDropdownId === node.id ? null : node.id)
                  }
                  aria-expanded={openDropdownId === node.id}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                    active
                      ? 'text-febi-green bg-febi-green-soft'
                      : 'text-slate-700 hover:text-febi-green hover:bg-slate-50'
                  }`}
                >
                  <span>{node.label}</span>
                  <CaretDown size={14} weight="bold" aria-hidden="true" />
                </button>
                {openDropdownId === node.id && (
                  <div className="absolute left-0 top-full pt-1.5 w-64 z-50">
                    <div className="rounded-xl bg-white border border-slate-200 shadow-lg py-2">
                      {node.children.map((child) => (
                        <div key={child.id}>
                          {renderNavLink(
                            child,
                            `block px-4 py-2.5 text-sm transition-colors ${
                              isActive(child.url)
                                ? 'bg-febi-green-soft text-febi-green font-semibold'
                                : 'text-slate-700 hover:bg-febi-green-soft hover:text-febi-green'
                            }`,
                            () => setOpenDropdownId(null)
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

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
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5 shadow-lg max-h-[80vh] overflow-y-auto">
          {activeMenus.map((node) => {
            const hasChildren = node.children && node.children.length > 0;
            const expanded = mobileAccordionId === node.id;

            if (!hasChildren) {
              return (
                <div key={node.id}>
                  {renderNavLink(
                    node,
                    `block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                      isActive(node.url)
                        ? 'bg-febi-green-soft text-febi-green'
                        : 'text-slate-800 hover:bg-febi-green-soft'
                    }`,
                    () => setMobileOpen(false)
                  )}
                </div>
              );
            }

            return (
              <div key={node.id} className="rounded-lg border border-slate-100 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMobileAccordionId(expanded ? null : node.id)}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-febi-green-soft"
                >
                  <span>{node.label}</span>
                  <CaretDown
                    size={15}
                    className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <div className="bg-slate-50/70 px-2 pb-2 space-y-1">
                    {node.children.map((child) => (
                      <div key={child.id}>
                        {renderNavLink(
                          child,
                          `block pl-4 pr-3 py-2 rounded-lg text-sm ${
                            isActive(child.url)
                              ? 'bg-febi-green-soft text-febi-green font-semibold'
                              : 'text-slate-700 hover:bg-febi-green-soft'
                          }`,
                          () => setMobileOpen(false)
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </header>
  );
}
