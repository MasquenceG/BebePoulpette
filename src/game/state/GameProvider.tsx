import { useEffect, useReducer, type ReactNode } from 'react';
import { loadOrCreate } from '@/game/persistence/storage';
import { GameDispatchContext, GameStateContext } from '@/game/state/contexts';
import { gameReducer } from '@/game/state/gameReducer';
import { useGameLoop } from '@/hooks/useGameLoop';
import { usePersistence } from '@/hooks/usePersistence';

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => loadOrCreate());

  // Rattrapage du temps écoulé hors-session, une fois au montage.
  // Idempotent : APPLY_OFFLINE remet lastSeenAt à `now`, donc un second appel
  // (StrictMode en dev) n'applique ~rien.
  useEffect(() => {
    dispatch({ type: 'APPLY_OFFLINE', now: Date.now() });
  }, []);

  useGameLoop(dispatch);
  usePersistence(state);

  return (
    <GameStateContext.Provider value={state}>
      <GameDispatchContext.Provider value={dispatch}>{children}</GameDispatchContext.Provider>
    </GameStateContext.Provider>
  );
}
