import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { getClientIp, isIpBlocked } from '@/lib/security';
import type { MenuTargetType, NavigationMenuNode, NavigationMenuRow } from '@/lib/types';

const ALLOWED_TARGETS: MenuTargetType[] = [
  'page',
  'prodi',
  'post_category',
  'internal',
  'custom',
];

function buildMenuTree(rows: NavigationMenuRow[]): NavigationMenuNode[] {
  const map = new Map<number, NavigationMenuNode>();
  const roots: NavigationMenuNode[] = [];

  for (const row of rows) {
    map.set(row.id, { ...row, children: [] });
  }

  for (const row of rows) {
    const node = map.get(row.id)!;
    if (row.parent_id !== null && map.has(row.parent_id)) {
      map.get(row.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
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

export async function GET() {
  try {
    const rows = await query<NavigationMenuRow>(
      `SELECT * FROM navigation_menus
       ORDER BY COALESCE(parent_id, 0) ASC, order_index ASC, id ASC`
    );
    return NextResponse.json({
      data: rows,
      tree: buildMenuTree(rows),
    });
  } catch {
    return NextResponse.json({ data: [], tree: [] });
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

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

    const label = typeof body.label === 'string' ? body.label.trim() : '';
    const url = typeof body.url === 'string' ? body.url.trim() : '';
    if (!label || !url) {
      return NextResponse.json(
        { error: 'Label menu dan URL tujuan wajib diisi.' },
        { status: 400 }
      );
    }

    const targetType: MenuTargetType = ALLOWED_TARGETS.includes(
      body.target_type as MenuTargetType
    )
      ? (body.target_type as MenuTargetType)
      : 'internal';

    const parentId =
      body.parent_id !== undefined && body.parent_id !== null && Number(body.parent_id) > 0
        ? Number(body.parent_id)
        : null;

    let orderIndex = Number.isFinite(Number(body.order_index))
      ? Number(body.order_index)
      : -1;

    if (orderIndex < 0) {
      const maxRows = await query<{ next_order: number }>(
        parentId === null
          ? 'SELECT COALESCE(MAX(order_index), 0) + 1 AS next_order FROM navigation_menus WHERE parent_id IS NULL'
          : 'SELECT COALESCE(MAX(order_index), 0) + 1 AS next_order FROM navigation_menus WHERE parent_id = $1',
        parentId === null ? [] : [parentId]
      );
      orderIndex = Number(maxRows[0]?.next_order || 1);
    }

    const isActive = body.is_active !== false;
    const openInNewTab = body.open_in_new_tab === true;

    const inserted = await query<NavigationMenuRow>(
      `INSERT INTO navigation_menus
        (label, url, target_type, parent_id, order_index, is_active, open_in_new_tab)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [label, url, targetType, parentId, orderIndex, isActive, openInNewTab]
    );

    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true, data: inserted[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan item menu.' }, { status: 500 });
  }
}

