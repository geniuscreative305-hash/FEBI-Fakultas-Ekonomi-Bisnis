import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';
import type { ProgramRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminDosenPage() {
  let rows: Record<string, unknown>[] = [];
  let programs: ProgramRow[] = [];
  try {
    [rows, programs] = await Promise.all([
      query('SELECT * FROM febi_core_lecturers ORDER BY sort_order ASC, full_name ASC'),
      query<ProgramRow>('SELECT id, prodi_name FROM febi_core_programs ORDER BY id ASC'),
    ]);
  } catch {
    rows = [];
    programs = [];
  }

  return (
    <CrudManager
      title="Direktori Dosen & Tendik"
      subtitle="Kelola profil dosen tetap, jabatan fungsional, bidang keahlian, dan tautan Scholar/SINTA."
      resource="lecturers"
      initialRows={rows}
      columns={[
        { key: 'full_name', label: 'Nama Lengkap & Gelar' },
        { key: 'nidn_nip', label: 'NIDN / NIP' },
        { key: 'role_type', label: 'Peran' },
        { key: 'functional_position', label: 'Jabatan Fungsional' },
      ]}
      fields={[
        { name: 'full_name', label: 'Nama Lengkap & Gelar', type: 'text', required: true },
        { name: 'nidn_nip', label: 'NIDN / NIP', type: 'text', required: true },
        {
          name: 'role_type',
          label: 'Jenis Peran',
          type: 'select',
          options: [
            { value: 'dosen', label: 'Dosen' },
            { value: 'tendik', label: 'Tenaga Kependidikan' },
          ],
        },
        {
          name: 'program_id',
          label: 'Program Studi',
          type: 'select',
          options: [
            { value: '', label: '-- Tidak Terikat Prodi (Tendik) --' },
            ...programs.map((p) => ({ value: p.id, label: p.prodi_name })),
          ],
        },
        { name: 'functional_position', label: 'Jabatan Fungsional', type: 'text', required: true },
        { name: 'expertise', label: 'Bidang Keahlian', type: 'text', required: true },
        { name: 'photo_url', label: 'Foto Profil', type: 'upload-image' },
        { name: 'scholar_url', label: 'URL Google Scholar', type: 'text' },
        { name: 'sinta_url', label: 'URL SINTA', type: 'text' },
        { name: 'sort_order', label: 'Urutan Tampil', type: 'number' },
        { name: 'is_active', label: 'Status Aktif', type: 'checkbox' },
      ]}
    />
  );
}

