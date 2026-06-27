// Configuration globale / flags d'environnement.

/** Vrai en `vite dev`, faux en build de prod. */
export const IS_DEV = import.meta.env.DEV;

/** Échelle de temps par défaut (1 = temps réel). */
export const DEFAULT_TIME_SCALE = 1;

/**
 * Paliers d'accélération proposés dans le DevPanel.
 * ex. 1440 → 1 jour réel = 1 minute (pratique pour voir évoluer la pieuvre).
 */
export const DEV_TIME_SCALES = [1, 60, 720, 1440, 4320] as const;
