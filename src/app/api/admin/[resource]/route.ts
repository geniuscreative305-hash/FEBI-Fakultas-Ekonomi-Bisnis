import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { execute, query } from '@/lib/db';
import { getClientIp, isIpBlocked } from '@/lib/security';

interface ResourceConfig {
  table: string;
  orderBy: string;
  allowedFields: string[];
  pk?: string;
}

const RESOURCE_MAP: Record<string, ResourceConfig> = {
  pages: {
    table: 'febi_core_pages',
    orderBy: 'id DESC',
    allowedFields: ['title', 'slug', 'menu_group', 'content', 'banner_image', 'is_published'],
  },
  programs: {
    table: 'febi_core_programs',
    orderBy: 'id ASC',
    allowedFields: [
      'prodi_name',
      'slug',
      'degree',
      'accreditation',
      'vision_mission',
      'career_prospects',
      'curriculum_summary',
      'thumbnail',
    ],
  },
  lecturers: {
    table: 'febi_core_lecturers',
    orderBy: 'sort_order ASC, full_name ASC',
    allowedFields: [
      'nidn_nip',
      'full_name',
      'photo_url',
      'role_type',
      'program_id',
      'functional_position',
      'expertise',
      'scholar_url',
      'sinta_url',
      'sort_order',
      'is_active',
    ],
  },
  events: {
    table: 'febi_core_events',
    orderBy: 'start_date ASC',
    allowedFields: [
      'title',
      'event_category',
      'start_date',
      'end_date',
      'location_or_note',
      'academic_year',
      'is_published',
    ],
  },
  documents: {
    table: 'febi_core_documents',
    orderBy: 'published_at DESC',
    allowedFields: [
      'title',
      'slug',
      'doc_category',
      'description',
      'file_url',
      'file_size',
      'published_at',
    ],
  },
  posts: {
    table: 'febi_core_posts',
    orderBy: 'published_at DESC',
    allowedFields: [
      'title',
      'slug',
      'excerpt',
      'content',
      'thumbnail',
      'category_id',
      'author_id',
      'status',
      'published_at',
    ],
  },
  categories: {
    table: 'febi_core_categories',
    orderBy: 'name ASC',
    allowedFields: ['name', 'slug'],
  },
  gallery: {
    table: 'febi_core_gallery',
    orderBy: 'id DESC',
    allowedFields: ['title', 'category', 'description', 'image_url'],
  },
  dean_gallery: {
    table: 'dean_gallery_photos',
    orderBy: 'order_index ASC, id DESC',
    allowedFields: ['image_url', 'caption', 'order_index', 'is_active'],
  },
  settings: {
    table: 'febi_core_settings',
    orderBy: 'setting_key ASC',
    allowedFields: ['setting_key', 'setting_value'],
    pk: 'setting_key',
  },
};

async function requireAuth(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  const ip = getClientIp(req);
  if (await isIpBlocked(ip)) {
    return { error: NextResponse.json({ error: 'Access denied' }, { status: 403 }) };
  }
  return { session };
}

function revalidatePublicRoutes() {
  revalidatePath('/', 'layout');
  revalidatePath('/');
  revalidatePath('/berita');
  revalidatePath('/dokumen');
  revalidatePath('/fasilitas');
  revalidatePath('/dosen');
  revalidatePath('/profil/dosen');
  revalidatePath('/akademik/kalender');
  revalidatePath('/kalender-akademik');
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await requireAuth(req);
  if (auth.error) return auth.error;

  const { resource } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) {
    return NextResponse.json({ error: 'Resource tidak ditemukan' }, { status: 404 });
  }

  const rows = await query(`SELECT * FROM ${cfg.table} ORDER BY ${cfg.orderBy}`);
  return NextResponse.json({ data: rows });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await requireAuth(req);
  if (auth.error) return auth.error;

  const { resource } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) {
    return NextResponse.json({ error: 'Resource tidak ditemukan' }, { status: 404 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  if (resource === 'posts' && !body.author_id && auth.session) {
    body.author_id = auth.session.operatorId;
  }

  const fields = cfg.allowedFields.filter((f) => body[f] !== undefined);
  if (fields.length === 0) {
    return NextResponse.json({ error: 'Data kosong' }, { status: 400 });
  }

  const placeholders = fields.map((_, idx) => `$${idx + 1}`).join(', ');
  const values = fields.map((f) => (body[f] === '' ? null : body[f]));

  if (resource === 'settings') {
    await execute(
      `INSERT INTO febi_core_settings (setting_key, setting_value)
       VALUES ($1, $2)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()`,
      [String(body.setting_key || ''), String(body.setting_value ?? '')]
    );
  } else {
    await execute(
      `INSERT INTO ${cfg.table} (${fields.join(', ')}) VALUES (${placeholders})`,
      values
    );
  }

  revalidatePublicRoutes();
  return NextResponse.json({ success: true });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await requireAuth(req);
  if (auth.error) return auth.error;

  const { resource } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg) {
    return NextResponse.json({ error: 'Resource tidak ditemukan' }, { status: 404 });
  }

  const body = (await req.json()) as Record<string, unknown>;
  const pkField = cfg.pk || 'id';
  const pkValue = body[pkField];
  if (!pkValue) {
    return NextResponse.json({ error: 'Primary key wajib diisi' }, { status: 400 });
  }

  const fields = cfg.allowedFields.filter((f) => f !== pkField && body[f] !== undefined);
  if (fields.length === 0) {
    return NextResponse.json({ error: 'Tidak ada field yang diubah' }, { status: 400 });
  }

  const setClause = fields.map((f, idx) => `${f} = $${idx + 1}`).join(', ');
  const values = fields.map((f) => (body[f] === '' ? null : body[f]));

  await execute(`UPDATE ${cfg.table} SET ${setClause} WHERE ${pkField} = $${fields.length + 1}`, [
    ...values,
    pkValue,
  ]);

  revalidatePublicRoutes();
  return NextResponse.json({ success: true });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await requireAuth(req);
  if (auth.error) return auth.error;

  const { resource } = await context.params;
  const cfg = RESOURCE_MAP[resource];
  if (!cfg || resource === 'settings') {
    return NextResponse.json({ error: 'Operasi hapus tidak diizinkan' }, { status: 400 });
  }

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 });
  }

  await execute(`DELETE FROM ${cfg.table} WHERE id = $1`, [id]);
  revalidatePublicRoutes();
  return NextResponse.json({ success: true });
}

