// Vieillissement + transitions de stade. L'évolution est influencée par le
// bonheur moyen accumulé pendant chaque stade. Fonctions PURES.
import { EVOLUTION_HAPPINESS_TIERS, STAGE_DURATIONS_MS, STAGE_ORDER } from '@/game/constants';
import type { EvolutionTier, LifeStage, PetState } from '@/game/types';

export function nextStage(stage: LifeStage): LifeStage | null {
  const i = STAGE_ORDER.indexOf(stage);
  if (i < 0 || i >= STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[i + 1] ?? null;
}

/** Qualité d'évolution (cosmétique) dérivée du bonheur moyen cumulé. */
export function getEvolutionTier(evolutionScore: number): EvolutionTier {
  if (evolutionScore >= EVOLUTION_HAPPINESS_TIERS.great) return 'great';
  if (evolutionScore >= EVOLUTION_HAPPINESS_TIERS.good) return 'good';
  return 'normal';
}

/** Moyenne de bonheur du stade qui vient de se terminer (ou null si non gradé). */
function stageAverage(pet: PetState): number | null {
  if (pet.happinessAccum.samples <= 0) return null;
  return pet.happinessAccum.sum / pet.happinessAccum.samples;
}

/**
 * Avance l'âge de `gameElapsedMs` et déclenche les transitions de stade.
 * Peut franchir plusieurs stades si le Δt (offline/dev) est grand.
 */
export function applyAging(pet: PetState, gameElapsedMs: number): PetState {
  if (gameElapsedMs <= 0) return pet;

  let stage = pet.stage;
  let stageAgeMs = pet.stageAgeMs + gameElapsedMs;
  const ageMs = pet.ageMs + gameElapsedMs;
  let evolutionScore = pet.evolutionScore;
  let accum = pet.happinessAccum;

  // Boucle de transitions (gère le franchissement de plusieurs stades).
  // Garde-fou contre une boucle infinie.
  for (let guard = 0; guard < STAGE_ORDER.length + 1; guard++) {
    const duration = STAGE_DURATIONS_MS[stage];
    if (!Number.isFinite(duration) || stageAgeMs < duration) break;

    const upcoming = nextStage(stage);
    if (!upcoming) break;

    // Note du stade qui se termine → met à jour le score d'évolution.
    const avg = stageAverage({ ...pet, happinessAccum: accum });
    if (avg != null) {
      evolutionScore = evolutionScore === 0 ? avg : (evolutionScore + avg) / 2;
    }

    stageAgeMs -= duration;
    stage = upcoming;
    accum = { sum: 0, samples: 0 }; // nouveau stade, nouvelle moyenne
  }

  return {
    ...pet,
    stage,
    ageMs,
    stageAgeMs,
    evolutionScore,
    happinessAccum: accum,
  };
}
