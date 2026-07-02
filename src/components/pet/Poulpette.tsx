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

  const poopCount = pet.dirt >= 90 ? 3 : pet.dirt >= 60 ? 2 : pet.dirt >= 30 ? 1 : 0;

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
      {poopCount > 0 && (
        <div className={styles.poopLayer} aria-hidden="true">
          {poopCount >= 1 && <span className={styles.poop} style={{ left: '8%',  animationDelay: '0s'    }}>💩</span>}
          {poopCount >= 2 && <span className={styles.poop} style={{ right: '6%', animationDelay: '1.5s'  }}>💩</span>}
          {poopCount >= 3 && <span className={styles.poop} style={{ left: '38%', animationDelay: '0.8s'  }}>💩</span>}
        </div>
      )}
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
