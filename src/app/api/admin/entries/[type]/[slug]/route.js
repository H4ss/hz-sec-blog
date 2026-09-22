import { readJson, withAdmin } from '@/lib/admin/api';
import { deleteEntry, readEntry, updateEntry } from '@/lib/admin/store';

export const dynamic = 'force-dynamic';

export const GET = withAdmin(async (_request, { params }) => {
  const { type, slug } = await params;
  return { entry: readEntry(type, slug) };
});

export const PUT = withAdmin(async (request, { params }) => {
  const { type, slug } = await params;
  const { frontmatter, body, newSlug } = await readJson(request);
  return { entry: updateEntry(type, slug, { frontmatter, body, newSlug }) };
});

export const DELETE = withAdmin(async (_request, { params }) => {
  const { type, slug } = await params;
  return deleteEntry(type, slug);
});
