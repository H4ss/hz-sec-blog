import { NextResponse } from 'next/server';
import { getAdminAccess } from './auth';
import { StoreError } from './store';

/** Wraps an admin route handler with the auth gate and error mapping. */
export function withAdmin(handler) {
  return async (request, context) => {
    const access = await getAdminAccess();
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    try {
      const result = await handler(request, context);
      return result instanceof NextResponse ? result : NextResponse.json(result);
    } catch (error) {
      if (error instanceof StoreError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      console.error('[admin]', error);
      return NextResponse.json({ error: error.message || 'Unexpected error' }, { status: 500 });
    }
  };
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}
