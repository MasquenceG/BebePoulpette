// Notion d'heure réelle (horloge système) — utilisée pour des effets ponctuels
// (ambiance nuit, oubli du travail le soir). Fonctions PURES, paramétrées par `now`.
import { WORK_EVENING_HOUR, WORK_MORNING_HOUR } from '@/game/constants';

export function isNightTime(now: number): boolean {
  const h = new Date(now).getHours();
  return h >= WORK_EVENING_HOUR || h < WORK_MORNING_HOUR;
}
