import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.inner}>
                <div className={styles.brand}>
                    <span className={styles.logo}>H4ss</span>
                    <p className={styles.tagline}>Security Research & Development</p>
                </div>

                <div className={styles.linksGroup}>
                    <div className={styles.column}>
                        <h4 className={styles.columnTitle}>Navigation</h4>
                        <Link href="/" className={styles.link}>Home</Link>
                        <Link href="/portfolio" className={styles.link}>Portfolio</Link>
                        <Link href="/blog" className={styles.link}>Blog</Link>
                        <Link href="/writeups" className={styles.link}>Write-ups</Link>
                    </div>

                    <div className={styles.column}>
                        <h4 className={styles.columnTitle}>Connect</h4>
                        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={styles.link}>GitHub</a>
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className={styles.link}>Twitter / X</a>
                        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className={styles.link}>LinkedIn</a>
                    </div>
                </div>

                <div className={styles.bottom}>
                    <p>&copy; {new Date().getFullYear()} H4ss. All rights reserved.</p>
                    <p className={styles.builtWith}>
                        Built with <span className={styles.heart}>♥</span> and too much caffeine
                    </p>
                </div>
            </div>
        </footer>
    );
}
