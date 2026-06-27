import { useGameState } from '@/hooks/useGame';
import type { LifeStage } from '@/game/types';
import { Poulpette } from '@/components/pet/Poulpette';
import { StatsPanel } from '@/components/stats/StatsPanel';
import { EventBanner } from '@/components/events/EventBanner';
import { ActionBar } from './ActionBar';
import { SleepOverlay } from './SleepOverlay';
import { ResetButton } from './ResetButton';
import styles from './GameScreen.module.scss';

const STAGE_LABEL: Record<LifeStage, string> = {
  egg: 'Œuf',
  baby: 'Bébé',
  child: 'Enfant',
  teen: 'Ado',
  adult: 'Adulte',
};

export function GameScreen() {
  const { pet, currency } = useGameState();

  return (
    <>
      <SleepOverlay />

      <div className={styles.screen}>
        <header className={styles.topBar}>
          <span className={styles.stage}>{STAGE_LABEL[pet.stage]}</span>
          <span className={styles.coins}>🪙 {currency}</span>
        </header>

        <div className={styles.stageArea}>
          <div className={styles.badges}>
            {pet.isSleeping && <span className={styles.badge}>💤</span>}
            {pet.dirt > 60 && <span className={styles.badge}>🧹</span>}
            {pet.sickness && <span className={styles.badge}>🤒</span>}
          </div>
          <Poulpette pet={pet} size={180} />
        </div>

        <StatsPanel />

        <EventBanner />

        <ActionBar />

        <footer className={styles.footer}>
          <ResetButton />
        </footer>
      </div>
    </>
  );
}
