import { useState } from 'react';
import { useGameDispatch, useGameState } from '@/hooks/useGame';
import { MINIGAMES } from '@/minigames/registry';
import type { MinigameDefinition } from '@/minigames/types';
import type { MinigameResult, MinigameProps } from '@/game/types';
import { OctopusSvg } from '@/components/pet/svg/OctopusSvg';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import styles from './GamesPage.module.scss';

// ── Tête réactive de bebePoulpette dans le coin du jeu ─────────────────────

type PetEmotion = 'happy' | 'sad' | 'love' | 'neutral' | 'hungry';

interface PetAvatarProps {
  overrideEmotion: PetEmotion | null;
}

function PetAvatar({ overrideEmotion }: PetAvatarProps) {
  const { pet } = useGameState();
  const baseEmotion = deriveEmotion(pet);
  const tier = getEvolutionTier(pet.evolutionScore);
  const emotion = overrideEmotion ?? baseEmotion;

  if (pet.stage === 'egg') return null;

  return (
    <div className={styles.petAvatar}>
      <OctopusSvg emotion={emotion} stage={pet.stage} tier={tier} />
    </div>
  );
}

// ── Barre de bonheur ──────────────────────────────────────────────────────

function HappinessBar() {
  const { pet } = useGameState();
  const value = Math.round(pet.stats.happiness);
  const filled = Math.round(value / 10);

  return (
    <div className={styles.happinessBar}>
      <span className={styles.happinessLabel}>😊</span>
      <div className={styles.happinessDots}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={i < filled ? styles.dotFull : styles.dotEmpty}>♥</span>
        ))}
      </div>
      <span className={styles.happinessValue}>{value}</span>
    </div>
  );
}

// ── Wrapper plein écran pour un mini-jeu ───────────────────────────────────

interface GameScreenProps {
  game: MinigameDefinition;
  onDone: () => void;
}

function ActiveGame({ game, onDone }: GameScreenProps) {
  const dispatch = useGameDispatch();
  const [petEmotion, setPetEmotion] = useState<PetEmotion | null>(null);

  function handleReact(emotion: PetEmotion) {
    setPetEmotion(emotion);
    setTimeout(() => setPetEmotion(null), 1800);
  }

  function handleComplete(result: MinigameResult) {
    const reward = game.computeReward(result);
    dispatch({ type: 'MINIGAME_REWARD', reward });
    const won = result.score >= result.maxScore * 0.6;
    handleReact(won ? 'love' : 'neutral');
    setTimeout(onDone, 1200);
  }

  const GameComponent = game.Component as React.ComponentType<MinigameProps>;

  return (
    <div className={styles.activeGame}>
      <div className={styles.gameHeader}>
        <button className={styles.backBtn} onClick={onDone} aria-label="Retour">
          ← Retour
        </button>
        <span className={styles.gameTitle}>{game.icon} {game.name}</span>
        <PetAvatar overrideEmotion={petEmotion} />
      </div>

      <div className={styles.gameBody}>
        <GameComponent
          onComplete={handleComplete}
          onCancel={onDone}
          onPetReact={handleReact}
        />
      </div>
    </div>
  );
}

// ── Page liste des jeux ────────────────────────────────────────────────────

interface GamesPageProps {
  onBack: () => void;
}

export function GamesPage({ onBack }: GamesPageProps) {
  const [active, setActive] = useState<MinigameDefinition | null>(null);

  if (active) {
    return <ActiveGame game={active} onDone={() => setActive(null)} />;
  }

  return (
    <div className={styles.listPage}>
      <div className={styles.listHeader}>
        <button className={styles.backBtn} onClick={onBack} aria-label="Retour">
          ← Retour
        </button>
        <h1 className={styles.listTitle}>🎮 Mini-jeux</h1>
      </div>

      <div className={styles.happinessSection}>
        <p className={styles.happinessHint}>Jouer rend bébé poulpette heureuse !</p>
        <HappinessBar />
      </div>

      <ul className={styles.list}>
        {MINIGAMES.map((g) => (
          <li key={g.id}>
            <button className={styles.gameCard} onClick={() => setActive(g)}>
              <span className={styles.gameIcon}>{g.icon}</span>
              <div className={styles.gameInfo}>
                <span className={styles.gameName}>{g.name}</span>
              </div>
              <span className={styles.gameArrow}>›</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
