import type { MinigameDefinition } from './types';
import { CoinFlipGame } from './CoinFlip/CoinFlipGame';
import { MemoryMatchGame } from './MemoryMatch/MemoryMatchGame';
import { GetGame } from './Get/GetGame';
import { BumpGame } from './Bump/BumpGame';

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
];
