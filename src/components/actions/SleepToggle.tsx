import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './ActionButton.module.scss';

export function SleepToggle() {
  const dispatch = useGameDispatch();
  const { pet } = useGameState();

  return (
    <button
      className={`${styles.actionBtn} ${pet.isSleeping ? styles.active : ''}`}
      onClick={() => dispatch({ type: 'TOGGLE_SLEEP' })}
      title={pet.isSleeping ? 'Réveiller' : 'Mettre au lit'}
    >
      <span>{pet.isSleeping ? '☀️' : '🌙'}</span>
      <span className={styles.label}>{pet.isSleeping ? 'Réveiller' : 'Dodo'}</span>
    </button>
  );
}
