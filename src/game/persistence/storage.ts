// Accès localStorage : load / save / clear. Tolérant aux erreurs (mode privé, quota…).
import { createInitialState } from '@/game/state/initialState';
import type { GameState } from '@/game/types';
import { migrate, STORAGE_KEY } from './schema';

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return migrate(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Quota dépassé / stockage indisponible → on ignore silencieusement.
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* no-op */
  }
}

/** Charge la sauvegarde existante, ou crée un état neuf. */
export function loadOrCreate(now: number = Date.now()): GameState {
  return loadState() ?? createInitialState(now);
}
