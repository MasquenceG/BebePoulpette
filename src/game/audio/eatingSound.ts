let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

// Un seul "croc" : bruit blanc filtré + enveloppe courte, façon bouchée croquante.
function playBite(audioCtx: AudioContext, startAt: number) {
  const duration = 0.09;
  const bufferSize = Math.ceil(audioCtx.sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const bandpass = audioCtx.createBiquadFilter();
  bandpass.type = 'bandpass';
  const baseFreq = 700 + Math.random() * 500;
  bandpass.frequency.setValueAtTime(baseFreq, startAt);
  bandpass.Q.value = 0.7;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.5, startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  noise.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(audioCtx.destination);

  noise.start(startAt);
  noise.stop(startAt + duration + 0.02);
}

/** Joue une petite salve de croquements, façon mastication. */
export function playEatingSound() {
  const audioCtx = getContext();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const bites = 3 + Math.floor(Math.random() * 2); // 3 ou 4 bouchées
  let t = now;
  for (let i = 0; i < bites; i++) {
    playBite(audioCtx, t);
    t += 0.11 + Math.random() * 0.05;
  }
}
