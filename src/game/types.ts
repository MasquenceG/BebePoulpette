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
  | 'despair' // tristesse extrême (négligence prolongée) — réversible
  | 'working'; // au travail (Ingénieur support émotionnel)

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
  /** Au travail (Ingénieur support émotionnel — adulte uniquement). */
  isWorking: boolean;
  /** Instant (ms de jeu, ageMs) du début de la session de travail en cours. */
  workStartedAtAge: number | null;
}

export type EvolutionTier = 'normal' | 'good' | 'great';

export type HatKind   = 'straw' | 'cowboy' | 'santa' | 'pirate' | 'sunglasses' | 'astronaut';
export type ColorKind = 'orange' | 'yellow' | 'blue' | 'green' | 'purple' | 'white';
export type PlushKind = 'giraffe' | 'elephant' | 'penguin' | 'bear' | 'rabbit' | 'fox' | 'whale' | 'dragon' | 'hedgehog' | 'owl' | 'marmot';
export type ToyKind   = 'yoyo' | 'balloon' | 'guitar' | 'skateboard' | 'kite' | 'rubik';
export type AdultItemKind = 'house' | 'house_north' | 'car' | 'rocket' | 'boat';

export interface ShopHat       { kind: 'hat';        id: HatKind;       name: string; price: number; unlockedAt: 'teen' | 'adult'; }
export interface ShopColor     { kind: 'color';      id: ColorKind;     name: string; price: number; body: string; shadow: string; unlockedAt: LifeStage; }
export interface ShopPlush     { kind: 'plush';      id: PlushKind;     name: string; price: number; emoji: string; unlockedAt: 'baby'; }
export interface ShopToy       { kind: 'toy';        id: ToyKind;       name: string; price: number; emoji: string; unlockedAt: 'child'; }
export interface ShopAdultItem { kind: 'adult_item'; id: AdultItemKind; name: string; price: number; emoji: string; unlockedAt: 'adult'; }
export type ShopItem = ShopHat | ShopColor | ShopPlush | ShopToy | ShopAdultItem;

export const SHOP_HATS: ShopHat[] = [
  { kind: 'hat', id: 'straw',  name: 'Chapeau de paille',    price: 300,  unlockedAt: 'teen' },
  { kind: 'hat', id: 'cowboy', name: 'Chapeau de cowboy',    price: 525,  unlockedAt: 'teen' },
  { kind: 'hat', id: 'santa',  name: 'Chapeau du Père Noël', price: 750,  unlockedAt: 'teen' },
  { kind: 'hat', id: 'pirate', name: 'Chapeau de pirate',    price: 675,  unlockedAt: 'teen' },
  { kind: 'hat', id: 'sunglasses', name: 'Lunettes de soleil', price: 450, unlockedAt: 'teen' },
  { kind: 'hat', id: 'astronaut', name: 'Casque d\'astronaute', price: 800, unlockedAt: 'teen' },
];

export const SHOP_COLORS: ShopColor[] = [
  { kind: 'color', id: 'orange', name: 'Orange (défaut)', price: 0,   body: '#ff8c42', shadow: '#e9722a', unlockedAt: 'baby' },
  { kind: 'color', id: 'yellow', name: 'Jaune',           price: 350, body: '#ffd23f', shadow: '#e0b800', unlockedAt: 'baby' },
  { kind: 'color', id: 'blue',   name: 'Bleu',            price: 450, body: '#5cb0d4', shadow: '#2a6c8c', unlockedAt: 'baby' },
  { kind: 'color', id: 'green',  name: 'Vert',            price: 550, body: '#5ad07a', shadow: '#3aaa58', unlockedAt: 'baby' },
  { kind: 'color', id: 'purple', name: 'Violet',          price: 550, body: '#c07aff', shadow: '#9a52e0', unlockedAt: 'baby' },
  { kind: 'color', id: 'white',  name: 'Blanc nacré',     price: 650, body: '#f0f0f0', shadow: '#c8c8c8', unlockedAt: 'baby' },
];

