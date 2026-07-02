// Pieuvre SVG paramétrable par stade (taille corps) et émotion (visage).
// viewBox 0 0 200 200 pour toutes les tailles → pas de saut de layout.
import type { Emotion, EvolutionTier, LifeStage } from '@/game/types';
import { Face } from './Face';

interface OctopusSvgProps {
  emotion: Emotion;
  stage: LifeStage;
  tier: EvolutionTier;
  eating?: boolean;
  cuddling?: boolean;
}

// Couleurs selon la qualité d'évolution (adult uniquement, cosmétique).
const TIER_COLORS: Record<EvolutionTier, { body: string; shadow: string; tentacles: string }> = {
  normal: { body: '#ff8c42', shadow: '#e9722a', tentacles: '#ff8c42' },
  good:   { body: '#ff7fbf', shadow: '#e0609f', tentacles: '#ff7fbf' },
  great:  { body: '#c07aff', shadow: '#9a52e0', tentacles: '#c07aff' },
};

// Rayon du corps selon le stade (baby petit → adult grand).
const STAGE_RADIUS: Record<LifeStage, number> = {
  egg: 0,   // jamais rendu par ce composant
  baby: 38,
  child: 46,
  teen: 52,
  adult: 58,
};

const CX = 100;
const CY = 90;

function Tentacle({
  angle,
  length,
  color,
  animDelay,
}: {
  angle: number;
  length: number;
  color: string;
  animDelay: string;
}) {
  const rad = (angle * Math.PI) / 180;
  const baseX = CX + Math.cos(rad) * 28;
  const baseY = CY + 30 + Math.sin(rad) * 14;
  const tipX = CX + Math.cos(rad) * length;
  const tipY = CY + 50 + Math.sin(rad) * length * 0.55;
  const ctrlX = (baseX + tipX) / 2 + Math.sin(rad) * 20;
  const ctrlY = (baseY + tipY) / 2 + 18;

  return (
    <path
      d={`M${baseX} ${baseY} Q${ctrlX} ${ctrlY} ${tipX} ${tipY}`}
      stroke={color}
      strokeWidth="13"
      strokeLinecap="round"
      fill="none"
      style={{ animationDelay: animDelay }}
      className="tentacle-anim"
    />
  );
}

const TENTACLE_ANGLES = [-75, -40, -10, 20, 55, 85, 115, 145];
const TENTACLE_LENGTHS = [68, 72, 74, 72, 68, 62, 66, 70];
const DELAYS = ['0s', '0.3s', '0.1s', '0.4s', '0.2s', '0.5s', '0.15s', '0.35s'];

export function OctopusSvg({ emotion, stage, tier, eating = false, cuddling = false }: OctopusSvgProps) {
  const colors = stage === 'adult' ? TIER_COLORS[tier] : TIER_COLORS.normal;
  const r = STAGE_RADIUS[stage];
  const bodyY = CY + 4;

  return (
    <svg
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
    >
      <style>{`
        .tentacle-anim {
          transform-origin: ${CX}px ${CY + 30}px;
          animation: bob-tentacle 2.4s ease-in-out infinite alternate;
        }
      `}</style>

      {/* Tentacules (derrière le corps) */}
      {TENTACLE_ANGLES.map((angle, i) => (
        <Tentacle
          key={i}
          angle={angle}
          length={TENTACLE_LENGTHS[i] ?? 68}
          color={colors.tentacles}
          animDelay={DELAYS[i] ?? '0s'}
        />
      ))}

      {/* Corps — ombre portée */}
      <ellipse cx={CX + 3} cy={bodyY + 5} rx={r + 2} ry={r * 0.9} fill={colors.shadow} opacity="0.35" />

      {/* Corps principal */}
      <ellipse cx={CX} cy={bodyY} rx={r} ry={r * 0.88} fill={colors.body} />

      {/* Reflet doux */}
      <ellipse
        cx={CX - r * 0.22}
        cy={bodyY - r * 0.28}
        rx={r * 0.28}
        ry={r * 0.22}
        fill="white"
        opacity="0.28"
        transform={`rotate(-25 ${CX - r * 0.22} ${bodyY - r * 0.28})`}
      />

      {/* Joues */}
      <circle cx={CX - r * 0.62} cy={bodyY + r * 0.15} r={r * 0.14} fill="#ff9eb5" opacity="0.6" />
      <circle cx={CX + r * 0.62} cy={bodyY + r * 0.15} r={r * 0.14} fill="#ff9eb5" opacity="0.6" />

      {/* Visage */}
      <Face emotion={emotion} eating={eating} cuddling={cuddling} />
    </svg>
  );
}
