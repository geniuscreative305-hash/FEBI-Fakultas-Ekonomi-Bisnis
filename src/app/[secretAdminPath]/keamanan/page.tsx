import { SecurityAuditPanel } from '@/components/admin/SecurityAuditPanel';
import { query } from '@/lib/db';
import type { HoneypotLogRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminSecurityPage() {
  let logs: HoneypotLogRow[] = [];
  try {
    logs = await query<HoneypotLogRow>(
      'SELECT * FROM febi_sec_honeypot_logs ORDER BY created_at DESC LIMIT 200'
    );
  } catch {
    logs = [];
  }

  return <SecurityAuditPanel initialLogs={logs} />;
}

