'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowsClockwise,
  Buildings,
  Certificate,
  GraduationCap,
  UsersThree,
} from '@phosphor-icons/react';

export interface StatItemInput {
  key: string;
  label: string;
  value: string;
  iconName: 'graduation' | 'users' | 'certificate' | 'buildings';
}

interface StatsSectionProps {
  items: StatItemInput[];
}

interface ParsedStat {
  numericTarget: number | null;
  prefix: string;
  suffix: string;
}

function parseStatValue(raw: string): ParsedStat {
  const trimmed = raw.trim();
  // Match leading optional prefix, numeric part (digits with optional dots/commas), and trailing suffix
  const match = trimmed.match(/^([^\d]*)(\d[\d.]*)(.*)$/);
  if (!match) {
    return { numericTarget: null, prefix: '', suffix: trimmed };
  }
  const [, prefix, numStr, suffix] = match;
  const cleanNumber = Number(numStr.replace(/\./g, ''));
  if (!Number.isFinite(cleanNumber)) {
    return { numericTarget: null, prefix: '', suffix: trimmed };
  }
  return { numericTarget: cleanNumber, prefix, suffix };
}

function formatIndonesianNumber(n: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.round(n));
}

const ICON_MAP = {
  graduation: GraduationCap,
  users: UsersThree,
  certificate: Certificate,
  buildings: Buildings,
};

export function StatsSection({ items }: StatsSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasTriggeredRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const [progress, setProgress] = useState(0); // 0 -> 1
  const [isReplaying, setIsReplaying] = useState(false);

  const startAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    setProgress(0);
    setIsReplaying(true);

    const duration = 1400;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setProgress(1);
        setIsReplaying(false);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasTriggeredRef.current) {
          hasTriggeredRef.current = true;
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [startAnimation]);

  return (
    <div ref={containerRef} className="mt-8">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Capaian &amp; Statistik Fakultas
        </span>
        <button
          type="button"
          onClick={startAnimation}
          title="Putar ulang animasi statistik"
          aria-label="Putar ulang animasi statistik"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-febi-green-soft hover:border-febi-green/30 text-xs font-semibold text-febi-green transition-all duration-200 active:scale-95"
        >
          <ArrowsClockwise
            size={14}
            weight="bold"
            className={isReplaying ? 'animate-spin' : ''}
            aria-hidden="true"
          />
          <span>Replay</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {items.map((item) => {
          const StatIcon = ICON_MAP[item.iconName];
          const parsed = parseStatValue(item.value);

          let displayValue = item.value;
          const isTextOnly = parsed.numericTarget === null;

          if (!isTextOnly && parsed.numericTarget !== null) {
            const currentNum = parsed.numericTarget * progress;
            displayValue = `${parsed.prefix}${formatIndonesianNumber(currentNum)}${parsed.suffix}`;
          }

          return (
            <div
              key={item.key}
              className="rounded-xl border border-slate-200 bg-febi-bg p-4 hover:border-febi-gold/70 hover:shadow-sm transition-all duration-300"
            >
              <StatIcon
                size={22}
                className="text-febi-green mb-2"
                weight="duotone"
                aria-hidden="true"
              />
              <p
                style={
                  isTextOnly
                    ? {
                        opacity: 0.25 + 0.75 * progress,
                        transform: `scale(${0.94 + 0.06 * progress})`,
                      }
                    : undefined
                }
                className="font-serif text-xl sm:text-2xl font-bold text-febi-green tabular-nums origin-left transition-none"
              >
                {displayValue}
              </p>
              <p className="text-xs font-medium text-slate-600 mt-0.5">{item.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

