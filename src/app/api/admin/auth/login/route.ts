import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth';
import { execute, query } from '@/lib/db';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLoginIp,
} from '@/lib/rate-limit';
import {
  getClientIp,
  isHoneypotFieldFilled,
  isIpBlocked,
  logHoneypotTrap,
} from '@/lib/security';
import type { OperatorRow } from '@/lib/types';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const ua = req.headers.get('user-agent') || 'unknown';

  try {
    // 1. Cek apakah IP sudah masuk daftar blokir
    if (await isIpBlocked(ip)) {
      return NextResponse.json(
        { error: 'Akses IP Anda diblokir sementara oleh sistem keamanan.' },
        { status: 403 }
      );
    }

    // 2. Cek Rate Limit per IP (maks 5 percobaan / 15 menit)
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(rate.retryAfterSec / 60)} menit.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const hpWebsite = body.website_url; // Invisible Form Honeypot

    // 3. Cek Invisible Form Honeypot
    if (isHoneypotFieldFilled(hpWebsite)) {
      await logHoneypotTrap({
        ipAddress: ip,
        userAgent: ua,
        trapEndpoint: '/api/admin/auth/login',
        attackType: 'Bot Form Honeypot Triggered',
        payloadAttempt: `email=${email} | hp=${String(hpWebsite)}`,
        blockHours: 48,
      });
      return NextResponse.json(
        { error: 'Permintaan ditolak oleh sistem keamanan.' },
        { status: 403 }
      );
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email dan kata sandi wajib diisi.' },
        { status: 400 }
      );
    }

    const rows = await query<OperatorRow>(
      `SELECT id, uuid, name, email, password_hash, role, failed_attempts, locked_until
       FROM febi_core_operators
       WHERE email = $1
       LIMIT 1`,
      [email]
    );

    if (rows.length === 0) {
      recordFailedLoginIp(ip);
      return NextResponse.json(
        { error: 'Kredensial tidak valid.' },
        { status: 401 }
      );
    }

    const operator = rows[0];

    // 4. Cek apakah akun terkunci sementara di database
    if (operator.locked_until && new Date(operator.locked_until) > new Date()) {
      return NextResponse.json(
        {
          error:
            'Akun dikunci sementara karena percobaan login gagal berulang. Silakan coba 15 menit lagi.',
        },
        { status: 423 }
      );
    }

    const valid = await verifyPassword(password, operator.password_hash);
    if (!valid) {
      recordFailedLoginIp(ip);
      const nextAttempts = operator.failed_attempts + 1;
      const shouldLock = nextAttempts >= 5;

      await execute(
        `UPDATE febi_core_operators
         SET failed_attempts = $1,
             locked_until = ${shouldLock ? "NOW() + INTERVAL '15 minutes'" : 'NULL'}
         WHERE id = $2`,
        [nextAttempts, operator.id]
      );

      if (shouldLock) {
        await logHoneypotTrap({
          ipAddress: ip,
          userAgent: ua,
          trapEndpoint: '/api/admin/auth/login',
          attackType: 'Brute Force Login Lockout',
          payloadAttempt: `Locked email=${email} after ${nextAttempts} failed attempts`,
          blockHours: 1,
        });
      }

      return NextResponse.json(
        { error: 'Kredensial tidak valid.' },
        { status: 401 }
      );
    }

    // 5. Login berhasil -> reset counter & buat cookie HttpOnly Strict
    clearLoginRateLimit(ip);
    await execute(
      `UPDATE febi_core_operators
       SET failed_attempts = 0, locked_until = NULL
       WHERE id = $1`,
      [operator.id]
    );

    const token = await signSessionToken({
      sub: operator.uuid,
      operatorId: operator.id,
      name: operator.name,
      email: operator.email,
      role: operator.role,
    });

    const res = NextResponse.json({
      success: true,
      operator: {
        name: operator.name,
        email: operator.email,
        role: operator.role,
      },
    });

    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 8, // 8 jam
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada layanan autentikasi.' },
      { status: 500 }
    );
  }
}
