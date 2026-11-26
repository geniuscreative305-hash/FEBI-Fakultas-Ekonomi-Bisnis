import { HeroSlidesManager } from '@/components/admin/HeroSlidesManager';
import { query } from '@/lib/db';
import type { HeroSlideRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminHeroSlidesPage() {
  let slides: HeroSlideRow[] = [];
  try {
    slides = await query<HeroSlideRow>(
      'SELECT * FROM hero_slides ORDER BY order_index ASC, id ASC'
    );
  } catch {
    slides = [];
  }

  return <HeroSlidesManager initialSlides={slides} />;
}

