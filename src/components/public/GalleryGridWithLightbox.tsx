'use client';

import { useEffect, useState } from 'react';
import { Images, MagnifyingGlassPlus, X } from '@phosphor-icons/react';
import type { GalleryRow } from '@/lib/types';

interface GalleryGridWithLightboxProps {
  items: GalleryRow[];
  columns?: 3 | 5;
}

export function GalleryGridWithLightbox({
  items,
  columns = 5,
}: GalleryGridWithLightboxProps) {
  const [selected, setSelected] = useState<GalleryRow | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const gridClass =
    columns === 3
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4';

  return (
    <>
      <div className={gridClass}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="group text-left rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-febi-gold/70 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-febi-gold"
          >
            <div
              className={`relative ${
                columns === 3 ? 'aspect-video' : 'h-36'
              } bg-febi-green-soft overflow-hidden`}
            >
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-febi-green/40">
                  <Images size={36} aria-hidden="true" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300 flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 w-9 h-9 rounded-full bg-white/90 text-febi-green flex items-center justify-center shadow">
                  <MagnifyingGlassPlus size={18} weight="bold" aria-hidden="true" />
                </span>
              </div>
            </div>
            <div className={columns === 3 ? 'p-5' : 'p-3.5'}>
              <span className="inline-block px-2 py-0.5 rounded-full bg-febi-green-soft text-febi-green text-[11px] font-bold mb-1.5">
                {item.category}
              </span>
              <h3
                className={`${
                  columns === 3 ? 'font-serif text-lg' : 'text-sm'
                } font-bold text-febi-green line-clamp-1`}
              >
                {item.title}
              </h3>
              {item.description && (
                <p
                  className={`mt-1 ${
                    columns === 3 ? 'text-sm line-clamp-3' : 'text-xs line-clamp-2'
                  } text-slate-600 leading-relaxed`}
                >
                  {item.description}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-[fadeUp_0.2s_ease-out]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl bg-white overflow-hidden shadow-2xl border border-slate-200"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup pratinjau"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-febi-gold hover:text-febi-green text-white flex items-center justify-center transition-colors"
            >
              <X size={20} weight="bold" aria-hidden="true" />
            </button>

            <div className="bg-slate-900 aspect-video flex items-center justify-center overflow-hidden">
              {selected.image_url ? (
                <img
                  src={selected.image_url}
                  alt={selected.title}
                  className="w-full h-full object-contain"
                />
              ) : (
                <Images size={64} className="text-white/30" aria-hidden="true" />
              )}
            </div>

            <div className="p-6">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-febi-green-soft text-febi-green text-xs font-bold mb-2">
                {selected.category}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-febi-green">
                {selected.title}
              </h3>
              {selected.description && (
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {selected.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

