// ===========================================================================
// Équilibrage du jeu — toutes les valeurs ajustables sont ici.
// (Le temps est en ms de jeu, déjà mis à l'échelle par timeScale.)
// ===========================================================================
import type { LifeStage, Stats } from './types';

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const STAT_MIN = 0;
export const STAT_MAX = 100;

/** Durée de chaque stade (temps de jeu). Adulte = ad vitam. */
export const STAGE_DURATIONS_MS: Record<LifeStage, number> = {
  egg: 4 * HOUR,
  baby: 3 * DAY,
  child: 5 * DAY,
  teen: 7 * DAY,
  adult: Infinity,
};

/** Ordre d'évolution. */
export const STAGE_ORDER: LifeStage[] = ['egg', 'baby', 'child', 'teen', 'adult'];

/**
 * Multiplicateur de vitesse de dégradation par stade.
 * Le bébé se dégrade plus vite (mais son stade est court).
 */
export const STAGE_DECAY_MULTIPLIER: Record<LifeStage, number> = {
  egg: 0, // l'œuf n'a pas de besoins, il incube
  baby: 1.6,
  child: 1.2,
  teen: 1.0,
  adult: 0.85,
};

/**
 * Dégradation de base par HEURE de jeu, au stade de référence (teen, ×1).
 * Valeurs pensées pour ~2–3 soins/jour sans être punitives.
 */
export const DECAY_PER_HOUR = {
  hunger: 15,
  energyAwake: 11,
  happiness: 8,
  love: 2.5,
} as const;

/** Régénération d'énergie par heure pendant le sommeil. */
export const ENERGY_REGEN_PER_HOUR = 20;

/** Régénération lente de santé par heure quand tout va bien. */
export const HEALTH_REGEN_PER_HOUR = 2;

/** Pendant le sommeil, les autres jauges se dégradent à ce facteur. */
export const SLEEP_DECAY_FACTOR = 0.35;

/** Seuils « bas » qui pénalisent le bonheur / la santé. */
export const LOW_THRESHOLD = 30;
export const DIRT_DISCOMFORT = 60;

/** Pénalités de bonheur par heure quand un besoin est négligé. */
export const HAPPINESS_PENALTY_PER_HOUR = {
  hungry: 4,
  tired: 3,
  dirty: 4,
  sick: 5,
} as const;

/** Pénalité de santé par heure quand la faim est au plus bas / saleté élevée. */
export const HEALTH_PENALTY_PER_HOUR = {
  starving: 3,
  filthy: 2,
  sick: 1.5,
} as const;

// ----- Actions de soin (gains) ---------------------------------------------
export const FEED_MEAL_HUNGER = 35;
export const FEED_TREAT_HAPPINESS = 18;
export const FEED_TREAT_HUNGER = 8;
/** Fenêtre (ms de jeu) sous laquelle des friandises sont « rapprochées ». */
export const TREAT_STREAK_WINDOW_MS = 2 * HOUR;
/** À partir de ce streak, chaque friandise coûte de la santé. */
export const TREAT_STREAK_HEALTH_THRESHOLD = 3;
export const TREAT_HEALTH_PENALTY = 8;

export const CLEAN_RESET_DIRT = 0;
export const CUDDLE_LOVE_GAIN = 14;
export const CUDDLE_HAPPINESS_GAIN = 6;
/** Chaque bisou sur l'œuf avance l'éclosion de ce montant (ms de jeu). */
export const CUDDLE_EGG_HATCH_BOOST_MS = 3 * MINUTE;
export const HEAL_HEALTH_GAIN = 25;

// ----- Saleté & maladie (aléatoire) ----------------------------------------
/** Probabilité par heure de jeu d'une nouvelle salissure. */
export const DIRT_EVENT_CHANCE_PER_HOUR = 1.2;
export const DIRT_EVENT_AMOUNT = 35;
/** Probabilité par heure de jeu de tomber malade (si conditions mauvaises). */
export const SICKNESS_CHANCE_PER_HOUR = 0.1;
export const SICKNESS_DOSES = { cold: 2, tummy: 3, gloom: 2 } as const;

// ----- Rattrapage hors-session (bienveillant) ------------------------------
/** Le temps offline appliqué est plafonné pour ne pas « détruire » la pieuvre. */
export const OFFLINE_CAP_MS = 10 * HOUR;

// ----- Évolution ------------------------------------------------------------
/** Paliers de bonheur moyen → qualité d'évolution. */
export const EVOLUTION_HAPPINESS_TIERS = { good: 70, great: 88 } as const;

// ----- Discipline -----------------------------------------------------------
/** Probabilité par heure de jeu de ronchonner (baby/child/teen). */
export const SULK_CHANCE_PER_HOUR = 0.5;
/** Fenêtre minimale (ms de jeu) entre deux épisodes. */
export const SULK_COOLDOWN_MS = 3 * HOUR;
/** Discipline justifiée (sulking=true) → gains. */
export const DISCIPLINE_HAPPINESS_GAIN = 10;
export const DISCIPLINE_LOVE_GAIN = 5;
/** Discipline injustifiée (sulking=false) → pertes. */
export const DISCIPLINE_UNJUST_HAPPINESS_LOSS = 10;
export const DISCIPLINE_UNJUST_LOVE_LOSS = 8;

// ----- Travail (adulte) — Ingénieur support émotionnel ---------------------
/** Salaire visé : 100 po pour une journée (24h de jeu) de travail continu. */
export const WORK_PAY_PER_HOUR = 100 / 24;
/** Le travail fatigue et prive un peu de câlins pendant la journée. */
export const WORK_ENERGY_DRAIN_PER_HOUR = 4;
export const WORK_LOVE_DRAIN_PER_HOUR = 1.5;
/** Heures réelles considérées comme « le soir » (oubli de la retirer du travail). */
export const WORK_EVENING_HOUR = 20;
export const WORK_MORNING_HOUR = 7;
/** Pénalité infligée si le joueur oublie de la retirer du travail le soir. */
export const WORK_FORGOTTEN_HAPPINESS_PENALTY = 30;
export const WORK_FORGOTTEN_LOVE_PENALTY = 15;
export const WORK_FORGOTTEN_ENERGY_PENALTY = 20;

// ----- Tick ----------------------------------------------------------------
/** Cadence du tick UI (le calcul reste basé sur le Δms réel). */
export const TICK_INTERVAL_MS = 2 * SECOND;

// ----- État de départ ------------------------------------------------------
export const INITIAL_STATS: Stats = {
  hunger: 80,
  energy: 80,
  happiness: 80,
  love: 50,
  health: 100,
};
