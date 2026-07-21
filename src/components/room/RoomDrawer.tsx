import { useEffect, useMemo, useRef, useState } from 'react';
import { useGameState } from '@/hooks/useGame';
import { SHOP_PLUSHES, SHOP_TOYS, SHOP_HATS, SHOP_ADULT_ITEMS } from '@/game/types';
import type { LifeStage } from '@/game/types';
import { OctopusSvg } from '@/components/pet/svg/OctopusSvg';
import { EggSvg } from '@/components/pet/svg/EggSvg';
import { deriveEmotion } from '@/game/engine/mood';
import { getEvolutionTier } from '@/game/engine/evolution';
import styles from './RoomDrawer.module.scss';

interface Props { onClose: () => void; }

const PLUSH_POSITIONS = [
  { left:  6, bottom: 14 },
  { left: 14, bottom: 12 },
  { left:  4, bottom: 28 },
  { left: 18, bottom: 26 },
  { left: 72, bottom: 14 },
  { left: 80, bottom: 12 },
  { left: 76, bottom: 26 },
  { left: 86, bottom: 22 },
  { left: 10, bottom: 40 },
  { left: 82, bottom: 38 },
  { left: 24, bottom: 38 },
];

const TOY_POSITIONS = [
  { left:  5, bottom: 12 },
  { left: 16, bottom: 10 },
  { left: 26, bottom: 14 },
  { left: 68, bottom: 14 },
  { left: 78, bottom: 10 },
  { left: 88, bottom: 12 },
];

const HAT_SHELF_X = [12, 32, 52, 72];

const ADULT_POSITIONS = [
  { left:  4, bottom: 12 },
  { left: 74, bottom: 10 },
  { left: 14, bottom: 10 },
  { left: 84, bottom: 10 },
  { left: 44, bottom: 42 },
];

const STAGE_LABELS: Record<LifeStage, string> = {
  egg:   'Nurserie 🥚',
  baby:  'Chambre de bébé 🍼',
  child: "Chambre d'enfant 🎨",
  teen:  "Chambre d'ado 🎧",
  adult: 'Appartement 🏙️',
};

const ADULT_LABEL_HOUSE = 'Maison à Audun 🏡';

function isNightTime(): boolean {
  const h = new Date().getHours();
  return h >= 20 || h < 7;
}

function buildPhrases(
  pet: ReturnType<typeof useGameState>['pet'],
  plushItems: typeof SHOP_PLUSHES,
  toyItems: typeof SHOP_TOYS,
): string[] {
  const phrases: string[] = [];
  if (pet.isSleeping)              { phrases.push('Zzz... 💤', '...zZz...', 'Ne me réveille pas... 😴'); }
  if (pet.sickness)                { phrases.push("J'me sens pas bien... 🤒", 'J\'ai besoin de médicaments...'); }
  if (pet.sulking)                 { phrases.push('Hmph.', 'Je suis pas contente. 😤', '...'); }
  if (pet.stats.hunger < 30)       { phrases.push('J\'ai faim... 🍽️', 'Mon ventre gargouille !', 'On mange quoi ?'); }
  if (pet.stats.happiness > 80)    { phrases.push('Trop fort choupisson !', 'C\'est la meilleure journée !', 'Je t\'aime chatChoux ! 💜'); }
  if (pet.stats.love > 75)         { phrases.push('Tu penses à moi ! 🥰', 'Je t\'aime fort fort fort !'); }
  if (pet.stats.energy < 25)       { phrases.push('Je suis fatiguée... 😪', 'J\'ai envie de dormir...'); }
  if (plushItems.length > 0)       { phrases.push('Trop bien mes doudous 🥰', 'Gros dodo avec mon doudous'); }
  if (toyItems.length > 0)         { phrases.push('On joue ? 🎯', `Mon ${toyItems[0]!.name} est trop cool !`, 'Je veux jouer !'); }
  if (plushItems.length >= 4)      { phrases.push('J\'ai plein de truc', 'J\'en veux encore plus... 👀'); }
  // fallback universel
  phrases.push('Ma chambre est trop belle !', 'Je t\'aime ! 💜', 'Gros dodo après', 'On fait quoi ???', 'Bou !', 'Coucou chatChoux', 'Regarde c\'est ma chambre');
  return phrases;
}

