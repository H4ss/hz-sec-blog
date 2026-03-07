'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { footerQuotes } from '@/lib/translations';
import styles from './Footer.module.css';

export default function Footer() {
    const { t } = useLanguage();
    const [quoteIndex, setQuoteIndex] = useState(0);
    const [fade, setFade] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setFade(false);
            setTimeout(() => {
                setQuoteIndex((i) => (i + 1) % footerQuotes.length);
                setFade(true);
            }, 400);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    const quote = footerQuotes[quoteIndex];

    return (
        <footer className={styles.footer}>
            <div className={styles.inner}>
                <div className={styles.topRow}>
                    <div className={styles.brand}>
                        <span className={styles.logo}>H4ss</span>
                        <p className={styles.tagline}>{t('footer.tagline')}</p>
                    </div>

                    <div className={styles.linksGroup}>
                        <div className={styles.column}>
                            <h4 className={styles.columnTitle}>{t('footer.navigation')}</h4>
                            <Link href="/" className={styles.link}>{t('nav.home')}</Link>
                            <Link href="/portfolio" className={styles.link}>{t('nav.portfolio')}</Link>
                            <Link href="/blog" className={styles.link}>{t('nav.blog')}</Link>
                            <Link href="/writeups" className={styles.link}>{t('nav.writeups')}</Link>
                        </div>

                        <div className={styles.column}>
                            <h4 className={styles.columnTitle}>{t('footer.connect')}</h4>
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={styles.link}>GitHub</a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className={styles.link}>Twitter / X</a>
                            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className={styles.link}>LinkedIn</a>
                        </div>
                    </div>

                    <div className={styles.quoteSection}>
                        <div className={styles.quoteTerminal}>
                            <span className={styles.quotePrompt}>$</span>
                            <span className={styles.quoteCmd}> echo</span>
                            <div className={`${styles.quoteText} ${fade ? styles.fadeIn : styles.fadeOut}`}>
                                &ldquo;{quote.text}&rdquo;
                            </div>
                            <div className={`${styles.quoteSource} ${fade ? styles.fadeIn : styles.fadeOut}`}>
                                — {quote.source}
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.bottom}>
                    <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
                    <p className={styles.builtWith}>
                        {t('footer.builtWith').split('♥')[0]}
                        <span className={styles.heart}>♥</span>
                        {t('footer.builtWith').split('♥')[1]}
                    </p>
                </div>
            </div>
        </footer>
    );
}
