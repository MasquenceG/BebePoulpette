import { useState } from 'react';
import { DEV_TIME_SCALES, IS_DEV } from '@/game/config';
import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './DevPanel.module.scss';

export function DevPanel() {
  const [open, setOpen] = useState(false);
  const state = useGameState();
  const dispatch = useGameDispatch();

  if (!IS_DEV) return null;

  const { pet } = state;

  return (
    <div className={styles.wrapper}>
      <button className={styles.toggle} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        🛠️
      </button>

      {open && (
        <div className={styles.panel}>
          <p className={styles.title}>Dev — temps ×{state.timeScale}</p>

          <div className={styles.scales}>
            {DEV_TIME_SCALES.map((scale) => (
              <button
                key={scale}
                className={scale === state.timeScale ? styles.active : ''}
                onClick={() => dispatch({ type: 'DEV_SET_TIMESCALE', scale })}
              >
                ×{scale}
              </button>
            ))}
          </div>

          <dl className={styles.debug}>
            <div>
              <dt>Stade</dt>
              <dd>{pet.stage}</dd>
            </div>
            <div>
              <dt>Âge</dt>
              <dd>{(pet.ageMs / 3_600_000).toFixed(2)} h</dd>
            </div>
            <div>
              <dt>Saleté</dt>
              <dd>{Math.round(pet.dirt)}</dd>
            </div>
            <div>
              <dt>Maladie</dt>
              <dd>{pet.sickness ? `${pet.sickness.kind} ${pet.sickness.dosesGiven}/${pet.sickness.dosesRequired}` : '—'}</dd>
            </div>
            <div>
              <dt>Évolution</dt>
              <dd>{pet.evolutionScore.toFixed(0)}</dd>
            </div>
          </dl>

          <button
            className={styles.reset}
            onClick={() => {
              if (confirm('Réinitialiser BebePoulpette ?')) dispatch({ type: 'RESET' });
            }}
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
