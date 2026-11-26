import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminDokumenPage() {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await query('SELECT * FROM febi_core_documents ORDER BY published_at DESC');
  } catch {
    rows = [];
  }

  return (
    <CrudManager
      title="Repositori Dokumen & SK Akademik"
      subtitle="Unggah pedoman akademik, formulir skripsi, sertifikat akreditasi, dan SK Dekan (PDF)."
      resource="documents"
      initialRows={rows}
      columns={[
        { key: 'title', label: 'Judul Dokumen' },
        { key: 'doc_category', label: 'Kategori' },
        { key: 'file_size', label: 'Ukuran' },
        { key: 'download_count', label: 'Unduhan' },
      ]}
      fields={[
        { name: 'title', label: 'Judul Dokumen', type: 'text', required: true },
        { name: 'slug', label: 'Slug URL', type: 'text', required: true },
        { name: 'doc_category', label: 'Kategori Dokumen', type: 'text', required: true, placeholder: 'Pedoman Akademik, Formulir Skripsi, SK Dekan' },
        { name: 'description', label: 'Deskripsi Singkat', type: 'textarea', required: true },
        { name: 'file_url', label: 'File PDF (Validasi Magic Bytes)', type: 'upload-pdf', required: true },
        { name: 'file_size', label: 'Ukuran File (Otomatis terisi saat upload)', type: 'text' },
        { name: 'published_at', label: 'Tanggal Publikasi', type: 'date', required: true },
      ]}
    />
  );
}

