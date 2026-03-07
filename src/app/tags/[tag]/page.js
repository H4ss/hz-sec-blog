import { getContentByTag, getAllTagsAcrossTypes } from '@/lib/content';
import PostCard from '@/components/PostCard';
import Tag from '@/components/Tag';
import styles from '../../listing.module.css';

export async function generateStaticParams() {
    const tags = getAllTagsAcrossTypes();
    return tags.map((tag) => ({ tag }));
}

export async function generateMetadata({ params }) {
    const { tag } = await params;
    return {
        title: `#${tag} — H4ss`,
        description: `All posts and write-ups tagged with "${tag}".`,
    };
}

export default async function TagPage({ params }) {
    const { tag } = await params;
    const decodedTag = decodeURIComponent(tag);
    const items = getContentByTag(decodedTag);
    const allTags = getAllTagsAcrossTypes();

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">#</span>{decodedTag}
                </h1>
                <p className={styles.description}>
                    {items.length} post{items.length !== 1 ? 's' : ''} tagged with &ldquo;{decodedTag}&rdquo;
                </p>
            </div>

            <div className={styles.filters}>
                {allTags.map((t) => (
                    <Tag key={t} name={t} active={t === decodedTag} />
                ))}
            </div>

            {items.length > 0 ? (
                <div className={styles.grid}>
                    {items.map((item) => (
                        <PostCard
                            key={`${item.type}-${item.slug}`}
                            post={item}
                            type={item.type === 'writeup' ? 'writeup' : 'blog'}
                        />
                    ))}
                </div>
            ) : (
                <p className={styles.empty}>No posts found with this tag.</p>
            )}
        </div>
    );
}
