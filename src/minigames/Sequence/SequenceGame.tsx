import { useEffect, useRef, useState, useCallback } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './SequenceGame.module.scss';

type Arrow = 'left' | 'up' | 'right';
type Phase = 'showing' | 'input' | 'correct' | 'wrong' | 'timeout' | 'win' | 'lose';

const WIN_SEQUENCES  = 8;
const SHOW_MS        = 600;
const BLANK_MS       = 200;
const INPUT_TIMEOUT  = 3000;
const LEVEL_UP_EVERY = 3;
const MAX_LEN        = 8;
const START_LEN      = 2;

const ARROW_LABEL: Record<Arrow, string> = { left: '◀', up: '▲', right: '▶' };
const ARROW_EMOJI:  Record<Arrow, string> = { left: '⬅️', up: '⬆️', right: '➡️' };

function randomArrow(): Arrow {
  const arr: Arrow[] = ['left', 'up', 'right'];
  return arr[Math.floor(Math.random() * 3)]!;
}

function makeSequence(len: number): Arrow[] {
  return Array.from({ length: len }, randomArrow);
}

export function SequenceGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [sequence,    setSequence]    = useState<Arrow[]>([]);
  const [showIndex,   setShowIndex]   = useState<number | null>(null);
  const [inputIndex,  setInputIndex]  = useState(0);
  const [phase,       setPhase]       = useState<Phase>('showing');
  const [score,       setScore]       = useState(0);
  const [seqLen,      setSeqLen]      = useState(START_LEN);
  const [timeLeft,    setTimeLeft]    = useState(1.0);

  const phaseRef      = useRef<Phase>('showing');
  const inputIndexRef = useRef(0);
  const sequenceRef   = useRef<Arrow[]>([]);
  const scoreRef      = useRef(0);
  const timerRef      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef        = useRef<number | null>(null);

  phaseRef.current      = phase;
  inputIndexRef.current = inputIndex;
  sequenceRef.current   = sequence;
  scoreRef.current      = score;

  function clearTimers() {
    if (timerRef.current !== null) { clearTimeout(timerRef.current); timerRef.current = null; }
    if (rafRef.current   !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  }

  function startInputTimeout() {
    clearTimers();
    const deadline = performance.now() + INPUT_TIMEOUT;
    setTimeLeft(1.0);
    function tick(now: number) {
      const rem = Math.max(0, (deadline - now) / INPUT_TIMEOUT);
      setTimeLeft(rem);
      if (rem > 0 && phaseRef.current === 'input') {
        rafRef.current = requestAnimationFrame(tick);
      } else if (rem <= 0 && phaseRef.current === 'input') {
        handleWrong('timeout');
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  }

  function handleWrong(reason: 'wrong' | 'timeout') {
    clearTimers();
    const p = reason as Phase;
    setPhase(p);
    phaseRef.current = p;
    onPetReact?.('sad');
    setTimeout(() => {
      setPhase('lose');
      setTimeout(() => onComplete({ score: scoreRef.current, maxScore: WIN_SEQUENCES }), 900);
    }, 700);
  }

  const showSequence = useCallback((seq: Arrow[]) => {
    clearTimers();
    setPhase('showing');
    phaseRef.current = 'showing';
    setInputIndex(0);
    inputIndexRef.current = 0;
    setTimeLeft(1.0);

    let i = 0;
    function showNext() {
      if (i >= seq.length) {
        setShowIndex(null);
        timerRef.current = setTimeout(() => {
          setPhase('input');
          phaseRef.current = 'input';
          startInputTimeout();
        }, BLANK_MS);
        return;
      }
      setShowIndex(i);
      timerRef.current = setTimeout(() => {
        setShowIndex(null);
        timerRef.current = setTimeout(() => { i++; showNext(); }, BLANK_MS);
      }, SHOW_MS);
    }
    showNext();
  }, []);

  function press(arrow: Arrow) {
    if (phaseRef.current !== 'input') return;
    clearTimers();

    const expected = sequenceRef.current[inputIndexRef.current];
    if (arrow !== expected) { handleWrong('wrong'); return; }

    const nextIdx = inputIndexRef.current + 1;
    setInputIndex(nextIdx);
    inputIndexRef.current = nextIdx;
    onPetReact?.('happy');

    if (nextIdx >= sequenceRef.current.length) {
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);
      setPhase('correct');
      phaseRef.current = 'correct';

      if (newScore >= WIN_SEQUENCES) {
        onPetReact?.('love');
        setTimeout(() => {
          setPhase('win');
          setTimeout(() => onComplete({ score: newScore, maxScore: WIN_SEQUENCES }), 900);
        }, 500);
        return;
      }

      const newLen = Math.min(MAX_LEN, START_LEN + Math.floor(newScore / LEVEL_UP_EVERY));
      setSeqLen(newLen);
      setTimeout(() => {
        const newSeq = makeSequence(newLen);
        setSequence(newSeq);
        sequenceRef.current = newSeq;
        showSequence(newSeq);
      }, 600);
    } else {
      startInputTimeout();
    }
  }

  useEffect(() => {
    const seq = makeSequence(START_LEN);
    setSequence(seq);
    sequenceRef.current = seq;
    showSequence(seq);
    return clearTimers;
  }, [showSequence]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); press('left');  }
      if (e.key === 'ArrowUp')    { e.preventDefault(); press('up');    }
      if (e.key === 'ArrowRight') { e.preventDefault(); press('right'); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isInput   = phase === 'input';
  const isShowing = phase === 'showing';
  const over      = phase === 'win' || phase === 'lose';
  const won       = phase === 'win';

  return (
    <div className={styles.game}>
      <div className={styles.header}>
        <span className={styles.scoreInfo}>✅ {score} / {WIN_SEQUENCES}</span>
        <span className={styles.lenInfo}>{seqLen} flèches</span>
      </div>

      <div className={styles.timerTrack}>
        <div
          className={`${styles.timerBar} ${timeLeft < 0.3 && isInput ? styles.timerDanger : ''}`}
          style={{ width: isInput ? `${timeLeft * 100}%` : '0%' }}
        />
      </div>

      <div className={`${styles.signalArea}
        ${phase === 'correct' ? styles.correct : ''}
        ${phase === 'wrong' || phase === 'timeout' ? styles.wrong : ''}
      `}>
        {isShowing && showIndex !== null && (
          <span key={showIndex} className={styles.arrow}>{ARROW_EMOJI[sequence[showIndex]!]}</span>
        )}
        {isShowing && showIndex === null && <span className={styles.blankDot}>·</span>}
        {isInput && <span className={styles.inputPrompt}>?</span>}
        {phase === 'correct'                     && <span className={styles.resultIcon}>✅</span>}
        {(phase === 'wrong' || phase === 'timeout') && <span className={styles.resultIcon}>❌</span>}
        {won               && <span className={styles.resultIcon}>🏆</span>}
        {phase === 'lose'  && <span className={styles.resultIcon}>😵</span>}
      </div>

      {isInput && (
        <div className={styles.progress}>
          {sequence.map((arrow, i) => (
            <span key={i} className={`${styles.dot} ${i < inputIndex ? styles.dotDone : i === inputIndex ? styles.dotCurrent : ''}`}>
              {i < inputIndex ? ARROW_LABEL[arrow] : i === inputIndex ? '_' : '·'}
            </span>
          ))}
        </div>
      )}

      {isShowing && <p className={styles.hint}>Mémorise la séquence…</p>}
      {isInput   && <p className={styles.hint}>À toi ! ({inputIndex + 1}/{sequence.length})</p>}

      {!over && (
        <div className={styles.buttons}>
          <button className={styles.arrowBtn} onPointerDown={() => press('left')}>◀</button>
          <button className={styles.arrowBtn} onPointerDown={() => press('up')}>▲</button>
          <button className={styles.arrowBtn} onPointerDown={() => press('right')}>▶</button>
        </div>
      )}

      {over && (
        <p className={`${styles.msg} ${won ? styles.win : styles.lose}`}>
          {won ? '🧠 Génie !' : '😅 Dommage…'}
        </p>
      )}

      {!over && <button className={styles.cancel} onClick={onCancel}>Abandonner</button>}
    </div>
  );
}
