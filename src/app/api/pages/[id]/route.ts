import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { execute, query } from '@/lib/db';
import { getClientIp, isIpBlocked } from '@/lib/security';
import type { DynamicPageRow } from '@/lib/types';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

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

async function ensureUniqueSlugForUpdate(baseSlug: string, excludeId: number): Promise<string> {
  const cleanBase = baseSlug || `halaman-${excludeId}`;
  let candidate = cleanBase;
  let counter = 2;

  while (true) {
    const existing = await query<{ id: number }>(
      'SELECT id FROM pages WHERE slug = $1 AND id <> $2 LIMIT 1',
      [candidate, excludeId]
    );
    if (existing.length === 0) return candidate;
    candidate = `${cleanBase}-${counter}`;
    counter += 1;
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const pageId = Number(id);
  if (!Number.isInteger(pageId) || pageId <= 0) {
    return NextResponse.json({ error: 'ID halaman tidak valid.' }, { status: 400 });
  }

  const rows = await query<DynamicPageRow>('SELECT * FROM pages WHERE id = $1 LIMIT 1', [
    pageId,
  ]);
  if (rows.length === 0) {
    return NextResponse.json({ error: 'Halaman tidak ditemukan.' }, { status: 404 });
  }
  return NextResponse.json({ data: rows[0] });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const pageId = Number(id);
  if (!Number.isInteger(pageId) || pageId <= 0) {
    return NextResponse.json({ error: 'ID halaman tidak valid.' }, { status: 400 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      slug?: string;
      content?: string;
      banner_url?: string | null;
      status?: string;
    };

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) {
      return NextResponse.json({ error: 'Judul halaman wajib diisi.' }, { status: 400 });
    }

    const rawSlug = typeof body.slug === 'string' && body.slug.trim() ? body.slug : title;
    const uniqueSlug = await ensureUniqueSlugForUpdate(slugify(rawSlug), pageId);
    const content = typeof body.content === 'string' ? body.content : '';
    const bannerUrl =
      typeof body.banner_url === 'string' && body.banner_url.trim()
        ? body.banner_url.trim()
        : null;
    const status = body.status === 'draft' ? 'draft' : 'published';

    const updated = await query<DynamicPageRow>(
      `UPDATE pages
       SET title = $1, slug = $2, content = $3, banner_url = $4, status = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [title, uniqueSlug, content, bannerUrl, status, pageId]
    );

    if (updated.length === 0) {
      return NextResponse.json({ error: 'Halaman tidak ditemukan.' }, { status: 404 });
    }

    revalidatePath('/', 'layout');
    revalidatePath(`/halaman/${uniqueSlug}`);

    return NextResponse.json({ success: true, data: updated[0] });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui halaman.' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const pageId = Number(id);
  if (!Number.isInteger(pageId) || pageId <= 0) {
    return NextResponse.json({ error: 'ID halaman tidak valid.' }, { status: 400 });
  }

  try {
    await execute('DELETE FROM pages WHERE id = $1', [pageId]);
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus halaman.' }, { status: 500 });
  }
}

