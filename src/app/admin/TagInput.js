'use client';

import { useState } from 'react';
import styles from './admin.module.css';

/** Chip input used for `tags` and `tech`. Enter or comma commits a value. */
export default function TagInput({ value = [], onChange, placeholder, lowercase = true }) {
    const [draft, setDraft] = useState('');

    const commit = (raw) => {
        const cleaned = lowercase ? String(raw).trim().toLowerCase() : String(raw).trim();
        if (!cleaned) return;
        if (!value.some((v) => String(v).toLowerCase() === cleaned.toLowerCase())) {
            onChange([...value, cleaned]);
        }
        setDraft('');
    };

    return (
        <div className={styles.chipField}>
            {value.map((item) => (
                <span key={item} className={styles.chip}>
                    {item}
                    <button
                        type="button"
                        onClick={() => onChange(value.filter((v) => v !== item))}
                        aria-label={`Remove ${item}`}
                    >
                        ×
                    </button>
                </span>
            ))}
            <input
                value={draft}
                placeholder={value.length ? '' : placeholder}
                onChange={(event) => {
                    const next = event.target.value;
                    if (!next.includes(',')) {
                        setDraft(next);
                        return;
                    }
                    // Commit everything before the last comma (typed or pasted).
                    const parts = next.split(',');
                    const tail = parts.pop();
                    let list = value;
                    parts.forEach((part) => {
                        const cleaned = lowercase ? part.trim().toLowerCase() : part.trim();
                        if (cleaned && !list.some((v) => String(v).toLowerCase() === cleaned.toLowerCase())) {
                            list = [...list, cleaned];
                        }
                    });
                    if (list !== value) onChange(list);
                    setDraft(tail);
                }}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        commit(draft);
                    }
                    if (event.key === 'Backspace' && !draft && value.length) {
                        onChange(value.slice(0, -1));
                    }
                }}
                onBlur={() => commit(draft)}
            />
        </div>
    );
}
