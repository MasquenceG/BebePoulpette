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

interface GameScreenProps {
  onOpenGames: () => void;
  onOpenShop: () => void;
  onOpenRoom: () => void;
  onOpenCar: () => void;
  onOpenBoat: () => void;
  onOpenRocket: () => void;
}

export function GameScreen({ onOpenGames, onOpenShop, onOpenRoom, onOpenCar, onOpenBoat, onOpenRocket }: GameScreenProps) {
  const { pet, currency, ownedAdultItems } = useGameState();

  return (
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <span className={styles.stage}>{STAGE_LABEL[pet.stage]}</span>
        <button className={styles.coins} onClick={onOpenShop} title="Boutique">🪙 {currency}</button>
      </header>

      <div className={styles.stageArea}>
        <SleepOverlay />
        <div className={styles.badges}>
            {pet.isSleeping && <span className={styles.badge}>💤</span>}
            {pet.isWorking && <span className={styles.badge}>💼</span>}
            {pet.poops.length > 0 && <span className={styles.badge}>🧹</span>}
            {pet.sickness && <span className={styles.badge}>🤒</span>}
          </div>
          <Poulpette pet={pet} size={180} />
        </div>

      <StatsPanel />

      <EventBanner />

      <ActionBar onOpenGames={onOpenGames} />

      <footer className={styles.footer}>
        <button className={styles.roomBtn} onClick={onOpenRoom} title="Ma chambre">
          🏠 Ma chambre
        </button>
        {ownedAdultItems.includes('car') && (
          <button className={styles.carBtn} onClick={onOpenCar} title="Voiture">
            🚗 Voiture
          </button>
        )}
        {ownedAdultItems.includes('boat') && (
          <button className={styles.boatBtn} onClick={onOpenBoat} title="Bateau">
            ⛵ Bateau
          </button>
        )}
        {ownedAdultItems.includes('rocket') && (
          <button className={styles.rocketBtn} onClick={onOpenRocket} title="Fusée">
            🚀 Fusée
          </button>
        )}
        <ResetButton />
      </footer>
    </div>
  );
}
