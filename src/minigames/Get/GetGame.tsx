import { useEffect, useRef, useState } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './GetGame.module.scss';

// ── Constantes ───────────────────────────────────────────────────────────────

const COLS        = 3;
const MAX_SCORE   = 20;
const ROWS        = 4;      // rangées visibles (0 = haut, ROWS-1 = zone capture)
const BASE_FALL_MS = 1100;  // temps pour descendre d'une rangée au départ
const MIN_FALL_MS  = 380;   // vitesse max
const SPEED_STEP   = 45;    // réduction par tranche de 3 notes

type ItemKind = 'note' | 'poop';

interface FallingItem {
  id: number;
  col: number;
  kind: ItemKind;
  spawnedAt: number;   // timestamp rAF quand l'item est apparu
}

let _uid = 0;

type Phase = 'playing' | 'caught_poop' | 'missed' | 'win';

// ── Composant ────────────────────────────────────────────────────────────────

export function GetGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [playerCol, setPlayerCol] = useState(1);
  const [items, setItems]         = useState<FallingItem[]>([]);
  const [score, setScore]         = useState(0);
  const [phase, setPhase]         = useState<Phase>('playing');
  const [flash, setFlash]         = useState<'good' | 'bad' | null>(null);
  const [positions, setPositions] = useState<Record<number, number>>({});

  const playerColRef  = useRef(1);
  const scoreRef      = useRef(0);
  const itemsRef      = useRef<FallingItem[]>([]);
  const lastSpawnRef  = useRef<number | null>(null);
  const rafRef        = useRef<number | null>(null);
  const doneRef       = useRef(false);

  playerColRef.current = playerCol;

  function fallMs(currentScore: number) {
    return Math.max(MIN_FALL_MS, BASE_FALL_MS - Math.floor(currentScore / 3) * SPEED_STEP);
  }

  // ── Boucle principale rAF ────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'playing') return;
    doneRef.current = false;

    function loop(now: number) {
      if (doneRef.current) return;

      const score    = scoreRef.current;
      const fall     = fallMs(score);
      const spawnGap = fall * 1.5;

      // Spawn
      if (lastSpawnRef.current === null || now - lastSpawnRef.current >= spawnGap) {
        lastSpawnRef.current = now;
        const col  = Math.floor(Math.random() * COLS);
        const kind: ItemKind = score >= 2 && Math.random() < 0.20 ? 'poop' : 'note';
        const recent = itemsRef.current.some(
          (i) => i.col === col && now - i.spawnedAt < fall * 0.4,
        );
        if (!recent) {
          const newItem: FallingItem = { id: _uid++, col, kind, spawnedAt: now };
          itemsRef.current = [...itemsRef.current, newItem];
          setItems([...itemsRef.current]);
        }
      }

      // Positions + détection
      const newPositions: Record<number, number> = {};
      const toRemove: number[] = [];
      let gameOver: 'caught_poop' | 'missed' | null = null;

      for (const item of itemsRef.current) {
        const elapsed = now - item.spawnedAt;
        const row = elapsed / fall;

        if (row >= ROWS - 1) {
          toRemove.push(item.id);
          if (item.col === playerColRef.current) {
            if (item.kind === 'poop') {
              gameOver = 'caught_poop';
            } else {
              const newScore = scoreRef.current + 1;
              scoreRef.current = newScore;
              setScore(newScore);
              setFlash('good');
              setTimeout(() => setFlash(null), 180);
              onPetReact?.('happy');
              if (newScore >= MAX_SCORE) {
                doneRef.current = true;
                setPhase('win');
                onPetReact?.('love');
                setTimeout(() => onComplete({ score: newScore, maxScore: MAX_SCORE }), 900);
              }
            }
          } else if (item.kind === 'note') {
            gameOver = 'missed';
          }
        } else {
          newPositions[item.id] = row;
        }
      }

      if (toRemove.length > 0) {
        itemsRef.current = itemsRef.current.filter((i) => !toRemove.includes(i.id));
        setItems([...itemsRef.current]);
      }

      setPositions(newPositions);

      if (gameOver && !doneRef.current) {
        doneRef.current = true;
        setPhase(gameOver);
        setFlash('bad');
        setTimeout(() => setFlash(null), 500);
        onPetReact?.('sad');
        setTimeout(() => onComplete({ score: scoreRef.current, maxScore: MAX_SCORE }), 900);
        return;
      }

      if (!doneRef.current) {
        rafRef.current = requestAnimationFrame(loop);
      }
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      doneRef.current = true;
    };
  }, [phase, onComplete, onPetReact]);

  // ── Contrôles clavier ────────────────────────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (doneRef.current) return;
      if (e.key === 'ArrowLeft')  setPlayerCol((c) => Math.max(0, c - 1));
      if (e.key === 'ArrowRight') setPlayerCol((c) => Math.min(COLS - 1, c + 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ── Rendu ────────────────────────────────────────────────────────────────

  const over = phase !== 'playing';
  const won  = phase === 'win';

  function rowIndex(pos: number) {
    return Math.min(Math.floor(pos), ROWS - 2);
  }

  return (
    <div className={styles.game}>
      <p className={styles.score}>🎵 {score} / {MAX_SCORE}</p>

      <div className={`${styles.field} ${flash === 'good' ? styles.flashGood : flash === 'bad' ? styles.flashBad : ''}`}>
        {Array.from({ length: ROWS }, (_, row) =>
          Array.from({ length: COLS }, (_, col) => {
            const isCapture = row === ROWS - 1;
            const isPlayer  = isCapture && col === playerCol;
            const item = isCapture ? undefined : items.find((i) => {
              const pos = positions[i.id];
              return pos !== undefined && i.col === col && rowIndex(pos) === row;
            });
            return (
              <div
                key={`${row}-${col}`}
                className={`${styles.cell} ${isCapture ? styles.captureRow : ''} ${isPlayer ? styles.playerCell : ''}`}
              >
                {item && (
                  <span className={item.kind === 'poop' ? styles.poop : styles.note}>
                    {item.kind === 'poop' ? '💩' : '🎵'}
                  </span>
                )}
                {isPlayer && <span className={styles.basket}>🪣</span>}
              </div>
            );
          })
        )}
      </div>

      {over && (
        <p className={`${styles.msg} ${won ? styles.win : styles.lose}`}>
          {won ? '🎉 Parfait !' : phase === 'caught_poop' ? '💩 Aïe !' : '🎵 Raté !'}
        </p>
      )}

      {!over && (
        <div className={styles.controls}>
          <button className={styles.moveBtn} onPointerDown={() => setPlayerCol((c) => Math.max(0, c - 1))} aria-label="Gauche">◀</button>
          <button className={styles.moveBtn} onPointerDown={() => setPlayerCol((c) => Math.min(COLS - 1, c + 1))} aria-label="Droite">▶</button>
        </div>
      )}

      <button className={styles.cancel} onClick={onCancel}>Abandonner</button>
    </div>
  );
}
