// Dégradation des jauges + apparition aléatoire de saleté/maladie.
// Fonctions PURES : (pet, Δms de jeu) → pet. Pas d'effet de bord, pas de Date.
import {
  DECAY_PER_HOUR,
  DIRT_EVENT_CHANCE_PER_HOUR,
  ENERGY_REGEN_PER_HOUR,
  HAPPINESS_PENALTY_PER_HOUR,
  HEALTH_PENALTY_PER_HOUR,
  HEALTH_REGEN_PER_HOUR,
  HOUR,
  LOW_THRESHOLD,
  SICKNESS_CHANCE_PER_HOUR,
  SICKNESS_DOSES,
  SLEEP_DECAY_FACTOR,
  STAGE_DECAY_MULTIPLIER,
  STAT_MAX,
  STAT_MIN,
  SULK_CHANCE_PER_HOUR,
  SULK_COOLDOWN_MS,
} from '@/game/constants';
import type { PetState, SicknessKind, Stats } from '@/game/types';

export type Rng = () => number;

export const clampStat = (v: number): number =>
  Math.max(STAT_MIN, Math.min(STAT_MAX, v));

/** Nombre d'événements discrets attendus sur la période (gère petit ET grand Δt). */
function rollEvents(expected: number, rng: Rng): number {
  if (expected <= 0) return 0;
  let n = Math.floor(expected);
  if (rng() < expected - n) n += 1;
  return n;
}

function pickSickness(rng: Rng): SicknessKind {
  const kinds: SicknessKind[] = ['cold', 'tummy', 'gloom'];
  return kinds[Math.floor(rng() * kinds.length)] ?? 'cold';
}

/**
 * Applique la dégradation des jauges + saleté + maladie sur `gameElapsedMs`.
 * Ne gère PAS le vieillissement/évolution (cf. evolution.ts).
 */
export function applyDecay(pet: PetState, gameElapsedMs: number, rng: Rng = Math.random): PetState {
  if (gameElapsedMs <= 0) return pet;

  const hours = gameElapsedMs / HOUR;
  const mult = STAGE_DECAY_MULTIPLIER[pet.stage];

  // L'œuf incube : il vieillit mais n'a pas de besoins.
  if (mult === 0) return pet;

  const sleepFactor = pet.isSleeping ? SLEEP_DECAY_FACTOR : 1;
  const s = pet.stats;

  // --- Faim / amour : dégradation simple ---
  const hunger = clampStat(s.hunger - DECAY_PER_HOUR.hunger * hours * mult * sleepFactor);
  const love = clampStat(s.love - DECAY_PER_HOUR.love * hours * mult * sleepFactor);

  // --- Énergie : régénère en dormant, baisse éveillée ---
  const energy = clampStat(
    pet.isSleeping
      ? s.energy + ENERGY_REGEN_PER_HOUR * hours
      : s.energy - DECAY_PER_HOUR.energyAwake * hours * mult,
  );

  // --- Cacas : apparition dans un slot libre aléatoire (max 3, sauf pendant le sommeil) ---
  let poops = pet.poops;
  if (!pet.isSleeping && poops.length < 3) {
    const newPoops = rollEvents(DIRT_EVENT_CHANCE_PER_HOUR * hours, rng);
    if (newPoops > 0) {
      const allSlots = [0, 1, 2, 3, 4, 5, 6];
      const freeSlots = allSlots.filter((s) => !poops.includes(s));
      const toAdd = Math.min(newPoops, freeSlots.length, 3 - poops.length);
      const picked: number[] = [];
      const available = [...freeSlots];
      for (let i = 0; i < toAdd; i++) {
        const idx = Math.floor(rng() * available.length);
        picked.push(available[idx]!);
        available.splice(idx, 1);
      }
      poops = [...poops, ...picked];
    }
  }
  const dirtLevel = poops.length * 33; // équivalent pour les calculs de pénalité

  // --- Bonheur : base + pénalités selon les besoins négligés ---
  let happiness = s.happiness - DECAY_PER_HOUR.happiness * hours * mult * sleepFactor;
  if (s.hunger < LOW_THRESHOLD) happiness -= HAPPINESS_PENALTY_PER_HOUR.hungry * hours;
  if (s.energy < LOW_THRESHOLD) happiness -= HAPPINESS_PENALTY_PER_HOUR.tired * hours;
  if (dirtLevel > 60) happiness -= HAPPINESS_PENALTY_PER_HOUR.dirty * hours;
  if (pet.sickness) happiness -= HAPPINESS_PENALTY_PER_HOUR.sick * hours;
  happiness = clampStat(happiness);

  // --- Santé : pénalités si conditions mauvaises, sinon régénération douce ---
  let healthDelta = 0;
  if (pet.sickness) healthDelta -= HEALTH_PENALTY_PER_HOUR.sick * hours;
  if (s.hunger < 10) healthDelta -= HEALTH_PENALTY_PER_HOUR.starving * hours;
  if (dirtLevel > 80) healthDelta -= HEALTH_PENALTY_PER_HOUR.filthy * hours;
  if (healthDelta === 0 && s.hunger > LOW_THRESHOLD) {
    healthDelta += HEALTH_REGEN_PER_HOUR * hours;
  }
  const health = clampStat(s.health + healthDelta);

  // --- Maladie : déclenchement aléatoire si pas déjà malade et conditions mauvaises ---
  let sickness = pet.sickness;
  if (!sickness) {
    const atRisk = health < LOW_THRESHOLD || hunger < LOW_THRESHOLD || dirtLevel > 80;
    if (atRisk && rollEvents(SICKNESS_CHANCE_PER_HOUR * hours, rng) > 0) {
      const kind = pickSickness(rng);
      sickness = { kind, dosesRequired: SICKNESS_DOSES[kind], dosesGiven: 0 };
    }
  }

  // --- Échantillonnage du bonheur (pondéré par le temps) pour l'évolution ---
  const happinessAccum = {
    sum: pet.happinessAccum.sum + happiness * hours,
    samples: pet.happinessAccum.samples + hours,
  };

  // --- Ronchonnement : déclenché aléatoirement chez baby/child/teen ---
  const canSulk = (pet.stage === 'baby' || pet.stage === 'child' || pet.stage === 'teen')
    && !pet.isSleeping
    && !pet.sulking
    && (pet.lastSulkAtAge == null || pet.ageMs - pet.lastSulkAtAge >= SULK_COOLDOWN_MS);
  const newSulkAtAge = pet.ageMs + gameElapsedMs;
  const sulking = pet.sulking ||
    (canSulk && rollEvents(SULK_CHANCE_PER_HOUR * hours, rng) > 0);
  const lastSulkAtAge = sulking && !pet.sulking ? newSulkAtAge : pet.lastSulkAtAge;

  const stats: Stats = { hunger, energy, happiness, love, health };
  return { ...pet, stats, poops, sickness, happinessAccum, sulking, lastSulkAtAge };
}
