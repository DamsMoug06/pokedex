import Link from 'next/link';
import AnimatedBackground from '@/components/AnimatedBackground';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <>
      <AnimatedBackground />
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>404</h1>
          <p className={styles.message}>Pokémon introuvable</p>
          <Link href="/" className={styles.link}>
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </>
  );
}