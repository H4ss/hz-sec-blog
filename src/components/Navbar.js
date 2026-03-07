'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/LanguageContext';
import styles from './Navbar.module.css';

const localeLabels = { en: 'EN', fr: 'FR', it: 'IT' };

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = usePathname();
    const { t, locale, setLocale, SUPPORTED_LOCALES } = useLanguage();

    const navLinks = [
        { href: '/', label: t('nav.home') },
        { href: '/myself', label: t('nav.myself') },
        { href: '/portfolio', label: t('nav.portfolio') },
        { href: '/blog', label: t('nav.blog') },
        { href: '/writeups', label: t('nav.writeups') },
    ];

    return (
        <nav className={styles.nav}>
            <div className={styles.inner}>
                <Link href="/" className={styles.logo}>
                    <span className={styles.logoText}>H4ss</span>
                    <span className={styles.logoDot}>_</span>
                </Link>

                <div className={`${styles.links} ${mobileOpen ? styles.open : ''}`}>
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`${styles.link} ${pathname === link.href ? styles.active : ''}`}
                            onClick={() => setMobileOpen(false)}
                        >
                            {link.label}
                        </Link>
                    ))}
                    <a href="/cv.pdf" download className={`btn btn-primary ${styles.cvBtn}`}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        {t('nav.downloadCv')}
                    </a>

                    {/* Language switcher (inside mobile menu too) */}
                    <div className={styles.langSwitcher}>
                        {SUPPORTED_LOCALES.map((loc) => (
                            <button
                                key={loc}
                                className={`${styles.langBtn} ${locale === loc ? styles.langActive : ''}`}
                                onClick={() => setLocale(loc)}
                                aria-label={`Switch to ${localeLabels[loc]}`}
                            >
                                {localeLabels[loc]}
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    className={`${styles.burger} ${mobileOpen ? styles.burgerOpen : ''}`}
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label="Toggle menu"
                >
                    <span />
                    <span />
                    <span />
                </button>
            </div>
        </nav>
    );
}
