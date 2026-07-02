import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './ActionButton.module.scss';

export function CleanButton() {
  const dispatch = useGameDispatch();
  const { pet } = useGameState();
  const dirty = pet.poops.length > 0;

  return (
    <button
      className={`${styles.actionBtn} ${dirty ? styles.alert : ''}`}
      onClick={() => dispatch({ type: 'CLEAN' })}
      title="Nettoyer"
      disabled={!dirty}
    >
      <span>🧹</span>
      <span className={styles.label}>Nettoyer</span>
    </button>
  );
}
