import { useContext } from 'react';
import { GameDispatchContext, GameStateContext } from '@/game/state/contexts';

export function useGameState() {
  const state = useContext(GameStateContext);
  if (!state) throw new Error('useGameState doit être utilisé dans <GameProvider>');
  return state;
}

export function useGameDispatch() {
  const dispatch = useContext(GameDispatchContext);
  if (!dispatch) throw new Error('useGameDispatch doit être utilisé dans <GameProvider>');
  return dispatch;
}
