import fs from 'fs';
import path from 'path';

/**
 * Single source of truth for "where does the markdown live?".
 * Both the public site (src/lib/content.js) and the admin studio
 * (src/lib/admin/store.js) resolve their directory through here.
 */

export const CONTENT_TYPES = ['blog', 'writeups', 'projects'];

export const REAL_CONTENT_DIR = 'content';
export const DEMO_CONTENT_DIR = 'content-test';

function hasMarkdown(root) {
  return CONTENT_TYPES.some((type) => {
    try {
      return fs
        .readdirSync(path.join(root, type))
        .some((file) => file.endsWith('.md'));
    } catch {
      return false;
    }
  });
}

/**
 * Resolution order:
 *   1. CONTENT_DIR env var (explicit override, e.g. CONTENT_DIR=content-test)
 *   2. ./content        — as soon as it holds at least one .md file
 *   3. ./content-test   — the bundled demo articles
 *
 * So publishing for real means: drop a file in content/ (the admin studio
 * does it for you). No code change required.
 */
export function resolveContentDir() {
  const override = (process.env.CONTENT_DIR || '').trim();

  if (override) {
    return {
      name: override,
      dir: path.join(process.cwd(), override),
      source: 'env',
      isDemo: override === DEMO_CONTENT_DIR,
    };
  }

  const real = path.join(process.cwd(), REAL_CONTENT_DIR);
  if (fs.existsSync(real) && hasMarkdown(real)) {
    return { name: REAL_CONTENT_DIR, dir: real, source: 'auto', isDemo: false };
  }

  return {
    name: DEMO_CONTENT_DIR,
    dir: path.join(process.cwd(), DEMO_CONTENT_DIR),
    source: 'fallback',
    isDemo: true,
  };
}

export function isValidType(type) {
  return CONTENT_TYPES.includes(type);
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;

export function isValidSlug(slug) {
  return typeof slug === 'string' && slug.length <= 120 && SLUG_RE.test(slug);
}

export function slugify(input) {
  return String(input || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

/**
 * Directory the admin studio writes to.
 *
 * Same as resolveContentDir(), except that an existing but still empty
 * ./content wins: that's the "I created content/, now let me fill it"
 * window. As soon as the first article lands there, the public site
 * resolves to the very same folder.
 */
export function resolveAdminDir() {
  const override = (process.env.CONTENT_DIR || '').trim();
  if (override) return resolveContentDir();

  const real = path.join(process.cwd(), REAL_CONTENT_DIR);
  if (fs.existsSync(real)) {
    return { name: REAL_CONTENT_DIR, dir: real, source: 'admin', isDemo: false };
  }

  return resolveContentDir();
}
