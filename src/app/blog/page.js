import { getContentList, getAllTags } from '@/lib/content';
import PostCard from '@/components/PostCard';
import Tag from '@/components/Tag';
import styles from '../listing.module.css';

export const metadata = {
    title: 'Blog — H4ss',
    description: 'Cybersecurity articles, tutorials, and insights by H4ss.',
};

export default function BlogPage() {
    const posts = getContentList('blog');
    const tags = getAllTags('blog');

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>blog
                </h1>
                <p className={styles.description}>
                    Articles on cybersecurity, programming, tools, and techniques.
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
                <p className={styles.empty}>No posts yet. Check back soon.</p>
            )}
        </div>
    );
}
