import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminPengaturanPage() {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await query('SELECT * FROM febi_core_settings ORDER BY setting_key ASC');
  } catch {
    rows = [];
  }

  return (
    <CrudManager
      title="Pengaturan Situs"
      subtitle="Kelola Sambutan Dekan, statistik fakultas, alamat, kontak, dan tautan SIAKAD/PMB."
      resource="settings"
      primaryKey="setting_key"
      disableDelete={true}
      initialRows={rows}
      columns={[
        { key: 'setting_key', label: 'Kunci Pengaturan' },
        { key: 'setting_value', label: 'Nilai' },
      ]}
      fields={[
        { name: 'setting_key', label: 'Kunci Pengaturan (Key)', type: 'text', required: true },
        { name: 'setting_value', label: 'Nilai Pengaturan', type: 'textarea', required: true },
      ]}
    />
  );
}

