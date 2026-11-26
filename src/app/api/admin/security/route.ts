import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { getAdminSession } from '@/lib/auth';
import { getClientIp, isIpBlocked } from '@/lib/security';
import type { HoneypotLogRow } from '@/lib/types';

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIp(req);
  if (await isIpBlocked(ip)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  const logs = await query<HoneypotLogRow>(
    'SELECT * FROM febi_sec_honeypot_logs ORDER BY created_at DESC LIMIT 200'
  );
  const unreadRows = await query<{ total: number }>(
    'SELECT COUNT(*) AS total FROM febi_sec_honeypot_logs WHERE is_read = FALSE'
  );

  return NextResponse.json({
    logs,
    unreadCount: Number(unreadRows[0]?.total || 0),
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json()) as {
    action?: 'block_permanent' | 'unblock' | 'mark_read' | 'mark_all_read';
    id?: number;
    ip_address?: string;
  };

  if (body.action === 'mark_all_read') {
    await execute('UPDATE febi_sec_honeypot_logs SET is_read = TRUE WHERE is_read = FALSE');
    return NextResponse.json({ success: true });
  }

  if (body.action === 'mark_read' && body.id) {
    await execute('UPDATE febi_sec_honeypot_logs SET is_read = TRUE WHERE id = $1', [
      Number(body.id),
    ]);
    return NextResponse.json({ success: true });
  }

  if (body.action === 'block_permanent' && body.ip_address) {
    await execute(
      'UPDATE febi_sec_honeypot_logs SET is_blocked = TRUE, blocked_until = NULL, is_read = TRUE WHERE ip_address = $1',
      [body.ip_address]
    );
    return NextResponse.json({ success: true });
  }

  if (body.action === 'unblock' && body.ip_address) {
    await execute(
      'UPDATE febi_sec_honeypot_logs SET is_blocked = FALSE, blocked_until = NULL, is_read = TRUE WHERE ip_address = $1',
      [body.ip_address]
    );
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Aksi tidak valid' }, { status: 400 });
}

