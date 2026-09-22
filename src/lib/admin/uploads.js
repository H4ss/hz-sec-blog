import fs from 'fs';
import path from 'path';
import { slugify } from '../contentConfig';
import { StoreError } from './store';

/**
 * Images pasted or dropped in the studio land in public/images/ and are
 * referenced from markdown with an absolute path: ![caption](/images/x.png)
 */

export const UPLOAD_DIR = path.join(process.cwd(), 'public', 'images');
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const EXTENSIONS = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/avif': 'avif',
    'image/svg+xml': 'svg',
};

function stamp() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return (
        `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
        `-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
    );
}

/** Unique, readable name: <entry-slug>-<timestamp>.<ext>, never overwriting. */
function uniqueName(prefix, extension) {
    const base = `${prefix ? `${prefix}-` : ''}${stamp()}`;
    let name = `${base}.${extension}`;
    let counter = 2;
    while (fs.existsSync(path.join(UPLOAD_DIR, name))) {
        name = `${base}-${counter}.${extension}`;
        counter += 1;
    }
    return name;
}

export async function saveUpload(file, { slug } = {}) {
    if (!file || typeof file.arrayBuffer !== 'function') {
        throw new StoreError('No file received.', 400);
    }

    const extension = EXTENSIONS[file.type];
    if (!extension) {
        throw new StoreError(`Unsupported image type "${file.type || 'unknown'}".`, 415);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
        throw new StoreError('Image is larger than 10 MB.', 413);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });

    const name = uniqueName(slugify(slug || '').slice(0, 60), extension);
    fs.writeFileSync(path.join(UPLOAD_DIR, name), buffer);

    return { url: `/images/${name}`, name, size: buffer.length };
}
