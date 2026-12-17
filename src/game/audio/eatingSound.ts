const SOUND_URL = `${import.meta.env.BASE_URL}audio/nom-nom-nom.mp3`;

let template: HTMLAudioElement | null = null;

function getTemplate(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  if (!template) {
    template = new Audio(SOUND_URL);
    template.preload = 'auto';
  }
  return template;
}

/** Joue le bruit de mastication (nom-nom-nom). */
export function playEatingSound() {
  const base = getTemplate();
  if (!base) return;
  // Clone pour permettre des lectures qui se chevauchent (repas rapprochés).
  const sound = base.cloneNode(true) as HTMLAudioElement;
  sound.volume = 0.8;
  void sound.play().catch(() => {});
}
