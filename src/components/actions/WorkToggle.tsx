import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './ActionButton.module.scss';

export function WorkToggle() {
  const dispatch = useGameDispatch();
  const { pet } = useGameState();

  return (
    <button
      className={`${styles.actionBtn} ${pet.isWorking ? styles.active : ''}`}
      onClick={() => dispatch({ type: 'TOGGLE_WORK' })}
      title={pet.isWorking ? "Rentrer du travail" : 'Envoyer au travail (Ingénieur support émotionnel)'}
    >
      <span>{pet.isWorking ? '🏠' : '💼'}</span>
      <span className={styles.label}>{pet.isWorking ? 'Rentrer' : 'Travail'}</span>
    </button>
  );
}
