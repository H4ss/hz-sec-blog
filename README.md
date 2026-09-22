# hz-sec-blog

Cybersecurity blog, write-ups and portfolio — Next.js (App Router) with markdown files as the content store.

## Requirements

Node **20.9+** (Next 16). If `npm run dev` complains about the Node version:

```bash
nvm use 20
```

## Getting started

```bash
npm install
npm run dev
```

- Site: <http://localhost:3000>
- Content studio: <http://localhost:3000/admin>

---

# Managing content

Everything below is what you need to publish, edit, tag or delete an article. **In normal use you never open a `.md` file by hand** — the studio does it.

## 1. Where the content lives

| Folder | Role |
|--------|------|
| `content/` | **Your real articles.** Empty at first (just `.gitkeep` files). |
| `content-test/` | Bundled demo articles, used as a fallback so the site is never empty. |

Resolution happens in [`src/lib/contentConfig.js`](src/lib/contentConfig.js) and follows this order:

1. the `CONTENT_DIR` env var, if set (explicit override);
2. `content/` — **as soon as it contains at least one `.md` file**;
3. `content-test/` — otherwise.

So switching from the demo articles to your own requires **zero code change**: write your first real article (the studio always writes into `content/`) and the whole site — listings, tags, RSS-able routes, static params — switches over on the next build/reload.

To go back to the demo content temporarily, put `CONTENT_DIR=content-test` in `.env.local`.

The three content types are fixed: `blog`, `writeups`, `projects` (the last one feeds `/portfolio`).

## 2. The studio — `/admin`

Run `npm run dev`, open <http://localhost:3000/admin>. You get:

- the list of every entry per type, with a `draft` badge, date, slug and tags;
- a frontmatter form (title, slug, date, summary, tags + the type-specific fields);
- a markdown editor with **live preview using the exact same renderer as the public pages** (`edit` / `split` / `preview`);
- `⌘S` / `Ctrl+S` to save, word count and reading-time estimate, `View ↗` to open the public page;
- **paste or drop a screenshot** straight into the editor — it uploads to `public/images/` and inserts the markdown with the caret ready for the caption;
- **Delete** (two-click confirm) and slug renaming — changing the slug renames the file;
- a **Tags** panel: rename or delete a tag across every file at once;
- a **Create content/** button if the folder is ever missing.

Creating an entry writes `content/<type>/<slug>.md`. Nothing else is touched — the files stay plain markdown, fully editable by hand and by git.

### Access control

The studio is a local tool. It is guarded in three layers:

| Situation | Behaviour |
|-----------|-----------|
| `npm run dev`, no `ADMIN_PASSWORD` | Open, but **only answers on localhost** — a request from your LAN IP gets a 404. |
| `ADMIN_PASSWORD` set (in `.env.local`) | Password screen + signed, HttpOnly session cookie (7 days), throttled login. |
| Production build (`npm run build && npm start`) | **`/admin` and `/api/admin/*` return 404**, unless `ADMIN_ENABLED=true` *and* `ADMIN_PASSWORD` are both set. |

Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD` as soon as your machine is reachable by anyone else (LAN, tunnel, VPS). `.env.local` is git-ignored.

Once the domain is live: **do not** set `ADMIN_ENABLED` there. The host's filesystem is usually read-only or ephemeral anyway (Vercel, Netlify…), so the workflow stays: edit locally → commit → push → the site rebuilds.

## 3. Drafts

Tick **Draft** in the studio (or add `draft: true` to the frontmatter):

- visible while running `npm run dev`, so you can preview the real page;
- absent from every listing, tag page and static route in a production build (direct URL → 404).

Untick it when you want it live. New blog posts and write-ups start as drafts; new projects do not.

## 4. Frontmatter reference

Common to all types:

```yaml
---
title: "HackTheBox — CyberVault"      # required
date: "2026-02-10"                    # YYYY-MM-DD, used for sorting
summary: "One or two sentences."      # cards + <meta description>
tags: ["htb", "web", "sqli"]          # lowercase, drive /tags/<tag>
draft: true                           # optional, any type
---
```

Extra fields per type:

| Type | Field | Notes |
|------|-------|-------|
| `writeups` | `difficulty` | `easy` \| `medium` \| `hard` \| `insane` — colored badge |
| `writeups` | `platform` | free text: `HackTheBox`, `ROP Emporium`, `TryHackMe`… |
| `projects` | `tech` | `["Rust", "OpenSSL"]` — case preserved, shown as chips |
| `projects` | `github` / `demo` | full URLs; the buttons only appear when set |
| `projects` | `featured` | `true` to highlight it on the home page |

The body is standard markdown with GFM (tables, task lists) and syntax-highlighted fenced code blocks. `##` headings in write-ups feed the table of contents.

## 5. Images and screenshots

**In the studio: paste or drop.** Take a screenshot, put the caret where you want it in the editor and hit `⌘V` / `Ctrl+V` (dragging a file in works too). The image is uploaded to `public/images/`, the markdown `![](/images/…)` is inserted at the caret, and **the caret lands between the brackets** — just type the caption.

The file is named after the entry (`htb-cybervault-20261005-143012.png`), never overwrites anything, and accepts png / jpg / gif / webp / avif / svg up to 10 MB.

By hand it's the same thing: drop the file in `public/images/` and reference it with an absolute path. The alt text becomes the caption:

```markdown
![Burp intercepting the login request](/images/cybervault-burp.png)
```

An image alone on its line renders as a `<figure>` with its caption underneath; an image inside a sentence stays a plain inline `<img>`.

Uploaded images live in `public/images/` and are committed with the article — deleting an entry does **not** delete its images, remove them yourself if you care.

## 6. Markdown rendering

All three article pages and the studio preview render through the same client component, [`src/components/MarkdownContent.js`](src/components/MarkdownContent.js) — that's why the preview can't drift from the published page. Element overrides (figures, captions, heading anchors) live in [`src/components/MarkdownComponents.js`](src/components/MarkdownComponents.js).

It has to stay a client component: handing those overrides to `ReactMarkdown` from a server component silently drops them. Next still prerenders it, so the HTML stays indexable.

## 7. Doing it without the studio

Nothing is generated or cached: create `content/writeups/my-box.md` with the frontmatter above and it shows up. The studio and hand-editing are interchangeable.

## 8. Moving off flat files later

Every read goes through [`src/lib/content.js`](src/lib/content.js) and every write through [`src/lib/admin/store.js`](src/lib/admin/store.js) (images: [`src/lib/admin/uploads.js`](src/lib/admin/uploads.js)). Swapping markdown for a database (or a headless CMS) means reimplementing those two modules — the pages, the API routes and the studio UI only consume their functions.

---

## Environment variables

See `.env.example`. All optional.

| Variable | Effect |
|----------|--------|
| `ADMIN_PASSWORD` | Enables the password screen on `/admin`. |
| `ADMIN_SESSION_SECRET` | Signing key for the session cookie (defaults to `ADMIN_PASSWORD`). |
| `ADMIN_ENABLED` | `true` to allow the studio in a production build. Leave unset on a public deployment. |
| `CONTENT_DIR` | Force a content folder instead of the auto-detection. |

## Scripts

```bash
npm run dev     # dev server + /admin studio
npm run build   # production build (drafts excluded, /admin disabled)
npm start       # serve the build
npm run lint    # eslint
```
