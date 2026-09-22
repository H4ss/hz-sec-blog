import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  ADMIN_COOKIE,
  adminMode,
  checkPassword,
  createSessionToken,
  getAdminAccess,
  sessionCookieOptions,
} from '@/lib/admin/auth';

export const dynamic = 'force-dynamic';

// Very small in-memory throttle — enough to make guessing pointless locally.
const attempts = new Map();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 8;

function throttled(key) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.start > WINDOW_MS) {
    attempts.set(key, { start: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function GET() {
  const access = await getAdminAccess();
  const mode = access.mode || adminMode();

  if (!mode.enabled) {
    return NextResponse.json({ error: mode.reason }, { status: 404 });
  }

  return NextResponse.json({
    authenticated: Boolean(access.ok),
    requiresPassword: Boolean(mode.hasPassword),
    localhostOnly: Boolean(mode.localhostOnly),
  });
}

export async function POST(request) {
  const mode = adminMode();
  if (!mode.enabled) {
    return NextResponse.json({ error: mode.reason }, { status: 404 });
  }
  if (!mode.hasPassword) {
    return NextResponse.json({ authenticated: true });
  }

  if (throttled('login')) {
    return NextResponse.json({ error: 'Too many attempts, wait a minute.' }, { status: 429 });
  }

  const { password } = await request.json().catch(() => ({}));
  if (!checkPassword(password || '')) {
    return NextResponse.json({ error: 'Wrong password.' }, { status: 401 });
  }

  attempts.delete('login');
  (await cookies()).set(ADMIN_COOKIE, createSessionToken(), sessionCookieOptions);
  return NextResponse.json({ authenticated: true });
}

export async function DELETE() {
  (await cookies()).delete(ADMIN_COOKIE);
  return NextResponse.json({ authenticated: false });
}
