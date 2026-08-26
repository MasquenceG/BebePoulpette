import { useCallback, useEffect, useState } from 'react';
import type { MinigameProps } from '@/minigames/types';
import styles from './MemoryMatchGame.module.scss';

// 6 paires d'émotions/objets liés à la pieuvre.
const SYMBOLS = ['🐙', '❤️', '🍬', '🌊', '⭐', '💤'];

interface Card { id: number; symbol: string; flipped: boolean; matched: boolean }

function buildDeck(): Card[] {
  const pairs = [...SYMBOLS, ...SYMBOLS];
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j] as string, pairs[i] as string];
  }
  return pairs.map((symbol, id) => ({ id, symbol, flipped: false, matched: false }));
}

export function MemoryMatchGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [cards, setCards] = useState<Card[]>(buildDeck);
  const [selected, setSelected] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [pairs, setPairs] = useState(0);

  const MAX_PAIRS = SYMBOLS.length;

  const checkComplete = useCallback((matchedPairs: number) => {
    if (matchedPairs >= MAX_PAIRS) {
      onPetReact?.('love');
      setTimeout(() => onComplete({ score: matchedPairs, maxScore: MAX_PAIRS }), 600);
    }
  }, [MAX_PAIRS, onComplete, onPetReact]);

  useEffect(() => {
    if (selected.length !== 2) return;
    const [a, b] = selected;

    setLocked(true);

    const cardA = cards.find((c) => c.id === a);
    const cardB = cards.find((c) => c.id === b);
    const isMatch = !!cardA && !!cardB && cardA.symbol === cardB.symbol;

    if (isMatch) {
      setCards((cs) => cs.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)));
      const newPairs = pairs + 1;
      setPairs(newPairs);
      setSelected([]);
      setLocked(false);
      onPetReact?.('happy');
      checkComplete(newPairs);
      return;
    }

    onPetReact?.('sad');
    const timer = setTimeout(() => {
      setCards((cs) => cs.map((c) => (c.id === a || c.id === b ? { ...c, flipped: false } : c)));
      setSelected([]);
      setLocked(false);
    }, 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  function flip(id: number) {
    if (locked) return;
    const card = cards[id];
    if (!card || card.flipped || card.matched || selected.length >= 2) return;
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, flipped: true } : c)));
    setSelected((s) => [...s, id]);
  }

  return (
    <div className={styles.game}>
      <p className={styles.score}>Paires : {pairs}/{MAX_PAIRS}</p>

      <div className={styles.grid} data-testid="memory-grid">
        {cards.map((card) => (
          <button
            key={card.id}
            data-testid="memory-card"
            data-state={card.matched ? 'matched' : card.flipped ? 'flipped' : 'hidden'}
            className={`${styles.card} ${card.flipped || card.matched ? styles.revealed : ''} ${card.matched ? styles.matched : ''}`}
            onClick={() => flip(card.id)}
            disabled={card.matched || locked}
            aria-label={card.flipped || card.matched ? card.symbol : 'Carte cachée'}
          >
            <span className={styles.face}>
              {card.flipped || card.matched ? card.symbol : '🫧'}
            </span>
          </button>
        ))}
      </div>

      <button className={styles.cancel} onClick={onCancel}>Abandonner</button>
    </div>
  );
}
