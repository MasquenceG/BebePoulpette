import { useEffect, useRef, useState } from 'react';
import type { MinigameProps } from '@/game/types';
import styles from './WateringGame.module.scss';

const ROUNDS = 3;

// Zone de réussite (en % de la jauge). Relâcher entre ZONE_MIN et ZONE_MAX = réussi.
const ZONE_MIN = 62;
const ZONE_MAX = 85;

// Vitesse de remplissage de base (% par frame, ~60fps → ~48%/s)
const FILL_SPEED = 0.8;

// Multiplicateur de vitesse par manche : 1 → ×1.5 → ×2
const ROUND_SPEED = [1, 1.5, 2];

const HARVEST = ['🥕', '🍅', '🍓', '🌽', '🍆', '🥦', '🍎', '🍇', '🥔', '🫑', '🍑', '🥝'];

type Phase = 'ready' | 'watering' | 'result' | 'done';

export function WateringGame({ onComplete, onCancel, onPetReact }: MinigameProps) {
  const [fill,    setFill]    = useState(0);
  const [phase,   setPhase]   = useState<Phase>('ready');
  const [round,   setRound]   = useState(1);
  const [wins,    setWins]    = useState(0);
  const [result,  setResult]  = useState<{ ok: boolean; emoji: string } | null>(null);

  const fillRef  = useRef(0);
  const phaseRef = useRef<Phase>('ready');
  const rafRef   = useRef<number | null>(null);
  const winsRef  = useRef(0);
  const roundRef = useRef(1);

  phaseRef.current = phase;
  winsRef.current  = wins;
  roundRef.current = round;

  // Boucle de remplissage pendant l'arrosage
  useEffect(() => {
    if (phase !== 'watering') return;
    fillRef.current = 0;
    setFill(0);

    const speed = FILL_SPEED * (ROUND_SPEED[roundRef.current - 1] ?? 1);

    function loop() {
      if (phaseRef.current !== 'watering') return;
      fillRef.current = Math.min(100, fillRef.current + speed);
      setFill(fillRef.current);

      // Débordement : trop arrosé → échec automatique
      if (fillRef.current >= 100) {
        finish(false);
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function finish(forceFail?: boolean) {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const v = fillRef.current;
    const ok = forceFail ? false : (v >= ZONE_MIN && v <= ZONE_MAX);
    const emoji = ok ? HARVEST[Math.floor(Math.random() * HARVEST.length)]! : '💩';

    const newWins = winsRef.current + (ok ? 1 : 0);
    setWins(newWins);
    setResult({ ok, emoji });
    setPhase('result');
    onPetReact?.(ok ? 'happy' : 'sad');

    const isLast = roundRef.current >= ROUNDS;
    setTimeout(() => {
      if (isLast) {
        if (newWins === ROUNDS) onPetReact?.('love');
        setPhase('done');
        setTimeout(() => onComplete({ score: newWins, maxScore: ROUNDS }), 900);
      } else {
        setRound((r) => r + 1);
        setResult(null);
        setFill(0);
        fillRef.current = 0;
        setPhase('ready');
      }
    }, 1400);
  }

  // Presser = commencer à arroser ; relâcher = valider
  function startWater() {
    if (phaseRef.current !== 'ready') return;
    setPhase('watering');
  }
  function stopWater() {
    if (phaseRef.current !== 'watering') return;
    finish();
  }

  // Clavier : Espace (hold pour arroser, relâche pour valider)
  useEffect(() => {
    function onDown(e: KeyboardEvent) {
      if (e.code === 'Space' && !e.repeat) { e.preventDefault(); startWater(); }
    }
    function onUp(e: KeyboardEvent) {
      if (e.code === 'Space') { e.preventDefault(); stopWater(); }
    }
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const over = phase === 'done';

  return (
    <div className={styles.game}>
      <p className={styles.roundLabel}>
        Récolte {Math.min(round, ROUNDS)} / {ROUNDS} · 🌱 {wins}
        {round > 1 && <span className={styles.speedTag}> · ⚡×{ROUND_SPEED[round - 1]}</span>}
      </p>
      <p className={styles.hint}>Arrose dans la zone verte : ni trop peu, ni trop !</p>

      {/* Plante + pot */}
      <div className={styles.plantArea}>
        <div className={styles.result}>
          {phase === 'result' && result && (
            <span className={`${styles.harvest} ${result.ok ? styles.harvestOk : styles.harvestBad}`}>
              {result.emoji}
            </span>
          )}
          {phase !== 'result' && <span className={styles.sprout}>🌱</span>}
        </div>
        <span className={styles.pot}>🪴</span>
      </div>

      {/* Jauge d'eau verticale */}
      <div className={styles.gaugeWrap}>
        <div className={styles.gauge}>
          {/* Zone verte cible */}
          <div
            className={styles.zone}
            style={{ bottom: `${ZONE_MIN}%`, height: `${ZONE_MAX - ZONE_MIN}%` }}
          />
          {/* Niveau d'eau */}
          <div className={styles.water} style={{ height: `${fill}%` }} />
          {/* Curseur */}
          <div className={styles.marker} style={{ bottom: `${fill}%` }}>💧</div>
        </div>
        <span className={styles.pct}>{Math.round(fill)}%</span>
      </div>

      {/* Bouton principal */}
      {(phase === 'ready' || phase === 'watering') && (
        <button
          className={`${styles.waterBtn} ${phase === 'watering' ? styles.watering : ''}`}
          onPointerDown={startWater}
          onPointerUp={stopWater}
          onPointerLeave={stopWater}
        >
          {phase === 'watering' ? '💦 Relâche au bon moment !' : '🚿 Maintenir pour arroser'}
        </button>
      )}

      {phase === 'result' && result && (
        <p className={`${styles.msg} ${result.ok ? styles.win : styles.lose}`}>
          {result.ok ? `Bravo ! Tu récoltes ${result.emoji}` : 'Raté… un petit caca 💩'}
        </p>
      )}

      {over && (
        <p className={`${styles.msg} ${wins === ROUNDS ? styles.win : styles.lose}`}>
          {wins === ROUNDS ? '🏆 Jardin parfait !' : wins > 0 ? `🌿 ${wins} récolte(s) !` : '😅 Rien poussé…'}
        </p>
      )}

      {!over && phase !== 'result' && (
        <button className={styles.cancel} onClick={onCancel}>Abandonner</button>
      )}
    </div>
  );
}
