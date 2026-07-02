import { useGameDispatch, useGameState } from '@/hooks/useGame';
import { useUiBusy, useUiEventEmitter } from '@/game/state/uiEvents';
import styles from './ActionButton.module.scss';

export function CuddleButton() {
  const dispatch = useGameDispatch();
  const emit = useUiEventEmitter();
  const busy = useUiBusy();
  const { pet } = useGameState();
  const atMax = pet.stats.love >= 100;

  function cuddle() {
    if (busy || atMax) return;
    dispatch({ type: 'CUDDLE' });
    emit('cuddle', 1200);
  }

  return (
    <button
      className={styles.actionBtn}
      onClick={cuddle}
      title="Guilis !"
      disabled={atMax || busy}
    >
      <span>🤗</span>
      <span className={styles.label}>Guilis</span>
    </button>
  );
}
