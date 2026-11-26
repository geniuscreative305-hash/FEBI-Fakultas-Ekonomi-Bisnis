import { NextRequest, NextResponse } from 'next/server';
import { getClientIp, logHoneypotTrap } from '@/lib/security';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const ua = req.headers.get('user-agent') || 'unknown';
  const target = req.nextUrl.searchParams.get('target') || req.nextUrl.pathname;

  await sleep(2500); // Tarpit 2.5 detik untuk menguras waktu scanner

  await logHoneypotTrap({
    ipAddress: ip,
    userAgent: ua,
    trapEndpoint: target,
    attackType: 'Sensitive File / Endpoint Probe',
    payloadAttempt: req.nextUrl.search || 'GET probe',
    blockHours: 24,
  });

  return NextResponse.json(
    { error: 'Not Found' },
    { status: 404 }
  );
}

export async function POST(req: NextRequest) {
  return GET(req);
}
