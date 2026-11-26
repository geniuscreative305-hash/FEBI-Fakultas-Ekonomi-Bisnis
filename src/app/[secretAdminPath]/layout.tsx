import { notFound } from 'next/navigation';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAdminSecretPath, getAdminSession } from '@/lib/auth';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function SecretAdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ secretAdminPath: string }>;
}) {
  const { secretAdminPath } = await params;
  const expectedPath = getAdminSecretPath();

  if (secretAdminPath !== expectedPath) {
    notFound();
  }

  const session = await getAdminSession();
  if (!session) {
    return <>{children}</>;
  }

  let unreadCount = 0;
  try {
    const rows = await query<{ total: number }>(
      'SELECT COUNT(*) AS total FROM febi_sec_honeypot_logs WHERE is_read = FALSE'
    );
    unreadCount = Number(rows[0]?.total || 0);
  } catch {
    unreadCount = 0;
  }

  return (
    <AdminShell
      secretPath={expectedPath}
      operatorName={session.name}
      operatorRole={session.role}
      unreadSecurityCount={unreadCount}
    >
      {children}
    </AdminShell>
  );
}

