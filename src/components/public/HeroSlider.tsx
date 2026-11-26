'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CaretLeft, CaretRight } from '@phosphor-icons/react';
import type { HeroSlideRow } from '@/lib/types';

interface HeroSliderProps {
  slides: HeroSlideRow[];
  siteTagline?: string;
  pmbUrl?: string;
}

export function HeroSlider({ slides, siteTagline, pmbUrl }: HeroSliderProps) {
  const effectiveSlides: HeroSlideRow[] =
    slides.length > 0
      ? slides
      : [
          {
            id: 0,
            badge_label: 'Fakultas Ekonomi dan Bisnis Islam',
            title: 'Membangun Peradaban Ekonomi Syariah yang Unggul',
            description:
              (siteTagline ? `${siteTagline}. ` : '') +
              'Pusat pendidikan tinggi ekonomi, perbankan, akuntansi, dan manajemen bisnis syariah berstandar nasional dan internasional.',
            image_url: '',
            cta1_text: 'Pendaftaran Mahasiswa Baru',
            cta1_url: pmbUrl || '/',
            cta2_text: 'Jelajahi Profil Fakultas',
            cta2_url: '/profil/visi-misi',
            order_index: 0,
            is_active: true,
            created_at: '',
            updated_at: '',
          },
        ];

  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const total = effectiveSlides.length;

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || paused) return;
    const timer = setInterval(goNext, 5000);
    return () => clearInterval(timer);
  }, [total, paused, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const renderCtaLink = (
    text: string,
    url: string,
    className: string,
    boldIcon?: boolean
  ) => {
    if (!text) return null;
    const isExternal = /^https?:\/\//i.test(url);
    const content = (
      <>
        <span>{text}</span>
        <ArrowRight
          size={18}
          weight={boldIcon ? 'bold' : 'regular'}
          className="transition-transform duration-300 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </>
    );

    if (isExternal) {
      return (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {content}
        </a>
      );
    }

    return (
      <Link href={url || '/'} className={className}>
        {content}
      </Link>
    );
  };

  return (
    <section
      aria-label="Sorotan Utama FEBI"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative bg-[#0B251C] text-white overflow-hidden min-h-[520px] lg:min-h-[600px] flex items-center"
    >
      {/* Background Slides */}
      {effectiveSlides.map((slide, idx) => {
        const isActive = idx === current;
        return (
          <div
            key={slide.id ?? idx}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {slide.image_url ? (
              <img
                src={slide.image_url}
                alt={slide.title}
                className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                  isActive ? 'scale-105' : 'scale-100'
                }`}
              />
            ) : (
              <div
                className="w-full h-full bg-gradient-to-br from-[#0B251C] via-[#11382B] to-[#1D5441]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 1px 1px, rgba(245, 184, 65, 0.25) 1px, transparent 0)',
                  backgroundSize: '28px 28px',
                }}
              />
            )}
            {/* Dark Gradient Overlay dari kiri untuk kontras teks putih & emas */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#081F17]/95 via-[#0B251C]/75 to-[#0B251C]/25"
              aria-hidden="true"
            />
          </div>
        );
      })}

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-14 pt-16 pb-28 lg:pt-24 lg:pb-36">
        {effectiveSlides.map((slide, idx) => {
          if (idx !== current) return null;
          return (
            <div key={slide.id ?? idx} className="max-w-3xl animate-[fadeUp_0.55s_ease-out]">
              {slide.badge_label && (
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-febi-gold text-xs font-semibold uppercase tracking-wider mb-6">
                  {slide.badge_label}
                </span>
              )}
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] tracking-tight text-white drop-shadow-sm">
                {slide.title}
              </h1>
              {slide.description && (
                <p className="mt-5 text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
                  {slide.description}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {renderCtaLink(
                  slide.cta1_text,
                  slide.cta1_url,
                  'group inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-febi-gold hover:bg-febi-gold-hover text-febi-green font-bold text-sm shadow-md transition-all duration-300 active:scale-95',
                  true
                )}
                {renderCtaLink(
                  slide.cta2_text,
                  slide.cta2_url,
                  'group inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/35 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold text-sm transition-all duration-300 active:scale-95'
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="Slide sebelumnya"
            className="hidden sm:flex items-center justify-center absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 hover:bg-febi-gold hover:text-febi-green text-white border border-white/20 backdrop-blur-sm transition-all duration-300 active:scale-95"
          >
            <CaretLeft size={22} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Slide berikutnya"
            className="hidden sm:flex items-center justify-center absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 hover:bg-febi-gold hover:text-febi-green text-white border border-white/20 backdrop-blur-sm transition-all duration-300 active:scale-95"
          >
            <CaretRight size={22} weight="bold" aria-hidden="true" />
          </button>

          {/* Pagination Dots */}
          <div
            role="tablist"
            aria-label="Indikator slide"
            className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5"
          >
            {effectiveSlides.map((s, idx) => {
              const active = idx === current;
              return (
                <button
                  key={s.id ?? idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${idx + 1}: ${s.title}`}
                  onClick={() => setCurrent(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    active
                      ? 'w-8 bg-febi-gold'
                      : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

