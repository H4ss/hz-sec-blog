import { readJson, withAdmin } from '@/lib/admin/api';
import { createEntry, listEntries, listTags, studioContext } from '@/lib/admin/store';

export const dynamic = 'force-dynamic';

export const GET = withAdmin(async () => ({
  context: studioContext(),
  entries: listEntries(),
  tags: listTags(),
}));

export const POST = withAdmin(async (request) => {
  const { type, slug, frontmatter, body } = await readJson(request);
  return { entry: createEntry(type, { slug, frontmatter, body }) };
});
