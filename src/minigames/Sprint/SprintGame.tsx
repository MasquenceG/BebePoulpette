import { useEffect, useRef, useState } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './SprintGame.module.scss';

const ROUNDS_TO_WIN = 3;
const MAX_ROUNDS    = 5;
const CPU_SPEED     = 0.38;
const PLAYER_GAIN   = 3.8;

type Phase = 'countdown' | 'racing' | 'round_won' | 'round_lost' | 'match_won' | 'match_lost';

export function SprintGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [playerPct,  setPlayerPct]  = useState(0);
  const [cpuPct,     setCpuPct]     = useState(0);
  const [playerWins, setPlayerWins] = useState(0);
  const [cpuWins,    setCpuWins]    = useState(0);
  const [round,      setRound]      = useState(1);
  const [phase,      setPhase]      = useState<Phase>('countdown');
  const [countdown,  setCountdown]  = useState(3);

  const playerPctRef  = useRef(0);
  const cpuPctRef     = useRef(0);
  const phaseRef      = useRef<Phase>('countdown');
  const rafRef        = useRef<number | null>(null);
  const doneRef       = useRef(false);
  const playerWinsRef = useRef(0);
  const cpuWinsRef    = useRef(0);
  const roundRef      = useRef(1);

  phaseRef.current      = phase;
  playerWinsRef.current = playerWins;
  cpuWinsRef.current    = cpuWins;
  roundRef.current      = round;

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) { setPhase('racing'); return; }
    const t = setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  useEffect(() => {
    if (phase !== 'racing') return;
    doneRef.current = false;
    playerPctRef.current = 0;
    cpuPctRef.current    = 0;
    setPlayerPct(0);
    setCpuPct(0);

    function loop() {
      if (doneRef.current) return;
      cpuPctRef.current = Math.min(100, cpuPctRef.current + CPU_SPEED + (Math.random() - 0.5) * 0.15);
      setCpuPct(cpuPctRef.current);

      if (playerPctRef.current >= 100 || cpuPctRef.current >= 100) {
        doneRef.current = true;
        const playerWon = playerPctRef.current >= 100 && playerPctRef.current >= cpuPctRef.current;
        const newPW = playerWinsRef.current + (playerWon ? 1 : 0);
        const newCW = cpuWinsRef.current    + (playerWon ? 0 : 1);
        setPlayerWins(newPW);
        setCpuWins(newCW);
        onPetReact?.(playerWon ? 'happy' : 'sad');

        if (newPW >= ROUNDS_TO_WIN) {
          setPhase('match_won');
          onPetReact?.('love');
          setTimeout(() => onComplete({ score: newPW, maxScore: ROUNDS_TO_WIN }), 1000);
        } else if (newCW >= ROUNDS_TO_WIN || roundRef.current >= MAX_ROUNDS) {
          setPhase('match_lost');
          setTimeout(() => onComplete({ score: newPW, maxScore: ROUNDS_TO_WIN }), 1000);
        } else {
          setPhase(playerWon ? 'round_won' : 'round_lost');
          setRound((r) => r + 1);
        }
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); doneRef.current = true; };
  }, [phase, onComplete, onPetReact]);

  function tap() {
    if (phaseRef.current !== 'racing') return;
    playerPctRef.current = Math.min(100, playerPctRef.current + PLAYER_GAIN);
    setPlayerPct(playerPctRef.current);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat) return;
      tap();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const over   = phase === 'match_won' || phase === 'match_lost';
  const won    = phase === 'match_won';
  const racing = phase === 'racing';

  return (
    <div className={styles.game}>
      <div className={styles.scoreboard}>
        <span className={styles.scoreMe}>🐙 {playerWins}</span>
        <span className={styles.scoreSep}>—</span>
        <span className={styles.scoreCpu}>🤖 {cpuWins}</span>
      </div>
      <p className={styles.roundLabel}>Round {Math.min(round, MAX_ROUNDS)} / {MAX_ROUNDS}</p>

      {phase === 'countdown' && (
        <div className={styles.countdown}>{countdown > 0 ? countdown : '🏁'}</div>
      )}

      <div className={styles.tracks}>
        <div className={styles.track}>
          <span className={styles.trackLabel}>🐙</span>
          <div className={styles.trackBar}>
            <div className={styles.trackFill} style={{ width: `${playerPct}%` }} />
            <span className={styles.runner} style={{ left: `${Math.min(playerPct, 94)}%` }}>🐙</span>
          </div>
          <span className={styles.trackPct}>{Math.round(playerPct)}%</span>
        </div>
        <div className={styles.track}>
          <span className={styles.trackLabel}>🤖</span>
          <div className={styles.trackBar}>
            <div className={`${styles.trackFill} ${styles.cpuFill}`} style={{ width: `${cpuPct}%` }} />
            <span className={styles.runner} style={{ left: `${Math.min(cpuPct, 94)}%` }}>🤖</span>
          </div>
          <span className={styles.trackPct}>{Math.round(cpuPct)}%</span>
        </div>
      </div>

      {racing && (
        <button className={styles.tapBtn} onPointerDown={tap}>
          👟 COURIR !
        </button>
      )}

      {(phase === 'round_won' || phase === 'round_lost') && (
        <div className={styles.roundResult}>
          <p className={phase === 'round_won' ? styles.win : styles.lose}>
            {phase === 'round_won' ? '🏅 Tu gagnes ce round !' : '😮 Trop lent !'}
          </p>
          <button className={styles.nextBtn} onClick={() => { setCountdown(3); setPhase('countdown'); }}>
            Round suivant →
          </button>
        </div>
      )}

      {over && (
        <p className={`${styles.msg} ${won ? styles.win : styles.lose}`}>
          {won ? '🏆 Victoire !' : '😅 Défaite…'}
        </p>
      )}

      {!over && <button className={styles.cancel} onClick={onCancel}>Abandonner</button>}
    </div>
  );
}
