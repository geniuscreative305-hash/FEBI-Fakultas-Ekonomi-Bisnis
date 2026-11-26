import { PagesManager } from '@/components/admin/PagesManager';
import { query } from '@/lib/db';
import type { DynamicPageRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminPagesRoute() {
  let pages: DynamicPageRow[] = [];
  try {
    pages = await query<DynamicPageRow>(
      'SELECT * FROM pages ORDER BY updated_at DESC, id DESC'
    );
  } catch {
    pages = [];
  }

  return <PagesManager initialPages={pages} />;
}

