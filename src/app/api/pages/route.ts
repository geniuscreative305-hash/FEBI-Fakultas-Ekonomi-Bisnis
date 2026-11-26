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

async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  const cleanBase = baseSlug || `halaman-${Date.now()}`;
  let candidate = cleanBase;
  let counter = 2;

  while (true) {
    const existing = await query<{ id: number }>(
      'SELECT id FROM pages WHERE slug = $1 LIMIT 1',
      [candidate]
    );
    if (existing.length === 0) return candidate;
    candidate = `${cleanBase}-${counter}`;
    counter += 1;
  }
}

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const rows = await query<DynamicPageRow>(
      'SELECT * FROM pages ORDER BY updated_at DESC, id DESC'
    );
    return NextResponse.json({ data: rows });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memuat daftar halaman. Pastikan migrasi tabel pages sudah dijalankan.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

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
    const uniqueSlug = await ensureUniqueSlug(slugify(rawSlug));
    const content = typeof body.content === 'string' ? body.content : '';
    const bannerUrl =
      typeof body.banner_url === 'string' && body.banner_url.trim()
        ? body.banner_url.trim()
        : null;
    const status = body.status === 'draft' ? 'draft' : 'published';

    const inserted = await query<DynamicPageRow>(
      `INSERT INTO pages (title, slug, content, banner_url, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, uniqueSlug, content, bannerUrl, status]
    );

    revalidatePath('/', 'layout');
    revalidatePath(`/halaman/${uniqueSlug}`);

    return NextResponse.json({ success: true, data: inserted[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menyimpan halaman baru.' }, { status: 500 });
  }
}

