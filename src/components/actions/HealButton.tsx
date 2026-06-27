import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './ActionButton.module.scss';

export function HealButton() {
  const dispatch = useGameDispatch();
  const { pet } = useGameState();

  if (!pet.sickness) return null;

  const { dosesGiven, dosesRequired } = pet.sickness;

  return (
    <button
      className={`${styles.actionBtn} ${styles.alert}`}
      onClick={() => dispatch({ type: 'HEAL' })}
      title={`Soigner (${dosesGiven}/${dosesRequired} doses)`}
    >
      <span>💊</span>
      <span className={styles.label}>
        Soigner {dosesGiven}/{dosesRequired}
      </span>
    </button>
  );
}
