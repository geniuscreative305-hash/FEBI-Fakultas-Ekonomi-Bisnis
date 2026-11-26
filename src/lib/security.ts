import { NextRequest } from 'next/server';
import { execute, query } from './db';

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}

export async function isIpBlocked(ip: string): Promise<boolean> {
  try {
    const rows = await query<{ id: number }>(
      `SELECT id FROM febi_sec_honeypot_logs
       WHERE ip_address = $1
         AND is_blocked = TRUE
         AND (blocked_until IS NULL OR blocked_until > NOW())
       LIMIT 1`,
      [ip]
    );
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function logHoneypotTrap(params: {
  ipAddress: string;
  userAgent: string;
  trapEndpoint: string;
  attackType: string;
  payloadAttempt: string;
  blockHours?: number | null;
}): Promise<void> {
  try {
    const {
      ipAddress,
      userAgent,
      trapEndpoint,
      attackType,
      payloadAttempt,
      blockHours = 24,
    } = params;

    await execute(
      `INSERT INTO febi_sec_honeypot_logs
        (ip_address, user_agent, trap_endpoint, attack_type, payload_attempt, is_blocked, blocked_until, is_read)
       VALUES ($1, $2, $3, $4, $5, TRUE, ${blockHours === null ? 'NULL' : 'NOW() + make_interval(hours => $6)'}, FALSE)`,
      blockHours === null
        ? [
            ipAddress.slice(0, 45),
            userAgent.slice(0, 1000),
            trapEndpoint.slice(0, 255),
            attackType.slice(0, 100),
            payloadAttempt.slice(0, 2000),
          ]
        : [
            ipAddress.slice(0, 45),
            userAgent.slice(0, 1000),
            trapEndpoint.slice(0, 255),
            attackType.slice(0, 100),
            payloadAttempt.slice(0, 2000),
            blockHours,
          ]
    );
  } catch {
    // Jangan gagalkan respons jika DB belum siap saat cold boot
  }
}

/**
 * Validasi Invisible Form Honeypot: jika field tersembunyi terisi oleh bot,
 * kembalikan true (terdeteksi bot).
 */
export function isHoneypotFieldFilled(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}
