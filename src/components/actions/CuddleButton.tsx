import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './ActionButton.module.scss';

export function CuddleButton() {
  const dispatch = useGameDispatch();
  const { pet } = useGameState();
  const atMax = pet.stats.love >= 100;

  return (
    <button
      className={styles.actionBtn}
      onClick={() => dispatch({ type: 'CUDDLE' })}
      title="Câliner"
      disabled={atMax}
    >
      <span>🤗</span>
      <span className={styles.label}>Câliner</span>
    </button>
  );
}
