import { useGameState } from '@/hooks/useGame';
import styles from './SleepOverlay.module.scss';

export function SleepOverlay() {
  const { pet } = useGameState();
  if (!pet.isSleeping) return null;
  return <div className={styles.overlay} aria-hidden="true" />;
}
