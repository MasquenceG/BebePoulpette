import { useEffect, useRef, useState } from 'react';
import { useGameState } from '@/hooks/useGame';
import { OctopusSvg } from '@/components/pet/svg/OctopusSvg';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import styles from './RocketScene.module.scss';

interface Props { onClose: () => void; }

export function RocketScene({ onClose }: Props) {
  const { pet, equippedHat, equippedColor } = useGameState();
  const emotion = deriveEmotion(pet);
  const tier    = getEvolutionTier(pet.evolutionScore);

  const [visible, setVisible] = useState(false);
  const startYRef = useRef<number | null>(null);

  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  function close() {
    setVisible(false);
    setTimeout(onClose, 350);
  }

  function onTouchStart(e: React.TouchEvent) {
    startYRef.current = e.touches[0]?.clientY ?? null;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (startYRef.current === null) return;
    const dy = (e.changedTouches[0]?.clientY ?? 0) - startYRef.current;
    if (dy > 60) close();
    startYRef.current = null;
  }

  return (
    <div
      className={`${styles.backdrop} ${visible ? styles.backdropVisible : ''}`}
      onClick={close}
    >
      <div
        className={`${styles.drawer} ${visible ? styles.drawerVisible : ''}`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Poignée swipe */}
        <div className={styles.handle} onClick={close} aria-label="Fermer la scène fusée">
          <div className={styles.handleBar} />
        </div>

        {/* Titre */}
        <p className={styles.sceneTitle}>🚀 En orbite !</p>

        {/* Scène — intérieur de la fusée */}
        <div className={styles.scene}>
          <div className={styles.cabin}>

            {/* Hublot montrant l'espace */}
            <div className={styles.porthole}>
              <div className={styles.portholeGlass}>
                <div className={styles.space}>
                  <span className={styles.star} style={{ left: '12%', top: '14%' }} />
                  <span className={styles.star} style={{ left: '78%', top: '10%' }} />
                  <span className={styles.star} style={{ left: '85%', top: '52%' }} />
                  <span className={styles.star} style={{ left: '18%', top: '68%' }} />
                  <span className={styles.star} style={{ left: '55%', top: '20%' }} />
                  <div className={styles.earth}>
                    <div className={styles.earthContinent1} />
                    <div className={styles.earthContinent2} />
                  </div>
                </div>
              </div>
              <div className={styles.portholeRing} />
              <div className={styles.portholeShine} />
            </div>

            {/* Panneau de contrôle */}
            <div className={styles.dashboard}>
              <div className={styles.screenPanel}>
                <div className={styles.radarSweep} />
                <span className={styles.blip} style={{ left: '30%', top: '40%' }} />
                <span className={styles.blip} style={{ left: '65%', top: '60%' }} />
              </div>
              <div className={styles.buttonRow}>
                <span className={`${styles.btn} ${styles.btnRed}`} />
                <span className={`${styles.btn} ${styles.btnYellow}`} />
                <span className={`${styles.btn} ${styles.btnGreen}`} />
              </div>
              <div className={styles.lever} />
            </div>

            {/* Siège pilote + pieuvre en scaphandre */}
            <div className={styles.seat}>
              <div className={styles.seatBack} />
              <div className={styles.petSeat}>
                <OctopusSvg
                  emotion={emotion}
                  stage="adult"
                  tier={tier}
                  equippedHat={equippedHat}
                  equippedColor={equippedColor}
                />
              </div>
              <div className={styles.seatBase} />
            </div>

            {/* Sol / structure intérieure */}
            <div className={styles.floorPanel} />
          </div>
        </div>

        <button className={styles.closeBtn} onClick={close}>Fermer ✕</button>
      </div>
    </div>
  );
}
