import { useEffect, useRef, useState } from 'react';
import { useGameState } from '@/hooks/useGame';
import { SHOP_PLUSHES, SHOP_TOYS, SHOP_HATS, SHOP_ADULT_ITEMS } from '@/game/types';
import type { LifeStage } from '@/game/types';
import { OctopusSvg } from '@/components/pet/svg/OctopusSvg';
import { EggSvg } from '@/components/pet/svg/EggSvg';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import styles from './RoomDrawer.module.scss';

interface Props { onClose: () => void; }

// Positions fixes dans la chambre pour les doudous (% left/bottom)
const PLUSH_POSITIONS = [
  { left:  6, bottom: 14 },
  { left: 14, bottom: 12 },
  { left:  4, bottom: 28 },
  { left: 18, bottom: 26 },
  { left: 72, bottom: 14 },
  { left: 80, bottom: 12 },
  { left: 76, bottom: 26 },
  { left: 86, bottom: 22 },
];

// Positions pour les jouets — en arc au sol
const TOY_POSITIONS = [
  { left:  5, bottom: 12 },
  { left: 16, bottom: 10 },
  { left: 26, bottom: 14 },
  { left: 68, bottom: 14 },
  { left: 78, bottom: 10 },
  { left: 88, bottom: 12 },
];

// Étagère chapeaux — rangée en haut
const HAT_SHELF_X = [12, 32, 52, 72]; // % left sur l'étagère

// Items adulte — disposés comme des meubles/décos
const ADULT_POSITIONS = [
  { left:  4, bottom: 12 },
  { left: 74, bottom: 10 },
  { left: 14, bottom: 10 },
  { left: 84, bottom: 10 },
];

const STAGE_LABELS: Record<LifeStage, string> = {
  egg: 'Nurserie 🥚',
  baby: 'Chambre de bébé 🍼',
  child: 'Chambre d\'enfant 🎨',
  teen: 'Chambre d\'ado 🎧',
  adult: 'Appartement 🏙️',
};

export function RoomDrawer({ onClose }: Props) {
  const state = useGameState();
  const { pet, equippedHat, equippedColor, ownedPlushes, ownedToys, ownedHats, ownedAdultItems } = state;
  const emotion = deriveEmotion(pet);
  const tier = getEvolutionTier(pet.evolutionScore);
  const stage = pet.stage;

  const [visible, setVisible] = useState(false);
  const startYRef = useRef<number | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Animation d'entrée
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  function close() {
    setVisible(false);
    setTimeout(onClose, 350);
  }

  // Swipe down pour fermer
  function onTouchStart(e: React.TouchEvent) {
    startYRef.current = e.touches[0]?.clientY ?? null;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (startYRef.current === null) return;
    const dy = (e.changedTouches[0]?.clientY ?? 0) - startYRef.current;
    if (dy > 60) close();
    startYRef.current = null;
  }

  const plushItems   = ownedPlushes.map((id) => SHOP_PLUSHES.find((p) => p.id === id)!).filter(Boolean);
  const toyItems     = ownedToys.map((id) => SHOP_TOYS.find((t) => t.id === id)!).filter(Boolean);
  const hatItems     = ownedHats.map((id) => SHOP_HATS.find((h) => h.id === id)!).filter(Boolean);
  const adultItems   = ownedAdultItems.map((id) => SHOP_ADULT_ITEMS.find((i) => i.id === id)!).filter(Boolean);

  const hasAnything = plushItems.length + toyItems.length + hatItems.length + adultItems.length > 0;

  return (
    <div
      className={`${styles.backdrop} ${visible ? styles.backdropVisible : ''}`}
      onClick={close}
    >
      <div
        ref={drawerRef}
        className={`${styles.drawer} ${styles[`stage_${stage}`]} ${visible ? styles.drawerVisible : ''}`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Poignée swipe */}
        <div className={styles.handle} onClick={close} aria-label="Fermer la chambre">
          <div className={styles.handleBar} />
        </div>

        {/* Titre */}
        <p className={styles.roomTitle}>{STAGE_LABELS[stage]}</p>

        {/* Chambre */}
        <div className={`${styles.room} ${styles[`room_${stage}`]}`}>

          {/* ── Décor mural selon stade ── */}
          <RoomDecor stage={stage} />

          {/* ── Étagère à chapeaux (ado+) ── */}
          {hatItems.length > 0 && (
            <div className={styles.hatShelf}>
              <div className={styles.shelfBoard} />
              {hatItems.map((hat, i) => (
                <span
                  key={hat.id}
                  className={`${styles.hatItem} ${equippedHat === hat.id ? styles.hatEquipped : ''}`}
                  style={{ left: `${HAT_SHELF_X[i] ?? (i * 20)}%` }}
                  title={hat.name}
                >
                  <HatEmoji kind={hat.id} />
                </span>
              ))}
            </div>
          )}

          {/* ── Items adulte (meubles) ── */}
          {adultItems.map((item, i) => (
            <span
              key={item.id}
              className={styles.adultItem}
              style={{ left: `${ADULT_POSITIONS[i]?.left ?? 10}%`, bottom: `${ADULT_POSITIONS[i]?.bottom ?? 10}%` }}
              title={item.name}
            >
              {item.emoji}
            </span>
          ))}

          {/* ── Pieuvre au centre ── */}
          <div className={styles.petInRoom}>
            {stage === 'egg'
              ? <EggSvg />
              : <OctopusSvg emotion={emotion} stage={stage} tier={tier} equippedHat={equippedHat} equippedColor={equippedColor} />
            }
          </div>

          {/* ── Doudous autour ── */}
          {plushItems.map((plush, i) => (
            <span
              key={plush.id}
              className={styles.plushItem}
              style={{
                left: `${PLUSH_POSITIONS[i]?.left ?? (i * 12)}%`,
                bottom: `${PLUSH_POSITIONS[i]?.bottom ?? 12}%`,
                animationDelay: `${i * 0.3}s`,
              }}
              title={plush.name}
            >
              {plush.emoji}
            </span>
          ))}

          {/* ── Jouets ── */}
          {toyItems.map((toy, i) => (
            <span
              key={toy.id}
              className={styles.toyItem}
              style={{
                left: `${TOY_POSITIONS[i]?.left ?? (i * 16)}%`,
                bottom: `${TOY_POSITIONS[i]?.bottom ?? 12}%`,
                animationDelay: `${i * 0.25}s`,
              }}
              title={toy.name}
            >
              {toy.emoji}
            </span>
          ))}

          {/* Sol */}
          <div className={styles.floor} />
        </div>

        {/* Message si chambre vide */}
        {!hasAnything && (
          <p className={styles.emptyHint}>
            {stage === 'egg'
              ? 'Éclos pour découvrir ta chambre !'
              : 'Achète des choses à la boutique 🛍️'}
          </p>
        )}

        <button className={styles.closeBtn} onClick={close}>Fermer ✕</button>
      </div>
    </div>
  );
}

