// Reducer central — pur (hors RESET qui lit l'horloge). Toute la logique de
// dégradation/évolution est déléguée aux fonctions du moteur (game/engine).
import {
  HOUR,
  CUDDLE_HAPPINESS_GAIN,
  CUDDLE_LOVE_GAIN,
  CUDDLE_EGG_HATCH_BOOST_MS,
  DISCIPLINE_HAPPINESS_GAIN,
  DISCIPLINE_LOVE_GAIN,
  DISCIPLINE_UNJUST_HAPPINESS_LOSS,
  DISCIPLINE_UNJUST_LOVE_LOSS,
  FEED_MEAL_HUNGER,
  FEED_TREAT_HAPPINESS,
  FEED_TREAT_HUNGER,
  HEAL_HEALTH_GAIN,
  OFFLINE_CAP_MS,
  TREAT_HEALTH_PENALTY,
  TREAT_STREAK_HEALTH_THRESHOLD,
  TREAT_STREAK_WINDOW_MS,
  WORK_PAY_PER_HOUR,
  WORK_ENERGY_DRAIN_PER_HOUR,
  WORK_LOVE_DRAIN_PER_HOUR,
  WORK_FORGOTTEN_AFTER_HOURS,
  WORK_FORGOTTEN_HAPPINESS_PENALTY,
  WORK_FORGOTTEN_LOVE_PENALTY,
  WORK_FORGOTTEN_ENERGY_PENALTY,
} from '@/game/constants';
import { advancePet } from '@/game/engine/advance';
import { clampStat } from '@/game/engine/decay';
import { checkBirthday, checkGift } from '@/game/engine/events';
import { checkNeglect } from '@/game/engine/neglect';
import { computeOfflineGameMs } from '@/game/engine/offline';
import { createInitialState } from '@/game/state/initialState';
import type { GameAction } from '@/game/state/actions';
import type { GameState, MinigameReward, PetState, Stats } from '@/game/types';
import { SHOP_HATS, SHOP_COLORS, SHOP_PLUSHES, SHOP_TOYS, SHOP_ADULT_ITEMS } from '@/game/types';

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

const STAGE_IDX = (s: string) => ['egg', 'baby', 'child', 'teen', 'adult'].indexOf(s);

