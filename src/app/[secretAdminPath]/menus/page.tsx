import { MenusManager } from '@/components/admin/MenusManager';
import { query } from '@/lib/db';
import { getCategories, getDynamicPages, getPrograms } from '@/lib/public-data';
import type { NavigationMenuRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminMenusRoute() {
  let menus: NavigationMenuRow[] = [];
  try {
    menus = await query<NavigationMenuRow>(
      `SELECT * FROM navigation_menus
       ORDER BY COALESCE(parent_id, 0) ASC, order_index ASC, id ASC`
    );
  } catch {
    menus = [];
  }

  const [pages, programs, categories] = await Promise.all([
    getDynamicPages(),
    getPrograms(),
    getCategories(),
  ]);

  return (
    <MenusManager
      initialMenus={menus}
      pages={pages}
      programs={programs}
      categories={categories}
    />
  );
}

