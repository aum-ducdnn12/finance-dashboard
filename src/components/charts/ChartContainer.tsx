import type { ReactNode } from 'react';
import { Spinner } from '@/components/common/Spinner';
import styles from './ChartContainer.module.css';

interface ChartContainerProps {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  children: ReactNode;
}

/**
 * Wrapper rendered around every chart.
 * Shows a spinner while loading, an error message on failure, and the chart
 * when data is ready. Keeps chart components themselves stateless.
 */
export function ChartContainer({
  isLoading,
  isError,
  errorMessage = 'Failed to load chart data.',
  children,
}: ChartContainerProps) {
  if (isLoading) {
    return (
      <div className={styles.state}>
        <Spinner size="md" />
        <span>Loading chart…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={`${styles.state} ${styles.error}`} role="alert">
        <span className={styles.errorIcon}>⚠</span>
        <span>{errorMessage}</span>
      </div>
    );
  }

  return <div className={styles.wrapper}>{children}</div>;
}
