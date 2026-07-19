import type { AdultItemKind, ColorKind, GameEvent, GameState, HatKind, MinigameReward, PlushKind, ToyKind } from '@/game/types';

export type GameAction =
  | { type: 'LOAD'; state: GameState }
  | { type: 'TICK'; now: number }
  | { type: 'APPLY_OFFLINE'; now: number }
  | { type: 'FEED_MEAL' }
  | { type: 'FEED_TREAT' }
  | { type: 'TOGGLE_SLEEP' }
  | { type: 'TOGGLE_WORK' }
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
  | { type: 'DEV_SET_STAT'; stat: 'hunger' | 'energy' | 'happiness' | 'love' | 'health' | 'dirt'; value: number }
  | { type: 'BUY_HAT'; id: HatKind }
  | { type: 'EQUIP_HAT'; id: HatKind | null }
  | { type: 'BUY_COLOR'; id: ColorKind }
  | { type: 'EQUIP_COLOR'; id: ColorKind }
  | { type: 'DEV_GIVE_HAT'; id: HatKind }
  | { type: 'DEV_GIVE_COLOR'; id: ColorKind }
  | { type: 'BUY_PLUSH'; id: PlushKind }
  | { type: 'BUY_TOY'; id: ToyKind }
  | { type: 'BUY_ADULT_ITEM'; id: AdultItemKind }
  | { type: 'DEV_GIVE_PLUSH'; id: PlushKind }
  | { type: 'DEV_GIVE_TOY'; id: ToyKind }
  | { type: 'DEV_GIVE_ADULT_ITEM'; id: AdultItemKind };
