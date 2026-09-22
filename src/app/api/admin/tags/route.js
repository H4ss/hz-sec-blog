import { readJson, withAdmin } from '@/lib/admin/api';
import { listTags, retag } from '@/lib/admin/store';

export const dynamic = 'force-dynamic';

export const GET = withAdmin(async () => ({ tags: listTags() }));

// { from: "htb", to: "hackthebox" } renames, { from: "htb" } removes.
export const POST = withAdmin(async (request) => {
  const { from, to } = await readJson(request);
  const result = retag(from, to);
  return { ...result, tags: listTags() };
});
