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

  type RawPet = Record<string, unknown>;
  const state = raw as unknown as GameState;
  const pet = state.pet as unknown as RawPet;
  // Migration dirt → poops
  if (!Array.isArray(pet['poops'])) {
    const dirtLevel = typeof pet['dirt'] === 'number' ? pet['dirt'] : 0;
    pet['poops'] = dirtLevel >= 90 ? [0, 1, 2] : dirtLevel >= 60 ? [0, 1] : dirtLevel >= 30 ? [0] : [];
  }
  // Migration → sulking
  if (typeof pet['sulking'] !== 'boolean') pet['sulking'] = false;
  if (!('lastSulkAtAge' in pet)) pet['lastSulkAtAge'] = null;
  // Migration → travail
  if (typeof pet['isWorking'] !== 'boolean') pet['isWorking'] = false;
  if (!('workStartedAtAge' in pet)) pet['workStartedAtAge'] = null;
  if (typeof pet['pendingWorkPay'] !== 'number') pet['pendingWorkPay'] = 0;
  // Migration → shop
  const s = raw as Record<string, unknown>;
  if (!Array.isArray(s['ownedHats']))         s['ownedHats'] = [];
  if (!('equippedHat' in s))                  s['equippedHat'] = null;
  if (!Array.isArray(s['ownedColors']))       s['ownedColors'] = ['orange'];
  if (typeof s['equippedColor'] !== 'string') s['equippedColor'] = 'orange';
  if (!Array.isArray(s['ownedPlushes']))      s['ownedPlushes'] = [];
  if (!Array.isArray(s['ownedToys']))         s['ownedToys'] = [];
  if (!Array.isArray(s['ownedAdultItems']))   s['ownedAdultItems'] = [];
  return { ...state, version: SAVE_VERSION } as GameState;
}
