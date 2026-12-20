import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logo}>📈</span>
          <span className={styles.title}>Finance Dashboard</span>
        </div>
        <span className={styles.subtitle}>IBM &amp; Competitor Market Tracker</span>
      </div>
    </header>
  );
}
