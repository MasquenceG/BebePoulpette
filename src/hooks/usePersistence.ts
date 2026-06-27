import { useEffect, useRef } from 'react';
import { saveState } from '@/game/persistence/storage';
import type { GameState } from '@/game/types';

const DEBOUNCE_MS = 800;

/**
 * Sauvegarde automatique : debouncée à chaque changement d'état, et immédiate
 * quand l'app passe en arrière-plan ou se ferme (pour ne rien perdre).
 */
export function usePersistence(state: GameState) {
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const id = window.setTimeout(() => saveState(state), DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [state]);

  useEffect(() => {
    const flush = () => saveState(stateRef.current);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
}
