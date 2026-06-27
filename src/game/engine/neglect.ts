// Détecte la négligence prolongée → génère un avertissement doux (toast)
// et, si critique, un événement « despair ». Fonction PURE → retourne un message ou null.
import { HOUR, LOW_THRESHOLD } from '@/game/constants';
import type { PetState } from '@/game/types';

/** Délai entre deux avertissements (pas de spam). */
const WARN_COOLDOWN_MS = 4 * HOUR;
/** Nombre de besoins simultanément bas avant d'alerter. */
const NEGLECT_THRESHOLD = 2;

export interface NeglectResult {
  warn: string | null;
}

export function checkNeglect(pet: PetState, now: number): NeglectResult {
  if (pet.isSleeping) return { warn: null };

  const lowCount = [
    pet.stats.hunger < LOW_THRESHOLD,
    pet.stats.energy < LOW_THRESHOLD,
    pet.stats.happiness < LOW_THRESHOLD,
    pet.stats.health < LOW_THRESHOLD,
  ].filter(Boolean).length;

  if (lowCount < NEGLECT_THRESHOLD) return { warn: null };

  const lastWarn = pet.lastNeglectWarnAt ?? 0;
  if (now - lastWarn < WARN_COOLDOWN_MS) return { warn: null };

  const msg =
    lowCount >= 3
      ? "bebePoulpette semble très à l'abandon… elle a besoin de toi 💙"
      : "bebePoulpette a l'air un peu triste. Tu penses à elle ?";

  return { warn: msg };
}
