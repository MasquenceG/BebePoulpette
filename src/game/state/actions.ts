import type { GameEvent, GameState, MinigameReward } from '@/game/types';

export type GameAction =
  | { type: 'LOAD'; state: GameState }
  | { type: 'TICK'; now: number }
  | { type: 'APPLY_OFFLINE'; now: number }
  | { type: 'FEED_MEAL' }
  | { type: 'FEED_TREAT' }
  | { type: 'TOGGLE_SLEEP' }
  | { type: 'CLEAN' }
  | { type: 'HEAL' }
  | { type: 'CUDDLE' }
  | { type: 'MINIGAME_REWARD'; reward: MinigameReward }
  | { type: 'SPAWN_EVENT'; event: GameEvent }
  | { type: 'DISMISS_EVENT' }
  | { type: 'RESET' }
  | { type: 'DEV_SET_TIMESCALE'; scale: number };
