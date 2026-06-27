import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './EventBanner.module.scss';

export function EventBanner() {
  const { activeEvent } = useGameState();
  const dispatch = useGameDispatch();

  if (!activeEvent) return null;

  return (
    <div className={styles.banner} role="alert">
      <p className={styles.message}>{activeEvent.message}</p>
      {activeEvent.reward && (
        <p className={styles.reward}>
          {activeEvent.reward.happiness ? `+${activeEvent.reward.happiness} 😊 ` : ''}
          {activeEvent.reward.love ? `+${activeEvent.reward.love} 💗 ` : ''}
          {activeEvent.reward.currency ? `+${activeEvent.reward.currency} 🪙` : ''}
        </p>
      )}
      <button className={styles.claim} onClick={() => dispatch({ type: 'DISMISS_EVENT' })}>
        Réclamer 🎁
      </button>
    </div>
  );
}
