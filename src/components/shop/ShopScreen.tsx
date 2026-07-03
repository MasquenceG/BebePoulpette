import { useGameDispatch, useGameState } from '@/hooks/useGame';
import type { AdultItemKind, ColorKind, HatKind, LifeStage, PlushKind, ToyKind } from '@/game/types';
import { SHOP_HATS, SHOP_COLORS, SHOP_PLUSHES, SHOP_TOYS, SHOP_ADULT_ITEMS } from '@/game/types';
import { Hat } from '@/components/pet/svg/Hats';
import styles from './ShopScreen.module.scss';

const STAGE_ORDER: LifeStage[] = ['egg', 'baby', 'child', 'teen', 'adult'];
function stageGte(a: LifeStage, b: LifeStage) {
  return STAGE_ORDER.indexOf(a) >= STAGE_ORDER.indexOf(b);
}

interface Props { onClose: () => void; }

export function ShopScreen({ onClose }: Props) {
  const { currency, pet, ownedHats, equippedHat, ownedColors, equippedColor,
          ownedPlushes, ownedToys, ownedAdultItems } = useGameState();
  const dispatch = useGameDispatch();
  const stage = pet.stage;

  function buyHat(id: HatKind, price: number) {
    if (ownedHats.includes(id)) dispatch({ type: 'EQUIP_HAT', id: equippedHat === id ? null : id });
    else if (currency >= price) dispatch({ type: 'BUY_HAT', id });
  }
  function buyColor(id: ColorKind, price: number) {
    if (ownedColors.includes(id)) dispatch({ type: 'EQUIP_COLOR', id });
    else if (currency >= price) dispatch({ type: 'BUY_COLOR', id });
  }
  function buyPlush(id: PlushKind, price: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (!ownedPlushes.includes(id) && currency >= price) dispatch({ type: 'BUY_PLUSH', id });
  }
  function buyToy(id: ToyKind, price: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (!ownedToys.includes(id) && currency >= price) dispatch({ type: 'BUY_TOY', id });
  }
  function buyAdult(id: AdultItemKind, price: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (!ownedAdultItems.includes(id) && currency >= price) dispatch({ type: 'BUY_ADULT_ITEM', id });
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

        <div className={styles.header}>
          <span className={styles.title}>🛍️ Boutique</span>
          <span className={styles.balance}>🪙 {currency}</span>
          <button className={styles.close} onClick={onClose}>✕</button>
        </div>

        {/* ── Couleurs (dès bébé) ── */}
        {stageGte(stage, 'baby') && (
          <section className={styles.section}>
            <p className={styles.sectionLabel}>🎨 Couleurs</p>
            <div className={styles.grid}>
              {SHOP_COLORS.map((col) => {
                const owned     = ownedColors.includes(col.id);
                const active    = equippedColor === col.id;
                const canAfford = currency >= col.price;
                return (
                  <button
                    key={col.id}
                    className={`${styles.item} ${active ? styles.equipped : ''} ${!owned && !canAfford ? styles.locked : ''}`}
                    onClick={() => buyColor(col.id, col.price)}
                  >
                    <span className={styles.colorSwatch} style={{ background: col.body, boxShadow: `0 3px 0 ${col.shadow}` }} />
                    <span className={styles.itemName}>{col.name}</span>
                    <span className={styles.itemAction}>
                      {active ? '✅ Active' : owned ? 'Choisir' : col.price === 0 ? 'Gratuit' : `🪙 ${col.price}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Doudous (bébé uniquement) ── */}
        {stage === 'baby' && (
          <section className={styles.section}>
            <p className={styles.sectionLabel}>🧸 Doudous</p>
            <p className={styles.sectionHint}>Parce que chatChoux elle aime bien les doudous</p>
            <div className={styles.grid}>
              {SHOP_PLUSHES.map((p) => {
                const owned     = ownedPlushes.includes(p.id);
                const canAfford = currency >= p.price;
                return (
                  <button
                    key={p.id}
                    className={`${styles.item} ${owned ? styles.owned : ''} ${!owned && !canAfford ? styles.locked : ''}`}
                    onClick={(e) => buyPlush(p.id, p.price, e)}
                    disabled={owned}
                  >
                    <span className={styles.emoji}>{p.emoji}</span>
                    <span className={styles.itemName}>{p.name}</span>
                    <span className={styles.itemAction}>{owned ? '✅ Acheté' : `🪙 ${p.price}`}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Jouets (enfant et ado) ── */}
        {(stage === 'child') && (
          <section className={styles.section}>
            <p className={styles.sectionLabel}>🎮 Jouets</p>
            <p className={styles.sectionHint}>Y'a pas de lego c nul</p>
            <div className={styles.grid}>
              {SHOP_TOYS.map((t) => {
                const owned     = ownedToys.includes(t.id);
                const canAfford = currency >= t.price;
                return (
                  <button
                    key={t.id}
                    className={`${styles.item} ${owned ? styles.owned : ''} ${!owned && !canAfford ? styles.locked : ''}`}
                    onClick={(e) => buyToy(t.id, t.price, e)}
                    disabled={owned}
                  >
                    <span className={styles.emoji}>{t.emoji}</span>
                    <span className={styles.itemName}>{t.name}</span>
                    <span className={styles.itemAction}>{owned ? '✅ Acheté' : `🪙 ${t.price}`}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Chapeaux (ado et adulte) ── */}
        {stageGte(stage, 'teen') && (
          <section className={styles.section}>
            <p className={styles.sectionLabel}>🎩 Chapeaux</p>
            <div className={styles.grid}>
              {SHOP_HATS.map((hat) => {
                const owned     = ownedHats.includes(hat.id);
                const equipped  = equippedHat === hat.id;
                const canAfford = currency >= hat.price;
                return (
                  <button
                    key={hat.id}
                    className={`${styles.item} ${equipped ? styles.equipped : ''} ${!owned && !canAfford ? styles.locked : ''}`}
                    onClick={() => buyHat(hat.id, hat.price)}
                  >
                    <svg viewBox="0 0 100 60" className={styles.hatPreview} aria-hidden="true">
                      <Hat kind={hat.id} r={38} cx={50} cy={52} />
                    </svg>
                    <span className={styles.itemName}>{hat.name}</span>
                    <span className={styles.itemAction}>
                      {equipped ? '✅ Équipé' : owned ? 'Équiper' : `🪙 ${hat.price}`}
                    </span>
                  </button>
                );
              })}
              <button
                className={`${styles.item} ${equippedHat === null ? styles.equipped : ''}`}
                onClick={() => dispatch({ type: 'EQUIP_HAT', id: null })}
              >
                <span className={styles.noHatIcon}>🐙</span>
                <span className={styles.itemName}>Sans chapeau</span>
                <span className={styles.itemAction}>{equippedHat === null ? '✅ Actif' : 'Choisir'}</span>
              </button>
            </div>
          </section>
        )}

        {/* ── Items adulte ── */}
        {stage === 'adult' && (
          <section className={styles.section}>
            <p className={styles.sectionLabel}>🏆 Vie adulte</p>
            <div className={styles.grid}>
              {SHOP_ADULT_ITEMS.map((item) => {
                const owned     = ownedAdultItems.includes(item.id);
                const canAfford = currency >= item.price;
                return (
                  <button
                    key={item.id}
                    className={`${styles.item} ${owned ? styles.owned : ''} ${!owned && !canAfford ? styles.locked : ''}`}
                    onClick={(e) => buyAdult(item.id, item.price, e)}
                    disabled={owned}
                  >
                    <span className={styles.emoji}>{item.emoji}</span>
                    <span className={styles.itemName}>{item.name}</span>
                    <span className={styles.itemAction}>{owned ? '✅ Acheté' : `🪙 ${item.price}`}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {stage === 'egg' && (
          <p className={styles.empty}>La boutique ouvre à l'éclosion 🥚</p>
        )}
      </div>
    </div>
  );
}
