import type { ReactNode } from 'react';
import styles from './Badge.module.css';

type BadgeVariant = 'green' | 'red' | 'orange' | 'blue' | 'gray';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

export function Badge({ variant = 'gray', children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[variant]}`}>
      {children}
    </span>
  );
}
