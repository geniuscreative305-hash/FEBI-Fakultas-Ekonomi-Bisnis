import { headers } from 'next/headers';
import { logHoneypotTrap } from '@/lib/security';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function handleDecoyTrap(endpoint: string) {
  const hdrs = await headers();
  const forwarded = hdrs.get('x-forwarded-for');
  const ip =
    (forwarded ? forwarded.split(',')[0]?.trim() : hdrs.get('x-real-ip')) ||
    '127.0.0.1';
  const ua = hdrs.get('user-agent') || 'unknown';

  // Tarpit delay 2.5 detik untuk menghambat automated scanner
  await sleep(2500);

  await logHoneypotTrap({
    ipAddress: ip,
    userAgent: ua,
    trapEndpoint: endpoint,
    attackType: 'Honeypot Decoy Route Scan',
    payloadAttempt: `Accessed decoy path ${endpoint}`,
    blockHours: 24,
  });

  return (
    <main className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl border border-slate-800 bg-slate-900 p-8 text-center shadow-xl">
        <p className="text-xs font-mono uppercase tracking-widest text-amber-400 mb-2">
          HTTP 403 — Access Restricted
        </p>
        <h1 className="text-xl font-semibold text-white mb-2">
          Permintaan Ditolak Sistem
        </h1>
        <p className="text-sm text-slate-400">
          Alamat IP dan aktivitas permintaan Anda telah dicatat oleh sistem keamanan institusi.
        </p>
      </div>
    </main>
  );
}
