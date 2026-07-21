import { useEffect, useRef, useState } from 'react';
import { useGameState } from '@/hooks/useGame';
import { OctopusSvg } from '@/components/pet/svg/OctopusSvg';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import styles from './CarScene.module.scss';

interface Props { onClose: () => void; }

export function CarScene({ onClose }: Props) {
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
        <div className={styles.handle} onClick={close} aria-label="Fermer la scène voiture">
          <div className={styles.handleBar} />
        </div>

        {/* Titre */}
        <p className={styles.sceneTitle}>🚗 Road trip en vacances !</p>

        {/* Scène */}
        <div className={styles.scene}>
          {/* Ciel */}
          <div className={styles.sky}>
            <div className={styles.sun} />
            <div className={`${styles.cloud} ${styles.cloud1}`} />
            <div className={`${styles.cloud} ${styles.cloud2}`} />
            <div className={`${styles.cloud} ${styles.cloud3}`} />

            {/* Collines */}
            <div className={styles.hills}>
              <div className={`${styles.hill} ${styles.hillBack}`} />
              <div className={`${styles.hill} ${styles.hillFront}`} />
            </div>

            {/* Palmiers */}
            <div className={`${styles.palm} ${styles.palm1}`}>
              <div className={styles.palmTrunk} />
              <div className={styles.palmLeaves}>
                <span /><span /><span /><span /><span /><span /><span />
              </div>
            </div>
            <div className={`${styles.palm} ${styles.palm2}`}>
              <div className={styles.palmTrunk} />
              <div className={styles.palmLeaves}>
                <span /><span /><span /><span /><span /><span /><span />
              </div>
            </div>
            <div className={`${styles.palm} ${styles.palm3}`}>
              <div className={styles.palmTrunk} />
              <div className={styles.palmLeaves}>
                <span /><span /><span /><span /><span /><span /><span />
              </div>
            </div>
          </div>

          {/* Route */}
          <div className={styles.road}>
            <div className={styles.roadLine} />
          </div>

          {/* Voiture */}
          <div className={styles.car}>
            <div className={styles.petSeat}>
              <OctopusSvg
                emotion={emotion}
                stage="adult"
                tier={tier}
                equippedHat={equippedHat}
                equippedColor={equippedColor}
              />
            </div>
            <div className={styles.carBody}>
              <div className={styles.windshield} />
            </div>
            <div className={styles.carHood} />
            <div className={styles.carBumperFront} />
            <div className={styles.carBumperBack} />
            <div className={styles.headlight} />
            <div className={styles.taillight} />
            <div className={styles.wheel} data-pos="front" />
            <div className={styles.wheel} data-pos="back" />
          </div>
        </div>

        <button className={styles.closeBtn} onClick={close}>Fermer ✕</button>
      </div>
    </div>
  );
}
