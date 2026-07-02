import { useEffect, useRef, useState } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './FlagGame.module.scss';

// ── Constantes ───────────────────────────────────────────────────────────────

const TOTAL_ROUNDS  = 8;
const BASE_DELAY_MS = 2200;   // temps pour répondre au départ
const MIN_DELAY_MS  = 900;    // temps min à haut niveau
const SPEED_STEP    = 150;    // réduction par round
const SHOW_MS       = 700;    // durée d'affichage du signal avant disparition

type FlagKind = 'white' | 'black' | 'both' | 'fake';

interface Signal {
  kind: FlagKind;
  // Pour 'fake', quel drapeau est affiché (pour tromper)
  fakeDisplay?: 'white' | 'black' | 'both';
}

function randomReal(): FlagKind {
  const r = Math.random();
  if (r < 0.35) return 'white';
  if (r < 0.70) return 'black';
  return 'both';
}

function generateSignal(round: number): Signal {
  // Faux drapeaux : ~25% à partir du round 3
  if (round >= 3 && Math.random() < 0.25) {
    const displays: Array<'white' | 'black' | 'both'> = ['white', 'black', 'both'];
    return {
      kind: 'fake',
      fakeDisplay: displays[Math.floor(Math.random() * displays.length)],
    };
  }
  return { kind: randomReal() };
}

type Phase = 'countdown' | 'show' | 'wait' | 'correct' | 'wrong' | 'done';

// ── Composant ────────────────────────────────────────────────────────────────

