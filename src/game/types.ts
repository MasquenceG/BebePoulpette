// ===========================================================================
// Types coeur du jeu BebePoulpette.
// Convention jauges : 0–100, « plus haut = mieux » (barre pleine = bien).
// Le temps est suivi en accumulateurs (ageMs/stageAgeMs) plutôt qu'en
// timestamps comparés, pour que l'accélération dev (timeScale) s'applique
// uniformément au vieillissement comme à la dégradation.
// ===========================================================================

export type LifeStage = 'egg' | 'baby' | 'child' | 'teen' | 'adult';

export type StatKey = 'hunger' | 'energy' | 'happiness' | 'love' | 'health';

export interface Stats {
  /** Faim — 100 = repue. */
  hunger: number;
  /** Énergie / sommeil — 100 = reposée. */
  energy: number;
  /** Bonheur — 100 = ravie. */
  happiness: number;
  /** Amour envers le joueur — 100 = très attachée. */
  love: number;
  /** Santé — 100 = en pleine forme. */
  health: number;
}

export type Emotion =
  | 'happy'
  | 'neutral'
  | 'sad'
  | 'sleeping'
  | 'sick'
  | 'hungry'
  | 'dirty'
  | 'love'
  | 'sulk'    // ronchonnement — discipline nécessaire
  | 'despair'; // tristesse extrême (négligence prolongée) — réversible

export type SicknessKind = 'cold' | 'tummy' | 'gloom';

export interface Sickness {
  kind: SicknessKind;
  /** Nombre de doses de soin nécessaires (1 à plusieurs). */
  dosesRequired: number;
  dosesGiven: number;
}

/** Moyenne courante de bonheur sur le stade → influence l'évolution. */
export interface HappinessAccum {
  sum: number;
  samples: number;
}

export interface PetState {
  stage: LifeStage;
  /** Temps de vie cumulé (ms de jeu, déjà mis à l'échelle). */
  ageMs: number;
  /** Temps cumulé dans le stade courant (ms de jeu). */
  stageAgeMs: number;
  stats: Stats;
  isSleeping: boolean;
  /** Slots de caca occupés (valeurs 0–6 parmi 7 emplacements fixes dans la scène). */
  poops: number[];
  sickness: Sickness | null;
  happinessAccum: HappinessAccum;
  /** Qualité d'évolution cumulée (détermine le variant adulte). */
  evolutionScore: number;
  /** Friandises rapprochées → pénalité de santé. */
  treatStreak: number;
  /** Dernier instant (ms de jeu, basé sur ageMs) d'une friandise. */
  lastTreatAtAge: number | null;
  /** Dernier instant (ms réel) d'un avertissement de négligence. */
  lastNeglectWarnAt: number | null;
  /** Bébé poulpette ronchonne — une discipline (baby/child/teen seulement) est nécessaire. */
  sulking: boolean;
  /** Dernier instant (ms de jeu) d'un épisode de ronchonnement. */
  lastSulkAtAge: number | null;
}

export type EvolutionTier = 'normal' | 'good' | 'great';

export type GameEventKind = 'birthday' | 'gift' | 'visitor' | 'mood';

export interface GameEvent {
  id: string;
  kind: GameEventKind;
  message: string;
  reward?: MinigameReward;
}

export interface GameState {
  /** Version du schéma de sauvegarde (migration). */
  version: number;
  pet: PetState;
  /** Monnaie gagnée en mini-jeux (boutique = V2). */
  currency: number;
  /** Instant de création (ms réel) — affichage « né le… ». */
  createdAt: number;
  /** Dernière présence (ms réel) — base du rattrapage offline. */
  lastSeenAt: number;
  /** Dernier tick traité (ms réel) — base du delta temps réel. */
  lastTickAt: number;
  /** Accélération du temps (1 = temps réel). Modifiable en dev. */
  timeScale: number;
  activeEvent: GameEvent | null;
}

// --- Mini-jeux (interface générique réutilisable) ---------------------------

export interface MinigameResult {
  score: number;
  maxScore: number;
}

export interface MinigameReward {
  happiness?: number;
  love?: number;
  currency?: number;
}

export interface MinigameProps {
  onComplete: (result: MinigameResult) => void;
  onCancel: () => void;
  /** Déclenche une réaction faciale de bebePoulpette (optionnel). */
  onPetReact?: (emotion: 'happy' | 'sad' | 'love' | 'neutral' | 'hungry') => void;
}
