// Rendu SVG du stade œuf — pas de visage, juste l'œuf qui respire.
export function EggSvg() {
  return (
    <svg
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ width: '100%', height: '100%' }}
    >
      {/* Coquille */}
      <ellipse cx="100" cy="110" rx="60" ry="72" fill="#fff8f0" stroke="#f5d0a9" strokeWidth="3" />
      {/* Reflet */}
      <ellipse cx="80" cy="75" rx="12" ry="18" fill="white" opacity="0.45" transform="rotate(-20 80 75)" />
      {/* Petits points déco */}
      <circle cx="118" cy="100" r="4" fill="#ffccaa" opacity="0.7" />
      <circle cx="125" cy="120" r="3" fill="#ffccaa" opacity="0.5" />
      <circle cx="110" cy="135" r="2.5" fill="#ffccaa" opacity="0.5" />
      {/* Fissure (annonce l'éclosion) */}
      <path
        d="M96 86 l 4 10 l -3 6 l 5 8"
        stroke="#f5a97a"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
