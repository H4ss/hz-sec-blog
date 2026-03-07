import Link from 'next/link';
import Tag from './Tag';
import styles from './PostCard.module.css';

export default function PostCard({ post, type = 'blog' }) {
    const href = type === 'blog' ? `/blog/${post.slug}` : `/writeups/${post.slug}`;

    return (
        <Link href={href} className={styles.card}>
            <div className={styles.meta}>
                <time className={styles.date}>{post.date}</time>
                {post.readingTime && (
                    <span className={styles.readTime}>{post.readingTime}</span>
                )}
            </div>

            <h3 className={styles.title}>{post.title}</h3>

            {post.summary && (
                <p className={styles.summary}>{post.summary}</p>
            )}

            {post.tags && post.tags.length > 0 && (
                <div className={styles.tags}>
                    {post.tags.map((tag) => (
                        <span key={tag} className="tag">#{tag}</span>
                    ))}
                </div>
            )}

            {type === 'writeup' && post.difficulty && (
                <div className={styles.difficulty}>
                    <span className={`${styles.diffBadge} ${styles[post.difficulty]}`}>
                        {post.difficulty}
                    </span>
                    {post.platform && (
                        <span className={styles.platform}>{post.platform}</span>
                    )}
                </div>
            )}
        </Link>
    );
}
