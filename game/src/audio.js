// Synthesised sound only: short WebAudio blips, no audio files, no network.

export function makeSounds() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    } catch {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    if (audio.state === 'suspended') audio.resume();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + dur);
    gain.gain.setValueAtTime(vol, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    pickup() { tone(660, 0.09, 'sine', 0.12, 990); },
    craft() { tone(330, 0.12, 'triangle', 0.14, 520); setTimeout(() => tone(520, 0.1, 'triangle', 0.1, 660), 70); },
    hit() { tone(190, 0.08, 'square', 0.1, 90); },
    hurt() { tone(140, 0.18, 'sawtooth', 0.12, 70); },
    eat() { tone(440, 0.08, 'sine', 0.1, 560); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.14), i * 130)); },
    lose() { [330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.12), i * 160)); },
  };
}
