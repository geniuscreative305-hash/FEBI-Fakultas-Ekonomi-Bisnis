import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminGaleriDekanPage() {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await query('SELECT * FROM dean_gallery_photos ORDER BY order_index ASC, id DESC');
  } catch {
    rows = [];
  }

  return (
    <CrudManager
      title="Galeri Foto Sambutan Dekan"
      subtitle="Kelola foto dinamis yang tampil di samping Sambutan Dekan pada halaman Beranda."
      resource="dean_gallery"
      initialRows={rows}
      columns={[
        { key: 'caption', label: 'Keterangan Foto' },
        { key: 'order_index', label: 'Urutan' },
        { key: 'is_active', label: 'Aktif' },
      ]}
      fields={[
        { name: 'image_url', label: 'Foto (Vercel Blob)', type: 'upload-image', required: true },
        { name: 'caption', label: 'Keterangan Foto (Alt / Caption)', type: 'text', required: true },
        { name: 'order_index', label: 'Urutan Tampil', type: 'number', required: true },
        { name: 'is_active', label: 'Status Aktif', type: 'checkbox' },
      ]}
    />
  );
}

