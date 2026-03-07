import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { getContentBySlug, getContentList } from '@/lib/content';
import { markdownComponents } from '@/components/MarkdownComponents';
import styles from '../../article.module.css';

export async function generateStaticParams() {
    const projects = getContentList('projects');
    return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const project = getContentBySlug('projects', slug);
    if (!project) return {};
    return {
        title: `${project.title} — H4ss Portfolio`,
        description: project.summary || '',
    };
}

export default async function ProjectDetailPage({ params }) {
    const { slug } = await params;
    const project = getContentBySlug('projects', slug);

    if (!project) {
        notFound();
    }

    return (
        <article className={styles.article}>
            <Link href="/portfolio" className={styles.backLink}>
                ← Back to Portfolio
            </Link>

            <h1 className={styles.title}>{project.title}</h1>

            {project.summary && (
                <p className={styles.summary}>{project.summary}</p>
            )}

            <div className={styles.writeupMeta}>
                {project.github && (
                    <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline"
                        style={{ fontSize: '0.8rem', padding: '8px 16px' }}
                    >
                        GitHub →
                    </a>
                )}
                {project.demo && (
                    <a
                        href={project.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                        style={{ fontSize: '0.8rem', padding: '8px 16px' }}
                    >
                        Live Demo →
                    </a>
                )}
            </div>

            {project.tech && project.tech.length > 0 && (
                <div className={styles.tags}>
                    {project.tech.map((t) => (
                        <span key={t} className="tag">{t}</span>
                    ))}
                </div>
            )}

            <div className={`${styles.content} markdown-content`}>
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                    components={markdownComponents}
                >
                    {project.content}
                </ReactMarkdown>
            </div>
        </article>
    );
}
