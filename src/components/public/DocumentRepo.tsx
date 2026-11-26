'use client';

import { useMemo, useState } from 'react';
import {
  DownloadSimple,
  FilePdf,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import type { DocumentRow } from '@/lib/types';

interface DocumentRepoProps {
  initialDocuments: DocumentRow[];
}

export function DocumentRepo({ initialDocuments }: DocumentRepoProps) {
  const [docs, setDocs] = useState<DocumentRow[]>(initialDocuments);
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const d of docs) {
      if (d.doc_category) set.add(d.doc_category);
    }
    return Array.from(set).sort();
  }, [docs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      const matchCat = category === 'all' || d.doc_category === category;
      const matchQ =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.doc_category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [docs, category, search]);

  const handleDownload = async (doc: DocumentRow) => {
    // Optimistic UI Counter
    setDocs((prev) =>
      prev.map((item) =>
        item.id === doc.id
          ? { ...item, download_count: Number(item.download_count) + 1 }
          : item
      )
    );
    setDownloadingId(doc.id);

    try {
      const res = await fetch(`/api/public/documents/${doc.id}/download`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = (await res.json()) as { file_url?: string };
        const targetUrl = data.file_url || doc.file_url;
        if (targetUrl) {
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        }
      } else if (doc.file_url) {
        window.open(doc.file_url, '_blank', 'noopener,noreferrer');
      }
    } catch {
      if (doc.file_url) {
        window.open(doc.file_url, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
              category === 'all'
                ? 'bg-febi-green text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-febi-green-soft hover:text-febi-green'
            }`}
          >
            Semua Dokumen
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                category === cat
                  ? 'bg-febi-green text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-febi-green-soft hover:text-febi-green'
              }`}
            >
              {cat}
            </button>
          ))}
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
            placeholder="Cari SK, pedoman, formulir..."
            aria-label="Cari dokumen akademik"
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-febi-green focus:outline-none focus:ring-2 focus:ring-febi-green/20"
          />
        </div>
      </div>

      {/* List Dokumen */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Tidak ada dokumen yang sesuai dengan filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((doc) => (
            <article
              key={doc.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-febi-green-soft text-febi-green flex items-center justify-center shrink-0">
                  <FilePdf size={26} weight="duotone" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                    <span className="px-2.5 py-0.5 rounded-full bg-febi-gold/20 text-febi-green font-bold">
                      {doc.doc_category}
                    </span>
                    <span className="text-slate-500">Ukuran: {doc.file_size}</span>
                    <span className="text-slate-500">
                      · {doc.download_count} kali diunduh
                    </span>
                  </div>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-febi-green">
                    {doc.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {doc.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={downloadingId === doc.id}
                onClick={() => handleDownload(doc)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-febi-green hover:bg-febi-green-light text-white text-sm font-semibold shrink-0 transition-colors disabled:opacity-60"
              >
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                <span>Unduh PDF</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

