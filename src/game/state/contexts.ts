import { createContext, type Dispatch } from 'react';
import type { GameAction } from '@/game/state/actions';
import type { GameState } from '@/game/types';

// Deux contexts séparés : les composants qui ne consomment que `dispatch`
// ne re-rendent pas quand l'état change.
export const GameStateContext = createContext<GameState | null>(null);
export const GameDispatchContext = createContext<Dispatch<GameAction> | null>(null);
