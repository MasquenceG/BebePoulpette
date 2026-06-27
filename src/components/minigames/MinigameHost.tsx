import { useState } from 'react';
import { MINIGAMES } from '@/minigames/registry';
import type { MinigameDefinition } from '@/minigames/types';
import { Modal } from '@/components/common/Modal';
import { MinigameModal } from './MinigameModal';
import styles from './MinigameHost.module.scss';

export function MinigameHost() {
  const [picking, setPicking] = useState(false);
  const [active, setActive] = useState<MinigameDefinition | null>(null);

  function launch(game: MinigameDefinition) {
    setPicking(false);
    setActive(game);
  }

  return (
    <>
      <button className={styles.actionBtn} onClick={() => setPicking(true)} title="Mini-jeux">
        <span>🎮</span>
        <span className={styles.label}>Jeux</span>
      </button>

      {picking && (
        <Modal title="Choisis un jeu" onClose={() => setPicking(false)}>
          <div className={styles.list}>
            {MINIGAMES.map((g) => (
              <button key={g.id} className={styles.gameCard} onClick={() => launch(g)}>
                <span className={styles.gameIcon}>{g.icon}</span>
                <span className={styles.gameName}>{g.name}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {active && <MinigameModal game={active} onClose={() => setActive(null)} />}
    </>
  );
}
