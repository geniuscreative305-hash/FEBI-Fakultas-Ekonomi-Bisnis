import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminProdiPage() {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await query('SELECT * FROM febi_core_programs ORDER BY id ASC');
  } catch {
    rows = [];
  }

  return (
    <CrudManager
      title="Program Studi"
      subtitle="Kelola profil program studi, jenjang, akreditasi, kurikulum, dan prospek karier."
      resource="programs"
      initialRows={rows}
      columns={[
        { key: 'prodi_name', label: 'Nama Prodi' },
        { key: 'degree', label: 'Jenjang' },
        { key: 'accreditation', label: 'Akreditasi' },
        { key: 'slug', label: 'Slug URL' },
      ]}
      fields={[
        { name: 'prodi_name', label: 'Nama Program Studi', type: 'text', required: true },
        { name: 'slug', label: 'Slug URL', type: 'text', required: true },
        { name: 'degree', label: 'Jenjang (S1 / S2)', type: 'text', required: true },
        { name: 'accreditation', label: 'Status Akreditasi', type: 'text', required: true },
        { name: 'vision_mission', label: 'Visi & Misi', type: 'textarea', required: true },
        { name: 'curriculum_summary', label: 'Ringkasan Kurikulum', type: 'textarea', required: true },
        { name: 'career_prospects', label: 'Prospek Karier', type: 'textarea', required: true },
        { name: 'thumbnail', label: 'Thumbnail Prodi', type: 'upload-image' },
      ]}
    />
  );
}

