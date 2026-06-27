import { useEffect } from 'react';
import styles from './EventToast.module.scss';

interface EventToastProps {
  message: string;
  onDismiss: () => void;
  duration?: number;
}

export function EventToast({ message, onDismiss, duration = 3500 }: EventToastProps) {
  useEffect(() => {
    const id = window.setTimeout(onDismiss, duration);
    return () => window.clearTimeout(id);
  }, [onDismiss, duration]);

  return (
    <button className={styles.toast} onClick={onDismiss} aria-live="polite">
      {message}
    </button>
  );
}
