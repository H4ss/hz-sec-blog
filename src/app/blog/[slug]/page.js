import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { getContentBySlug, getContentList, getReadingTime } from '@/lib/content';
import Tag from '@/components/Tag';
import { markdownComponents } from '@/components/MarkdownComponents';
import { BackLink, ReadingTimeLabel } from '@/components/ArticleTranslations';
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

    return (
        <article className={styles.article}>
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

            <div className={`${styles.content} markdown-content`}>
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                    components={markdownComponents}
                >
                    {post.content}
                </ReactMarkdown>
            </div>
        </article>
    );
}
