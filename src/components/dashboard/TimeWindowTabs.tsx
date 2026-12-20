import { useTimeWindow } from '@/hooks/useTimeWindow';
import type { TimeWindow } from '@/services/types';
import styles from './TimeWindowTabs.module.css';

const TABS: { value: TimeWindow; label: string }[] = [
  { value: 'day',     label: 'Today'        },
  { value: '7d',      label: 'Last 7 Days'  },
  { value: 'quarter', label: 'Last Quarter' },
];

export function TimeWindowTabs() {
  const { activeWindow, setActiveWindow } = useTimeWindow();

  return (
    <div className={styles.tabs} role="tablist" aria-label="Time window">
      {TABS.map(({ value, label }) => (
        <button
          key={value}
          role="tab"
          aria-selected={activeWindow === value}
          className={`${styles.tab} ${activeWindow === value ? styles.active : ''}`}
          onClick={() => setActiveWindow(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
