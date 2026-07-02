import { useGameDispatch, useGameState } from '@/hooks/useGame';
import { useUiBusy, useUiEventEmitter } from '@/game/state/uiEvents';
import styles from './ActionButton.module.scss';

function useFeed() {
  const dispatch = useGameDispatch();
  const emit = useUiEventEmitter();
  const busy = useUiBusy();

  return {
    busy,
    feed(type: 'FEED_MEAL' | 'FEED_TREAT') {
      if (busy) return;
      dispatch({ type });
      emit(type === 'FEED_MEAL' ? 'feed-meal' : 'feed-treat', 1100);
    },
  };
}

export function FeedMealButton() {
  const { pet } = useGameState();
  const { busy, feed } = useFeed();
  const atMax = pet.stats.hunger >= 100;

  return (
    <button
      className={styles.actionBtn}
      onClick={() => feed('FEED_MEAL')}
      disabled={atMax || busy}
      title="Nourrir"
    >
      <span>🍽️</span>
      <span className={styles.label}>Nourrir</span>
    </button>
  );
}

export function FeedTreatButton() {
  const { pet } = useGameState();
  const { busy, feed } = useFeed();

  return (
    <button
      className={styles.actionBtn}
      onClick={() => feed('FEED_TREAT')}
      disabled={busy}
      title={pet.treatStreak >= 2 ? 'Trop souvent → ↓santé !' : 'Gato'}
    >
      <span>{pet.treatStreak >= 2 ? '⚠️' : '🍰'}</span>
      <span className={styles.label}>Gato</span>
    </button>
  );
}
