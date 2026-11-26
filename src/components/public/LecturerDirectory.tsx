'use client';

import { useMemo, useState } from 'react';
import {
  ArrowSquareOut,
  GraduationCap,
  MagnifyingGlass,
  UserCircle,
} from '@phosphor-icons/react';
import type { LecturerRow, ProgramRow } from '@/lib/types';

interface LecturerDirectoryProps {
  lecturers: LecturerRow[];
  programs: ProgramRow[];
}

export function LecturerDirectory({ lecturers, programs }: LecturerDirectoryProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lecturers.filter((item) => {
      const matchTab =
        activeTab === 'all'
          ? true
          : activeTab === 'tendik'
            ? item.role_type === 'tendik'
            : String(item.program_id) === activeTab;

      const matchQuery =
        !q ||
        item.full_name.toLowerCase().includes(q) ||
        item.expertise.toLowerCase().includes(q) ||
        item.functional_position.toLowerCase().includes(q) ||
        item.nidn_nip.toLowerCase().includes(q);

      return matchTab && matchQuery;
    });
  }, [lecturers, activeTab, search]);

  return (
    <div className="space-y-6">
      {/* Filter Tabs & Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter Program Studi dan Tendik">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'all'
                  ? 'bg-febi-green text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-febi-green-soft hover:text-febi-green'
              }`}
            >
              Semua ({lecturers.length})
            </button>
            {programs.map((prodi) => (
              <button
                key={prodi.id}
                type="button"
                role="tab"
                aria-selected={activeTab === String(prodi.id)}
                onClick={() => setActiveTab(String(prodi.id))}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                  activeTab === String(prodi.id)
                    ? 'bg-febi-green text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-febi-green-soft hover:text-febi-green'
                }`}
              >
                {prodi.prodi_name}
              </button>
            ))}
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tendik'}
              onClick={() => setActiveTab('tendik')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'tendik'
                  ? 'bg-febi-green text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-febi-green-soft hover:text-febi-green'
              }`}
            >
              Tenaga Kependidikan
            </button>
          </div>

          <div className="relative w-full md:w-72">
            <MagnifyingGlass
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIDN, keahlian..."
              aria-label="Cari dosen atau tenaga kependidikan"
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-febi-green focus:outline-none focus:ring-2 focus:ring-febi-green/20"
            />
          </div>
        </div>
      </div>

      {/* Grid Kartu Dosen */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Tidak ditemukan data dosen atau tenaga kependidikan yang sesuai.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((lecturer) => (
            <article
              key={lecturer.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-4">
                  {lecturer.photo_url ? (
                    <img
                      src={lecturer.photo_url}
                      alt={lecturer.full_name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-febi-green-soft text-febi-green flex items-center justify-center shrink-0">
                      <UserCircle size={36} weight="duotone" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="inline-block px-2 py-0.5 rounded bg-febi-gold/20 text-febi-green text-[11px] font-bold uppercase">
                      {lecturer.role_type === 'tendik'
                        ? 'Tendik'
                        : lecturer.prodi_name || 'Dosen FEBI'}
                    </span>
                    <h2 className="mt-1 font-serif text-lg font-bold text-febi-green leading-snug">
                      {lecturer.full_name}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      NIDN/NIP: {lecturer.nidn_nip}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-700">
                    <GraduationCap size={16} className="text-febi-green shrink-0" aria-hidden="true" />
                    <span className="font-medium">{lecturer.functional_position}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-700">Keahlian:</span>{' '}
                    {lecturer.expertise}
                  </p>
                </div>
              </div>

              {(lecturer.scholar_url || lecturer.sinta_url) && (
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                  {lecturer.scholar_url && (
                    <a
                      href={lecturer.scholar_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-febi-green-soft text-febi-green hover:bg-febi-green hover:text-white text-xs font-semibold transition-colors"
                    >
                      <span>Google Scholar</span>
                      <ArrowSquareOut size={13} aria-hidden="true" />
                    </a>
                  )}
                  {lecturer.sinta_url && (
                    <a
                      href={lecturer.sinta_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-febi-gold hover:text-febi-green text-xs font-semibold transition-colors"
                    >
                      <span>SINTA</span>
                      <ArrowSquareOut size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

