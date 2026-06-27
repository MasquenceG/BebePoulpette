// Rattrapage du temps écoulé hors-session, plafonné (bienveillant).
import { OFFLINE_CAP_MS } from '@/game/constants';

/**
 * Convertit un écart de temps réel en ms de jeu, mises à l'échelle et plafonnées
 * pour qu'une longue absence ne « détruise » pas la pieuvre.
 */
export function computeOfflineGameMs(lastSeenAt: number, now: number, timeScale: number): number {
  const realElapsed = Math.max(0, now - lastSeenAt);
  const gameElapsed = realElapsed * timeScale;
  return Math.min(gameElapsed, OFFLINE_CAP_MS);
}