export function RoomDrawer({ onClose }: Props) {
  const state = useGameState();
  const { pet, equippedHat, equippedColor, ownedPlushes, ownedToys, ownedHats, ownedAdultItems } = state;
  const emotion  = deriveEmotion(pet);
  const tier     = getEvolutionTier(pet.evolutionScore);
  const stage    = pet.stage;
  const isNight  = isNightTime() || pet.isSleeping;

  const [visible,    setVisible]    = useState(false);
  const [tappedId,   setTappedId]   = useState<string | null>(null);
  const [speechText, setSpeechText] = useState<string | null>(null);

  const startYRef  = useRef<number | null>(null);
  const drawerRef  = useRef<HTMLDivElement>(null);
  const decorRef   = useRef<HTMLDivElement>(null);
  const floorRef   = useRef<HTMLDivElement>(null);
  const speechTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapTimer    = useRef<ReturnType<typeof setTimeout> | null>(null);

  const plushItems  = ownedPlushes.map((id) => SHOP_PLUSHES.find((p) => p.id === id)!).filter(Boolean);
  const toyItems    = ownedToys.map((id) => SHOP_TOYS.find((t) => t.id === id)!).filter(Boolean);
  const hatItems    = ownedHats.map((id) => SHOP_HATS.find((h) => h.id === id)!).filter(Boolean);
  const hasHouse    = ownedAdultItems.includes('house');
  // La Maison à Audun est un déménagement (change le décor de la chambre), pas un objet affiché à part.
  const adultItems  = ownedAdultItems.filter((id) => id !== 'house').map((id) => SHOP_ADULT_ITEMS.find((i) => i.id === id)!).filter(Boolean);
  const hasAnything = plushItems.length + toyItems.length + hatItems.length + adultItems.length > 0;

  // Animation d'entrée
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  // C — Bulles de dialogue contextuelles
  useEffect(() => {
    const phrases = buildPhrases(pet, plushItems, toyItems);
    function showNext() {
      const pick = phrases[Math.floor(Math.random() * phrases.length)]!;
      setSpeechText(pick);
      speechTimer.current = setTimeout(() => {
        setSpeechText(null);
        // Prochaine bulle dans 6–10s
        speechTimer.current = setTimeout(showNext, 6000 + Math.random() * 4000);
      }, 3000);
    }
    // Première bulle après 2s
    speechTimer.current = setTimeout(showNext, 2000);
    return () => { if (speechTimer.current) clearTimeout(speechTimer.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // E — Parallaxe gyroscope
  useEffect(() => {
    function onOrientation(e: DeviceOrientationEvent) {
      const x = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 30));
      const y = Math.max(-1, Math.min(1, ((e.beta ?? 0) - 30) / 30));
      if (decorRef.current) decorRef.current.style.transform = `translate(${x * 10}px, ${y * 5}px)`;
      if (floorRef.current)  floorRef.current.style.transform  = `translate(${x * 4}px, ${y * 2}px)`;
    }
    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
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

  // F — Tap pour afficher le nom
  function handleTap(id: string) {
    setTappedId(id);
    if (tapTimer.current) clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => setTappedId(null), 1500);
  }

  // B — Classe Poulpette selon items
  const petAnimClass = (() => {
    if (plushItems.length > 0 && pet.stats.happiness > 60) return styles.petHug;
    if (toyItems.length > 0) return styles.petPlay;
    return '';
  })();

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
        <p className={styles.roomTitle}>{stage === 'adult' && hasHouse ? ADULT_LABEL_HOUSE : STAGE_LABELS[stage]}</p>

        {/* G — Compteur de collection */}
        {hasAnything && (
          <div className={styles.collectionBar}>
            {plushItems.length > 0  && <span>🧸 {plushItems.length}/{SHOP_PLUSHES.length}</span>}
            {toyItems.length > 0    && <span>🎮 {toyItems.length}/{SHOP_TOYS.length}</span>}
            {hatItems.length > 0    && <span>🎩 {hatItems.length}/{SHOP_HATS.length}</span>}
            {adultItems.length > 0  && <span>🏠 {adultItems.length}/{SHOP_ADULT_ITEMS.length - 1}</span>}
          </div>
        )}

        {/* Chambre */}
        <div className={`${styles.room} ${styles[`room_${stage}`]} ${isNight ? styles.roomNight : ''}`}>

          {/* D — Particules d'ambiance */}
          <RoomParticles stage={stage} />

          {/* Décor mural */}
          <RoomDecor stage={stage} decorRef={decorRef} hasHouse={hasHouse} />

          {/* Étagère à chapeaux */}
          {hatItems.length > 0 && (
            <div className={styles.hatShelf}>
              <div className={styles.shelfBoard} />
              {hatItems.map((hat, i) => (
                <span
                  key={hat.id}
                  className={`${styles.hatItem} ${equippedHat === hat.id ? styles.hatEquipped : ''}`}
                  style={{ left: `${HAT_SHELF_X[i] ?? (i * 20)}%`, position: 'absolute' }}
                  onClick={() => handleTap(hat.id)}
                >
                  <HatEmoji kind={hat.id} />
                  {tappedId === hat.id && <span className={styles.itemLabel}>{hat.name}</span>}
                </span>
              ))}
            </div>
          )}

          {/* Items adulte */}
          {adultItems.map((item, i) => (
            <span
              key={item.id}
              className={styles.adultItem}
              style={{ left: `${ADULT_POSITIONS[i]?.left ?? 10}%`, bottom: `${ADULT_POSITIONS[i]?.bottom ?? 10}%`, position: 'absolute' }}
              onClick={() => handleTap(item.id)}
            >
              {item.emoji}
              {tappedId === item.id && <span className={styles.itemLabel}>{item.name}</span>}
            </span>
          ))}

          {/* C — Bulle de dialogue + B — Poulpette réagit + Pieuvre */}
          <div className={`${styles.petInRoom} ${petAnimClass}`}>
            {speechText && <div className={styles.speechBubble}>{speechText}</div>}
            {stage === 'egg'
              ? <EggSvg />
              : <OctopusSvg emotion={emotion} stage={stage} tier={tier} equippedHat={equippedHat} equippedColor={equippedColor} />
            }
          </div>

          {/* Doudous */}
          {plushItems.map((plush, i) => (
            <span
              key={plush.id}
              className={styles.plushItem}
              style={{
                left: `${PLUSH_POSITIONS[i]?.left ?? (i * 12)}%`,
                bottom: `${PLUSH_POSITIONS[i]?.bottom ?? 12}%`,
                animationDelay: `${i * 0.3}s`,
                position: 'absolute',
              }}
              onClick={() => handleTap(plush.id)}
            >
              {plush.emoji}
              {tappedId === plush.id && <span className={styles.itemLabel}>{plush.name}</span>}
            </span>
          ))}

          {/* Jouets */}
          {toyItems.map((toy, i) => (
            <span
              key={toy.id}
              className={styles.toyItem}
              style={{
                left: `${TOY_POSITIONS[i]?.left ?? (i * 16)}%`,
                bottom: `${TOY_POSITIONS[i]?.bottom ?? 12}%`,
                animationDelay: `${i * 0.25}s`,
                position: 'absolute',
              }}
              onClick={() => handleTap(toy.id)}
            >
              {toy.emoji}
              {tappedId === toy.id && <span className={styles.itemLabel}>{toy.name}</span>}
            </span>
          ))}

          {/* Sol */}
          <div ref={floorRef} className={styles.floor} />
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
function RoomDecor({ stage, decorRef, hasHouse }: { stage: LifeStage; decorRef: React.Ref<HTMLDivElement>; hasHouse: boolean }) {
  switch (stage) {
    case 'egg':
      return (
        <div ref={decorRef} className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '10%', top: '8%' }}>⭐</span>
          <span className={styles.decorItem} style={{ left: '80%', top: '12%' }}>🌙</span>
          <span className={styles.decorItem} style={{ left: '45%', top: '6%' }}>✨</span>
          <span className={styles.decorItem} style={{ left: '25%', top: '18%' }}>💫</span>
          <span className={styles.decorItem} style={{ left: '65%', top: '20%' }}>⭐</span>
        </div>
      );
    case 'baby':
      return (
        <div ref={decorRef} className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '8%', top: '10%' }}>🌈</span>
          <span className={styles.decorItem} style={{ left: '75%', top: '8%' }}>☁️</span>
          <span className={styles.decorItem} style={{ left: '42%', top: '5%' }}>🌟</span>
          <span className={styles.decorItem} style={{ left: '22%', top: '20%' }}>🍭</span>
          <span className={styles.decorItem} style={{ left: '68%', top: '18%' }}>🎀</span>
          <div className={styles.crib}>🛏️</div>
        </div>
      );
    case 'child':
      return (
        <div ref={decorRef} className={styles.decor}>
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
        <div ref={decorRef} className={styles.decor}>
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
        <div ref={decorRef} className={styles.decor}>
          <span className={styles.decorItem} style={{ left: '5%', top: '8%' }}>🌿</span>
          <span className={styles.decorItem} style={{ left: '80%', top: '6%' }}>🖼️</span>
          <span className={styles.decorItem} style={{ left: '40%', top: '4%' }}>💡</span>
          <span className={styles.decorItem} style={{ left: '20%', top: '22%' }}>☕</span>
          <span className={styles.decorItem} style={{ left: '72%', top: '20%' }}>📰</span>
          <div className={styles.window}>
            <div className={styles.windowFrame}>
              <div className={styles.windowPane}>
                <div className={styles.windowSky}>
                  <div className={styles.windowSun} />
                  <div className={styles.windowSkyline} />
                </div>
              </div>
              <div className={styles.windowCrossV} />
              <div className={styles.windowCrossH} />
            </div>
            <div className={styles.windowSill} />
          </div>

          {/* Après déménagement : Maison à Audun — salon simple */}
          {hasHouse && (
            <>
              <div className={styles.tv}>
                <div className={styles.tvScreen}>
                  <div className={styles.tvGlow} />
                </div>
                <div className={styles.tvStand} />
              </div>
              <div className={styles.console}>
                <div className={styles.consoleBody} />
                <div className={styles.consoleCartridge}>🧑‍🌾</div>
              </div>
              <div className={styles.sofa}>
                <div className={styles.sofaBack} />
                <div className={styles.sofaSeat} />
                <div className={styles.sofaArm} data-side="left" />
                <div className={styles.sofaArm} data-side="right" />
                <div className={styles.sofaCushion} />
              </div>
            </>
          )}
        </div>
      );
  }
}

