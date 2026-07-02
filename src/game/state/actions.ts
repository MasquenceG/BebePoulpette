import type { GameEvent, GameState, MinigameReward } from '@/game/types';

export type GameAction =
  | { type: 'LOAD'; state: GameState }
  | { type: 'TICK'; now: number }
  | { type: 'APPLY_OFFLINE'; now: number }
  | { type: 'FEED_MEAL' }
  | { type: 'FEED_TREAT' }
  | { type: 'TOGGLE_SLEEP' }
  | { type: 'CLEAN' }
  | { type: 'CLEAN_ONE'; slot: number }
  | { type: 'HEAL' }
  | { type: 'CUDDLE' }
  | { type: 'DISCIPLINE' }
  | { type: 'MINIGAME_REWARD'; reward: MinigameReward }
  | { type: 'SPAWN_EVENT'; event: GameEvent }
  | { type: 'DISMISS_EVENT' }
  | { type: 'RESET' }
  | { type: 'DEV_SET_TIMESCALE'; scale: number }
  | { type: 'DEV_ADD_DIRT' }
  | { type: 'DEV_ADD_SICKNESS' }
  | { type: 'DEV_DRAIN_STATS' }
  | { type: 'DEV_FILL_STATS' }
  | { type: 'DEV_NEXT_STAGE' }
  | { type: 'DEV_TRIGGER_SULK' }
  | { type: 'DEV_ADD_CURRENCY'; amount: number }
  | { type: 'DEV_SET_STAT'; stat: 'hunger' | 'energy' | 'happiness' | 'love' | 'health' | 'dirt'; value: number };
