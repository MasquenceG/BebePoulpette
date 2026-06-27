import { memo } from 'react';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import type { PetState } from '@/game/types';
import { EggSvg } from './svg/EggSvg';
import { OctopusSvg } from './svg/OctopusSvg';
import styles from './Poulpette.module.scss';

interface PoulpetteProps {
  pet: PetState;
  /** Taille cible du composant conteneur. */
  size?: number;
}

function PoulpetteBase({ pet, size = 180 }: PoulpetteProps) {
  const emotion = deriveEmotion(pet);
  const tier = getEvolutionTier(pet.evolutionScore);

  return (
    <div
      className={`${styles.wrapper} ${styles[`anim-${emotion}`] ?? ''}`}
      style={{ width: size, height: size }}
      aria-label={`bebePoulpette — ${pet.stage} — ${emotion}`}
      role="img"
    >
      {pet.stage === 'egg' ? (
        <EggSvg />
      ) : (
        <OctopusSvg emotion={emotion} stage={pet.stage} tier={tier} />
      )}
    </div>
  );
}

export const Poulpette = memo(PoulpetteBase);
