import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';

export const ADMIN_COOKIE = 'hz_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const isProduction = process.env.NODE_ENV === 'production';

function password() {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || password() || '';
}

/**
 * Describes whether the studio may run at all, and how it authenticates.
 *
 *  - dev without ADMIN_PASSWORD  -> open, but localhost-only ("open" mode)
 *  - ADMIN_PASSWORD set          -> password + signed session cookie
 *  - production                  -> off unless ADMIN_ENABLED=true *and* a password is set
 */
export function adminMode() {
  const hasPassword = password().length > 0;

  if (isProduction) {
    if (process.env.ADMIN_ENABLED !== 'true') {
      return {
        enabled: false,
        reason: 'The admin studio is disabled in production builds (set ADMIN_ENABLED=true and ADMIN_PASSWORD to turn it on).',
      };
    }
    if (!hasPassword) {
      return {
        enabled: false,
        reason: 'ADMIN_ENABLED=true requires ADMIN_PASSWORD to be set.',
      };
    }
    return { enabled: true, hasPassword: true, localhostOnly: false };
  }

  return { enabled: true, hasPassword, localhostOnly: !hasPassword };
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1', '0.0.0.0']);

function isLocalHost(hostHeader) {
  if (!hostHeader) return false;
  const host = hostHeader.replace(/:\d+$/, '').toLowerCase();
  return LOCAL_HOSTS.has(host);
}

function sign(value) {
  return crypto.createHmac('sha256', sessionSecret()).update(value).digest('hex');
}

export function createSessionToken() {
  const expires = String(Date.now() + SESSION_TTL_MS);
  return `${expires}.${sign(expires)}`;
}

export function verifySessionToken(token) {
  if (!token || !sessionSecret()) return false;

  const [expires, signature] = String(token).split('.');
  if (!expires || !signature) return false;
  if (Number(expires) < Date.now()) return false;

  const expected = sign(expires);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function checkPassword(candidate) {
  const expected = password();
  if (!expected) return false;

  const a = crypto.createHash('sha256').update(String(candidate)).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  secure: isProduction,
  maxAge: SESSION_TTL_MS / 1000,
};

/**
 * Gate used by every admin page and API route.
 * Returns { ok, status, error, mode } — never throws.
 */
export async function getAdminAccess() {
  const mode = adminMode();

  if (!mode.enabled) {
    return { ok: false, status: 404, error: mode.reason, mode };
  }

  if (mode.localhostOnly) {
    const host = (await headers()).get('host');
    if (!isLocalHost(host)) {
      return {
        ok: false,
        status: 403,
        error: 'No ADMIN_PASSWORD is set, so the studio only answers on localhost.',
        mode,
      };
    }
    return { ok: true, mode, authenticated: true };
  }

  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(token)) {
    return { ok: false, status: 401, error: 'Not signed in.', mode, authenticated: false };
  }

  return { ok: true, mode, authenticated: true };
}
