import { IS_MOCK } from '@/services/quotes';
import styles from './MockBanner.module.css';

/**
 * Renders a thin banner at the top of the page when VITE_USE_MOCK=true.
 * Invisible in production / live-proxy mode.
 */
export function MockBanner() {
  if (!IS_MOCK) return null;
  return (
    <div className={styles.banner} role="status">
      <span className={styles.icon}>🧪</span>
      <span>
        <strong>Mock mode active</strong> — displaying static fixture data.
        Run <code>npm run dev</code> to connect to the live proxy.
      </span>
    </div>
  );
}
