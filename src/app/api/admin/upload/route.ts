import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getClientIp, isIpBlocked } from '@/lib/security';
import { validateAndSaveUpload, type AllowedUploadKind } from '@/lib/upload';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIp(req);
  if (await isIpBlocked(ip)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const kind = (formData.get('kind') as AllowedUploadKind) || 'image';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'File tidak ditemukan' }, { status: 400 });
    }

    if (kind !== 'image' && kind !== 'pdf') {
      return NextResponse.json({ error: 'Tipe upload tidak valid' }, { status: 400 });
    }

    const result = await validateAndSaveUpload(file, kind);
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengunggah file';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

