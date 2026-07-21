// Chapeaux SVG dessinés en code — coordonnées pour viewBox 0 0 200 200, CX=100 CY=90
import type { HatKind } from '@/game/types';

interface HatProps { r: number; cx: number; cy: number; }

function StrawHat({ r, cx, cy }: HatProps) {
  const top = cy - r * 0.88 - 2;
  return (
    <g>
      {/* Bord large */}
      <ellipse cx={cx} cy={top + 14} rx={r * 0.85} ry={8} fill="#d4a843" opacity="0.95" />
      {/* Calotte */}
      <rect x={cx - r * 0.42} y={top - 18} width={r * 0.84} height={22} rx={6} fill="#e8c060" />
      {/* Tresse décorative */}
      <rect x={cx - r * 0.42} y={top + 2} width={r * 0.84} height={5} rx={2} fill="#b8872a" />
      {/* Ombres */}
      <ellipse cx={cx} cy={top + 14} rx={r * 0.85} ry={8} fill="none" stroke="#b8872a" strokeWidth="1.5" />
    </g>
  );
}

function CowboyHat({ r, cx, cy }: HatProps) {
  const top = cy - r * 0.88 - 2;
  return (
    <g>
      {/* Bord courbé */}
      <path
        d={`M${cx - r * 0.9} ${top + 16} Q${cx - r * 0.5} ${top + 26} ${cx} ${top + 18} Q${cx + r * 0.5} ${top + 10} ${cx + r * 0.9} ${top + 16}`}
        fill="#6b3a1f" stroke="#4a2510" strokeWidth="1.5"
      />
      {/* Calotte haute */}
      <path
        d={`M${cx - r * 0.38} ${top + 14} Q${cx - r * 0.4} ${top - 22} ${cx} ${top - 26} Q${cx + r * 0.4} ${top - 22} ${cx + r * 0.38} ${top + 14} Z`}
        fill="#7c4422"
      />
      {/* Bande */}
      <path
        d={`M${cx - r * 0.38} ${top + 10} Q${cx} ${top + 6} ${cx + r * 0.38} ${top + 10}`}
        stroke="#4a2510" strokeWidth="4" fill="none"
      />
    </g>
  );
}

function SantaHat({ r, cx, cy }: HatProps) {
  const top = cy - r * 0.88 - 2;
  return (
    <g>
      {/* Bande blanche */}
      <ellipse cx={cx} cy={top + 14} rx={r * 0.55} ry={7} fill="white" />
      {/* Bonnet rouge */}
      <path
        d={`M${cx - r * 0.52} ${top + 12} Q${cx - r * 0.3} ${top - 10} ${cx + r * 0.1} ${top - 36} Q${cx + r * 0.28} ${top - 8} ${cx + r * 0.52} ${top + 12} Z`}
        fill="#d42b2b"
      />
      {/* Pompon */}
      <circle cx={cx + r * 0.1} cy={top - 40} r={7} fill="white" />
    </g>
  );
}

function PirateHat({ r, cx, cy }: HatProps) {
  const top = cy - r * 0.88 - 2;
  return (
    <g>
      {/* Corps du bicorne */}
      <path
        d={`M${cx - r * 0.75} ${top + 14} Q${cx - r * 0.4} ${top - 6} ${cx} ${top - 10} Q${cx + r * 0.4} ${top - 6} ${cx + r * 0.75} ${top + 14} Z`}
        fill="#1a1a1a"
      />
      {/* Bordure blanche */}
      <path
        d={`M${cx - r * 0.75} ${top + 14} Q${cx - r * 0.4} ${top - 6} ${cx} ${top - 10} Q${cx + r * 0.4} ${top - 6} ${cx + r * 0.75} ${top + 14}`}
        fill="none" stroke="white" strokeWidth="3"
      />
      {/* Tête de mort */}
      <circle cx={cx} cy={top + 2} r={5} fill="white" />
      <circle cx={cx - 2} cy={top + 1} r={1.2} fill="#1a1a1a" />
      <circle cx={cx + 2} cy={top + 1} r={1.2} fill="#1a1a1a" />
      <path d={`M${cx - 2.5} ${top + 5} h1.5 v1.5 h1 V${top + 5} h1.5`} stroke="#1a1a1a" strokeWidth="0.8" fill="none" />
    </g>
  );
}

function SunglassesHat({ cx, cy }: HatProps) {
  // Les lunettes se posent sur les yeux, pas sur le crâne : les yeux sont
  // dessinés par Face.tsx à EYE_Y=84 alors que Hat reçoit cy=bodyY=94,
  // soit un offset fixe de -10 par rapport à cy (voir OctopusSvg.tsx).
  const ey = cy - 10;
  const leftX = cx - 22;
  const rightX = cx + 22;
  const lensRx = 11;
  const lensRy = 10.5;
  const gradId = `sunglass-lens-${cx}-${cy}`;

  return (
    <g>
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#4a4a4a" />
          <stop offset="55%" stopColor="#222222" />
          <stop offset="100%" stopColor="#111111" />
        </radialGradient>
      </defs>
      {/* Branches courtes vers l'extérieur */}
      <path d={`M${leftX - lensRx} ${ey - 1} L${leftX - lensRx - 9} ${ey - 4}`} stroke="#2b2b2b" strokeWidth={2.4} strokeLinecap="round" />
      <path d={`M${rightX + lensRx} ${ey - 1} L${rightX + lensRx + 9} ${ey - 4}`} stroke="#2b2b2b" strokeWidth={2.4} strokeLinecap="round" />
      {/* Pont central */}
      <path d={`M${leftX + lensRx - 2} ${ey - 2} Q${cx} ${ey - 6} ${rightX - lensRx + 2} ${ey - 2}`} stroke="#2b2b2b" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      {/* Verre gauche */}
      <ellipse cx={leftX} cy={ey} rx={lensRx} ry={lensRy} fill={`url(#${gradId})`} stroke="#2b2b2b" strokeWidth={1.5} />
      <ellipse cx={leftX - 3.5} cy={ey - 3.5} rx={3} ry={1.8} fill="#ffffff" opacity={0.55} />
      {/* Verre droit */}
      <ellipse cx={rightX} cy={ey} rx={lensRx} ry={lensRy} fill={`url(#${gradId})`} stroke="#2b2b2b" strokeWidth={1.5} />
      <ellipse cx={rightX - 3.5} cy={ey - 3.5} rx={3} ry={1.8} fill="#ffffff" opacity={0.55} />
    </g>
  );
}

export function Hat({ kind, r, cx, cy }: { kind: HatKind } & HatProps) {
  switch (kind) {
    case 'straw':  return <StrawHat  r={r} cx={cx} cy={cy} />;
    case 'cowboy': return <CowboyHat r={r} cx={cx} cy={cy} />;
    case 'santa':  return <SantaHat  r={r} cx={cx} cy={cy} />;
    case 'pirate': return <PirateHat r={r} cx={cx} cy={cy} />;
    case 'sunglasses': return <SunglassesHat r={r} cx={cx} cy={cy} />;
  }
}
