import { getContentList, getAllTags } from '@/lib/content';
import PostCard from '@/components/PostCard';
import Tag from '@/components/Tag';
import styles from '../listing.module.css';

export const metadata = {
    title: 'Write-ups — H4ss',
    description: 'PoC write-ups, CTF solutions, and vulnerability research by H4ss.',
};

export default function WriteupsPage() {
    const writeups = getContentList('writeups');
    const tags = getAllTags('writeups');

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>writeups
                </h1>
                <p className={styles.description}>
                    Proof of Concepts, CTF write-ups, and vulnerability research.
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
                <p className={styles.empty}>No write-ups yet. Check back soon.</p>
            )}
        </div>
    );
}
