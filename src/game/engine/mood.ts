// Dérive l'émotion affichée à partir de l'état de la pieuvre. Fonction PURE.
import { LOW_THRESHOLD } from '@/game/constants';
import type { Emotion, PetState } from '@/game/types';

/** Seuil de « tristesse extrême » (négligence prolongée) — réversible. */
const DESPAIR_WELLBEING = 16;

function wellbeing(pet: PetState): number {
  const s = pet.stats;
  return (s.happiness + s.hunger + s.energy + s.health) / 4;
}

/**
 * Ordre de priorité des émotions (du plus prioritaire au moins).
 * L'œuf n'a pas d'émotion faciale → 'neutral' (le composant gère son rendu).
 */
export function deriveEmotion(pet: PetState): Emotion {
  if (pet.stage === 'egg') return 'neutral';
  if (pet.isSleeping) return 'sleeping';
  if (wellbeing(pet) < DESPAIR_WELLBEING) return 'despair';
  if (pet.isWorking) return 'working';
  if (pet.sulking) return 'sulk';
  if (pet.sickness) return 'sick';
  if (pet.stats.hunger < LOW_THRESHOLD) return 'hungry';
  if (pet.poops.length >= 2) return 'dirty';
  if (pet.stats.happiness < LOW_THRESHOLD) return 'sad';
  if (pet.stats.love > 80 && pet.stats.happiness > 65) return 'love';
  if (pet.stats.happiness > 65) return 'happy';
  return 'neutral';
}
