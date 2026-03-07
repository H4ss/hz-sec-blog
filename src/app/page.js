import Link from 'next/link';
import { getContentList } from '@/lib/content';
import PostCard from '@/components/PostCard';
import ProjectCard from '@/components/ProjectCard';
import styles from './page.module.css';

export default function Home() {
  const posts = getContentList('blog').slice(0, 3);
  const projects = getContentList('projects').slice(0, 3);
  const writeups = getContentList('writeups').slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className={styles.hero}>
        <p className={styles.heroSub}>
          <span className={styles.terminalPrefix}>$</span> whoami
        </p>
        <h1 className={styles.heroTitle}>
          H4ss<span className={styles.heroCursor}>_</span>
        </h1>
        <p className={styles.heroDesc}>
          Security researcher, developer, and breaker of things.
          Exploring vulnerabilities, building tools, and sharing knowledge
          through write-ups and open-source projects.
        </p>
        <div className={styles.heroCta}>
          <Link href="/writeups" className="btn btn-primary">
            Read Write-ups
          </Link>
          <Link href="/portfolio" className="btn btn-outline">
            View Projects
          </Link>
          <Link href="/myself" className="btn btn-outline">
            About Me
          </Link>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statNumber}>{projects.length}+</span>
            <span className={styles.statLabel}>Projects</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNumber}>{writeups.length}+</span>
            <span className={styles.statLabel}>Write-ups</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNumber}>{posts.length}+</span>
            <span className={styles.statLabel}>Articles</span>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      {projects.length > 0 && (
        <section className={`${styles.section} container`}>
          <div className={styles.sectionHeader}>
            <h2 className="section-title">
              <span className="accent">~/</span>projects
            </h2>
            <Link href="/portfolio" className={styles.viewAll}>
              View all
            </Link>
          </div>
          <div className={styles.grid}>
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Blog Posts */}
      {posts.length > 0 && (
        <section className={`${styles.section} container`}>
          <div className={styles.sectionHeader}>
            <h2 className="section-title">
              <span className="accent">~/</span>blog
            </h2>
            <Link href="/blog" className={styles.viewAll}>
              View all
            </Link>
          </div>
          <div className={styles.postGrid}>
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} type="blog" />
            ))}
          </div>
        </section>
      )}

      {/* Latest Write-ups */}
      {writeups.length > 0 && (
        <section className={`${styles.section} container`}>
          <div className={styles.sectionHeader}>
            <h2 className="section-title">
              <span className="accent">~/</span>writeups
            </h2>
            <Link href="/writeups" className={styles.viewAll}>
              View all
            </Link>
          </div>
          <div className={styles.postGrid}>
            {writeups.map((post) => (
              <PostCard key={post.slug} post={post} type="writeup" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
