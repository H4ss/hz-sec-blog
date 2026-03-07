import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { getContentBySlug, getContentList, getReadingTime } from '@/lib/content';
import Tag from '@/components/Tag';
import { markdownComponents } from '@/components/MarkdownComponents';
import { BackLink, ReadingTimeLabel, TocTitle } from '@/components/ArticleTranslations';
import styles from '../../article.module.css';

export async function generateStaticParams() {
    const writeups = getContentList('writeups');
    return writeups.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const writeup = getContentBySlug('writeups', slug);
    if (!writeup) return {};
    return {
        title: `${writeup.title} — H4ss Write-ups`,
        description: writeup.summary || '',
    };
}

function extractHeadings(content) {
    const headingRegex = /^##\s+(.+)$/gm;
    const headings = [];
    let match;
    while ((match = headingRegex.exec(content)) !== null) {
        const text = match[1];
        const id = text
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-');
        headings.push({ text, id });
    }
    return headings;
}

export default async function WriteupDetailPage({ params }) {
    const { slug } = await params;
    const writeup = getContentBySlug('writeups', slug);

    if (!writeup) {
        notFound();
    }

    const readingTime = getReadingTime(writeup.content);
    const headings = extractHeadings(writeup.content);

    return (
        <article className={styles.article}>
            <BackLink type="writeups" />

            <div className={styles.meta}>
                <time className={styles.date}>{writeup.date}</time>
                <span className={styles.readTime}><ReadingTimeLabel minutes={readingTime.split(' ')[0]} /></span>
            </div>

            <h1 className={styles.title}>{writeup.title}</h1>

            <div className={styles.writeupMeta}>
                {writeup.difficulty && (
                    <span className={`${styles.diffBadge} ${styles[writeup.difficulty]}`}>
                        {writeup.difficulty}
                    </span>
                )}
                {writeup.platform && (
                    <span className={styles.platform}>{writeup.platform}</span>
                )}
            </div>

            {writeup.summary && (
                <p className={styles.summary}>{writeup.summary}</p>
            )}

            {writeup.tags && writeup.tags.length > 0 && (
                <div className={styles.tags}>
                    {writeup.tags.map((tag) => (
                        <Tag key={tag} name={tag} />
                    ))}
                </div>
            )}

            {headings.length > 0 && (
                <div className={styles.toc}>
                    <h3 className={styles.tocTitle}><TocTitle /></h3>
                    <ul className={styles.tocList}>
                        {headings.map((h) => (
                            <li key={h.id}>
                                <a href={`#${h.id}`}>{h.text}</a>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className={`${styles.content} markdown-content`}>
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                    components={{
                        ...markdownComponents,
                        h2: ({ children, ...props }) => {
                            const text = typeof children === 'string' ? children : String(children);
                            const id = text
                                .toLowerCase()
                                .replace(/[^a-z0-9\s-]/g, '')
                                .replace(/\s+/g, '-');
                            return <h2 id={id} {...props}>{children}</h2>;
                        },
                    }}
                >
                    {writeup.content}
                </ReactMarkdown>
            </div>
        </article>
    );
}