export function FlagGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [round, setRound]       = useState(0);          // 0-based, -1 = pas encore commencé
  const [signal, setSignal]     = useState<Signal | null>(null);
  const [phase, setPhase]       = useState<Phase>('countdown');
  const [wins, setWins]         = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(1.0);        // 0..1 pour la barre de temps

  const signalRef  = useRef<Signal | null>(null);
  const phaseRef   = useRef<Phase>('countdown');
  const answeredRef = useRef(false);
  const timerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef     = useRef<number | null>(null);
  const deadlineRef = useRef<number>(0);

  signalRef.current = signal;
  phaseRef.current  = phase;

  function delayMs(r: number) {
    return Math.max(MIN_DELAY_MS, BASE_DELAY_MS - r * SPEED_STEP);
  }

  function clearTimers() {
    if (timerRef.current !== null)  { clearTimeout(timerRef.current);   timerRef.current = null; }
    if (rafRef.current !== null)    { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  }

  // ── Lancement d'un round ─────────────────────────────────────────────────

  function startRound(r: number) {
    clearTimers();
    answeredRef.current = false;
    const sig = generateSignal(r);
    setSignal(sig);
    signalRef.current = sig;
    setPhase('show');
    phaseRef.current = 'show';

    // Après SHOW_MS, signal disparaît → fenêtre de réponse
    timerRef.current = setTimeout(() => {
      setPhase('wait');
      phaseRef.current = 'wait';

      const deadline = performance.now() + delayMs(r);
      deadlineRef.current = deadline;
      setTimeLeft(1.0);

      function tickBar(now: number) {
        const remaining = Math.max(0, (deadline - now) / delayMs(r));
        setTimeLeft(remaining);
        if (remaining > 0 && phaseRef.current === 'wait') {
          rafRef.current = requestAnimationFrame(tickBar);
        } else if (remaining <= 0 && phaseRef.current === 'wait') {
          // Timeout
          handleAnswer(null, r);
        }
      }
      rafRef.current = requestAnimationFrame(tickBar);
    }, SHOW_MS);
  }

  // ── Traitement d'une réponse ─────────────────────────────────────────────

  function handleAnswer(pressed: 'white' | 'black' | 'both' | null, r: number) {
    if (answeredRef.current) return;
    if (phaseRef.current !== 'wait' && phaseRef.current !== 'show') return;
    answeredRef.current = true;
    clearTimers();

    const sig = signalRef.current;
    if (!sig) return;

    let correct: boolean;
    if (sig.kind === 'fake') {
      // Faux drapeau → il ne faut pas appuyer
      correct = pressed === null;
    } else {
      correct = pressed === sig.kind;
    }

    const newWins = wins + (correct ? 1 : 0);
    if (correct) {
      setWins(newWins);
      onPetReact?.('happy');
    } else {
      onPetReact?.('sad');
    }

    setPhase(correct ? 'correct' : 'wrong');

    const nextRound = r + 1;
    if (nextRound >= TOTAL_ROUNDS) {
      setTimeout(() => {
        setPhase('done');
        onPetReact?.(newWins >= TOTAL_ROUNDS * 0.6 ? 'love' : 'neutral');
        setTimeout(() => onComplete({ score: newWins, maxScore: TOTAL_ROUNDS }), 800);
      }, 600);
    } else {
      setTimeout(() => {
        setRound(nextRound);
        startRound(nextRound);
      }, 700);
    }
  }

  // ── Pression bouton joueur ───────────────────────────────────────────────

  function press(flag: 'white' | 'black' | 'both') {
    if (phaseRef.current !== 'wait' && phaseRef.current !== 'show') return;
    handleAnswer(flag, round);
  }

  // ── Countdown initial ────────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('show');
      startRound(0);
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 800);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, countdown]);

  // ── Contrôles clavier ────────────────────────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') press('black');
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') press('white');
      if (e.key === ' ' || e.key === 'Enter') press('both');
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  // ── Helpers affichage ────────────────────────────────────────────────────

  // Drapeau affiché (réel ou leurre)
  const displayKind = signal?.kind === 'fake' ? signal.fakeDisplay ?? 'white' : signal?.kind;
  const isFake      = signal?.kind === 'fake';

  const showFlag   = phase === 'show' || phase === 'wait';
  const isCorrect  = phase === 'correct';
  const isWrong    = phase === 'wrong';
  const isDone     = phase === 'done';
  const isCountdown = phase === 'countdown';

  return (
    <div className={styles.game}>

      {/* Score */}
      <div className={styles.header}>
        <span className={styles.roundInfo}>Round {Math.min(round + 1, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}</span>
        <span className={styles.winsInfo}>✅ {wins}</span>
      </div>

      {/* Barre de temps */}
      <div className={styles.timerTrack}>
        <div
          className={`${styles.timerBar} ${timeLeft < 0.3 ? styles.timerDanger : ''}`}
          style={{ width: `${timeLeft * 100}%` }}
        />
      </div>

      {/* Zone d'affichage du drapeau */}
      <div className={`${styles.signalArea} ${isCorrect ? styles.correct : isWrong ? styles.wrong : ''}`}>

        {isCountdown && (
          <span className={styles.countdown}>{countdown > 0 ? countdown : '🏁'}</span>
        )}

        {isDone && (
          <span className={styles.doneIcon}>{wins >= TOTAL_ROUNDS * 0.6 ? '🏆' : '😅'}</span>
        )}

        {showFlag && signal && (
          <div className={`${styles.flagDisplay} ${isFake ? styles.fakeFlag : ''}`}>
            {(displayKind === 'white' || displayKind === 'both') && (
              <div className={`${styles.flag} ${styles.flagWhite} ${isFake ? styles.flagFakeSize : ''}`}>
                <div className={styles.flagPole} />
                <div className={styles.flagCloth} />
              </div>
            )}
            {(displayKind === 'black' || displayKind === 'both') && (
              <div className={`${styles.flag} ${styles.flagBlack} ${isFake ? styles.flagFakeSize : ''}`}>
                <div className={styles.flagPole} />
                <div className={styles.flagCloth} />
              </div>
            )}
          </div>
        )}

        {(isCorrect || isWrong) && (
          <span className={styles.resultIcon}>{isCorrect ? '✅' : '❌'}</span>
        )}
      </div>

      {/* Légende */}
      {showFlag && !isFake && (
        <p className={styles.hint}>
          {displayKind === 'white' && '→ Appuie sur BLANC'}
          {displayKind === 'black' && '→ Appuie sur NOIR'}
          {displayKind === 'both'  && '→ Appuie sur les DEUX'}
        </p>
      )}
      {showFlag && isFake && (
        <p className={`${styles.hint} ${styles.hintFake}`}>⚠️ Faux drapeau — ne pas appuyer !</p>
      )}

      {/* Boutons */}
      {!isDone && !isCountdown && (
        <div className={styles.buttons}>
          <button
            className={`${styles.flagBtn} ${styles.flagBtnBlack}`}
            onPointerDown={() => press('black')}
            aria-label="Drapeau noir"
          >
            <span className={styles.btnFlag}>🚩</span>
            <span className={styles.btnLabel}>NOIR (A)</span>
          </button>
          <button
            className={`${styles.flagBtn} ${styles.flagBtnBoth}`}
            onPointerDown={() => press('both')}
            aria-label="Les deux"
          >
            <span className={styles.btnFlag}>🏁</span>
            <span className={styles.btnLabel}>LES DEUX</span>
          </button>
          <button
            className={`${styles.flagBtn} ${styles.flagBtnWhite}`}
            onPointerDown={() => press('white')}
            aria-label="Drapeau blanc"
          >
            <span className={styles.btnFlag}>🏳️</span>
            <span className={styles.btnLabel}>BLANC (D)</span>
          </button>
        </div>
      )}

      {isDone && (
        <p className={`${styles.endMsg} ${wins >= TOTAL_ROUNDS * 0.6 ? styles.win : styles.lose}`}>
          {wins >= TOTAL_ROUNDS * 0.6 ? '🎉 Bien joué !' : '😅 Dommage…'}
          {' '}{wins}/{TOTAL_ROUNDS}
        </p>
      )}

      {!isDone && <button className={styles.cancel} onClick={onCancel}>Abandonner</button>}
    </div>
  );
}
