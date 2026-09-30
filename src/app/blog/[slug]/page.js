import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getContentBySlug, getContentList, getReadingTime } from '@/lib/content';
import Tag from '@/components/Tag';
import MarkdownContent from '@/components/MarkdownContent';
import { BackLink, ReadingTimeLabel, TocTitle } from '@/components/ArticleTranslations';
import { extractHeadings } from '@/lib/headings';
import styles from '../../article.module.css';

export async function generateStaticParams() {
    const posts = getContentList('blog');
    return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const post = getContentBySlug('blog', slug);
    if (!post) return {};
    return {
        title: `${post.title} — H4ss Blog`,
        description: post.summary || '',
    };
}

export default async function BlogPostPage({ params }) {
    const { slug } = await params;
    const post = getContentBySlug('blog', slug);

    if (!post) {
        notFound();
    }

    const readingTime = getReadingTime(post.content);
    const headings = extractHeadings(post.content);

    return (
        <div className={styles.blogLayout}>
        <article className={`${styles.article} ${styles.glass}`}>
            <BackLink type="blog" />

            <div className={styles.meta}>
                <time className={styles.date}>{post.date}</time>
                <span className={styles.readTime}><ReadingTimeLabel minutes={readingTime.split(' ')[0]} /></span>
            </div>

            <h1 className={styles.title}>{post.title}</h1>

            {post.summary && (
                <p className={styles.summary}>{post.summary}</p>
            )}

            {post.tags && post.tags.length > 0 && (
                <div className={styles.tags}>
                    {post.tags.map((tag) => (
                        <Tag key={tag} name={tag} />
                    ))}
                </div>
            )}

            <MarkdownContent className={`${styles.content} markdown-content`} headingIds>
                {post.content}
            </MarkdownContent>
        </article>

        {headings.length > 0 && (
            <aside className={styles.sideToc}>
                <h3 className={styles.tocTitle}><TocTitle /></h3>
                <ul className={styles.tocList}>
                    {headings.map((h) => (
                        <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>
                    ))}
                </ul>
            </aside>
        )}
        </div>
    );
}
