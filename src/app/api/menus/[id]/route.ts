import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { execute, query } from '@/lib/db';
import { getClientIp, isIpBlocked } from '@/lib/security';
import type { MenuTargetType, NavigationMenuRow } from '@/lib/types';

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

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const menuId = Number(id);
  if (!Number.isInteger(menuId) || menuId <= 0) {
    return NextResponse.json({ error: 'ID menu tidak valid.' }, { status: 400 });
  }

  try {
    const body = (await req.json()) as {
      label?: string;
      url?: string;
      target_type?: MenuTargetType;
      parent_id?: number | null;
      order_index?: number;
      is_active?: boolean;
      open_in_new_tab?: boolean;
    };

    const existing = await query<NavigationMenuRow>(
      'SELECT * FROM navigation_menus WHERE id = $1 LIMIT 1',
      [menuId]
    );
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Item menu tidak ditemukan.' }, { status: 404 });
    }
    const cur = existing[0];

    const label = typeof body.label === 'string' && body.label.trim() ? body.label.trim() : cur.label;
    const url = typeof body.url === 'string' && body.url.trim() ? body.url.trim() : cur.url;
    const targetType = body.target_type || cur.target_type;

    let parentId: number | null =
      body.parent_id === undefined
        ? cur.parent_id
        : body.parent_id === null || Number(body.parent_id) <= 0
          ? null
          : Number(body.parent_id);

    // Cegah menu menunjuk dirinya sendiri sebagai parent
    if (parentId === menuId) {
      parentId = null;
    }

    const orderIndex =
      body.order_index !== undefined && Number.isFinite(Number(body.order_index))
        ? Number(body.order_index)
        : cur.order_index;
    const isActive = body.is_active !== undefined ? Boolean(body.is_active) : Boolean(cur.is_active);
    const openInNewTab =
      body.open_in_new_tab !== undefined
        ? Boolean(body.open_in_new_tab)
        : Boolean(cur.open_in_new_tab);

    const updated = await query<NavigationMenuRow>(
      `UPDATE navigation_menus
       SET label = $1, url = $2, target_type = $3, parent_id = $4, order_index = $5,
           is_active = $6, open_in_new_tab = $7, updated_at = NOW()
       WHERE id = $8
       RETURNING *`,
      [label, url, targetType, parentId, orderIndex, isActive, openInNewTab, menuId]
    );

    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true, data: updated[0] });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui item menu.' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await context.params;
  const menuId = Number(id);
  if (!Number.isInteger(menuId) || menuId <= 0) {
    return NextResponse.json({ error: 'ID menu tidak valid.' }, { status: 400 });
  }

  try {
    await execute('DELETE FROM navigation_menus WHERE id = $1', [menuId]);
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus item menu.' }, { status: 500 });
  }
}

