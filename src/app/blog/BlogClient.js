'use client';

import { useLanguage } from '@/lib/LanguageContext';
import PostCard from '@/components/PostCard';
import Tag from '@/components/Tag';
import styles from '../listing.module.css';

export default function BlogClient({ posts, tags }) {
    const { t } = useLanguage();

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>{t('blog.title')}
                </h1>
                <p className={styles.description}>
                    {t('blog.description')}
                </p>
            </div>

            {tags.length > 0 && (
                <div className={styles.filters}>
                    {tags.map((tag) => (
                        <Tag key={tag} name={tag} />
                    ))}
                </div>
            )}

            {posts.length > 0 ? (
                <div className={styles.grid}>
                    {posts.map((post) => (
                        <PostCard key={post.slug} post={post} type="blog" />
                    ))}
                </div>
            ) : (
                <p className={styles.empty}>{t('blog.empty')}</p>
            )}
        </div>
    );
}
