'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import MarkdownPreview from './MarkdownPreview';
import TagInput from './TagInput';
import TagsPanel from './TagsPanel';
import {
    DIFFICULTIES,
    TYPES,
    api,
    blankEntry,
    publicHref,
    slugify,
    today,
    wordCount,
} from './studioLib';
import styles from './admin.module.css';

export default function AdminApp({ initialAuthenticated, requiresPassword, localhostOnly }) {
    const [authenticated, setAuthenticated] = useState(initialAuthenticated);

    if (!authenticated) {
        return <LoginScreen onSuccess={() => setAuthenticated(true)} />;
    }

    return <Studio requiresPassword={requiresPassword} localhostOnly={localhostOnly} />;
}

/* ─────────────────────────── login ─────────────────────────── */

function LoginScreen({ onSuccess }) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await api('/session', { method: 'POST', body: { password } });
            onSuccess();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className={styles.loginWrap}>
            <form className={styles.loginCard} onSubmit={submit}>
                <h1 className={styles.loginTitle}>
                    <span className="accent">~/</span>studio
                </h1>
                <p className={styles.loginHint}>Local content editor. Password required.</p>
                <input
                    type="password"
                    autoFocus
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="ADMIN_PASSWORD"
                    className={styles.input}
                />
                {error && <p className={styles.error}>{error}</p>}
                <button type="submit" className="btn btn-primary" disabled={busy}>
                    {busy ? 'Checking…' : 'Unlock'}
                </button>
            </form>
        </div>
    );
}

/* ─────────────────────────── studio ─────────────────────────── */

