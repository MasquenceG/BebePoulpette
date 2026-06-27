// Configuration globale / flags d'environnement.

/** Vrai quand l'URL contient /debug (fonctionne en dev ET en prod). */
export const IS_DEBUG = window.location.pathname.includes('/debug');

/** Échelle de temps par défaut (1 = temps réel). */
export const DEFAULT_TIME_SCALE = 1;

/**
 * Paliers d'accélération proposés dans le DevPanel.
 * ex. 1440 → 1 jour réel = 1 minute (pratique pour voir évoluer la pieuvre).
 */
export const DEV_TIME_SCALES = [1, 60, 720, 1440, 4320] as const;
