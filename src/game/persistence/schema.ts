// Schéma de sauvegarde + validation/migration.
import type { GameState } from '@/game/types';

export const STORAGE_KEY = 'bebepoulpette:save';
export const SAVE_VERSION = 1;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

/**
 * Valide (de façon souple) et migre une sauvegarde brute vers le schéma courant.
 * Retourne null si la donnée est inexploitable → l'appelant repart d'un état neuf.
 */
export function migrate(raw: unknown): GameState | null {
  if (!isObject(raw)) return null;
  if (typeof raw.version !== 'number') return null;
  if (!isObject(raw.pet) || !isObject((raw.pet as Record<string, unknown>).stats)) return null;

  // v1 : pas encore de migration de forme. Versions futures : transformer ici.
  // (Le cast reste sûr car la forme a été vérifiée a minima ci-dessus.)
  const state = raw as unknown as GameState;
  return { ...state, version: SAVE_VERSION };
}
