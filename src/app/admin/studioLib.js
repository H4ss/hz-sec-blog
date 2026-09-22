'use client';

export const TYPES = [
    {
        id: 'blog',
        label: 'Blog',
        singular: 'post',
        route: '/blog',
        titleHint: 'Hunting for SUID binaries',
        slugHint: 'hunting-suid-binaries',
    },
    {
        id: 'writeups',
        label: 'Write-ups',
        singular: 'write-up',
        route: '/writeups',
        titleHint: 'ROP Emporium — split',
        slugHint: 'rop-emporium-split',
    },
    {
        id: 'projects',
        label: 'Projects',
        singular: 'project',
        route: '/portfolio',
        titleHint: 'CryptoGuard',
        slugHint: 'cryptoguard',
    },
];

export const DIFFICULTIES = ['easy', 'medium', 'hard', 'insane'];

export function today() {
    return new Date().toISOString().slice(0, 10);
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

/** Starter body for a brand new entry, per content type. */
export function template(type) {
    if (type === 'writeups') {
        return `## Machine info

| Field | Details |
|-------|---------|
| **Name** | |
| **OS** | |
| **Difficulty** | |

## Enumeration

\`\`\`bash
nmap -sCV -p- 10.10.10.10
\`\`\`

## Foothold

## Privilege escalation

## Flags
`;
    }

    if (type === 'projects') {
        return `## About

## Features

- 

## Usage

\`\`\`bash
\`\`\`

## Stack
`;
    }

    return `## Introduction

## Details

## Takeaways
`;
}

export function blankEntry(type) {
    const frontmatter = {
        title: '',
        date: today(),
        summary: '',
        tags: [],
        draft: true,
    };

    if (type === 'writeups') {
        frontmatter.difficulty = 'easy';
        frontmatter.platform = '';
    }

    if (type === 'projects') {
        frontmatter.tech = [];
        frontmatter.github = '';
        frontmatter.demo = '';
        frontmatter.featured = false;
        frontmatter.draft = false;
    }

    return { type, slug: '', frontmatter, body: template(type) };
}

export async function api(pathname, options = {}) {
    const response = await fetch(`/api/admin${pathname}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
        body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(payload.error || `Request failed (${response.status})`);
    }
    return payload;
}

export function publicHref(type, slug) {
    const route = TYPES.find((t) => t.id === type)?.route || '/blog';
    return `${route}/${slug}`;
}

export function wordCount(body) {
    const words = String(body || '').trim().split(/\s+/).filter(Boolean).length;
    return { words, minutes: Math.max(1, Math.ceil(words / 200)) };
}
