import { useGameState } from '@/hooks/useGame';
import type { StatKey } from '@/game/types';
import { StatGauge } from './StatGauge';
import styles from './StatsPanel.module.scss';

interface GaugeConfig {
  key: StatKey;
  label: string;
  icon: string;
  color: string;
  variant: 'bar' | 'hearts';
}

// Couleurs reprises de _variables.scss (gardées ici pour le style inline des barres).
const GAUGES: GaugeConfig[] = [
  { key: 'hunger', label: 'Faim', icon: '🍽️', color: '#ffb347', variant: 'bar' },
  { key: 'energy', label: 'Énergie', icon: '💤', color: '#8e7cff', variant: 'bar' },
  { key: 'health', label: 'Santé', icon: '❤️‍🩹', color: '#5ad07a', variant: 'bar' },
  { key: 'happiness', label: 'Bonheur', icon: '😊', color: '#ffd23f', variant: 'hearts' },
  { key: 'love', label: 'Amour', icon: '💗', color: '#ff6f91', variant: 'hearts' },
];

export function StatsPanel() {
  const { pet } = useGameState();

  return (
    <section className={styles.panel} aria-label="Jauges de bebePoulpette">
      {GAUGES.map((g) => (
        <StatGauge
          key={g.key}
          label={g.label}
          icon={g.icon}
          color={g.color}
          value={pet.stats[g.key]}
          variant={g.variant}
        />
      ))}
    </section>
  );
}
