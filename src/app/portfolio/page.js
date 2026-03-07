import { getContentList } from '@/lib/content';
import ProjectCard from '@/components/ProjectCard';
import styles from '../listing.module.css';

export const metadata = {
    title: 'Portfolio — H4ss',
    description: 'Security tools, open-source projects, and development work by H4ss.',
};

export default function PortfolioPage() {
    const projects = getContentList('projects');

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>portfolio
                </h1>
                <p className={styles.description}>
                    Security tools, open-source projects, and things I&apos;ve built.
                </p>
            </div>

            {projects.length > 0 ? (
                <div className={styles.projectGrid}>
                    {projects.map((project) => (
                        <ProjectCard key={project.slug} project={project} />
                    ))}
                </div>
            ) : (
                <p className={styles.empty}>No projects yet. Check back soon.</p>
            )}
        </div>
    );
}
