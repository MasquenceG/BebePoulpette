import { memo, useEffect, useRef, useState } from 'react';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import { useGameDispatch, useGameState } from '@/hooks/useGame';
import { useUiEventSubscriber } from '@/game/state/uiEvents';
import { playEatingSound } from '@/game/audio/eatingSound';
import type { PetState } from '@/game/types';
import { EggSvg } from './svg/EggSvg';
import { OctopusSvg } from './svg/OctopusSvg';
import styles from './Poulpette.module.scss';
import heartStyles from './HeartBurst.module.scss';

const HEART_EMOJIS = ['❤️', '🧡', '💛', '💚', '💙', '💜', '🩷', '🩵', '🤍', '💕', '💗', '💓', '💞', '💝', '😘', '🥰', '😍', '💋'];

// Plats préparés salés — chatChoux les adore tous ! (jamais de cru, jamais de sucré)
const MEAL_EMOJIS = ['🍲', '🍝', '🍜', '🍛', '🍣', '🍱', '🥘', '🍕', '🌮', '🌯', '🥙', '🥗', '🍔', '🌭', '🥟', '🍤', '🧆', '🫕', '🍚', '🥪', '🍟'];

function randomMeal() {
  return MEAL_EMOJIS[Math.floor(Math.random() * MEAL_EMOJIS.length)]!;
}

// 7 positions fixes pour les cacas — bords et coins, jamais au centre (pieuvre).
const POOP_SLOTS: React.CSSProperties[] = [
  { left: '4%',  bottom: '6%'  },
  { right: '4%', bottom: '8%'  },
  { left: '6%',  bottom: '35%' },
  { right: '5%', bottom: '30%' },
  { left: '12%', top: '10%'    },
  { right: '10%',top: '12%'    },
  { left: '42%', bottom: '4%'  },
];

interface Particle { id: number; emoji: string; x: number; y: number; rotate: number }
let _id = 0;

interface PoulpetteProps {
  pet: PetState;
  size?: number;
}

type FeedAnim = { id: number; emoji: string } | null;

// Cœurs fixes qui éclatent autour de la pieuvre pendant le câlin
const CUDDLE_HEART_POSITIONS = [
  { x: 15, y: 20 }, { x: 80, y: 10 }, { x: 50, y: 5  },
  { x: 5,  y: 55 }, { x: 90, y: 40 }, { x: 70, y: 70 },
  { x: 20, y: 80 }, { x: 60, y: 85 },
];

