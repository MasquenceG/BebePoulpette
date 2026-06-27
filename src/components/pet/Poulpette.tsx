import { memo, useRef, useState } from 'react';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import type { PetState } from '@/game/types';
import { EggSvg } from './svg/EggSvg';
import { OctopusSvg } from './svg/OctopusSvg';
import styles from './Poulpette.module.scss';
import heartStyles from './HeartBurst.module.scss';

const HEART_EMOJIS = ['❤️', '🧡', '💛', '💚', '💙', '💜', '🩷', '🩵', '🤍', '💕', '💗', '💓', '💞', '💝', '😘', '🥰', '😍', '💋'];

interface Particle { id: number; emoji: string; x: number; y: number; rotate: number }
let _id = 0;

interface PoulpetteProps {
  pet: PetState;
  size?: number;
}

function PoulpetteBase({ pet, size = 180 }: PoulpetteProps) {
  const emotion = deriveEmotion(pet);
  const tier = getEvolutionTier(pet.evolutionScore);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);

  function spawnHeart(clientX: number, clientY: number) {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    const emoji = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)]!;
    const rotate = Math.random() * 60 - 30;
    const id = _id++;
    setParticles((p) => [...p, { id, emoji, x, y, rotate }]);
    setTimeout(() => setParticles((p) => p.filter((h) => h.id !== id)), 900);
  }

  return (
    <div
      ref={wrapperRef}
      className={`${styles.wrapper} ${styles[`anim-${emotion}`] ?? ''}`}
      style={{ width: size, height: size }}
      aria-label={`bebePoulpette — ${pet.stage} — ${emotion}`}
      role="button"
      tabIndex={0}
      onClick={(e) => spawnHeart(e.clientX, e.clientY)}
      onTouchStart={(e) => { const t = e.touches[0]; if (t) spawnHeart(t.clientX, t.clientY); }}
    >
      {pet.stage === 'egg' ? <EggSvg /> : <OctopusSvg emotion={emotion} stage={pet.stage} tier={tier} />}
      {particles.map((p) => (
        <span
          key={p.id}
          className={heartStyles.heart}
          style={{ left: `${p.x}%`, top: `${p.y}%`, '--rotate': `${p.rotate}deg` } as React.CSSProperties}
          aria-hidden="true"
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}

export const Poulpette = memo(PoulpetteBase);
