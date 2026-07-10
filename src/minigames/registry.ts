import type { MinigameDefinition } from './types';
import { CoinFlipGame } from './CoinFlip/CoinFlipGame';
import { MemoryMatchGame } from './MemoryMatch/MemoryMatchGame';
import { GetGame } from './Get/GetGame';
import { BumpGame } from './Bump/BumpGame';
import { FlagGame } from './Flag/FlagGame';
import { HeadingGame } from './Heading/HeadingGame';
import { SprintGame } from './Sprint/SprintGame';
import { SequenceGame } from './Sequence/SequenceGame';
import { WateringGame } from './Watering/WateringGame';

export const MINIGAMES: MinigameDefinition[] = [
  {
    id: 'coinflip',
    name: 'Pile ou Face',
    icon: '🪙',
    Component: CoinFlipGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 20),
      love: score === maxScore ? 8 : 3,
      currency: score,
    }),
  },
  {
    id: 'memory',
    name: 'Memory',
    icon: '🧠',
    Component: MemoryMatchGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 25),
      love: Math.round((score / maxScore) * 10),
      currency: score * 2,
    }),
  },
  {
    id: 'get',
    name: 'Get ♪',
    icon: '🎵',
    Component: GetGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 30),
      love: score === maxScore ? 10 : Math.round((score / maxScore) * 5),
      currency: score,
    }),
  },
  {
    id: 'bump',
    name: 'Bump !',
    icon: '💥',
    Component: BumpGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 25),
      love: score === maxScore ? 12 : Math.round((score / maxScore) * 6),
      currency: score * 3,
    }),
  },
  {
    id: 'flag',
    name: 'Flag !',
    icon: '🏴‍☠️',
    Component: FlagGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 28),
      love: score === maxScore ? 10 : Math.round((score / maxScore) * 5),
      currency: score * 2,
    }),
  },
  {
    id: 'heading',
    name: 'Heading ⚽',
    icon: '⚽',
    Component: HeadingGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 28),
      love: score === maxScore ? 10 : Math.round((score / maxScore) * 5),
      currency: score,
    }),
  },
  {
    id: 'sprint',
    name: 'Sprint 🏃',
    icon: '🏃',
    Component: SprintGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 22),
      love: score === maxScore ? 8 : Math.round((score / maxScore) * 4),
      currency: score * 4,
    }),
  },
  {
    id: 'sequence',
    name: 'Séquence 🔁',
    icon: '🔁',
    Component: SequenceGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 30),
      love: score === maxScore ? 12 : Math.round((score / maxScore) * 6),
      currency: score * 3,
    }),
  },
  {
    id: 'watering',
    name: 'Arrosage 🚿',
    icon: '🪴',
    Component: WateringGame,
    computeReward: ({ score, maxScore }) => ({
      happiness: Math.round((score / maxScore) * 26),
      love: score === maxScore ? 10 : Math.round((score / maxScore) * 5),
      currency: score * 4,
    }),
  },
];
