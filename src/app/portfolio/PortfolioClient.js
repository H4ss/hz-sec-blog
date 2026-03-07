'use client';

import { useLanguage } from '@/lib/LanguageContext';
import ProjectCard from '@/components/ProjectCard';
import styles from '../listing.module.css';

export default function PortfolioClient({ projects }) {
    const { t } = useLanguage();

    return (
        <div className={`${styles.page} container`}>
            <div className={styles.header}>
                <h1 className="section-title">
                    <span className="accent">~/</span>{t('portfolio.title')}
                </h1>
                <p className={styles.description}>
                    {t('portfolio.description')}
                </p>
            </div>

            {projects.length > 0 ? (
                <div className={styles.projectGrid}>
                    {projects.map((project) => (
                        <ProjectCard key={project.slug} project={project} />
                    ))}
                </div>
            ) : (
                <p className={styles.empty}>{t('portfolio.empty')}</p>
            )}
        </div>
    );
}
