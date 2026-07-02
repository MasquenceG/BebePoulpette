import { useEffect } from 'react';
import { useGameDispatch } from '@/hooks/useGame';
import type { MinigameDefinition, MinigameResult } from '@/minigames/types';
import styles from './MinigameModal.module.scss';

interface MinigameModalProps {
  game: MinigameDefinition;
  onClose: () => void;
}

export function MinigameModal({ game, onClose }: MinigameModalProps) {
  const dispatch = useGameDispatch();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleComplete(result: MinigameResult) {
    const reward = game.computeReward(result);
    dispatch({ type: 'MINIGAME_REWARD', reward });
    onClose();
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={game.name}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.title}>{game.icon} {game.name}</span>
          <button className={styles.close} onClick={onClose} aria-label="Fermer">✕</button>
        </header>
        <div className={styles.body}>
          <game.Component onComplete={handleComplete} onCancel={onClose} />
        </div>
      </div>
    </div>
  );
}
