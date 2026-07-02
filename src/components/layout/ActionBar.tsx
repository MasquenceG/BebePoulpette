import { useState, useCallback } from 'react';
import { useGameState } from '@/hooks/useGame';
import { useNeglectCheck } from '@/hooks/useNeglectCheck';
import { FeedMealButton, FeedTreatButton } from '@/components/actions/FeedMenu';
import { SleepToggle } from '@/components/actions/SleepToggle';
import { CuddleButton } from '@/components/actions/CuddleButton';
import { EventToast } from '@/components/events/EventToast';
import styles from './ActionBar.module.scss';
import btnStyles from '@/components/actions/ActionButton.module.scss';

interface ActionBarProps {
  onOpenGames: () => void;
}

export function ActionBar({ onOpenGames }: ActionBarProps) {
  const state = useGameState();
  const [toast, setToast] = useState<string | null>(null);

  const handleWarn = useCallback((msg: string) => setToast(msg), []);
  useNeglectCheck(state, handleWarn);

  const sleeping = state.pet.isSleeping;

  return (
    <>
      {toast && <EventToast message={toast} onDismiss={() => setToast(null)} />}

      <nav className={styles.bar} aria-label="Actions de soin">
        {sleeping ? (
          <SleepToggle />
        ) : (
          <>
            <FeedMealButton />
            <FeedTreatButton />
            <SleepToggle />
            <CuddleButton />
            <button
              className={btnStyles.actionBtn}
              onClick={onOpenGames}
              title="Mini-jeux"
            >
              <span>🎮</span>
              <span className={btnStyles.label}>Jeux</span>
            </button>
          </>
        )}
      </nav>
    </>
  );
}