function Studio({ requiresPassword, localhostOnly }) {
    const [context, setContext] = useState(null);
    const [entries, setEntries] = useState({ blog: [], writeups: [], projects: [] });
    const [tags, setTags] = useState([]);

    const [activeType, setActiveType] = useState('blog');
    const [search, setSearch] = useState('');

    const [doc, setDoc] = useState(null);          // { type, slug, frontmatter, body }
    const [savedSlug, setSavedSlug] = useState(null); // null while the entry is new
    const [dirty, setDirty] = useState(false);
    const [slugTouched, setSlugTouched] = useState(false);

    const [view, setView] = useState('split');
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [showTags, setShowTags] = useState(false);
    const [uploading, setUploading] = useState(false);

    const bodyRef = useRef(null);
    const pendingSelection = useRef(null);

    const refresh = useCallback(async () => {
        const data = await api('/entries');
        setContext(data.context);
        setEntries(data.entries);
        setTags(data.tags);
        return data;
    }, []);

    useEffect(() => {
        refresh().catch((err) => setError(err.message));
    }, [refresh]);

    // Warn before losing unsaved edits.
    useEffect(() => {
        const handler = (event) => {
            if (!dirty) return;
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [dirty]);

    // Puts the caret back where an insertion asked for it (after re-render).
    useEffect(() => {
        const selection = pendingSelection.current;
        if (!selection || !bodyRef.current) return;
        pendingSelection.current = null;
        bodyRef.current.focus();
        bodyRef.current.setSelectionRange(selection[0], selection[1]);
    });

    const flash = (message) => {
        setStatus(message);
        setError('');
        setTimeout(() => setStatus(''), 2500);
    };

    const patchDoc = (changes) => {
        setDoc((current) => ({ ...current, ...changes }));
        setDirty(true);
    };

    const patchFrontmatter = (changes) => {
        setDoc((current) => ({
            ...current,
            frontmatter: { ...current.frontmatter, ...changes },
        }));
        setDirty(true);
    };

    const guardUnsaved = () =>
        !dirty || window.confirm('You have unsaved changes. Discard them?');

    const openEntry = async (type, slug) => {
        if (!guardUnsaved()) return;
        try {
            const { entry } = await api(`/entries/${type}/${slug}`);
            setDoc(entry);
            setSavedSlug(entry.slug);
            setActiveType(type);
            setDirty(false);
            setSlugTouched(true);
            setConfirmDelete(false);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    };

    const startNew = (type) => {
        if (!guardUnsaved()) return;
        setDoc(blankEntry(type));
        setSavedSlug(null);
        setActiveType(type);
        setDirty(true);
        setSlugTouched(false);
        setConfirmDelete(false);
        setError('');
    };

    const save = useCallback(async () => {
        if (!doc || busy) return;

        const title = (doc.frontmatter.title || '').trim();
        const slug = (doc.slug || slugify(title)).trim();

        if (!title) return setError('A title is required.');
        if (!slug) return setError('A slug is required.');

        setBusy(true);
        setError('');
        try {
            const payload = { frontmatter: { ...doc.frontmatter, title }, body: doc.body };
            const result = savedSlug
                ? await api(`/entries/${doc.type}/${savedSlug}`, {
                    method: 'PUT',
                    body: { ...payload, newSlug: slug },
                })
                : await api('/entries', {
                    method: 'POST',
                    body: { type: doc.type, slug, ...payload },
                });

            setDoc(result.entry);
            setSavedSlug(result.entry.slug);
            setDirty(false);
            await refresh();
            flash(savedSlug ? 'Saved' : 'Created');
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }, [busy, doc, refresh, savedSlug]);

    // Cmd/Ctrl + S saves.
    useEffect(() => {
        const handler = (event) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
                event.preventDefault();
                save();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [save]);

    const remove = async () => {
        if (!doc || !savedSlug) {
            setDoc(null);
            setDirty(false);
            return;
        }
        setBusy(true);
        try {
            await api(`/entries/${doc.type}/${savedSlug}`, { method: 'DELETE' });
            setDoc(null);
            setSavedSlug(null);
            setDirty(false);
            setConfirmDelete(false);
            await refresh();
            flash('Deleted');
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const retag = async (from, to) => {
        setBusy(true);
        try {
            const result = await api('/tags', { method: 'POST', body: { from, to } });
            setTags(result.tags);
            await refresh();
            if (doc) {
                const current = doc.frontmatter.tags || [];
                if (current.includes(from)) {
                    const next = to
                        ? current.map((t) => (t === from ? to : t))
                        : current.filter((t) => t !== from);
                    setDoc((d) => ({ ...d, frontmatter: { ...d.frontmatter, tags: Array.from(new Set(next)) } }));
                }
            }
            flash(`${result.changed} file(s) updated`);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    const switchToRealContent = async () => {
        setBusy(true);
        try {
            const { context: next } = await api('/content-dir', { method: 'POST' });
            setContext(next);
            await refresh();
            flash('content/ ready — new entries land there');
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    };

    /** Drops `![](/images/x.png)` at the caret, ready for the caption. */
    const insertImage = (url) => {
        const element = bodyRef.current;
        setDoc((current) => {
            const body = current.body || '';
            const start = element ? element.selectionStart : body.length;
            const end = element ? element.selectionEnd : body.length;
            const before = body.slice(0, start);
            const after = body.slice(end);

            // Keep the image on its own paragraph, without piling up blank lines.
            const lead = before === '' || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
            const trail = after === '' || after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n';
            const snippet = `${lead}![](${url})${trail}`;

            // Caret between the brackets, so typing writes the caption.
            const caret = start + lead.length + 2;
            pendingSelection.current = [caret, caret];

            return { ...current, body: before + snippet + after };
        });
        setDirty(true);
    };

    /** Paste or drop an image: upload to public/images, insert the markdown. */
    const uploadImages = async (fileList) => {
        const images = Array.from(fileList || []).filter((file) =>
            file.type?.startsWith('image/')
        );
        if (images.length === 0) return;

        setUploading(true);
        setError('');
        try {
            for (const file of images) {
                const form = new FormData();
                form.append('file', file);
                if (doc?.slug) form.append('slug', doc.slug);

                const response = await fetch('/api/admin/uploads', { method: 'POST', body: form });
                const payload = await response.json().catch(() => ({}));
                if (!response.ok) throw new Error(payload.error || 'Upload failed.');

                insertImage(payload.url);
            }
            flash(images.length > 1 ? `${images.length} images added` : 'Image added');
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    const list = useMemo(() => {
        const items = entries[activeType] || [];
        const needle = search.trim().toLowerCase();
        if (!needle) return items;
        return items.filter((item) =>
            [item.title, item.slug, ...(item.tags || [])]
                .join(' ')
                .toLowerCase()
                .includes(needle)
        );
    }, [activeType, entries, search]);

    const counts = wordCount(doc?.body);

    return (
        <div className={styles.studio}>
            <header className={styles.topbar}>
                <div className={styles.brand}>
                    <span className="accent">~/</span>studio
                    {context && (
                        <span className={styles.dirBadge} title="Folder the studio writes to">
                            {context.contentDir}/
                        </span>
                    )}
                </div>

                <div className={styles.topActions}>
                    {status && <span className={styles.status}>{status}</span>}
                    <button type="button" className={styles.ghostBtn} onClick={() => setShowTags(true)}>
                        Tags ({tags.length})
                    </button>
                    <Link href="/" className={styles.ghostBtn}>Site →</Link>
                    {requiresPassword && (
                        <button
                            type="button"
                            className={styles.ghostBtn}
                            onClick={async () => {
                                await api('/session', { method: 'DELETE' });
                                window.location.reload();
                            }}
                        >
                            Lock
                        </button>
                    )}
                </div>
            </header>

            {context && (context.isDemo || !context.inSync) && (
                <div className={styles.banner}>
                    <span>
                        {context.realDirExists ? (
                            <>
                                Editing <code>{context.contentDir}/</code>, but the site still serves{' '}
                                <code>{context.liveDir}/</code> — it switches over on its own as soon as{' '}
                                <code>content/</code> holds one article.
                            </>
                        ) : (
                            <>
                                The site is serving the demo articles from <code>content-test/</code>.
                                Create <code>content/</code> and everything you write from then on goes live.
                            </>
                        )}
                    </span>
                    {!context.realDirExists && (
                        <button type="button" className={styles.smallBtn} onClick={switchToRealContent} disabled={busy}>
                            Create content/
                        </button>
                    )}
                </div>
            )}

            {localhostOnly && (
                <div className={styles.bannerSubtle}>
                    No <code>ADMIN_PASSWORD</code> set — the studio only answers on localhost and is disabled in production builds.
                </div>
            )}

            <div className={styles.layout}>
                <aside className={styles.sidebar}>
                    <div className={styles.typeTabs}>
                        {TYPES.map((type) => (
                            <button
                                key={type.id}
                                type="button"
                                className={`${styles.typeTab} ${activeType === type.id ? styles.typeActive : ''}`}
                                onClick={() => setActiveType(type.id)}
                            >
                                {type.label}
                                <span className={styles.countPill}>{(entries[type.id] || []).length}</span>
                            </button>
                        ))}
                    </div>

                    <div className={styles.sidebarTools}>
                        <input
                            className={styles.search}
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Filter…"
                        />
                        <button type="button" className={styles.newBtn} onClick={() => startNew(activeType)}>
                            + New
                        </button>
                    </div>

                    <ul className={styles.entryList}>
                        {list.length === 0 && <li className={styles.empty}>Nothing here yet.</li>}
                        {list.map((item) => (
                            <li key={item.slug}>
                                <button
                                    type="button"
                                    className={`${styles.entryBtn} ${savedSlug === item.slug && doc?.type === activeType ? styles.entryActive : ''}`}
                                    onClick={() => openEntry(activeType, item.slug)}
                                >
                                    <span className={styles.entryTitle}>
                                        {item.title}
                                        {item.draft && <span className={styles.draftPill}>draft</span>}
                                    </span>
                                    <span className={styles.entryMeta}>
                                        {item.date || '—'} · {item.slug}
                                    </span>
                                    {item.tags?.length > 0 && (
                                        <span className={styles.entryTags}>
                                            {item.tags.map((tag) => `#${tag}`).join(' ')}
                                        </span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>

                <section className={styles.editor}>
                    {!doc ? (
                        <div className={styles.placeholder}>
                            <p>Pick an entry on the left, or start a new one.</p>
                            <button type="button" className="btn btn-primary" onClick={() => startNew(activeType)}>
                                + New {TYPES.find((t) => t.id === activeType)?.singular}
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className={styles.editorBar}>
                                <div className={styles.viewToggle}>
                                    {['edit', 'split', 'preview'].map((mode) => (
                                        <button
                                            key={mode}
                                            type="button"
                                            className={`${styles.viewBtn} ${view === mode ? styles.viewActive : ''}`}
                                            onClick={() => setView(mode)}
                                        >
                                            {mode}
                                        </button>
                                    ))}
                                </div>

                                <div className={styles.editorActions}>
                                    <span className={styles.counter}>
                                        {uploading ? 'uploading image…' : `${counts.words} words · ${counts.minutes} min`}
                                    </span>
                                    {savedSlug && (
                                        <a
                                            href={publicHref(doc.type, savedSlug)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.ghostBtn}
                                        >
                                            View ↗
                                        </a>
                                    )}
                                    <button
                                        type="button"
                                        className={`${styles.ghostBtn} ${confirmDelete ? styles.danger : ''}`}
                                        disabled={busy}
                                        onClick={() => (confirmDelete ? remove() : setConfirmDelete(true))}
                                        onBlur={() => setConfirmDelete(false)}
                                    >
                                        {confirmDelete ? 'Confirm delete' : 'Delete'}
                                    </button>
                                    <button
                                        type="button"
                                        className={dirty ? 'btn btn-primary' : styles.ghostBtn}
                                        onClick={save}
                                        disabled={busy || !dirty}
                                    >
                                        {dirty ? 'Save ⌘S' : 'Saved'}
                                    </button>
                                </div>
                            </div>

                            {error && <p className={styles.error}>{error}</p>}

                            <div className={styles.fields}>
                                <label className={styles.field}>
                                    <span>Title</span>
                                    <input
                                        className={styles.input}
                                        value={doc.frontmatter.title || ''}
                                        onChange={(event) => {
                                            const title = event.target.value;
                                            patchFrontmatter({ title });
                                            if (!slugTouched && !savedSlug) {
                                                setDoc((d) => ({ ...d, slug: slugify(title) }));
                                            }
                                        }}
                                        placeholder={TYPES.find((t) => t.id === doc.type)?.titleHint}
                                    />
                                </label>

                                <label className={styles.field}>
                                    <span>Slug (URL)</span>
                                    <input
                                        className={styles.input}
                                        value={doc.slug || ''}
                                        onChange={(event) => {
                                            setSlugTouched(true);
                                            patchDoc({ slug: slugify(event.target.value) });
                                        }}
                                        placeholder={TYPES.find((t) => t.id === doc.type)?.slugHint}
                                    />
                                </label>

                                <label className={styles.fieldSmall}>
                                    <span>Date</span>
                                    <input
                                        type="date"
                                        className={styles.input}
                                        value={doc.frontmatter.date || today()}
                                        onChange={(event) => patchFrontmatter({ date: event.target.value })}
                                    />
                                </label>

                                <label className={styles.fieldSmall}>
                                    <span>Draft</span>
                                    <input
                                        type="checkbox"
                                        className={styles.checkbox}
                                        checked={doc.frontmatter.draft === true}
                                        onChange={(event) => patchFrontmatter({ draft: event.target.checked })}
                                    />
                                </label>

                                <label className={styles.fieldWide}>
                                    <span>Summary</span>
                                    <textarea
                                        className={styles.textareaSmall}
                                        rows={2}
                                        value={doc.frontmatter.summary || ''}
                                        onChange={(event) => patchFrontmatter({ summary: event.target.value })}
                                        placeholder="One or two sentences shown on cards and in meta tags."
                                    />
                                </label>

                                <div className={styles.fieldWide}>
                                    <span>Tags</span>
                                    <TagInput
                                        value={doc.frontmatter.tags || []}
                                        onChange={(tagsValue) => patchFrontmatter({ tags: tagsValue })}
                                        placeholder="htb, web, pwn…"
                                    />
                                    {tags.length > 0 && (
                                        <div className={styles.suggestions}>
                                            {tags
                                                .filter((tag) => !(doc.frontmatter.tags || []).includes(tag.name))
                                                .slice(0, 12)
                                                .map((tag) => (
                                                    <button
                                                        key={tag.name}
                                                        type="button"
                                                        className={styles.suggestion}
                                                        onClick={() =>
                                                            patchFrontmatter({
                                                                tags: [...(doc.frontmatter.tags || []), tag.name],
                                                            })
                                                        }
                                                    >
                                                        +{tag.name}
                                                    </button>
                                                ))}
                                        </div>
                                    )}
                                </div>

                                {doc.type === 'writeups' && (
                                    <>
                                        <label className={styles.fieldSmall}>
                                            <span>Difficulty</span>
                                            <select
                                                className={styles.input}
                                                value={doc.frontmatter.difficulty || 'easy'}
                                                onChange={(event) => patchFrontmatter({ difficulty: event.target.value })}
                                            >
                                                {DIFFICULTIES.map((level) => (
                                                    <option key={level} value={level}>{level}</option>
                                                ))}
                                            </select>
                                        </label>
                                        <label className={styles.field}>
                                            <span>Platform</span>
                                            <input
                                                className={styles.input}
                                                value={doc.frontmatter.platform || ''}
                                                onChange={(event) => patchFrontmatter({ platform: event.target.value })}
                                                placeholder="HackTheBox, ROP Emporium, TryHackMe…"
                                            />
                                        </label>
                                    </>
                                )}

                                {doc.type === 'projects' && (
                                    <>
                                        <div className={styles.fieldWide}>
                                            <span>Tech</span>
                                            <TagInput
                                                value={doc.frontmatter.tech || []}
                                                onChange={(tech) => patchFrontmatter({ tech })}
                                                placeholder="Rust, Docker, Go…"
                                                lowercase={false}
                                            />
                                        </div>
                                        <label className={styles.field}>
                                            <span>GitHub</span>
                                            <input
                                                className={styles.input}
                                                value={doc.frontmatter.github || ''}
                                                onChange={(event) => patchFrontmatter({ github: event.target.value })}
                                                placeholder="https://github.com/…"
                                            />
                                        </label>
                                        <label className={styles.field}>
                                            <span>Demo</span>
                                            <input
                                                className={styles.input}
                                                value={doc.frontmatter.demo || ''}
                                                onChange={(event) => patchFrontmatter({ demo: event.target.value })}
                                                placeholder="https://…"
                                            />
                                        </label>
                                        <label className={styles.fieldSmall}>
                                            <span>Featured</span>
                                            <input
                                                type="checkbox"
                                                className={styles.checkbox}
                                                checked={doc.frontmatter.featured === true}
                                                onChange={(event) => patchFrontmatter({ featured: event.target.checked })}
                                            />
                                        </label>
                                    </>
                                )}
                            </div>

                            <div className={`${styles.panes} ${styles[view]}`}>
                                {view !== 'preview' && (
                                    <textarea
                                        ref={bodyRef}
                                        className={styles.bodyArea}
                                        value={doc.body}
                                        spellCheck={false}
                                        onChange={(event) => patchDoc({ body: event.target.value })}
                                        onPaste={(event) => {
                                            const files = event.clipboardData?.files;
                                            if (files?.length) {
                                                event.preventDefault();
                                                uploadImages(files);
                                            }
                                        }}
                                        onDragOver={(event) => {
                                            if (event.dataTransfer?.types?.includes('Files')) {
                                                event.preventDefault();
                                            }
                                        }}
                                        onDrop={(event) => {
                                            const files = event.dataTransfer?.files;
                                            if (files?.length) {
                                                event.preventDefault();
                                                uploadImages(files);
                                            }
                                        }}
                                        placeholder="# Markdown goes here — paste a screenshot to insert it"
                                    />
                                )}
                                {view !== 'edit' && (
                                    <div className={styles.previewPane}>
                                        <MarkdownPreview>{doc.body}</MarkdownPreview>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </section>
            </div>

            {showTags && (
                <TagsPanel
                    tags={tags}
                    busy={busy}
                    onRetag={retag}
                    onClose={() => setShowTags(false)}
                />
            )}
        </div>
    );
}
