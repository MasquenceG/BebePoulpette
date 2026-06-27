import { useEffect, type Dispatch } from 'react';
import { TICK_INTERVAL_MS } from '@/game/constants';
import type { GameAction } from '@/game/state/actions';

/**
 * Boucle de jeu : UN seul setInterval qui dispatch TICK(now).
 * Le calcul de dégradation se fait à partir du Δms réel (cf. reducer),
 * donc la cadence du tick n'influence pas l'équilibrage.
 */
export function useGameLoop(dispatch: Dispatch<GameAction>) {
  useEffect(() => {
    const tick = () => dispatch({ type: 'TICK', now: Date.now() });
    const id = window.setInterval(tick, TICK_INTERVAL_MS);

    // Au retour dans l'onglet, on rafraîchit immédiatement.
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [dispatch]);
}
