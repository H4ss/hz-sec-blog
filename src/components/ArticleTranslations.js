'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';

/**
 * Translated UI shell for article detail pages.
 * Used by blog, writeup, and portfolio detail pages to translate
 * back links and other UI text while keeping the page as a server component.
 */

export function BackLink({ type }) {
    const { t } = useLanguage();
    const config = {
        blog: { href: '/blog', label: t('article.backBlog') },
        writeups: { href: '/writeups', label: t('article.backWriteups') },
        portfolio: { href: '/portfolio', label: t('article.backPortfolio') },
    };
    const { href, label } = config[type] || config.blog;

    return (
        <Link href={href} style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            color: 'var(--text-accent)',
            textDecoration: 'none',
            display: 'inline-block',
            marginBottom: 'var(--space-xl)',
        }}>
            {label}
        </Link>
    );
}

export function TocTitle() {
    const { t } = useLanguage();
    return <>{t('article.toc')}</>;
}

export function ReadingTimeLabel({ minutes }) {
    const { t } = useLanguage();
    return <>{minutes} {t('article.minRead')}</>;
}
