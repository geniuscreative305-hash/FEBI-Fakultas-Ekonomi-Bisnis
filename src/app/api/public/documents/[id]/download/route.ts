import { NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import type { DocumentRow } from '@/lib/types';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const docId = Number(id);
    if (!Number.isInteger(docId) || docId <= 0) {
      return NextResponse.json({ error: 'ID dokumen tidak valid' }, { status: 400 });
    }

    const rows = await query<DocumentRow>(
      'SELECT id, file_url, download_count FROM febi_core_documents WHERE id = $1 LIMIT 1',
      [docId]
    );
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Dokumen tidak ditemukan' }, { status: 404 });
    }

    await execute(
      'UPDATE febi_core_documents SET download_count = download_count + 1 WHERE id = $1',
      [docId]
    );

    return NextResponse.json({
      success: true,
      file_url: rows[0].file_url,
      download_count: Number(rows[0].download_count) + 1,
    });
  } catch {
    return NextResponse.json({ error: 'Gagal memproses unduhan' }, { status: 500 });
  }
}

