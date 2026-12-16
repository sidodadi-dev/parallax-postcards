// audio-synth.js — every sound is synthesized with WebAudio: find chimes that
// climb with the combo, a soft wrong-note buzz, hint shimmer, completion fanfare
// and a quiet ambient pad. No audio files, nothing loaded over the network.

export function createAudioSynth() {
  let context = null;
  let masterGain = null;
  let ambientNodes = null;
  let muted = false;

  function ensureContext() {
    if (context) {
      if (context.state === "suspended") context.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    masterGain = context.createGain();
    masterGain.gain.value = muted ? 0 : 0.5;
    masterGain.connect(context.destination);
    return true;
  }

  function tone(frequency, startOffset, duration, type = "sine", volume = 0.32) {
    if (!ensureContext()) return;
    const start = context.currentTime + startOffset;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    unlock() {
      ensureContext();
    },
    setMuted(nextMuted) {
      muted = nextMuted;
      if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
      if (muted) this.stopAmbient();
    },
    isMuted() {
      return muted;
    },
    playClick() {
      tone(660, 0, 0.09, "triangle", 0.18);
    },
    // The find chime climbs a pentatonic ladder as the combo grows.
    playFind(combo) {
      const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
      const base = ladder[Math.min(combo, ladder.length - 1)];
      tone(base, 0, 0.22, "sine", 0.34);
      tone(base * 1.5, 0.06, 0.26, "sine", 0.22);
      tone(base * 2, 0.12, 0.3, "triangle", 0.14);
    },
    playWrong() {
      tone(196, 0, 0.24, "sawtooth", 0.12);
      tone(185, 0.05, 0.26, "sawtooth", 0.1);
    },
    playHint() {
      tone(1567.98, 0, 0.3, "sine", 0.16);
      tone(2093, 0.09, 0.36, "sine", 0.12);
    },
    playTurn() {
      tone(440, 0, 0.14, "triangle", 0.2);
      tone(554.37, 0.1, 0.18, "triangle", 0.2);
    },
    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((frequency, i) => tone(frequency, i * 0.13, 0.42, "triangle", 0.28));
      tone(1318.51, notes.length * 0.13, 0.7, "sine", 0.24);
    },
    playTimeWarning() {
      tone(1174.66, 0, 0.12, "square", 0.08);
    },
    startAmbient() {
      if (muted || ambientNodes || !ensureContext()) return;
      const gain = context.createGain();
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.045, context.currentTime + 2.5);
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 640;
      const oscillators = [261.63, 329.63, 392].map((frequency) => {
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        oscillator.connect(filter);
        oscillator.start();
        return oscillator;
      });
      const lfo = context.createOscillator();
      const lfoGain = context.createGain();
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
      filter.connect(gain);
      gain.connect(masterGain);
      ambientNodes = { gain, oscillators, lfo };
    },
    stopAmbient() {
      if (!ambientNodes || !context) return;
      const nodes = ambientNodes;
      ambientNodes = null;
      nodes.gain.gain.linearRampToValueAtTime(0, context.currentTime + 0.6);
      window.setTimeout(() => {
        nodes.oscillators.forEach((oscillator) => oscillator.stop());
        nodes.lfo.stop();
      }, 700);
    },
  };
}
