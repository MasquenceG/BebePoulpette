import { useState, useCallback } from 'react';
import { useGameState } from '@/hooks/useGame';
import { useNeglectCheck } from '@/hooks/useNeglectCheck';
import { FeedMenu } from '@/components/actions/FeedMenu';
import { SleepToggle } from '@/components/actions/SleepToggle';
import { CleanButton } from '@/components/actions/CleanButton';
import { HealButton } from '@/components/actions/HealButton';
import { CuddleButton } from '@/components/actions/CuddleButton';
import { MinigameHost } from '@/components/minigames/MinigameHost';
import { EventToast } from '@/components/events/EventToast';
import styles from './ActionBar.module.scss';

export function ActionBar() {
  const state = useGameState();
  const [toast, setToast] = useState<string | null>(null);

  const handleWarn = useCallback((msg: string) => setToast(msg), []);
  useNeglectCheck(state, handleWarn);

  const sleeping = state.pet.isSleeping;

  return (
    <>
      {toast && <EventToast message={toast} onDismiss={() => setToast(null)} />}

      <nav className={styles.bar} aria-label="Actions de soin">
        {/* Pendant le sommeil on ne montre que le bouton réveil */}
        {sleeping ? (
          <SleepToggle />
        ) : (
          <>
            <FeedMenu />
            <SleepToggle />
            <CleanButton />
            {state.pet.sickness && <HealButton />}
            <CuddleButton />
            <MinigameHost />
          </>
        )}
      </nav>
    </>
  );
}
