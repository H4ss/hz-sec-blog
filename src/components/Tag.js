import Link from 'next/link';
import styles from './Tag.module.css';

export default function Tag({ name, active = false }) {
    return (
        <Link
            href={`/tags/${encodeURIComponent(name)}`}
            className={`${styles.tag} ${active ? styles.active : ''}`}
        >
            #{name}
        </Link>
    );
}
