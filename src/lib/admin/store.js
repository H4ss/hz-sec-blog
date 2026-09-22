import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import {
  CONTENT_TYPES,
  REAL_CONTENT_DIR,
  isValidSlug,
  isValidType,
  resolveAdminDir,
  resolveContentDir,
} from '../contentConfig';

/**
 * Every write to the markdown "database" goes through this module.
 * Swapping the flat files for a real database later means rewriting
 * this file only — the API routes and the UI talk to these functions.
 */

export class StoreError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const KEY_ORDER = [
  'title',
  'date',
  'summary',
  'tags',
  'difficulty',
  'platform',
  'tech',
  'github',
  'demo',
  'featured',
  'draft',
];

function typeDir(type) {
  if (!isValidType(type)) {
    throw new StoreError(`Unknown content type "${type}".`, 400);
  }
  return path.join(resolveAdminDir().dir, type);
}

function entryPath(type, slug) {
  if (!isValidSlug(slug)) {
    throw new StoreError(
      `Invalid slug "${slug}" — use lowercase letters, digits and dashes.`,
      400
    );
  }
  const dir = typeDir(type);
  const file = path.join(dir, `${slug}.md`);
  if (path.dirname(path.resolve(file)) !== path.resolve(dir)) {
    throw new StoreError('Refusing to write outside the content directory.', 400);
  }
  return file;
}

/** gray-matter hands back Date objects for unquoted YAML dates. */
function normalizeValue(value) {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return value;
}

function normalizeFrontmatter(data) {
  const out = {};
  Object.entries(data || {}).forEach(([key, value]) => {
    out[key] = normalizeValue(value);
  });
  return out;
}

function orderFrontmatter(data) {
  const ordered = {};
  KEY_ORDER.forEach((key) => {
    if (data[key] !== undefined) ordered[key] = data[key];
  });
  Object.keys(data)
    .filter((key) => !KEY_ORDER.includes(key))
    .forEach((key) => {
      ordered[key] = data[key];
    });
  return ordered;
}

/** Drop empty strings / empty arrays so the YAML stays clean. */
function pruneFrontmatter(data) {
  const out = {};
  Object.entries(data || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (typeof value === 'string' && value.trim() === '') return;
    if (Array.isArray(value)) {
      const items = value.map((v) => String(v).trim()).filter(Boolean);
      if (items.length === 0) return;
      out[key] = items;
      return;
    }
    if (value === false && (key === 'draft' || key === 'featured')) return;
    out[key] = typeof value === 'string' ? value.trim() : value;
  });
  return out;
}

