'use client';

import { useState } from 'react';
import styles from './admin.module.css';

/** Rename or delete a tag everywhere it appears, in one shot. */
export default function TagsPanel({ tags, onRetag, onClose, busy }) {
    const [editing, setEditing] = useState(null);
    const [value, setValue] = useState('');
    const [confirming, setConfirming] = useState(null);

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.panel} onClick={(event) => event.stopPropagation()}>
                <header className={styles.panelHead}>
                    <h2>Tags</h2>
                    <button type="button" className={styles.iconBtn} onClick={onClose}>×</button>
                </header>

                <p className={styles.panelHint}>
                    Renaming or deleting rewrites the frontmatter of every file using the tag.
                </p>

                <ul className={styles.tagList}>
                    {tags.length === 0 && <li className={styles.empty}>No tags yet.</li>}

                    {tags.map((tag) => (
                        <li key={tag.name} className={styles.tagRow}>
                            {editing === tag.name ? (
                                <form
                                    className={styles.tagEdit}
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        onRetag(tag.name, value).then(() => setEditing(null));
                                    }}
                                >
                                    <input
                                        autoFocus
                                        value={value}
                                        onChange={(event) => setValue(event.target.value)}
                                    />
                                    <button type="submit" className={styles.smallBtn} disabled={busy}>Save</button>
                                    <button type="button" className={styles.smallBtn} onClick={() => setEditing(null)}>Cancel</button>
                                </form>
                            ) : (
                                <>
                                    <span className={styles.tagName}>#{tag.name}</span>
                                    <span className={styles.tagCount}>{tag.count}</span>
                                    <button
                                        type="button"
                                        className={styles.smallBtn}
                                        onClick={() => {
                                            setEditing(tag.name);
                                            setValue(tag.name);
                                        }}
                                    >
                                        Rename
                                    </button>
                                    <button
                                        type="button"
                                        className={`${styles.smallBtn} ${confirming === tag.name ? styles.danger : ''}`}
                                        disabled={busy}
                                        onClick={() => {
                                            if (confirming === tag.name) {
                                                onRetag(tag.name, '').then(() => setConfirming(null));
                                            } else {
                                                setConfirming(tag.name);
                                            }
                                        }}
                                    >
                                        {confirming === tag.name ? 'Confirm' : 'Delete'}
                                    </button>
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
