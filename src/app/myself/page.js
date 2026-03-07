'use client';

import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { terminalLinesByLocale } from '@/lib/translations';
import styles from './myself.module.css';

export default function MyselfPage() {
    const { t, locale } = useLanguage();
    const lines = terminalLinesByLocale[locale] || terminalLinesByLocale.en;

    const [visibleLines, setVisibleLines] = useState([]);
    const [currentLine, setCurrentLine] = useState(0);
    const [currentChar, setCurrentChar] = useState(0);
    const [isTyping, setIsTyping] = useState(true);
    const terminalRef = useRef(null);

    // Reset animation when locale changes
    useEffect(() => {
        setVisibleLines([]);
        setCurrentLine(0);
        setCurrentChar(0);
        setIsTyping(true);
    }, [locale]);

    useEffect(() => {
        if (currentLine >= lines.length) {
            setIsTyping(false);
            return;
        }

        const line = lines[currentLine];

        if (line.type === 'command') {
            if (currentChar < line.text.length) {
                const timeout = setTimeout(() => {
                    setVisibleLines((prev) => {
                        const updated = [...prev];
                        if (updated.length <= currentLine) {
                            updated.push({ ...line, text: '' });
                        }
                        updated[currentLine] = {
                            ...line,
                            text: line.text.substring(0, currentChar + 1),
                        };
                        return updated;
                    });
                    setCurrentChar((c) => c + 1);
                }, 18 + Math.random() * 12);
                return () => clearTimeout(timeout);
            } else {
                const timeout = setTimeout(() => {
                    setCurrentLine((l) => l + 1);
                    setCurrentChar(0);
                }, 150);
                return () => clearTimeout(timeout);
            }
        } else {
            const timeout = setTimeout(() => {
                setVisibleLines((prev) => [...prev, line]);
                setCurrentLine((l) => l + 1);
                setCurrentChar(0);
            }, line.text === '' ? 30 : 35);
            return () => clearTimeout(timeout);
        }
    }, [currentLine, currentChar, lines]);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [visibleLines]);

    const handleSkip = () => {
        setVisibleLines(lines);
        setCurrentLine(lines.length);
        setIsTyping(false);
    };

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>{t('myself.title')}
                </h1>
                <p className={styles.subtitle}>
                    {t('myself.subtitle')}
                </p>
            </div>

            <div className={styles.terminal}>
                <div className={styles.terminalBar}>
                    <div className={styles.dots}>
                        <span className={styles.dot} style={{ background: '#ef4444' }} />
                        <span className={styles.dot} style={{ background: '#eab308' }} />
                        <span className={styles.dot} style={{ background: '#22c55e' }} />
                    </div>
                    <span className={styles.terminalTitle}>h4ss@kali:~</span>
                    {isTyping && (
                        <button className={styles.skipBtn} onClick={handleSkip}>
                            {t('myself.skip')}
                        </button>
                    )}
                </div>

                <div className={styles.terminalBody} ref={terminalRef}>
                    {visibleLines.map((line, i) => (
                        <div
                            key={i}
                            className={`${styles.line} ${styles[line.type]}`}
                        >
                            {line.text}
                        </div>
                    ))}
                    {isTyping && <span className={styles.cursor}>▌</span>}
                </div>
            </div>

            <div className={styles.actions}>
                <a href="/cv.pdf" download className="btn btn-primary">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    {t('myself.downloadCv')}
                </a>
                <a href="mailto:hassan.zabatt@epitech.eu" className="btn btn-outline">
                    {t('myself.contact')}
                </a>
            </div>
        </div>
    );
}
