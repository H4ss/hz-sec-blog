'use client';

import { useLanguage } from '@/lib/LanguageContext';
import PostCard from '@/components/PostCard';
import Tag from '@/components/Tag';
import styles from '../listing.module.css';

export default function WriteupsClient({ writeups, tags }) {
    const { t } = useLanguage();

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>{t('writeups.title')}
                </h1>
                <p className={styles.description}>
                    {t('writeups.description')}
                </p>
            </div>

            {tags.length > 0 && (
                <div className={styles.filters}>
                    {tags.map((tag) => (
                        <Tag key={tag} name={tag} />
                    ))}
                </div>
            )}

            {writeups.length > 0 ? (
                <div className={styles.grid}>
                    {writeups.map((post) => (
                        <PostCard key={post.slug} post={post} type="writeup" />
                    ))}
                </div>
            ) : (
                <p className={styles.empty}>{t('writeups.empty')}</p>
            )}
        </div>
    );
}
