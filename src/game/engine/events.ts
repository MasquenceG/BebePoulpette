// Génération d'événements ponctuels. Fonctions PURES.
import { DAY } from '@/game/constants';
import type { GameEvent, PetState } from '@/game/types';

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

/** Vérifie si un anniversaire vient de se produire (on a franchi un multiple de DAY). */
export function checkBirthday(pet: PetState, gameElapsed: number): GameEvent | null {
  const prevAge = pet.ageMs - gameElapsed;
  const prevDay = Math.floor(prevAge / DAY);
  const newDay  = Math.floor(pet.ageMs / DAY);
  if (newDay <= prevDay || pet.stage === 'egg') return null;
  return {
    id: `birthday-${uid()}`,
    kind: 'birthday',
    message: `🎂 Joyeux anniversaire ! bebePoulpette a ${newDay} jour${newDay > 1 ? 's' : ''} !`,
    reward: { happiness: 15, love: 10, currency: 5 },
  };
}

/** Cadeau surprise aléatoire (~1 chance par 6h de jeu). */
export function checkGift(pet: PetState, gameElapsedMs: number): GameEvent | null {
  if (pet.stage === 'egg') return null;
  const hoursElapsed = gameElapsedMs / 3_600_000;
  if (Math.random() > hoursElapsed / 6) return null;
  return {
    id: `gift-${uid()}`,
    kind: 'gift',
    message: "🎁 Un petit cadeau pour bebePoulpette !",
    reward: { happiness: 10, currency: 8 },
  };
}