/** Purge les doudous (→ ado) et jouets (→ adulte) au franchissement du stade, quel que soit le chemin (tick ou rattrapage offline). */
function purgeStageItems(
  state: GameState,
  prevStage: string,
  nextStageVal: string,
): { ownedPlushes: GameState['ownedPlushes']; ownedToys: GameState['ownedToys'] } {
  let ownedPlushes = state.ownedPlushes;
  let ownedToys = state.ownedToys;
  if (STAGE_IDX(prevStage) < STAGE_IDX('teen') && STAGE_IDX(nextStageVal) >= STAGE_IDX('teen')) {
    ownedPlushes = [];
  }
  if (STAGE_IDX(prevStage) < STAGE_IDX('adult') && STAGE_IDX(nextStageVal) >= STAGE_IDX('adult')) {
    ownedToys = [];
  }
  return { ownedPlushes, ownedToys };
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

      // Travail : fatigue/manque pendant que la pieuvre travaille (le salaire, lui,
      // n'est versé qu'à la sortie du travail — voir TOGGLE_WORK et workedTooLong ci-dessous).
      const hoursElapsed = gameElapsed / HOUR;
      let petAfterWork = petAfterNeglect;
      let currency = state.currency;
      if (petAfterNeglect.isWorking) {
        petAfterWork = {
          ...petAfterNeglect,
          stats: addStats(petAfterNeglect.stats, {
            energy: -WORK_ENERGY_DRAIN_PER_HOUR * hoursElapsed,
            love: -WORK_LOVE_DRAIN_PER_HOUR * hoursElapsed,
          }),
        };
      }

      // Oubli de la retirer : trop d'heures consécutives au travail → burn-out.
      // Le salaire dû jusqu'au seuil est quand même versé, puis la dépression tombe.
      const workedTooLong =
        petAfterWork.isWorking &&
        petAfterWork.workStartedAtAge != null &&
        petAfterWork.ageMs - petAfterWork.workStartedAtAge >= WORK_FORGOTTEN_AFTER_HOURS * HOUR;
      if (workedTooLong) {
        const hoursWorked = (petAfterWork.ageMs - petAfterWork.workStartedAtAge!) / HOUR;
        currency += Math.floor(WORK_PAY_PER_HOUR * hoursWorked);
        petAfterWork = {
          ...petAfterWork,
          isWorking: false,
          workStartedAtAge: null,
          stats: addStats(petAfterWork.stats, {
            happiness: -WORK_FORGOTTEN_HAPPINESS_PENALTY,
            love: -WORK_FORGOTTEN_LOVE_PENALTY,
            energy: -WORK_FORGOTTEN_ENERGY_PENALTY,
          }),
        };
      }

      // Événements spéciaux (seulement si aucun event en cours).
      const activeEvent =
        state.activeEvent ??
        checkBirthday(petAfterWork, gameElapsed) ??
        checkGift(petAfterWork, gameElapsed) ??
        null;

      // Perte d'items liés au stade (doudous à l'ado, jouets à l'adulte).
      const { ownedPlushes, ownedToys } = purgeStageItems(state, state.pet.stage, petAfterWork.stage);

      return {
        ...state,
        pet: petAfterWork,
        currency,
        activeEvent,
        lastTickAt: action.now,
        lastSeenAt: action.now,
        ownedPlushes,
        ownedToys,
      };
    }

    case 'APPLY_OFFLINE': {
      const gameElapsed = computeOfflineGameMs(state.lastSeenAt, action.now, state.timeScale);
      const advancedPet = advancePet(state.pet, gameElapsed);
      const { ownedPlushes, ownedToys } = purgeStageItems(state, state.pet.stage, advancedPet.stage);
      return {
        ...state,
        pet: advancedPet,
        lastSeenAt: action.now,
        lastTickAt: action.now,
        ownedPlushes,
        ownedToys,
      };
    }

    case 'FEED_MEAL':
      if (state.pet.stage === 'egg') return state;
      return {
        ...state,
        pet: { ...state.pet, stats: addStats(state.pet.stats, { hunger: FEED_MEAL_HUNGER }) },
      };

    case 'FEED_TREAT':
      if (state.pet.stage === 'egg') return state;
      return { ...state, pet: feedTreat(state.pet) };

    case 'TOGGLE_SLEEP':
      if (state.pet.stage === 'egg' || state.pet.isWorking) return state;
      return { ...state, pet: { ...state.pet, isSleeping: !state.pet.isSleeping } };

    case 'TOGGLE_WORK': {
      if (state.pet.stage !== 'adult' || state.pet.isSleeping) return state;
      const startingWork = !state.pet.isWorking;
      // Fin de journée de travail : le salaire est versé au prorata du temps effectué.
      if (!startingWork && state.pet.workStartedAtAge != null) {
        const hoursWorked = (state.pet.ageMs - state.pet.workStartedAtAge) / HOUR;
        const pay = Math.floor(WORK_PAY_PER_HOUR * hoursWorked);
        return {
          ...state,
          currency: state.currency + pay,
          pet: { ...state.pet, isWorking: false, workStartedAtAge: null },
        };
      }
      return {
        ...state,
        pet: {
          ...state.pet,
          isWorking: startingWork,
          workStartedAtAge: startingWork ? state.pet.ageMs : null,
        },
      };
    }

    case 'CLEAN':
      if (state.pet.stage === 'egg') return state;
      return {
        ...state,
        pet: {
          ...state.pet,
          poops: [],
          stats: addStats(state.pet.stats, { happiness: 4 }),
        },
      };

    case 'CLEAN_ONE': {
      if (state.pet.stage === 'egg') return state;
      const remaining = state.pet.poops.filter((s) => s !== action.slot);
      const cleaned = remaining.length < state.pet.poops.length;
      if (!cleaned) return state;
      return {
        ...state,
        pet: {
          ...state.pet,
          poops: remaining,
          stats: addStats(state.pet.stats, { happiness: remaining.length === 0 ? 4 : 1 }),
        },
      };
    }

    case 'HEAL':
      if (state.pet.stage === 'egg') return state;
      return { ...state, pet: heal(state.pet) };

    case 'CUDDLE':
      if (state.pet.stage === 'egg') {
        return {
          ...state,
          pet: {
            ...state.pet,
            stageAgeMs: state.pet.stageAgeMs + CUDDLE_EGG_HATCH_BOOST_MS,
            ageMs: state.pet.ageMs + CUDDLE_EGG_HATCH_BOOST_MS,
          },
        };
      }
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

    case 'DISCIPLINE': {
      if (state.pet.stage === 'egg' || state.pet.stage === 'adult') return state;
      const justified = state.pet.sulking;
      return {
        ...state,
        pet: {
          ...state.pet,
          sulking: false,
          stats: addStats(state.pet.stats, justified
            ? { happiness: DISCIPLINE_HAPPINESS_GAIN, love: DISCIPLINE_LOVE_GAIN }
            : { happiness: -DISCIPLINE_UNJUST_HAPPINESS_LOSS, love: -DISCIPLINE_UNJUST_LOVE_LOSS }
          ),
        },
      };
    }

    case 'MINIGAME_REWARD':
      if (state.pet.stage === 'egg') return state;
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

    case 'DEV_ADD_DIRT': {
      if (state.pet.stage === 'egg') return state;
      const allSlots = [0, 1, 2, 3, 4, 5, 6];
      const free = allSlots.filter((s) => !state.pet.poops.includes(s));
      if (free.length === 0 || state.pet.poops.length >= 3) return state;
      const slot = free[Math.floor(Math.random() * free.length)]!;
      return { ...state, pet: { ...state.pet, poops: [...state.pet.poops, slot] } };
    }

    case 'DEV_ADD_SICKNESS':
      if (state.pet.stage === 'egg') return state;
      return {
        ...state,
        pet: {
          ...state.pet,
          sickness: state.pet.sickness ?? { kind: 'cold', dosesRequired: 2, dosesGiven: 0 },
        },
      };

    case 'DEV_DRAIN_STATS':
      return {
        ...state,
        pet: {
          ...state.pet,
          stats: { hunger: 10, energy: 10, happiness: 10, love: 10, health: 10 },
        },
      };

    case 'DEV_FILL_STATS':
      return {
        ...state,
        pet: {
          ...state.pet,
          stats: { hunger: 100, energy: 100, happiness: 100, love: 100, health: 100 },
          poops: [],
          sickness: null,
          sulking: false,
        },
      };

    case 'DEV_NEXT_STAGE': {
      const order = ['egg', 'baby', 'child', 'teen', 'adult'] as const;
      const idx = order.indexOf(state.pet.stage as typeof order[number]);
      const next = order[Math.min(idx + 1, order.length - 1)] ?? state.pet.stage;
      const { ownedPlushes, ownedToys } = purgeStageItems(state, state.pet.stage, next);
      return {
        ...state,
        pet: { ...state.pet, stage: next, stageAgeMs: 0, happinessAccum: { sum: 0, samples: 0 } },
        ownedPlushes,
        ownedToys,
      };
    }

    case 'DEV_TRIGGER_SULK':
      if (state.pet.stage === 'egg') return state;
      return { ...state, pet: { ...state.pet, sulking: true } };

    case 'DEV_ADD_CURRENCY':
      return { ...state, currency: state.currency + action.amount };

    case 'DEV_SET_STAT': {
      if (action.stat === 'dirt') {
        // Convertit 0–100 en 0–3 cacas dans des slots fixes
        const count = Math.round((action.value / 100) * 3);
        return { ...state, pet: { ...state.pet, poops: [0, 1, 2].slice(0, count) } };
      }
      return {
        ...state,
        pet: { ...state.pet, stats: { ...state.pet.stats, [action.stat]: action.value } },
      };
    }

    case 'BUY_HAT': {
      if (state.ownedHats.includes(action.id)) return state;
      const hat = SHOP_HATS.find((h) => h.id === action.id);
      if (!hat || state.currency < hat.price) return state;
      return {
        ...state,
        currency: state.currency - hat.price,
        ownedHats: [...state.ownedHats, action.id],
        equippedHat: action.id,
      };
    }

    case 'EQUIP_HAT':
      if (action.id !== null && !state.ownedHats.includes(action.id)) return state;
      return { ...state, equippedHat: action.id };

    case 'BUY_COLOR': {
      if (state.ownedColors.includes(action.id)) return state;
      const col = SHOP_COLORS.find((c) => c.id === action.id);
      if (!col || state.currency < col.price) return state;
      return {
        ...state,
        currency: state.currency - col.price,
        ownedColors: [...state.ownedColors, action.id],
        equippedColor: action.id,
      };
    }

    case 'EQUIP_COLOR':
      if (!state.ownedColors.includes(action.id)) return state;
      return { ...state, equippedColor: action.id };

    case 'DEV_GIVE_HAT':
      if (state.ownedHats.includes(action.id)) return { ...state, equippedHat: action.id };
      return { ...state, ownedHats: [...state.ownedHats, action.id], equippedHat: action.id };

    case 'DEV_GIVE_COLOR':
      if (state.ownedColors.includes(action.id)) return { ...state, equippedColor: action.id };
      return { ...state, ownedColors: [...state.ownedColors, action.id], equippedColor: action.id };

    case 'BUY_PLUSH': {
      if (state.ownedPlushes.includes(action.id)) return state;
      const plush = SHOP_PLUSHES.find((p) => p.id === action.id);
      if (!plush || state.currency < plush.price) return state;
      return { ...state, currency: state.currency - plush.price, ownedPlushes: [...state.ownedPlushes, action.id] };
    }

    case 'BUY_TOY': {
      if (state.ownedToys.includes(action.id)) return state;
      const toy = SHOP_TOYS.find((t) => t.id === action.id);
      if (!toy || state.currency < toy.price) return state;
      return { ...state, currency: state.currency - toy.price, ownedToys: [...state.ownedToys, action.id] };
    }

    case 'BUY_ADULT_ITEM': {
      if (state.ownedAdultItems.includes(action.id)) return state;
      const item = SHOP_ADULT_ITEMS.find((i) => i.id === action.id);
      if (!item || state.currency < item.price) return state;
      return { ...state, currency: state.currency - item.price, ownedAdultItems: [...state.ownedAdultItems, action.id] };
    }

    case 'DEV_GIVE_PLUSH':
      if (state.ownedPlushes.includes(action.id)) return state;
      return { ...state, ownedPlushes: [...state.ownedPlushes, action.id] };

    case 'DEV_GIVE_TOY':
      if (state.ownedToys.includes(action.id)) return state;
      return { ...state, ownedToys: [...state.ownedToys, action.id] };

    case 'DEV_GIVE_ADULT_ITEM':
      if (state.ownedAdultItems.includes(action.id)) return state;
      return { ...state, ownedAdultItems: [...state.ownedAdultItems, action.id] };

    case 'RESET':
      return createInitialState(Date.now());

    default:
      return state;
  }
}
