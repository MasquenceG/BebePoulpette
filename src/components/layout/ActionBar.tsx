import { useState, useCallback } from 'react';
import { useGameState, useGameDispatch } from '@/hooks/useGame';
import { useNeglectCheck } from '@/hooks/useNeglectCheck';
import { FeedMealButton, FeedTreatButton } from '@/components/actions/FeedMenu';
import { SleepToggle } from '@/components/actions/SleepToggle';
import { WorkToggle } from '@/components/actions/WorkToggle';
import { CuddleButton } from '@/components/actions/CuddleButton';
import { EventToast } from '@/components/events/EventToast';
import styles from './ActionBar.module.scss';
import btnStyles from '@/components/actions/ActionButton.module.scss';

interface ActionBarProps {
  onOpenGames: () => void;
}

export function ActionBar({ onOpenGames }: ActionBarProps) {
  const state = useGameState();
  const dispatch = useGameDispatch();
  const [toast, setToast] = useState<string | null>(null);

  const handleWarn = useCallback((msg: string) => setToast(msg), []);
  useNeglectCheck(state, handleWarn);

  const sleeping = state.pet.isSleeping;
  const { stage, sulking } = state.pet;
  const canDiscipline = stage === 'baby' || stage === 'child' || stage === 'teen';
  const isEgg = stage === 'egg';
  const isAdult = stage === 'adult';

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
            {!isEgg && <CuddleButton />}
            {isAdult && <WorkToggle />}
            {canDiscipline && sulking && (
              <button
                className={`${btnStyles.actionBtn} ${styles.disciplineBtn}`}
                onClick={() => dispatch({ type: 'DISCIPLINE' })}
                title="Discipline !"
              >
                <span>☝️</span>
                <span className={btnStyles.label}>Gronder</span>
              </button>
            )}
            {!isEgg && (
              <button
                className={btnStyles.actionBtn}
                onClick={onOpenGames}
                title="Mini-jeux"
              >
                <span>🎮</span>
                <span className={btnStyles.label}>Jeux</span>
              </button>
            )}
          </>
        )}
      </nav>
    </>
  );
}