// Décor mural spécifique au stade
function RoomDecor({ stage }: { stage: LifeStage }) {
  switch (stage) {
    case 'egg':
      return (
        <div className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '10%', top: '8%' }}>⭐</span>
          <span className={styles.decorItem} style={{ left: '80%', top: '12%' }}>🌙</span>
          <span className={styles.decorItem} style={{ left: '45%', top: '6%' }}>✨</span>
          <span className={styles.decorItem} style={{ left: '25%', top: '18%' }}>💫</span>
          <span className={styles.decorItem} style={{ left: '65%', top: '20%' }}>⭐</span>
        </div>
      );
    case 'baby':
      return (
        <div className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '8%', top: '10%' }}>🌈</span>
          <span className={styles.decorItem} style={{ left: '75%', top: '8%' }}>☁️</span>
          <span className={styles.decorItem} style={{ left: '42%', top: '5%' }}>🌟</span>
          <span className={styles.decorItem} style={{ left: '22%', top: '20%' }}>🍭</span>
          <span className={styles.decorItem} style={{ left: '68%', top: '18%' }}>🎀</span>
          {/* Mobile/lit */}
          <div className={styles.crib}>🛏️</div>
        </div>
      );
    case 'child':
      return (
        <div className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '5%', top: '8%' }}>🖼️</span>
          <span className={styles.decorItem} style={{ left: '78%', top: '6%' }}>🏆</span>
          <span className={styles.decorItem} style={{ left: '40%', top: '5%' }}>🌈</span>
          <span className={styles.decorItem} style={{ left: '20%', top: '22%' }}>✏️</span>
          <span className={styles.decorItem} style={{ left: '72%', top: '20%' }}>📚</span>
          <div className={styles.desk}>🖥️</div>
        </div>
      );
    case 'teen':
      return (
        <div className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '6%', top: '8%' }}>🎵</span>
          <span className={styles.decorItem} style={{ left: '82%', top: '10%' }}>🎮</span>
          <span className={styles.decorItem} style={{ left: '38%', top: '5%' }}>⚡</span>
          <span className={styles.decorItem} style={{ left: '18%', top: '22%' }}>📱</span>
          <span className={styles.decorItem} style={{ left: '70%', top: '20%' }}>🎧</span>
          <div className={styles.poster}>🌃</div>
        </div>
      );
    case 'adult':
      return (
        <div className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '5%', top: '8%' }}>🌿</span>
          <span className={styles.decorItem} style={{ left: '80%', top: '6%' }}>🖼️</span>
          <span className={styles.decorItem} style={{ left: '40%', top: '4%' }}>💡</span>
          <span className={styles.decorItem} style={{ left: '20%', top: '22%' }}>☕</span>
          <span className={styles.decorItem} style={{ left: '72%', top: '20%' }}>📰</span>
          <div className={styles.window}>🌇</div>
        </div>
      );
  }
}

function HatEmoji({ kind }: { kind: string }) {
  const map: Record<string, string> = { straw: '👒', cowboy: '🤠', santa: '🎅', pirate: '🏴‍☠️' };
  return <>{map[kind] ?? '🎩'}</>;
}