function yamlString(value) {
  const flat = String(value).replace(/\s*\n\s*/g, ' ');
  return `"${flat.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function yamlValue(value) {
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (Array.isArray(value)) return `[${value.map(yamlString).join(', ')}]`;
  return yamlString(value);
}

/**
 * Hand-rolled frontmatter writer: strings stay quoted and arrays stay inline,
 * so generated files look exactly like the hand-written ones (and dates never
 * turn into YAML timestamps behind our back).
 */
function serialize(frontmatter, body) {
  const data = orderFrontmatter(pruneFrontmatter(frontmatter));
  const lines = Object.entries(data).map(([key, value]) => `${key}: ${yamlValue(value)}`);
  const content = String(body || '').replace(/^\n+/, '').trimEnd();
  return `---\n${lines.join('\n')}\n---\n\n${content}\n`;
}

export function studioContext() {
  const live = resolveContentDir();
  const editing = resolveAdminDir();

  return {
    // Folder the studio reads and writes.
    contentDir: editing.name,
    source: editing.source,
    // Folder the public site is currently serving.
    liveDir: live.name,
    isDemo: live.isDemo,
    inSync: live.name === editing.name,
    realDirExists: fs.existsSync(path.join(process.cwd(), REAL_CONTENT_DIR)),
    envOverride: (process.env.CONTENT_DIR || '').trim() || null,
    types: CONTENT_TYPES,
  };
}

export function listEntries() {
  const result = {};

  CONTENT_TYPES.forEach((type) => {
    const dir = typeDir(type);
    if (!fs.existsSync(dir)) {
      result[type] = [];
      return;
    }

    const items = fs
      .readdirSync(dir)
      .filter((file) => file.endsWith('.md'))
      .map((file) => {
        const slug = file.replace(/\.md$/, '');
        const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
        const fm = normalizeFrontmatter(data);
        return {
          slug,
          type,
          title: fm.title || slug,
          date: fm.date || '',
          summary: fm.summary || '',
          tags: Array.isArray(fm.tags) ? fm.tags : [],
          draft: fm.draft === true,
          updatedAt: fs.statSync(path.join(dir, file)).mtime.toISOString(),
        };
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    result[type] = items;
  });

  return result;
}

export function readEntry(type, slug) {
  const file = entryPath(type, slug);
  if (!fs.existsSync(file)) {
    throw new StoreError(`${type}/${slug}.md not found.`, 404);
  }

  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  return {
    type,
    slug,
    frontmatter: normalizeFrontmatter(data),
    body: content.replace(/^\n+/, ''),
  };
}

export function createEntry(type, { slug, frontmatter = {}, body = '' }) {
  const file = entryPath(type, slug);
  if (fs.existsSync(file)) {
    throw new StoreError(`${type}/${slug}.md already exists.`, 409);
  }

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, serialize(frontmatter, body), 'utf8');
  return readEntry(type, slug);
}

export function updateEntry(type, slug, { frontmatter = {}, body = '', newSlug }) {
  const file = entryPath(type, slug);
  if (!fs.existsSync(file)) {
    throw new StoreError(`${type}/${slug}.md not found.`, 404);
  }

  const target = newSlug && newSlug !== slug ? entryPath(type, newSlug) : file;
  if (target !== file && fs.existsSync(target)) {
    throw new StoreError(`${type}/${newSlug}.md already exists.`, 409);
  }

  fs.writeFileSync(file, serialize(frontmatter, body), 'utf8');
  if (target !== file) {
    fs.renameSync(file, target);
  }

  return readEntry(type, newSlug || slug);
}

export function deleteEntry(type, slug) {
  const file = entryPath(type, slug);
  if (!fs.existsSync(file)) {
    throw new StoreError(`${type}/${slug}.md not found.`, 404);
  }
  fs.unlinkSync(file);
  return { deleted: `${type}/${slug}.md` };
}

/** Every tag in use, with how many entries carry it. */
export function listTags() {
  const counts = new Map();
  const entries = listEntries();

  CONTENT_TYPES.forEach((type) => {
    entries[type].forEach((entry) => {
      entry.tags.forEach((tag) => {
        const key = String(tag).toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
      });
    });
  });

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Rename (to set) or remove (to omitted/empty) a tag across every file. */
export function retag(from, to) {
  const source = String(from || '').toLowerCase().trim();
  if (!source) throw new StoreError('Missing tag to rename.', 400);

  const target = String(to || '').toLowerCase().trim();
  let changed = 0;

  CONTENT_TYPES.forEach((type) => {
    const dir = typeDir(type);
    if (!fs.existsSync(dir)) return;

    fs.readdirSync(dir)
      .filter((file) => file.endsWith('.md'))
      .forEach((file) => {
        const full = path.join(dir, file);
        const { data, content } = matter(fs.readFileSync(full, 'utf8'));
        const fm = normalizeFrontmatter(data);
        if (!Array.isArray(fm.tags)) return;

        const tags = fm.tags.map((t) => String(t).toLowerCase());
        if (!tags.includes(source)) return;

        const next = target
          ? tags.map((t) => (t === source ? target : t))
          : tags.filter((t) => t !== source);

        fm.tags = Array.from(new Set(next));
        fs.writeFileSync(full, serialize(fm, content.replace(/^\n+/, '')), 'utf8');
        changed += 1;
      });
  });

  return { changed, from: source, to: target || null };
}

/**
 * Create ./content (+ its subfolders) so the site stops falling back to
 * the demo articles. Existing files are never touched.
 */
export function initRealContentDir() {
  const root = path.join(process.cwd(), REAL_CONTENT_DIR);
  CONTENT_TYPES.forEach((type) => {
    fs.mkdirSync(path.join(root, type), { recursive: true });
  });
  return studioContext();
}
