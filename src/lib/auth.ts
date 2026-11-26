import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { OperatorRole } from './types';

export const ADMIN_COOKIE_NAME = 'febi_adm_session';

export interface AdminSessionPayload {
  sub: string;
  operatorId: number;
  name: string;
  email: string;
  role: OperatorRole;
}

function getJwtSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    'febi_fallback_dev_secret_please_set_jwt_secret_in_env_file';
  return new TextEncoder().encode(secret);
}

export function getAdminSecretPath(): string {
  return (
    process.env.ADMIN_SECRET_PATH ||
    process.env.NEXT_PUBLIC_ADMIN_PORTAL_PATH ||
    'portal-kendali-febi-x92k'
  ).replace(/^\/+/, '');
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signSessionToken(
  payload: AdminSessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(getJwtSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    if (
      typeof payload.operatorId !== 'number' ||
      typeof payload.email !== 'string' ||
      typeof payload.role !== 'string'
    ) {
      return null;
    }
    return {
      sub: String(payload.sub || payload.operatorId),
      operatorId: payload.operatorId,
      name: String(payload.name || ''),
      email: payload.email,
      role: payload.role as OperatorRole,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
