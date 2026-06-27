// Reducer central — pur (hors RESET qui lit l'horloge). Toute la logique de
// dégradation/évolution est déléguée aux fonctions du moteur (game/engine).
import {
  CLEAN_RESET_DIRT,
  HOUR,
  CUDDLE_HAPPINESS_GAIN,
  CUDDLE_LOVE_GAIN,
  FEED_MEAL_HUNGER,
  FEED_TREAT_HAPPINESS,
  FEED_TREAT_HUNGER,
  HEAL_HEALTH_GAIN,
  OFFLINE_CAP_MS,
  TREAT_HEALTH_PENALTY,
  TREAT_STREAK_HEALTH_THRESHOLD,
  TREAT_STREAK_WINDOW_MS,
} from '@/game/constants';
import { advancePet } from '@/game/engine/advance';
import { clampStat } from '@/game/engine/decay';
import { checkBirthday, checkGift } from '@/game/engine/events';
import { checkNeglect } from '@/game/engine/neglect';
import { computeOfflineGameMs } from '@/game/engine/offline';
import { createInitialState } from '@/game/state/initialState';
import type { GameAction } from '@/game/state/actions';
import type { GameState, MinigameReward, PetState, Stats } from '@/game/types';

/** Ajoute des deltas aux jauges en restant borné 0–100. */
function addStats(stats: Stats, delta: Partial<Stats>): Stats {
  return {
    hunger: clampStat(stats.hunger + (delta.hunger ?? 0)),
    energy: clampStat(stats.energy + (delta.energy ?? 0)),
    happiness: clampStat(stats.happiness + (delta.happiness ?? 0)),
    love: clampStat(stats.love + (delta.love ?? 0)),
    health: clampStat(stats.health + (delta.health ?? 0)),
  };
}

function feedTreat(pet: PetState): PetState {
  const within =
    pet.lastTreatAtAge != null && pet.ageMs - pet.lastTreatAtAge < TREAT_STREAK_WINDOW_MS;
  const treatStreak = within ? pet.treatStreak + 1 : 1;
  const overdose = treatStreak >= TREAT_STREAK_HEALTH_THRESHOLD;
  return {
    ...pet,
    stats: addStats(pet.stats, {
      happiness: FEED_TREAT_HAPPINESS,
      hunger: FEED_TREAT_HUNGER,
      health: overdose ? -TREAT_HEALTH_PENALTY : 0,
    }),
    treatStreak,
    lastTreatAtAge: pet.ageMs,
  };
}

function heal(pet: PetState): PetState {
  if (!pet.sickness) return pet;
  const dosesGiven = pet.sickness.dosesGiven + 1;
  const cured = dosesGiven >= pet.sickness.dosesRequired;
  return {
    ...pet,
    sickness: cured ? null : { ...pet.sickness, dosesGiven },
    stats: addStats(pet.stats, { health: cured ? HEAL_HEALTH_GAIN : 6 }),
  };
}

function applyReward(state: GameState, reward: MinigameReward): GameState {
  return {
    ...state,
    pet: {
      ...state.pet,
      stats: addStats(state.pet.stats, {
        happiness: reward.happiness ?? 0,
        love: reward.love ?? 0,
      }),
    },
    currency: state.currency + (reward.currency ?? 0),
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD':
      return action.state;

    case 'TICK': {
      const realElapsed = action.now - state.lastTickAt;
      if (realElapsed <= 0) return { ...state, lastTickAt: action.now };
      const gameElapsed = Math.min(realElapsed * state.timeScale, OFFLINE_CAP_MS);
      const advancedPet = advancePet(state.pet, gameElapsed);

      // Négligence : marque lastNeglectWarnAt si le cooldown est dépassé.
      const { warn } = checkNeglect(advancedPet, action.now);
      const cooldown = 4 * HOUR;
      const petAfterNeglect =
        warn && (advancedPet.lastNeglectWarnAt ?? 0) + cooldown < action.now
          ? { ...advancedPet, lastNeglectWarnAt: action.now }
          : advancedPet;

      // Événements spéciaux (seulement si aucun event en cours).
      const activeEvent =
        state.activeEvent ??
        checkBirthday(petAfterNeglect, gameElapsed) ??
        checkGift(petAfterNeglect, gameElapsed) ??
        null;

      return {
        ...state,
        pet: petAfterNeglect,
        activeEvent,
        lastTickAt: action.now,
        lastSeenAt: action.now,
      };
    }

    case 'APPLY_OFFLINE': {
      const gameElapsed = computeOfflineGameMs(state.lastSeenAt, action.now, state.timeScale);
      return {
        ...state,
        pet: advancePet(state.pet, gameElapsed),
        lastSeenAt: action.now,
        lastTickAt: action.now,
      };
    }

    case 'FEED_MEAL':
      return {
        ...state,
        pet: { ...state.pet, stats: addStats(state.pet.stats, { hunger: FEED_MEAL_HUNGER }) },
      };

    case 'FEED_TREAT':
      return { ...state, pet: feedTreat(state.pet) };

    case 'TOGGLE_SLEEP':
      return { ...state, pet: { ...state.pet, isSleeping: !state.pet.isSleeping } };

    case 'CLEAN':
      return {
        ...state,
        pet: {
          ...state.pet,
          dirt: CLEAN_RESET_DIRT,
          stats: addStats(state.pet.stats, { happiness: 4 }),
        },
      };

    case 'HEAL':
      return { ...state, pet: heal(state.pet) };

    case 'CUDDLE':
      return {
        ...state,
        pet: {
          ...state.pet,
          stats: addStats(state.pet.stats, {
            love: CUDDLE_LOVE_GAIN,
            happiness: CUDDLE_HAPPINESS_GAIN,
          }),
        },
      };

    case 'MINIGAME_REWARD':
      return applyReward(state, action.reward);

    case 'SPAWN_EVENT':
      return { ...state, activeEvent: action.event };

    case 'DISMISS_EVENT': {
      const reward = state.activeEvent?.reward;
      const cleared: GameState = { ...state, activeEvent: null };
      return reward ? applyReward(cleared, reward) : cleared;
    }

    case 'DEV_SET_TIMESCALE':
      return { ...state, timeScale: Math.max(1, action.scale) };

    case 'RESET':
      return createInitialState(Date.now());

    default:
      return state;
  }
}
