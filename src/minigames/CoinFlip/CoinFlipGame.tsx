import { useState } from 'react';
import type { MinigameProps } from '@/minigames/types';
import styles from './CoinFlipGame.module.scss';

type Choice = 'heads' | 'tails';
type Phase = 'pick' | 'flipping' | 'result';

const ROUNDS = 3;

export function CoinFlipGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [round, setRound] = useState(1);
  const [wins, setWins] = useState(0);
  const [phase, setPhase] = useState<Phase>('pick');
  const [result, setResult] = useState<Choice | null>(null);
  const [choice, setChoice] = useState<Choice | null>(null);

  function flip(picked: Choice) {
    setChoice(picked);
    setPhase('flipping');
    onPetReact?.('neutral');

    setTimeout(() => {
      const outcome: Choice = Math.random() < 0.5 ? 'heads' : 'tails';
      const won = picked === outcome;
      setResult(outcome);
      setPhase('result');
      const newWins = wins + (won ? 1 : 0);
      setWins(newWins);
      onPetReact?.(won ? 'happy' : 'sad');

      if (round >= ROUNDS) {
        setTimeout(() => onComplete({ score: newWins, maxScore: ROUNDS }), 1200);
      }
    }, 900);
  }

  function next() {
    setRound((r) => r + 1);
    setPhase('pick');
    setResult(null);
    setChoice(null);
  }

  const isWin = result !== null && choice === result;

  return (
    <div className={styles.game}>
      <p className={styles.round}>
        Round {round}/{ROUNDS} · {wins} victoire{wins !== 1 ? 's' : ''}
      </p>

      <div className={`${styles.coin} ${phase === 'flipping' ? styles.spinning : ''}`}>
        {phase === 'result' ? (result === 'heads' ? '⭕' : '✖️') : '🪙'}
      </div>

      {phase === 'pick' && (
        <div className={styles.choices}>
          <button className={styles.choiceBtn} onClick={() => flip('heads')}>⭕ Pile</button>
          <button className={styles.choiceBtn} onClick={() => flip('tails')}>✖️ Face</button>
        </div>
      )}

      {phase === 'flipping' && <p className={styles.msg}>La pièce tourne…</p>}

      {phase === 'result' && round < ROUNDS && (
        <div className={styles.resultBlock}>
          <p className={`${styles.msg} ${isWin ? styles.win : styles.lose}`}>
            {isWin ? '🎉 Gagné !' : '😅 Raté !'}
          </p>
          <button className={styles.nextBtn} onClick={next}>Suite →</button>
        </div>
      )}

      <button className={styles.cancel} onClick={onCancel}>Abandonner</button>
    </div>
  );
}
