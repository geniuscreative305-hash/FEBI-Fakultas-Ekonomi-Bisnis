'use client';

import { useCallback, useEffect, useState } from 'react';
import { CaretLeft, CaretRight, Images } from '@phosphor-icons/react';
import type { DeanGalleryPhotoRow } from '@/lib/types';

interface DeanPhotoSliderProps {
  photos: DeanGalleryPhotoRow[];
  deanName: string;
  deanTitle: string;
}

export function DeanPhotoSlider({
  photos,
  deanName,
  deanTitle,
}: DeanPhotoSliderProps) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = photos.length;

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = setInterval(goNext, 4500);
    return () => clearInterval(timer);
  }, [total, paused, goNext]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-[#12372A] shadow-lg aspect-[4/5]"
    >
      {/* Foto Dinamis atau Fallback Placeholder */}
      {total > 0 ? (
        photos.map((photo, idx) => {
          const active = idx === current;
          return (
            <img
              key={photo.id}
              src={photo.image_url}
              alt={photo.caption || deanName}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
                active ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          );
        })
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#12372A] via-[#174837] to-[#0B251C] flex flex-col items-center justify-center p-6 text-center"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(245, 184, 65, 0.18) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        >
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-febi-gold/80 mb-3">
            <Images size={32} weight="duotone" aria-hidden="true" />
          </div>
          <p className="text-xs font-medium text-white/65 max-w-[220px]">
            Galeri foto pimpinan &amp; kegiatan fakultas dapat diunggah melalui panel admin.
          </p>
        </div>
      )}

      {/* Kontrol Navigasi Minimal saat Hover (jika lebih dari 1 foto) */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Foto sebelumnya"
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-febi-gold hover:text-febi-green text-white backdrop-blur-sm flex items-center justify-center transition-all duration-300"
          >
            <CaretLeft size={18} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Foto berikutnya"
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-febi-gold hover:text-febi-green text-white backdrop-blur-sm flex items-center justify-center transition-all duration-300"
          >
            <CaretRight size={18} weight="bold" aria-hidden="true" />
          </button>

          <div
            role="tablist"
            aria-label="Indikator galeri dekan"
            className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-300 absolute top-4 right-4 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/40 backdrop-blur-sm"
          >
            {photos.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                role="tab"
                aria-selected={idx === current}
                aria-label={`Foto ${idx + 1}`}
                onClick={() => setCurrent(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === current ? 'w-5 bg-febi-gold' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* Footer Info Dekan di Paling Bawah */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-[#0B251C]/85 backdrop-blur-md border-t border-white/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-white">{deanName}</span>
        <span className="text-febi-gold font-semibold">{deanTitle}</span>
      </div>
    </div>
  );
}

