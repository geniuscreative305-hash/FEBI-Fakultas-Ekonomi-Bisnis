import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminGaleriPage() {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await query('SELECT * FROM febi_core_gallery ORDER BY id DESC');
  } catch {
    rows = [];
  }

  return (
    <CrudManager
      title="Galeri Fasilitas & Aktivitas"
      subtitle="Kelola dokumentasi fasilitas laboratorium dan kegiatan kemahasiswaan FEBI."
      resource="gallery"
      initialRows={rows}
      columns={[
        { key: 'title', label: 'Judul' },
        { key: 'category', label: 'Kategori' },
        { key: 'description', label: 'Deskripsi' },
      ]}
      fields={[
        { name: 'title', label: 'Judul Foto/Fasilitas', type: 'text', required: true },
        { name: 'category', label: 'Kategori', type: 'text', required: true },
        { name: 'description', label: 'Deskripsi', type: 'textarea', required: true },
        { name: 'image_url', label: 'Unggah Gambar', type: 'upload-image', required: true },
      ]}
    />
  );
}

