import type { Emotion } from '@/game/types';

// Repères faciaux dans le viewBox 0 0 200 200 de l'OctopusSvg.
const LEFT = 78;
const RIGHT = 122;
const EYE_Y = 84;
const MOUTH_Y = 112;

const INK = '#2b2b2b';
const WHITE = '#ffffff';
const BLUSH = '#ff7a9c';

function RoundEye({ x, droop = false }: { x: number; droop?: boolean }) {
  const py = droop ? EYE_Y + 3 : EYE_Y - 1;
  return (
    <g>
      <ellipse cx={x} cy={EYE_Y} rx={9} ry={10} fill={WHITE} stroke={INK} strokeWidth={1.5} />
      <circle cx={x} cy={py} r={4.6} fill={INK} />
      <circle cx={x - 1.6} cy={py - 1.8} r={1.6} fill={WHITE} />
    </g>
  );
}

function ClosedEye({ x, up }: { x: number; up: boolean }) {
  // up = sourire des yeux (‿) ; sinon paupière fermée (⌒)
  const d = up
    ? `M${x - 9} ${EYE_Y + 2} q9 -9 18 0`
    : `M${x - 9} ${EYE_Y} q9 8 18 0`;
  return <path d={d} stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
}

function HeartEye({ x }: { x: number }) {
  return (
    <path
      d={`M${x} ${EYE_Y + 6}
          c -6 -6 -11 -10 -11 -15
          a 5.5 5.5 0 0 1 11 -2
          a 5.5 5.5 0 0 1 11 2
          c 0 5 -5 9 -11 15 Z`}
      fill={BLUSH}
    />
  );
}

function AngryEye({ x, side }: { x: number; side: 'left' | 'right' }) {
  // Sourcil froncé vers le centre
  const bx1 = side === 'left' ? x - 10 : x + 10;
  const bx2 = side === 'left' ? x + 4  : x - 4;
  const by1 = EYE_Y - 14;
  const by2 = EYE_Y - 8;
  return (
    <g>
      <ellipse cx={x} cy={EYE_Y} rx={9} ry={10} fill={WHITE} stroke={INK} strokeWidth={1.5} />
      <circle cx={x} cy={EYE_Y + 2} r={4.6} fill={INK} />
      <circle cx={x - 1.6} cy={EYE_Y} r={1.6} fill={WHITE} />
      {/* sourcil diagonal vers le centre */}
      <path d={`M${bx1} ${by1} L${bx2} ${by2}`} stroke={INK} strokeWidth={2.8} strokeLinecap="round" />
    </g>
  );
}

function SwirlEye({ x }: { x: number }) {
  return (
    <path
      d={`M${x} ${EYE_Y} m -7 0 a 7 7 0 1 1 7 7 a 4 4 0 1 1 -4 -4`}
      stroke={INK}
      strokeWidth={2}
      fill="none"
      strokeLinecap="round"
    />
  );
}

function Tear({ x }: { x: number }) {
  return (
    <path
      d={`M${x} ${EYE_Y + 8} q -4 7 0 11 q 4 -4 0 -11 Z`}
      fill="#7ec8e3"
      opacity={0.9}
    />
  );
}