export const SHOP_PLUSHES: ShopPlush[] = [
  { kind: 'plush', id: 'giraffe',  name: 'Sophie',    price: 100, emoji: '🦒', unlockedAt: 'baby' },
  { kind: 'plush', id: 'elephant', name: 'Babar',  price: 100, emoji: '🐘', unlockedAt: 'baby' },
  { kind: 'plush', id: 'penguin',  name: 'Pingouin',  price: 100, emoji: '🐧', unlockedAt: 'baby' },
  { kind: 'plush', id: 'bear',     name: 'Koda',    price: 120, emoji: '🐻', unlockedAt: 'baby' },
  { kind: 'plush', id: 'fox',      name: 'Renard pas pris en photo',    price: 150, emoji: '🦊', unlockedAt: 'baby' },
  { kind: 'plush', id: 'whale',    name: 'Billy',   price: 150, emoji: '🐳', unlockedAt: 'baby' },
  { kind: 'plush', id: 'dragon',   name: 'Dragon',    price: 180, emoji: '🐲', unlockedAt: 'baby' },
  { kind: 'plush', id: 'hedgehog', name: 'Petit choupisson',    price: 200, emoji: '🦔', unlockedAt: 'baby' },
  { kind: 'plush', id: 'owl',      name: 'Petite chouette',    price: 200, emoji: '🦉', unlockedAt: 'baby' },
  { kind: 'plush', id: 'marmot',   name: 'Grosse marmotte',    price: 220, emoji: '🦫', unlockedAt: 'baby' },
];

export const SHOP_TOYS: ShopToy[] = [
  { kind: 'toy', id: 'yoyo',       name: 'Yoyo',        price: 150, emoji: '🪀', unlockedAt: 'child' },
  { kind: 'toy', id: 'balloon',    name: 'Ballon',       price: 120, emoji: '🎈', unlockedAt: 'child' },
  { kind: 'toy', id: 'guitar',     name: 'Guitare',      price: 250, emoji: '🎸', unlockedAt: 'child' },
  { kind: 'toy', id: 'skateboard', name: 'Skateboard',   price: 300, emoji: '🛹', unlockedAt: 'child' },
  { kind: 'toy', id: 'kite',       name: 'Cerf-volant',  price: 180, emoji: '🪁', unlockedAt: 'child' },
];

export const SHOP_ADULT_ITEMS: ShopAdultItem[] = [
  { kind: 'adult_item', id: 'car',    name: 'Voiture', price: 2000, emoji: '🚗', unlockedAt: 'adult' },
  { kind: 'adult_item', id: 'boat',   name: 'Bateau',  price: 2400, emoji: '⛵', unlockedAt: 'adult' },
  { kind: 'adult_item', id: 'house',       name: 'Maison à Audun',  price: 5000, emoji: '🏠', unlockedAt: 'adult' },
  { kind: 'adult_item', id: 'rocket',      name: 'Fusée',   price: 10000, emoji: '🚀', unlockedAt: 'adult' },
  { kind: 'adult_item', id: 'house_north', name: 'Maison dans le Nord',  price: 50000, emoji: '🏡', unlockedAt: 'adult' },
];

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
  /** Monnaie gagnée en mini-jeux. */
  currency: number;
  /** Chapeaux achetés. */
  ownedHats: HatKind[];
  /** Chapeau actuellement équipé (null = aucun). */
  equippedHat: HatKind | null;
  /** Couleurs achetées (orange toujours disponible). */
  ownedColors: ColorKind[];
  /** Couleur active. */
  equippedColor: ColorKind;
  /** Doudous achetés (stade bébé). */
  ownedPlushes: PlushKind[];
  /** Jouets achetés (stade enfant). */
  ownedToys: ToyKind[];
  /** Items adulte achetés. */
  ownedAdultItems: AdultItemKind[];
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
