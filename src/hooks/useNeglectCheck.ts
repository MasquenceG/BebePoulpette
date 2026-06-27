// Vérifie la négligence à chaque tick et appelle onWarn si nécessaire.
// La mise à jour de lastNeglectWarnAt est gérée dans le reducer (TICK applique neglect).
import { useEffect, useRef } from 'react';
import { checkNeglect } from '@/game/engine/neglect';
import type { GameState } from '@/game/types';

export function useNeglectCheck(state: GameState, onWarn: (msg: string) => void) {
  const onWarnRef = useRef(onWarn);
  onWarnRef.current = onWarn;

  useEffect(() => {
    const { warn } = checkNeglect(state.pet, Date.now());
    if (warn) onWarnRef.current(warn);
  // On recheck à chaque tick.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.lastTickAt]);
}