// D — Particules d'ambiance par stade
const PARTICLE_CONFIG: Record<LifeStage, { emoji: string; count: number; className: string }> = {
  egg:   { emoji: '★',  count: 12, className: 'particleStar'     },
  baby:  { emoji: '○',  count: 10, className: 'particleBubble'   },
  child: { emoji: '▪',  count: 14, className: 'particleConfetti' },
  teen:  { emoji: '·',  count: 15, className: 'particleNeon'     },
  adult: { emoji: '🌸', count: 8,  className: 'particlePetal'    },
};

function RoomParticles({ stage }: { stage: LifeStage }) {
  const config = PARTICLE_CONFIG[stage];
  const particles = useMemo(() =>
    Array.from({ length: config.count }, (_, i) => ({
      id: i,
      left:  Math.random() * 90 + 5,
      top:   Math.random() * 60 + 5,
      delay: Math.random() * 4,
      size:  Math.random() * 0.6 + 0.7,
    })),
  // Générer une seule fois au montage
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [stage]);

  return (
    <div className={styles.particles} aria-hidden>
      {particles.map((p) => (
        <span
          key={p.id}
          className={`${styles.particle} ${styles[config.className as keyof typeof styles] ?? ''}`}
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            animationDelay: `${p.delay}s`,
            fontSize: `${p.size}em`,
          }}
        >
          {config.emoji}
        </span>
      ))}
    </div>
  );
}

function HatEmoji({ kind }: { kind: string }) {
  const map: Record<string, string> = { straw: '👒', cowboy: '🤠', santa: '🎅', pirate: '🏴‍☠️', sunglasses: '🕶️', astronaut: '🪖' };
  return <>{map[kind] ?? '🎩'}</>;
}
