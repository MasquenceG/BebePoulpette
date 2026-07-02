import { useEffect, useRef, useState } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './HeadingGame.module.scss';

const MAX_SCORE    = 20;
const COLS         = 3;
const BASE_FALL_MS = 1200;
const MIN_FALL_MS  = 500;
const SPEED_STEP   = 50;
const JUMP_WINDOW  = 350;

type Phase = 'playing' | 'missed' | 'win';

export function HeadingGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [playerCol, setPlayerCol] = useState(1);
  const [score,     setScore]     = useState(0);
  const [phase,     setPhase]     = useState<Phase>('playing');
  const [jumping,   setJumping]   = useState(false);
  const [flash,     setFlash]     = useState<'good' | 'bad' | null>(null);
  // ballCol en ref uniquement — le positionnement horizontal est aussi écrit via DOM
  const ballColDisplayRef = useRef(1);

  // DOM ref — toute la position du ballon est écrite directement, jamais via state
  const ballRef       = useRef<HTMLDivElement>(null);

  const playerColRef  = useRef(1);
  const scoreRef      = useRef(0);
  const jumpRef       = useRef(false);
  const jumpTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef        = useRef<number | null>(null);
  const doneRef       = useRef(false);
  const ballStartRef  = useRef<number>(0);
  const ballColRef    = useRef(1);
  const ballYRef      = useRef(0);

  function fallMs(s: number) {
    return Math.max(MIN_FALL_MS, BASE_FALL_MS - Math.floor(s / 4) * SPEED_STEP);
  }

  function spawnBall(now: number) {
    const col = Math.floor(Math.random() * COLS);
    ballColRef.current       = col;
    ballColDisplayRef.current = col;
    ballStartRef.current     = now;
    ballYRef.current         = 0;
    if (ballRef.current) {
      const leftPct = (col / COLS) * 100 + 100 / COLS / 2;
      ballRef.current.style.left = `${leftPct}%`;
      ballRef.current.style.top  = '0%';
    }
  }

  useEffect(() => {
    if (phase !== 'playing') return;
    doneRef.current = false;
    ballStartRef.current = performance.now();
    ballYRef.current = 0;
    // Position initiale du ballon (col 1 = centre)
    if (ballRef.current) {
      const leftPct = (ballColRef.current / COLS) * 100 + 100 / COLS / 2;
      ballRef.current.style.left = `${leftPct}%`;
      ballRef.current.style.top  = '0%';
    }

    function loop(now: number) {
      if (doneRef.current) return;

      const fall    = fallMs(scoreRef.current);
      const elapsed = now - ballStartRef.current;
      const y       = Math.min(elapsed / fall, 1);
      ballYRef.current = y;

      // Mise à jour DOM directe — zéro re-render React
      if (ballRef.current) {
        ballRef.current.style.top = `${Math.min(y * 85, 85)}%`;
      }

      const inZone = y >= 0.72 && y < 0.95;

      if (jumpRef.current && inZone && playerColRef.current === ballColRef.current) {
        jumpRef.current = false;
        if (jumpTimerRef.current !== null) { clearTimeout(jumpTimerRef.current); jumpTimerRef.current = null; }
        setJumping(false);

        const newScore = scoreRef.current + 1;
        scoreRef.current = newScore;
        setScore(newScore);
        setFlash('good');
        onPetReact?.('happy');
        setTimeout(() => setFlash(null), 200);

        if (newScore >= MAX_SCORE) {
          doneRef.current = true;
          setPhase('win');
          onPetReact?.('love');
          setTimeout(() => onComplete({ score: newScore, maxScore: MAX_SCORE }), 900);
          return;
        }
        spawnBall(now);
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      if (y >= 1) {
        doneRef.current = true;
        setPhase('missed');
        setFlash('bad');
        setTimeout(() => setFlash(null), 500);
        onPetReact?.('sad');
        setTimeout(() => onComplete({ score: scoreRef.current, maxScore: MAX_SCORE }), 900);
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      doneRef.current = true;
    };
  }, [phase, onComplete, onPetReact]);

  function doJump() {
    if (phase !== 'playing' || jumpRef.current) return;
    jumpRef.current = true;
    setJumping(true);
    if (jumpTimerRef.current !== null) clearTimeout(jumpTimerRef.current);
    jumpTimerRef.current = setTimeout(() => {
      jumpRef.current = false;
      setJumping(false);
      jumpTimerRef.current = null;
    }, JUMP_WINDOW);
  }

  function moveLeft()  { setPlayerCol((c) => { const n = Math.max(0, c - 1);        playerColRef.current = n; return n; }); }
  function moveRight() { setPlayerCol((c) => { const n = Math.min(COLS - 1, c + 1); playerColRef.current = n; return n; }); }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft')              { e.preventDefault(); moveLeft();  }
      if (e.key === 'ArrowRight')             { e.preventDefault(); moveRight(); }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); doJump();   }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const over = phase !== 'playing';
  const won  = phase === 'win';

  return (
    <div className={styles.game}>
      <p className={styles.score}>⚽ {score} / {MAX_SCORE}</p>

      <div className={`${styles.field} ${flash === 'good' ? styles.flashGood : flash === 'bad' ? styles.flashBad : ''}`}>
        {!over && (
          <div
            ref={ballRef}
            className={styles.ball}
          >
            ⚽
          </div>
        )}
        <div className={styles.playerRow}>
          {Array.from({ length: COLS }, (_, col) => (
            <div key={col} className={styles.playerCell}>
              {col === playerCol && (
                <span className={`${styles.player} ${jumping ? styles.jumping : ''}`}>🐙</span>
              )}
            </div>
          ))}
        </div>
        <div className={styles.strikeZone} />
      </div>

      {over && (
        <p className={`${styles.msg} ${won ? styles.win : styles.lose}`}>
          {won ? '🏆 Parfait !' : '💥 Raté !'}
        </p>
      )}

      {!over && (
        <div className={styles.controls}>
          <button className={styles.moveBtn} onPointerDown={moveLeft}>◀</button>
          <button className={styles.jumpBtn} onPointerDown={doJump}>⚽ Tête !</button>
          <button className={styles.moveBtn} onPointerDown={moveRight}>▶</button>
        </div>
      )}

      <button className={styles.cancel} onClick={onCancel}>Abandonner</button>
    </div>
  );
}
