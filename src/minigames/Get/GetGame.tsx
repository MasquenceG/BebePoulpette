import { useEffect, useRef, useState } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './GetGame.module.scss';

// ── Constantes ──────────────────────────────────────────────────────────────

const COLS = 3;
const MAX_SCORE = 20;           // notes à attraper pour finir
const BASE_INTERVAL_MS = 1100;  // vitesse initiale de chute
const MIN_INTERVAL_MS  = 420;   // vitesse max
const SPEED_STEP       = 40;    // accélération tous les 3 points

type ItemKind = 'note' | 'poop';

interface FallingItem {
  id: number;
  col: number;
  kind: ItemKind;
  // position 0-3 : 0=en haut, 3=zone attrape
  row: number;
}

let _uid = 0;

// ── Composant ────────────────────────────────────────────────────────────────

type Phase = 'playing' | 'caught_note' | 'caught_poop' | 'missed' | 'win';

export function GetGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [playerCol, setPlayerCol]   = useState(1);
  const [items, setItems]           = useState<FallingItem[]>([]);
  const [score, setScore]           = useState(0);
  const [phase, setPhase]           = useState<Phase>('playing');
  const [flash, setFlash]           = useState<'good' | 'bad' | null>(null);

  // Refs pour accéder aux valeurs courantes depuis les closures des timers
  const playerColRef = useRef(playerCol);
  const scoreRef     = useRef(score);
  const phaseRef     = useRef(phase);
  playerColRef.current = playerCol;
  scoreRef.current     = score;
  phaseRef.current     = phase;

  const intervalMs = Math.max(
    MIN_INTERVAL_MS,
    BASE_INTERVAL_MS - Math.floor(score / 3) * SPEED_STEP,
  );

  // ── Tick : fait tomber les items d'une rangée ──────────────────────────────

  useEffect(() => {
    if (phase !== 'playing') return;

    const tick = setInterval(() => {
      setItems((prev) => {
        const moved = prev.map((item) => ({ ...item, row: item.row + 1 }));

        // Items arrivés à la zone de capture (row === 3)
        const arrived  = moved.filter((i) => i.row >= 3);
        const still    = moved.filter((i) => i.row < 3);
        const col      = playerColRef.current;

        for (const item of arrived) {
          if (item.col === col) {
            if (item.kind === 'poop') {
              // Attrape une poop → game over
              setPhase('caught_poop');
              setFlash('bad');
              setTimeout(() => setFlash(null), 500);
              onPetReact?.('sad');
              clearInterval(tick);
              setTimeout(() => onComplete({ score: scoreRef.current, maxScore: MAX_SCORE }), 900);
              return [];
            } else {
              // Note attrapée
              const newScore = scoreRef.current + 1;
              scoreRef.current = newScore;
              setScore(newScore);
              setFlash('good');
              setTimeout(() => setFlash(null), 200);
              onPetReact?.('happy');
              if (newScore >= MAX_SCORE) {
                setPhase('win');
                clearInterval(tick);
                onPetReact?.('love');
                setTimeout(() => onComplete({ score: newScore, maxScore: MAX_SCORE }), 900);
                return still;
              }
            }
          } else if (item.kind === 'note') {
            // Note manquée → game over
            setPhase('missed');
            setFlash('bad');
            setTimeout(() => setFlash(null), 500);
            onPetReact?.('sad');
            clearInterval(tick);
            setTimeout(() => onComplete({ score: scoreRef.current, maxScore: MAX_SCORE }), 900);
            return [];
          }
          // Poop manquée = pas de pénalité, elle disparaît simplement
        }

        return still;
      });
    }, intervalMs);

    return () => clearInterval(tick);
  }, [phase, intervalMs, onComplete, onPetReact]);

  // ── Spawn : fait apparaître un nouvel item en haut ─────────────────────────

  useEffect(() => {
    if (phase !== 'playing') return;

    const spawnInterval = intervalMs * 1.4;

    const spawn = setInterval(() => {
      const col  = Math.floor(Math.random() * COLS);
      // Poop ~20% du temps, jamais en dessous de 2 notes scorées
      const kind: ItemKind = scoreRef.current >= 2 && Math.random() < 0.20 ? 'poop' : 'note';
      setItems((prev) => {
        // Pas de doublon dans la même colonne
        if (prev.some((i) => i.col === col && i.row <= 0)) return prev;
        return [...prev, { id: _uid++, col, kind, row: 0 }];
      });
    }, spawnInterval);

    return () => clearInterval(spawn);
  }, [phase, intervalMs]);

  // ── Contrôles clavier ─────────────────────────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (phase !== 'playing') return;
      if (e.key === 'ArrowLeft')  setPlayerCol((c) => Math.max(0, c - 1));
      if (e.key === 'ArrowRight') setPlayerCol((c) => Math.min(COLS - 1, c + 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  // ── Rendu ─────────────────────────────────────────────────────────────────

  const over = phase !== 'playing';
  const won  = phase === 'win';

  return (
    <div className={styles.game}>
      <p className={styles.score}>
        🎵 {score} / {MAX_SCORE}
      </p>

      {/* Terrain de jeu : 4 rangées × 3 colonnes */}
      <div className={`${styles.field} ${flash === 'good' ? styles.flashGood : flash === 'bad' ? styles.flashBad : ''}`}>
        {Array.from({ length: 4 }, (_, row) =>
          Array.from({ length: COLS }, (_, col) => {
            const item = items.find((i) => i.col === col && i.row === row);
            const isCapture = row === 3;
            const isPlayer  = isCapture && col === playerCol;
            return (
              <div
                key={`${row}-${col}`}
                className={`${styles.cell} ${isCapture ? styles.captureRow : ''} ${isPlayer ? styles.playerCell : ''}`}
              >
                {item && !isCapture && (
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

      {/* Message de fin */}
      {over && (
        <p className={`${styles.msg} ${won ? styles.win : styles.lose}`}>
          {won
            ? '🎉 Parfait !'
            : phase === 'caught_poop'
              ? '💩 Aïe !'
              : '🎵 Raté !'}
        </p>
      )}

      {/* Boutons de déplacement (mobile) */}
      {!over && (
        <div className={styles.controls}>
          <button
            className={styles.moveBtn}
            onPointerDown={() => setPlayerCol((c) => Math.max(0, c - 1))}
            aria-label="Gauche"
          >
            ◀
          </button>
          <button
            className={styles.moveBtn}
            onPointerDown={() => setPlayerCol((c) => Math.min(COLS - 1, c + 1))}
            aria-label="Droite"
          >
            ▶
          </button>
        </div>
      )}

      <button className={styles.cancel} onClick={onCancel}>Abandonner</button>
    </div>
  );
}
