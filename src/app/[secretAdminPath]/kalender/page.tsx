import { CrudManager } from '@/components/admin/CrudManager';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminKalenderPage() {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await query('SELECT * FROM febi_core_events ORDER BY start_date ASC');
  } catch {
    rows = [];
  }

  return (
    <CrudManager
      title="Agenda & Kalender Akademik"
      subtitle="Kelola jadwal UTS/UAS, sidang skripsi, yudisium, seminar, dan agenda fakultas."
      resource="events"
      initialRows={rows}
      columns={[
        { key: 'title', label: 'Nama Agenda' },
        { key: 'event_category', label: 'Kategori' },
        { key: 'start_date', label: 'Tanggal Mulai' },
        { key: 'academic_year', label: 'Tahun Akademik' },
      ]}
      fields={[
        { name: 'title', label: 'Nama Agenda', type: 'text', required: true },
        { name: 'event_category', label: 'Kategori Agenda', type: 'text', required: true, placeholder: 'Ujian UTS/UAS, Skripsi & Yudisium, Seminar' },
        { name: 'start_date', label: 'Tanggal Mulai', type: 'date', required: true },
        { name: 'end_date', label: 'Tanggal Selesai (Opsional)', type: 'date' },
        { name: 'location_or_note', label: 'Lokasi / Keterangan', type: 'text', required: true },
        { name: 'academic_year', label: 'Tahun Akademik', type: 'text', required: true, placeholder: '2026/2027' },
        { name: 'is_published', label: 'Publikasikan', type: 'checkbox' },
      ]}
    />
  );
}

