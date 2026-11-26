import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';
import type { CategoryRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminBeritaPage() {
  let rows: Record<string, unknown>[] = [];
  let categories: CategoryRow[] = [];
  try {
    [rows, categories] = await Promise.all([
      query('SELECT * FROM febi_core_posts ORDER BY published_at DESC'),
      query<CategoryRow>('SELECT * FROM febi_core_categories ORDER BY name ASC'),
    ]);
  } catch {
    rows = [];
    categories = [];
  }

  return (
    <CrudManager
      title="Berita & Pengumuman"
      subtitle="Kelola artikel berita, liputan kegiatan, dan pengumuman resmi fakultas."
      resource="posts"
      initialRows={rows}
      columns={[
        { key: 'title', label: 'Judul Berita' },
        { key: 'slug', label: 'Slug' },
        { key: 'status', label: 'Status' },
        { key: 'views', label: 'Dibaca' },
      ]}
      fields={[
        { name: 'title', label: 'Judul Berita', type: 'text', required: true },
        { name: 'slug', label: 'Slug URL', type: 'text', required: true },
        {
          name: 'category_id',
          label: 'Kategori',
          type: 'select',
          options: categories.map((c) => ({ value: c.id, label: c.name })),
        },
        { name: 'thumbnail', label: 'Gambar Thumbnail', type: 'upload-image' },
        { name: 'excerpt', label: 'Ringkasan Singkat', type: 'textarea', required: true },
        { name: 'content', label: 'Isi Artikel (HTML)', type: 'textarea', required: true },
        {
          name: 'status',
          label: 'Status Publikasi',
          type: 'select',
          options: [
            { value: 'published', label: 'Published' },
            { value: 'draft', label: 'Draft' },
          ],
        },
        { name: 'published_at', label: 'Tanggal Publikasi', type: 'date', required: true },
      ]}
    />
  );
}

