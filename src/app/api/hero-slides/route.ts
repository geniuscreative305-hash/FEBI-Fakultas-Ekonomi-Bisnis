import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { getClientIp, isIpBlocked } from '@/lib/security';
import type { HeroSlideRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function requireAdmin(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const ip = getClientIp(req);
  if (await isIpBlocked(ip)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }
  return null;
}

// GET /api/hero-slides — daftar semua slide (admin) atau slide aktif (publik)
export async function GET(req: NextRequest) {
  const showAll = req.nextUrl.searchParams.get('all') === '1';
  if (showAll) {
    const authError = await requireAdmin(req);
    if (authError) return authError;
  }

  try {
    const sql = showAll
      ? 'SELECT * FROM hero_slides ORDER BY order_index ASC, id ASC'
      : 'SELECT * FROM hero_slides WHERE is_active = TRUE ORDER BY order_index ASC, id ASC LIMIT 10';
    const rows = await query<HeroSlideRow>(sql);
    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error('[hero-slides GET]', err);
    return NextResponse.json({ data: [] }, { status: 200 });
  }
}

// POST /api/hero-slides — admin only
export async function POST(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const body = await req.json();
    const {
      badge_label = '',
      title,
      description = '',
      image_url = '',
      cta1_text = '',
      cta1_url = '/',
      cta2_text = '',
      cta2_url = '',
      order_index = 0,
      is_active = true,
    } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: 'Judul slide wajib diisi' }, { status: 400 });
    }

    const rows = await query<HeroSlideRow>(
      `INSERT INTO hero_slides
        (badge_label, title, description, image_url, cta1_text, cta1_url, cta2_text, cta2_url, order_index, is_active, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, NOW())
       RETURNING *`,
      [
        String(badge_label),
        String(title).trim(),
        String(description),
        String(image_url),
        String(cta1_text),
        String(cta1_url || '/'),
        String(cta2_text),
        String(cta2_url),
        Number(order_index) || 0,
        Boolean(is_active),
      ]
    );
    revalidatePath('/');
    return NextResponse.json({ data: rows[0] }, { status: 201 });
  } catch (err) {
    console.error('[hero-slides POST]', err);
    return NextResponse.json({ error: 'Gagal menyimpan slide' }, { status: 500 });
  }
}
