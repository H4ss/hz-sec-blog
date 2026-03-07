import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

// ─── CHANGE THIS TO SWITCH CONTENT DIRECTORIES ───
// Use 'content' for your real posts, 'content-test' for sample/demo data
const CONTENT_DIR = 'content-test';
const contentDirectory = path.join(process.cwd(), CONTENT_DIR);

/**
 * Get all items from a content directory (blog, writeups, projects)
 */
export function getContentList(type) {
  const dir = path.join(contentDirectory, type);

  if (!fs.existsSync(dir)) {
    return [];
  }

  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));

  const items = files.map((filename) => {
    const slug = filename.replace(/\.md$/, '');
    const filePath = path.join(dir, filename);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(fileContents);

    return {
      slug,
      ...data,
    };
  });

  // Sort by date descending
  return items.sort((a, b) => {
    if (!a.date || !b.date) return 0;
    return new Date(b.date) - new Date(a.date);
  });
}

/**
 * Get a single content item by slug
 */
export function getContentBySlug(type, slug) {
  const filePath = path.join(contentDirectory, type, `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug,
    content,
    ...data,
  };
}

/**
 * Get all unique tags from a content type
 */
export function getAllTags(type) {
  const items = getContentList(type);
  const tagSet = new Set();

  items.forEach((item) => {
    if (item.tags && Array.isArray(item.tags)) {
      item.tags.forEach((tag) => tagSet.add(tag.toLowerCase()));
    }
  });

  return Array.from(tagSet).sort();
}

/**
 * Get content items filtered by tag
 */
export function getContentByTag(tag) {
  const blog = getContentList('blog').map((item) => ({ ...item, type: 'blog' }));
  const writeups = getContentList('writeups').map((item) => ({ ...item, type: 'writeup' }));

  const allItems = [...blog, ...writeups];

  return allItems
    .filter(
      (item) =>
        item.tags &&
        Array.isArray(item.tags) &&
        item.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase())
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

/**
 * Get all unique tags across all content types
 */
export function getAllTagsAcrossTypes() {
  const blogTags = getAllTags('blog');
  const writeupTags = getAllTags('writeups');
  const allTags = new Set([...blogTags, ...writeupTags]);
  return Array.from(allTags).sort();
}

/**
 * Estimate reading time
 */
export function getReadingTime(content) {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
}
