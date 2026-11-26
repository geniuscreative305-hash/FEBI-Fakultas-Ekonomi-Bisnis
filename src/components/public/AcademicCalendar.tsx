'use client';

import { useMemo, useState } from 'react';
import { CalendarBlank, MapPin } from '@phosphor-icons/react';
import type { EventRow } from '@/lib/types';

interface AcademicCalendarProps {
  events: EventRow[];
}

const MONTHS = [
  { value: 'all', label: 'Semua Bulan' },
  { value: '1', label: 'Januari' },
  { value: '2', label: 'Februari' },
  { value: '3', label: 'Maret' },
  { value: '4', label: 'April' },
  { value: '5', label: 'Mei' },
  { value: '6', label: 'Juni' },
  { value: '7', label: 'Juli' },
  { value: '8', label: 'Agustus' },
  { value: '9', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

export function AcademicCalendar({ events }: AcademicCalendarProps) {
  const years = useMemo(() => {
    const set = new Set<string>();
    for (const ev of events) {
      if (ev.academic_year) set.add(ev.academic_year);
    }
    return Array.from(set).sort();
  }, [events]);

  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      const matchYear = selectedYear === 'all' || ev.academic_year === selectedYear;
      const monthNum = String(new Date(ev.start_date).getMonth() + 1);
      const matchMonth = selectedMonth === 'all' || monthNum === selectedMonth;
      return matchYear && matchMonth;
    });
  }, [events, selectedYear, selectedMonth]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-wrap items-center gap-4">
        <div>
          <label htmlFor="filter-year" className="block text-xs font-bold text-slate-600 mb-1">
            Tahun Akademik
          </label>
          <select
            id="filter-year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-febi-green focus:outline-none"
          >
            <option value="all">Semua Tahun Akademik</option>
            {years.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-month" className="block text-xs font-bold text-slate-600 mb-1">
            Bulan
          </label>
          <select
            id="filter-month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-febi-green focus:outline-none"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Vertical Timeline */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Tidak ada agenda akademik pada filter yang dipilih.
        </div>
      ) : (
        <div className="relative pl-6 sm:pl-8 border-l-2 border-febi-green/25 space-y-6">
          {filtered.map((ev, idx) => {
            const startStr = String(ev.start_date).slice(0, 10);
            const endStr = ev.end_date ? String(ev.end_date).slice(0, 10) : null;
            const isGold = idx % 2 === 1;

            return (
              <div key={ev.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[33px] sm:-left-[41px] top-5 w-4 h-4 rounded-full border-4 border-white shadow ${
                    isGold ? 'bg-febi-gold' : 'bg-febi-green'
                  }`}
                />
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-febi-green">
                      <CalendarBlank size={16} className="text-febi-gold" aria-hidden="true" />
                      <span>
                        {startStr}
                        {endStr ? ` s/d ${endStr}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-febi-green-soft text-febi-green text-xs font-semibold">
                        {ev.event_category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                        {ev.academic_year}
                      </span>
                    </div>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-febi-green">
                    {ev.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 flex items-center gap-1.5">
                    <MapPin size={15} className="text-slate-400 shrink-0" aria-hidden="true" />
                    <span>{ev.location_or_note}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

