import { memo, type CSSProperties } from 'react';
import styles from './StatGauge.module.scss';

export interface StatGaugeProps {
  label: string;
  icon: string;
  /** 0–100. */
  value: number;
  color: string;
  variant?: 'bar' | 'hearts';
}

const HEARTS = 5;

function StatGaugeBase({ label, icon, value, color, variant = 'bar' }: StatGaugeProps) {
  const pct = Math.max(0, Math.min(100, value));

  return (
    <div className={styles.gauge} role="group" aria-label={`${label} ${Math.round(pct)}%`}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>

      {variant === 'hearts' ? (
        <span className={styles.hearts} aria-hidden="true">
          {Array.from({ length: HEARTS }, (_, i) => {
            const fill = Math.max(0, Math.min(1, (pct / 100) * HEARTS - i));
            return (
              <span
                key={i}
                className={styles.heart}
                style={{ '--fill': fill, color } as CSSProperties}
              >
                ♥
              </span>
            );
          })}
        </span>
      ) : (
        <span className={styles.track}>
          <span className={styles.fill} style={{ width: `${pct}%`, background: color }} />
        </span>
      )}
    </div>
  );
}

export const StatGauge = memo(StatGaugeBase);
