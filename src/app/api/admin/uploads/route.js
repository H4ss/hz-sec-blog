import { withAdmin } from '@/lib/admin/api';
import { saveUpload } from '@/lib/admin/uploads';

export const dynamic = 'force-dynamic';

// multipart: file=<image blob>, slug=<entry slug, used to name the file>
export const POST = withAdmin(async (request) => {
    const form = await request.formData();
    return saveUpload(form.get('file'), { slug: form.get('slug') });
});
