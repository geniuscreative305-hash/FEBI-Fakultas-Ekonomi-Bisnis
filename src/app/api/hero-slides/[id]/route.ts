import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { execute, query } from '@/lib/db';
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

// PUT /api/hero-slides/[id] — admin only
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });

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
      `UPDATE hero_slides SET
        badge_label=$1, title=$2, description=$3, image_url=$4,
        cta1_text=$5, cta1_url=$6, cta2_text=$7, cta2_url=$8,
        order_index=$9, is_active=$10, updated_at=NOW()
       WHERE id=$11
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
        numId,
      ]
    );

    if (rows.length === 0) return NextResponse.json({ error: 'Slide tidak ditemukan' }, { status: 404 });
    revalidatePath('/');
    return NextResponse.json({ data: rows[0] });
  } catch (err) {
    console.error('[hero-slides PUT]', err);
    return NextResponse.json({ error: 'Gagal memperbarui slide' }, { status: 500 });
  }
}

// DELETE /api/hero-slides/[id] — admin only
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await params;
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });

  try {
    await execute('DELETE FROM hero_slides WHERE id=$1', [numId]);
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[hero-slides DELETE]', err);
    return NextResponse.json({ error: 'Gagal menghapus slide' }, { status: 500 });
  }
}
