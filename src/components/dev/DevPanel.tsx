import { useState } from 'react';
import { DEV_TIME_SCALES, IS_DEBUG } from '@/game/config';
import { useGameDispatch, useGameState } from '@/hooks/useGame';
import styles from './DevPanel.module.scss';

export function DevPanel() {
  const [open, setOpen] = useState(false);
  const state = useGameState();
  const dispatch = useGameDispatch();

  if (!IS_DEBUG) return null;

  const { pet } = state;

  return (
    <div className={styles.wrapper}>
      <button className={styles.toggle} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        🛠️
      </button>

      {open && (
        <div className={styles.panel}>
          <p className={styles.title}>🛠️ Debug panel</p>

          {/* Vitesse du temps */}
          <section className={styles.section}>
            <p className={styles.sectionLabel}>⏱ Temps ×{state.timeScale}</p>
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
          </section>

          {/* Infos état */}
          <section className={styles.section}>
            <p className={styles.sectionLabel}>📊 État</p>
            <dl className={styles.debug}>
              <div><dt>Stade</dt><dd>{pet.stage}</dd></div>
              <div><dt>Âge</dt><dd>{(pet.ageMs / 3_600_000).toFixed(2)} h</dd></div>
              <div><dt>Cacas</dt><dd>{pet.poops.length}/3 (slots: {pet.poops.join(', ') || '—'})</dd></div>
              <div><dt>Maladie</dt><dd>{pet.sickness ? `${pet.sickness.kind} ${pet.sickness.dosesGiven}/${pet.sickness.dosesRequired}` : '—'}</dd></div>
              <div><dt>Ronchon</dt><dd>{pet.sulking ? '😤 oui' : '—'}</dd></div>
              <div><dt>Évolution</dt><dd>{pet.evolutionScore.toFixed(0)}</dd></div>
              <div><dt>Monnaie</dt><dd>{state.currency} 🪙</dd></div>
              <div><dt>Bonheur moy.</dt><dd>{pet.happinessAccum.samples > 0 ? (pet.happinessAccum.sum / pet.happinessAccum.samples).toFixed(0) : '—'}</dd></div>
            </dl>
          </section>

          {/* Sliders jauges */}
          <section className={styles.section}>
            <p className={styles.sectionLabel}>🎚 Jauges</p>
            <div className={styles.sliders}>
              {([
                { stat: 'hunger',    label: '🍽 Faim',    val: pet.stats.hunger    },
                { stat: 'energy',    label: '⚡ Énergie',  val: pet.stats.energy    },
                { stat: 'happiness', label: '😊 Bonheur', val: pet.stats.happiness },
                { stat: 'love',      label: '❤️ Amour',   val: pet.stats.love      },
                { stat: 'health',    label: '💚 Santé',   val: pet.stats.health    },
                { stat: 'dirt',      label: '💩 Cacas',   val: pet.poops.length * 33 },
              ] as const).map(({ stat, label, val }) => (
                <label key={stat} className={styles.sliderRow}>
                  <span className={styles.sliderLabel}>{label}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(val)}
                    onChange={(e) => dispatch({ type: 'DEV_SET_STAT', stat, value: Number(e.target.value) })}
                    className={styles.slider}
                  />
                  <span className={styles.sliderVal}>{Math.round(val)}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Actions de debug */}
          <section className={styles.section}>
            <p className={styles.sectionLabel}>🎮 Actions</p>
            <div className={styles.actions}>
              <button onClick={() => dispatch({ type: 'DEV_TRIGGER_SULK' })}>😤 Ronchonnement</button>
              <button onClick={() => dispatch({ type: 'DEV_ADD_DIRT' })}>💩 Ajouter caca</button>
              <button onClick={() => dispatch({ type: 'DEV_ADD_SICKNESS' })}>🤒 Rendre malade</button>
              <button onClick={() => dispatch({ type: 'DEV_DRAIN_STATS' })}>📉 Vider les jauges</button>
              <button onClick={() => dispatch({ type: 'DEV_FILL_STATS' })}>📈 Remplir les jauges</button>
              <button onClick={() => dispatch({ type: 'DEV_NEXT_STAGE' })}>⏩ Stade suivant</button>
              <button onClick={() => dispatch({ type: 'DEV_ADD_CURRENCY', amount: 50 })}>🪙 +50 pièces</button>
              <button onClick={() => dispatch({ type: 'DEV_ADD_CURRENCY', amount: 500 })}>🪙 +500 pièces</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_HAT', id: 'straw' })}>🎩 Chapeau paille</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_HAT', id: 'cowboy' })}>🤠 Chapeau cowboy</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_HAT', id: 'santa' })}>🎅 Chapeau Noël</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_HAT', id: 'pirate' })}>🏴‍☠️ Chapeau pirate</button>
              <button onClick={() => dispatch({ type: 'EQUIP_HAT', id: null })}>❌ Retirer chapeau</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_COLOR', id: 'purple' })}>💜 Couleur violet</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_PLUSH', id: 'dragon' })}>🐲 Doudou dragon</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_TOY', id: 'guitar' })}>🎸 Jouet guitare</button>
              <button onClick={() => dispatch({ type: 'DEV_GIVE_ADULT_ITEM', id: 'rocket' })}>🚀 Item adulte</button>
            </div>
          </section>

          <button
            className={styles.reset}
            onClick={() => {
              if (confirm('Réinitialiser BebePoulpette ?')) dispatch({ type: 'RESET' });
            }}
          >
            🔄 Reset complet
          </button>
        </div>
      )}
    </div>
  );
}
