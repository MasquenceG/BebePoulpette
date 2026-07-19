import { DEFAULT_TIME_SCALE } from '@/game/config';
import { INITIAL_STATS } from '@/game/constants';
import { SAVE_VERSION } from '@/game/persistence/schema';
import type { GameState, PetState } from '@/game/types';

export function createInitialPet(): PetState {
  return {
    stage: 'egg',
    ageMs: 0,
    stageAgeMs: 0,
    stats: { ...INITIAL_STATS },
    isSleeping: false,
    poops: [],
    sickness: null,
    happinessAccum: { sum: 0, samples: 0 },
    evolutionScore: 0,
    treatStreak: 0,
    lastTreatAtAge: null,
    lastNeglectWarnAt: null,
    sulking: false,
    lastSulkAtAge: null,
    isWorking: false,
    workStartedAtAge: null,
    pendingWorkPay: 0,
  };
}

export function createInitialState(now: number = Date.now()): GameState {
  return {
    version: SAVE_VERSION,
    pet: createInitialPet(),
    currency: 0,
    ownedHats: [],
    equippedHat: null,
    ownedColors: ['orange'],
    equippedColor: 'orange',
    ownedPlushes: [],
    ownedToys: [],
    ownedAdultItems: [],
    createdAt: now,
    lastSeenAt: now,
    lastTickAt: now,
    timeScale: DEFAULT_TIME_SCALE,
    activeEvent: null,
  };
}
