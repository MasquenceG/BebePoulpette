// Compose dégradation + vieillissement sur un Δt de jeu donné.
import { applyDecay, type Rng } from './decay';
import { applyAging } from './evolution';
import type { PetState } from '@/game/types';

export function advancePet(pet: PetState, gameElapsedMs: number, rng: Rng = Math.random): PetState {
  if (gameElapsedMs <= 0) return pet;
  return applyAging(applyDecay(pet, gameElapsedMs, rng), gameElapsedMs);
}
