import { useEffect, useRef, useState } from 'react';
import { useGameState } from '@/hooks/useGame';
import { OctopusSvg } from '@/components/pet/svg/OctopusSvg';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import styles from './BoatScene.module.scss';

interface Props { onClose: () => void; }

export function BoatScene({ onClose }: Props) {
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
        <div className={styles.handle} onClick={close} aria-label="Fermer la scène bateau">
          <div className={styles.handleBar} />
        </div>

        {/* Titre */}
        <p className={styles.sceneTitle}>⛵ En mer !</p>

        {/* Scène */}
        <div className={styles.scene}>
          {/* Ciel */}
          <div className={styles.sky}>
            <div className={styles.sun} />
            <div className={`${styles.cloud} ${styles.cloud1}`} />
            <div className={`${styles.cloud} ${styles.cloud2}`} />

            {/* Île au loin */}
            <div className={styles.island}>
              <div className={styles.islandSand} />
              <div className={styles.islandLand} />
              <div className={styles.islandPalm}>
                <div className={styles.islandTrunk} />
                <div className={styles.islandLeaves}>
                  <span /><span /><span /><span /><span />
                </div>
              </div>
            </div>

            {/* Mouettes */}
            <div className={`${styles.gull} ${styles.gull1}`} />
            <div className={`${styles.gull} ${styles.gull2}`} />
          </div>

          {/* Mer */}
          <div className={styles.sea}>
            <div className={styles.waveLine1} />
            <div className={styles.waveLine2} />
            <div className={styles.waveLine3} />

            {/* Bateau */}
            <div className={styles.boat}>
              <div className={styles.petSeat}>
                <OctopusSvg
                  emotion={emotion}
                  stage="adult"
                  tier={tier}
                  equippedHat={equippedHat}
                  equippedColor={equippedColor}
                />
              </div>
              <div className={styles.mast} />
              <div className={styles.sail} />
              <div className={styles.hull} />
              <div className={styles.hullShine} />
            </div>
          </div>
        </div>

        <button className={styles.closeBtn} onClick={close}>Fermer ✕</button>
      </div>
    </div>
  );
}
