import { withAdmin } from '@/lib/admin/api';
import { initRealContentDir, studioContext } from '@/lib/admin/store';

export const dynamic = 'force-dynamic';

export const GET = withAdmin(async () => ({ context: studioContext() }));

/** Creates ./content/{blog,writeups,projects} so the demo fallback stops. */
export const POST = withAdmin(async () => ({ context: initRealContentDir() }));