function Mouth({ emotion }: { emotion: Emotion }) {
  switch (emotion) {
    case 'sulk':
      // Bouche pincée — trait droit légèrement froncé
      return (
        <path
          d={`M88 ${MOUTH_Y + 4} q12 -3 24 0`}
          stroke={INK}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'happy':
    case 'love':
      return (
        <path
          d={`M86 ${MOUTH_Y} q14 16 28 0`}
          stroke={INK}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'hungry':
      return <ellipse cx={100} cy={MOUTH_Y + 3} rx={7} ry={9} fill={INK} />;
    case 'sad':
    case 'despair':
      return (
        <path
          d={`M86 ${MOUTH_Y + 6} q14 -12 28 0`}
          stroke={INK}
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'sick':
      return (
        <path
          d={`M86 ${MOUTH_Y + 2} q7 6 14 0 q7 -6 14 0`}
          stroke={INK}
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'sleeping':
      return <ellipse cx={100} cy={MOUTH_Y} rx={4} ry={3} fill={INK} opacity={0.7} />;
    case 'working':
      // Sourire léger et concentré — au travail mais sereine
      return (
        <path
          d={`M88 ${MOUTH_Y + 1} q12 8 24 0`}
          stroke={INK}
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
        />
      );
    case 'dirty':
    case 'neutral':
    default:
      return (
        <path
          d={`M90 ${MOUTH_Y + 2} q10 6 20 0`}
          stroke={INK}
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
        />
      );
  }
}

function Eyes({ emotion }: { emotion: Emotion }) {
  switch (emotion) {
    case 'happy':
      return (
        <>
          <ClosedEye x={LEFT} up />
          <ClosedEye x={RIGHT} up />
        </>
      );
    case 'sleeping':
      return (
        <>
          <ClosedEye x={LEFT} up={false} />
          <ClosedEye x={RIGHT} up={false} />
        </>
      );
    case 'love':
      return (
        <>
          <HeartEye x={LEFT} />
          <HeartEye x={RIGHT} />
        </>
      );
    case 'sick':
      return (
        <>
          <SwirlEye x={LEFT} />
          <SwirlEye x={RIGHT} />
        </>
      );
    case 'sulk':
      return (
        <>
          <AngryEye x={LEFT} side="left" />
          <AngryEye x={RIGHT} side="right" />
        </>
      );
    case 'sad':
    case 'hungry':
      return (
        <>
          <RoundEye x={LEFT} droop />
          <RoundEye x={RIGHT} droop />
        </>
      );
    case 'despair':
      return (
        <>
          <RoundEye x={LEFT} droop />
          <RoundEye x={RIGHT} droop />
          <Tear x={LEFT} />
          <Tear x={RIGHT} />
        </>
      );
    case 'working':
    case 'dirty':
    case 'neutral':
    default:
      return (
        <>
          <RoundEye x={LEFT} />
          <RoundEye x={RIGHT} />
        </>
      );
  }
}

function EatingMouth() {
  return (
    <g>
      {/* Bouche grande ouverte — animation open/close via CSS */}
      <style>{`
        @keyframes chomp {
          0%, 100% { ry: 11; }
          40%       { ry: 4;  }
          70%       { ry: 13; }
        }
        .chomp-mouth { animation: chomp 0.25s ease-in-out 2; }
      `}</style>
      <ellipse className="chomp-mouth" cx={100} cy={MOUTH_Y + 2} rx={10} ry={11} fill={INK} />
      <ellipse cx={100} cy={MOUTH_Y - 2} rx={9} ry={4} fill="#cc2255" />
    </g>
  );
}

export function Face({ emotion, eating = false, cuddling = false }: { emotion: Emotion; eating?: boolean; cuddling?: boolean }) {
  const showBlush = emotion === 'happy' || emotion === 'love' || eating || cuddling;
  const blushSize = cuddling ? 13 : 8;
  const blushOpacity = cuddling ? 0.75 : 0.55;

  let eyes: Emotion = emotion;
  if (eating) eyes = 'happy';
  if (cuddling) eyes = 'love';

  return (
    <g>
      {showBlush && (
        <>
          <circle cx={62} cy={100} r={blushSize} fill={BLUSH} opacity={blushOpacity} />
          <circle cx={138} cy={100} r={blushSize} fill={BLUSH} opacity={blushOpacity} />
        </>
      )}
      <Eyes emotion={eyes} />
      {eating
        ? <EatingMouth />
        : cuddling
          ? <path d={`M82 ${MOUTH_Y} q18 20 36 0`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
          : <Mouth emotion={emotion} />}
    </g>
  );
}
