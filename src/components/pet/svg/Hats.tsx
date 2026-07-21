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

function AstronautHelmet({ r, cx, cy }: HatProps) {
  // Casque scaphandre : le dôme doit épouser la forme réelle du corps de la
  // pieuvre pour l'englober en entier (pas la couper), pas juste un cercle
  // générique. Le corps est dessiné dans OctopusSvg.tsx en
  // `<ellipse cx={CX} cy={bodyY} rx={r} ry={r*0.88} />` — cx/cy reçus ici
  // SONT CX/bodyY. On calque donc le dôme sur ce même centre, avec un rayon
  // légèrement supérieur pour envelopper la tête sans la couper.
  const domeRx = r * 1.08;
  const domeRy = r * 0.98;
  const domeCy = cy;
  const domeBottom = domeCy + domeRy;
  const glassId = `astro-glass-${cx}-${cy}`;

  return (
    <g>
      <defs>
        <radialGradient id={glassId} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="rgba(230, 245, 255, 0.35)" />
          <stop offset="55%" stopColor="rgba(190, 225, 250, 0.22)" />
          <stop offset="100%" stopColor="rgba(150, 195, 230, 0.18)" />
        </radialGradient>
      </defs>
      {/* Col métallique — fine bande tout en bas du dôme, contre les tentacules */}
      <ellipse cx={cx} cy={domeBottom - 2} rx={domeRx * 0.7} ry={domeRy * 0.1} fill="#9aa0a6" stroke="#5c6066" strokeWidth={1.5} />
      <ellipse cx={cx} cy={domeBottom - 3} rx={domeRx * 0.7} ry={domeRy * 0.07} fill="#c4c9cf" opacity={0.7} />
      {/* Petits boulons décoratifs sur le col */}
      <circle cx={cx - domeRx * 0.55} cy={domeBottom - 2} r={1.6} fill="#6b6f75" />
      <circle cx={cx + domeRx * 0.55} cy={domeBottom - 2} r={1.6} fill="#6b6f75" />
      {/* Dôme de verre bombé — semi-transparent pour laisser voir le visage, calé sur la forme du corps */}
      <ellipse
        cx={cx}
        cy={domeCy}
        rx={domeRx}
        ry={domeRy}
        fill={`url(#${glassId})`}
        stroke="#2b2b2b"
        strokeWidth={2}
      />
      {/* Reflet lumineux façon verre bombé, en haut à gauche */}
      <ellipse
        cx={cx - domeRx * 0.4}
        cy={domeCy - domeRy * 0.45}
        rx={domeRx * 0.26}
        ry={domeRy * 0.3}
        fill="#ffffff"
        opacity={0.55}
      />
      <ellipse
        cx={cx + domeRx * 0.15}
        cy={domeCy - domeRy * 0.6}
        rx={domeRx * 0.09}
        ry={domeRy * 0.11}
        fill="#ffffff"
        opacity={0.4}
      />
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
    case 'astronaut': return <AstronautHelmet r={r} cx={cx} cy={cy} />;
  }
}
