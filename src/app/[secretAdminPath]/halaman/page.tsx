import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminHalamanPage() {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await query('SELECT * FROM febi_core_pages ORDER BY id DESC');
  } catch {
    rows = [];
  }

  return (
    <CrudManager
      title="Halaman Profil & Layanan"
      subtitle="Kelola halaman statis profil fakultas, sejarah, visi-misi, dan layanan."
      resource="pages"
      initialRows={rows}
      columns={[
        { key: 'title', label: 'Judul Halaman' },
        { key: 'slug', label: 'Slug URL' },
        { key: 'menu_group', label: 'Grup Menu' },
        { key: 'is_published', label: 'Publik' },
      ]}
      fields={[
        { name: 'title', label: 'Judul Halaman', type: 'text', required: true },
        { name: 'slug', label: 'Slug URL', type: 'text', required: true },
        {
          name: 'menu_group',
          label: 'Grup Menu',
          type: 'select',
          options: [
            { value: 'profil', label: 'Profil' },
            { value: 'akademik', label: 'Akademik' },
            { value: 'fasilitas', label: 'Fasilitas' },
            { value: 'layanan', label: 'Layanan' },
          ],
        },
        { name: 'banner_image', label: 'Banner Gambar', type: 'upload-image' },
        { name: 'content', label: 'Konten HTML', type: 'textarea', required: true },
        { name: 'is_published', label: 'Status Publikasi', type: 'checkbox' },
      ]}
    />
  );
}