function PoulpetteBase({ pet, size = 180 }: PoulpetteProps) {
  const emotion = deriveEmotion(pet);
  const tier = getEvolutionTier(pet.evolutionScore);
  const { equippedHat, equippedColor } = useGameState();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const petRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [feedAnim, setFeedAnim] = useState<FeedAnim>(null);
  const [eating, setEating] = useState(false);
  const [cuddling, setCuddling] = useState(false);
  const dispatch = useGameDispatch();
  const subscribe = useUiEventSubscriber();

  useEffect(() => {
    return subscribe((event) => {
      if (event === 'feed-meal' || event === 'feed-treat') {
        const emoji = event === 'feed-meal' ? randomMeal() : '🍬';
        const id = _id++;
        setFeedAnim({ id, emoji });
        playEatingSound();
        setTimeout(() => { setFeedAnim(null); setEating(true); }, 600);
        setTimeout(() => setEating(false), 1100);
      }
      if (event === 'cuddle') {
        setCuddling(true);
        setTimeout(() => setCuddling(false), 1200);
      }
    });
  }, [subscribe]);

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

  function handlePoopClick(e: React.MouseEvent | React.TouchEvent, slot: number) {
    e.stopPropagation();
    dispatch({ type: 'CLEAN_ONE', slot });
  }

  // Drag-and-drop médicament → pieuvre (HTML5 DnD + fallback touch)
  function handleMedDragStart(e: React.DragEvent) {
    e.dataTransfer.setData('text/plain', 'medicine');
    e.dataTransfer.effectAllowed = 'move';
  }

  function handlePetDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOver(true);
  }

  function handlePetDragLeave() { setDragOver(false); }

  function handlePetDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.getData('text/plain') === 'medicine') {
      dispatch({ type: 'HEAL' });
    }
  }

  // Touch DnD pour mobile : on track le doigt et on vérifie si il finit sur la pieuvre
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);

  function handleMedTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    if (t) touchStartPos.current = { x: t.clientX, y: t.clientY };
  }

  function handleMedTouchEnd(e: React.TouchEvent) {
    const t = e.changedTouches[0];
    if (!t || !petRef.current) return;
    const petRect = petRef.current.getBoundingClientRect();
    const inPet =
      t.clientX >= petRect.left && t.clientX <= petRect.right &&
      t.clientY >= petRect.top  && t.clientY <= petRect.bottom;
    if (inPet) dispatch({ type: 'HEAL' });
    touchStartPos.current = null;
  }


  return (
    <div
      ref={wrapperRef}
      className={styles.wrapper}
      style={{ width: size, height: size }}
      aria-label={`bebePoulpette — ${pet.stage} — ${emotion}`}
    >
      {/* Nourriture animée */}
      {feedAnim && (
        <span key={feedAnim.id} className={styles.foodAnim} aria-hidden="true">
          {feedAnim.emoji}
        </span>
      )}

      {/* Bebepoulpette — drop target pour le médicament */}
      <div
        ref={petRef}
        className={`${styles.petArea} ${eating ? styles.eating : cuddling ? styles.cuddling : styles[`anim-${emotion}`] ?? ''} ${dragOver ? styles.dragOver : ''}`}
        role="button"
        tabIndex={0}
        onClick={(e) => { spawnHeart(e.clientX, e.clientY); if (pet.stage === 'egg') dispatch({ type: 'CUDDLE' }); }}
        onTouchStart={(e) => { const t = e.touches[0]; if (t) { spawnHeart(t.clientX, t.clientY); if (pet.stage === 'egg') dispatch({ type: 'CUDDLE' }); } }}
        onDragOver={handlePetDragOver}
        onDragLeave={handlePetDragLeave}
        onDrop={handlePetDrop}
      >
        {pet.stage === 'egg'
          ? <EggSvg />
          : <OctopusSvg emotion={emotion} stage={pet.stage} tier={tier} eating={eating} cuddling={cuddling} equippedHat={equippedHat} equippedColor={equippedColor} />}
      </div>

      {/* Cœurs câlin */}
      {cuddling && CUDDLE_HEART_POSITIONS.map((pos, i) => (
        <span
          key={i}
          className={styles.cuddleHeart}
          style={{ left: `${pos.x}%`, top: `${pos.y}%`, animationDelay: `${i * 0.08}s` }}
          aria-hidden="true"
        >
          {['❤️','💕','💗','💖','💝','🩷'][i % 6]}
        </span>
      ))}

      {/* Cacas cliquables — un par slot occupé */}
      {pet.poops.map((slot) => (
        <button
          key={slot}
          className={styles.poop}
          style={{ ...POOP_SLOTS[slot], animationDelay: `${slot * 0.3}s` }}
          onClick={(e) => handlePoopClick(e, slot)}
          onTouchEnd={(e) => handlePoopClick(e, slot)}
          aria-label="Nettoyer"
        >
          💩
        </button>
      ))}

      {/* Médicament draggable */}
      {pet.sickness && (
        <div
          className={styles.medicine}
          draggable
          onDragStart={handleMedDragStart}
          onTouchStart={handleMedTouchStart}
          onTouchEnd={handleMedTouchEnd}
          aria-label={`Médicament (${pet.sickness.dosesGiven}/${pet.sickness.dosesRequired})`}
          title="Glisse sur bébé Poulpette pour soigner"
        >
          💊
          <span className={styles.medicineDoses}>
            {pet.sickness.dosesGiven}/{pet.sickness.dosesRequired}
          </span>
        </div>
      )}

      {/* Particules cœur */}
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
