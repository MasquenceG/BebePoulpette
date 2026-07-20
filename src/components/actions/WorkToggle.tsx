import { useGameDispatch, useGameState } from '@/hooks/useGame';
import { HOUR, WORK_PAY_PER_HOUR } from '@/game/constants';
import styles from './ActionButton.module.scss';

export function WorkToggle() {
  const dispatch = useGameDispatch();
  const { pet } = useGameState();

  const earnedSoFar = pet.isWorking && pet.workStartedAtAge != null
    ? Math.floor(WORK_PAY_PER_HOUR * ((pet.ageMs - pet.workStartedAtAge) / HOUR))
    : 0;

  return (
    <button
      className={`${styles.actionBtn} ${pet.isWorking ? styles.active : ''}`}
      onClick={() => dispatch({ type: 'TOGGLE_WORK' })}
      title={pet.isWorking ? `Rentrer du travail (🪙 ${earnedSoFar} gagnés)` : 'Envoyer au travail (Ingénieur support émotionnel)'}
    >
      <span>{pet.isWorking ? '🏠' : '💼'}</span>
      <span className={styles.label}>
        {pet.isWorking ? `Rentrer (🪙${earnedSoFar})` : 'Travail'}
      </span>
    </button>
  );
}
