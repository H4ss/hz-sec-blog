import { notFound } from 'next/navigation';
import { getAdminAccess } from '@/lib/admin/auth';
import AdminApp from './AdminApp';

// The studio must never be pre-rendered: it reads cookies and the filesystem.
export const dynamic = 'force-dynamic';

export default async function AdminPage() {
    const access = await getAdminAccess();

    // Disabled build, or open mode reached from a non-local host: behave as 404.
    if (!access.mode.enabled || access.status === 403) {
        notFound();
    }

    return (
        <AdminApp
            initialAuthenticated={access.ok}
            requiresPassword={Boolean(access.mode.hasPassword)}
            localhostOnly={Boolean(access.mode.localhostOnly)}
        />
    );
}
