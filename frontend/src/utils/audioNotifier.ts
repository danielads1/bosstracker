// Utilitário de áudio nativo utilizando Web Audio API
// Não depende de arquivos externos e funciona com alta performance

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Toca um alerta épico de respawn / boss disponível (chime de trombeta mística)
 */
export function playSpawnAlert() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // Sequência de notas triunfantes (C5, E5, G5, C6)
    const notes = [
      { freq: 523.25, time: 0, duration: 0.18 },
      { freq: 659.25, time: 0.12, duration: 0.18 },
      { freq: 783.99, time: 0.24, duration: 0.22 },
      { freq: 1046.50, time: 0.38, duration: 0.6 },
    ];

    notes.forEach(({ freq, time, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + time);

      // Envelopes de volume suaves para som nobre de sino/trompa
      gain.gain.setValueAtTime(0.001, now + time);
      gain.gain.exponentialRampToValueAtTime(0.3, now + time + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + duration);
    });
  } catch (err) {
    console.warn('Não foi possível reproduzir o áudio de alerta:', err);
  }
}

/**
 * Toca um alerta suave de proximidade (< 5 minutos)
 */
export function playUpcomingAlert() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 440, time: 0, duration: 0.15 },
      { freq: 554.37, time: 0.14, duration: 0.3 },
    ];

    notes.forEach(({ freq, time, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + time);

      gain.gain.setValueAtTime(0.001, now + time);
      gain.gain.exponentialRampToValueAtTime(0.2, now + time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      osc.stop(now + time + duration);
    });
  } catch (err) {
    console.warn('Não foi possível reproduzir o áudio de aviso:', err);
  }
}
