import { useEffect, useRef, useState } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './BumpGame.module.scss';

// ── Constantes ───────────────────────────────────────────────────────────────

const ROUNDS_TO_WIN = 3;   // rounds gagnants pour remporter le match
const MAX_ROUNDS    = 5;   // max rounds joués (best of 5)
const BAR_SPEED_MS  = 30;  // tick de la barre oscillante (ms)
const BAR_STEP      = 3;   // vitesse de déplacement de la jauge par tick

// ── Types ────────────────────────────────────────────────────────────────────

type Phase =
  | 'intro'       // "Prêt ?"
  | 'charging'    // la barre oscille, on attend le bon moment
  | 'bumping'     // animation du choc
  | 'round_won'
  | 'round_lost'
  | 'match_won'
  | 'match_lost';

// ── Composant ────────────────────────────────────────────────────────────────

export function BumpGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [phase, setPhase]         = useState<Phase>('intro');
  const [barValue, setBarValue]   = useState(0);      // 0–100, position de la jauge
  const [barDir, setBarDir]       = useState(1);      // 1 = monte, -1 = descend
  const [playerPow, setPlayerPow] = useState<number | null>(null);
  const [cpuPow, setCpuPow]       = useState<number | null>(null);
  const [winsPlayer, setWinsPlayer] = useState(0);
  const [winsCpu, setWinsCpu]       = useState(0);
  const [round, setRound]           = useState(1);

  const barValueRef = useRef(barValue);
  barValueRef.current = barValue;
  const barDirRef = useRef(barDir);
  barDirRef.current = barDir;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // ── Barre oscillante ────────────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'charging') return;
    const timer = setInterval(() => {
      setBarValue((v) => {
        const next = v + barDirRef.current * BAR_STEP;
        if (next >= 100) { setBarDir(-1); return 100; }
        if (next <= 0)   { setBarDir(1);  return 0;   }
        return next;
      });
    }, BAR_SPEED_MS);
    return () => clearInterval(timer);
  }, [phase]);

  // ── Lancer le round ─────────────────────────────────────────────────────────

  function startRound() {
    setBarValue(0);
    setBarDir(1);
    setPlayerPow(null);
    setCpuPow(null);
    setPhase('charging');
  }

  // ── Appui sur "BUMP !" ──────────────────────────────────────────────────────

  function handleBump() {
    if (phase !== 'charging') return;

    const power = barValueRef.current;
    // CPU tire une puissance aléatoire légèrement biaisée vers le centre
    const cpu = Math.round(30 + Math.random() * 50);

    setPlayerPow(power);
    setCpuPow(cpu);
    setPhase('bumping');
    onPetReact?.('neutral');

    setTimeout(() => {
      const playerWon = power >= cpu;
      const newWinsPlayer = winsPlayer + (playerWon ? 1 : 0);
      const newWinsCpu    = winsCpu    + (playerWon ? 0 : 1);
      setWinsPlayer(newWinsPlayer);
      setWinsCpu(newWinsCpu);

      if (newWinsPlayer >= ROUNDS_TO_WIN) {
        setPhase('match_won');
        onPetReact?.('love');
        setTimeout(() => onComplete({ score: newWinsPlayer, maxScore: ROUNDS_TO_WIN }), 1000);
      } else if (newWinsCpu >= ROUNDS_TO_WIN || round >= MAX_ROUNDS) {
        setPhase('match_lost');
        onPetReact?.('sad');
        setTimeout(() => onComplete({ score: newWinsPlayer, maxScore: ROUNDS_TO_WIN }), 1000);
      } else {
        setPhase(playerWon ? 'round_won' : 'round_lost');
        onPetReact?.(playerWon ? 'happy' : 'sad');
        setRound((r) => r + 1);
      }
    }, 900);
  }

  // ── Contrôle clavier ────────────────────────────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code === 'Space' || e.key === 'Enter') {
        if (phase === 'intro' || phase === 'round_won' || phase === 'round_lost') {
          startRound();
        } else if (phase === 'charging') {
          handleBump();
        }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, winsPlayer, winsCpu, round]);

  // ── Rendu ────────────────────────────────────────────────────────────────────

  const over = phase === 'match_won' || phase === 'match_lost';

  // Couleur de la zone "sweet spot" (60–85 = bonne zone)
  const sweetMin = 62;
  const sweetMax = 88;
  const inSweet  = barValue >= sweetMin && barValue <= sweetMax;

  return (
    <div className={styles.game}>

      {/* Scoreboard */}
      <div className={styles.scoreboard}>
        <span className={styles.scoreMe}>🐙 {winsPlayer}</span>
        <span className={styles.scoreSep}>—</span>
        <span className={styles.scoreCpu}>👾 {winsCpu}</span>
      </div>
      <p className={styles.roundLabel}>Round {round} / {MAX_ROUNDS}</p>

      {/* Zone d'animation des personnages */}
      <div className={`${styles.arena} ${phase === 'bumping' ? styles.bumping : ''}`}>
        <span className={`${styles.fighter} ${styles.fighterMe} ${phase === 'bumping' ? styles.chargeMe : ''}`}>
          🐙
        </span>
        <span className={styles.vs}>💥</span>
        <span className={`${styles.fighter} ${styles.fighterCpu} ${phase === 'bumping' ? styles.chargeCpu : ''}`}>
          👾
        </span>
      </div>

      {/* Résultat du dernier choc */}
      {(playerPow !== null && cpuPow !== null) && (
        <div className={styles.powers}>
          <span>🐙 {playerPow}</span>
          <span className={styles.powerSep}>vs</span>
          <span>👾 {cpuPow}</span>
        </div>
      )}

      {/* Barre de puissance */}
      {phase === 'charging' && (
        <div className={styles.barWrap}>
          <p className={styles.barLabel}>⚡ PUISSANCE</p>
          <div className={styles.barTrack}>
            {/* Zone sweet spot visuelle */}
            <div
              className={styles.sweetZone}
              style={{ left: `${sweetMin}%`, width: `${sweetMax - sweetMin}%` }}
            />
            <div
              className={`${styles.barFill} ${inSweet ? styles.barSweet : ''}`}
              style={{ width: `${barValue}%` }}
            />
          </div>
          <button
            className={styles.bumpBtn}
            onPointerDown={handleBump}
          >
            💥 BUMP !
          </button>
        </div>
      )}

      {/* Messages */}
      {phase === 'intro' && (
        <button className={styles.startBtn} onClick={startRound}>
          ⚡ Commencer !
        </button>
      )}

      {(phase === 'round_won' || phase === 'round_lost') && (
        <div className={styles.roundResult}>
          <p className={phase === 'round_won' ? styles.win : styles.lose}>
            {phase === 'round_won' ? '✊ Tu gagnes ce round !' : '😵 Tu perds ce round !'}
          </p>
          <button className={styles.nextBtn} onClick={startRound}>
            Round suivant →
          </button>
        </div>
      )}

      {phase === 'match_won' && (
        <p className={`${styles.msg} ${styles.win}`}>🏆 Victoire !</p>
      )}
      {phase === 'match_lost' && (
        <p className={`${styles.msg} ${styles.lose}`}>💀 Défaite…</p>
      )}

      {!over && <button className={styles.cancel} onClick={onCancel}>Abandonner</button>}
    </div>
  );
}
