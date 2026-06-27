import { useState } from 'react';
import { useGameDispatch, useGameState } from '@/hooks/useGame';
import { Modal } from '@/components/common/Modal';
import styles from './FeedMenu.module.scss';

export function FeedMenu() {
  const [open, setOpen] = useState(false);
  const dispatch = useGameDispatch();
  const { pet } = useGameState();

  const atMax = pet.stats.hunger >= 100;

  function feed(type: 'FEED_MEAL' | 'FEED_TREAT') {
    dispatch({ type });
    setOpen(false);
  }

  return (
    <>
      <button className={styles.actionBtn} onClick={() => setOpen(true)} title="Nourrir">
        <span>🍽️</span>
        <span className={styles.label}>Nourrir</span>
      </button>

      {open && (
        <Modal title="Que veux-tu donner ?" onClose={() => setOpen(false)}>
          <div className={styles.choices}>
            <button className={styles.choice} onClick={() => feed('FEED_MEAL')} disabled={atMax}>
              <span className={styles.choiceIcon}>🥘</span>
              <span className={styles.choiceName}>Repas</span>
              <span className={styles.choiceDesc}>Comble la faim</span>
            </button>
            <button className={styles.choice} onClick={() => feed('FEED_TREAT')}>
              <span className={styles.choiceIcon}>🍬</span>
              <span className={styles.choiceName}>Friandise</span>
              <span className={styles.choiceDesc}>
                Booste le bonheur
                {pet.treatStreak >= 2 && (
                  <span className={styles.warning}> ⚠️ trop souvent → ↓santé</span>
                )}
              </span>
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
