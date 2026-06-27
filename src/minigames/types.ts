import type { ComponentType } from 'react';
import type { MinigameProps, MinigameResult, MinigameReward } from '@/game/types';

export interface MinigameDefinition {
  id: string;
  name: string;
  icon: string;
  /** Composant de jeu (reçoit onComplete / onCancel). */
  Component: ComponentType<MinigameProps>;
  /** Calcule la récompense à partir du résultat. */
  computeReward: (result: MinigameResult) => MinigameReward;
}

export type { MinigameProps, MinigameResult, MinigameReward };
