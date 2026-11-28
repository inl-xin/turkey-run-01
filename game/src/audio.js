// All sound is made here with WebAudio: short oscillator-and-noise effects (jump, corn,
// pie, a hit, a gobble, the grab and the escape fanfare) and a small looping harvest
// melody over a walking bass. No audio files. The context is created lazily on the
// first user gesture, and everything is silent when muted or when WebAudio is missing.

const MELODY = [ // A bouncy folk loop in C major, one note per beat at TEMPO.
  523, 659, 784, 659, 880, 784, 659, 587,
  523, 659, 784, 880, 784, 659, 587, 523,
];
const BASS = [131, 196, 175, 196, 131, 196, 175, 196];
const TEMPO = 0.21;

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let musicTimer = null;
  let beat = 0;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      context = new Ctor();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freqFrom, freqTo, seconds, type, volume, delay = 0) {
    if (muted || !ensure()) return;
    const t0 = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  function noise(seconds, volume, delay = 0) {
    if (muted || !ensure()) return;
    const t0 = context.currentTime + delay;
    const length = Math.max(1, Math.floor(context.sampleRate * seconds));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const gain = context.createGain();
    gain.gain.value = volume;
    source.connect(gain).connect(master);
    source.start(t0);
  }

  function scheduleBeat() {
    if (muted || !context) return;
    const note = MELODY[beat % MELODY.length];
    const bass = BASS[Math.floor(beat / 2) % BASS.length];
    tone(note, note, TEMPO * 0.92, 'triangle', 0.10);
    if (beat % 2 === 0) tone(bass, bass, TEMPO * 1.8, 'sine', 0.12);
    beat += 1;
  }

  return {
    /** Start the music loop (after a user gesture); safe to call again. */
    startMusic() {
      if (!ensure() || musicTimer !== null) return;
      scheduleBeat();
      musicTimer = window.setInterval(scheduleBeat, TEMPO * 1000);
    },
    stopMusic() {
      if (musicTimer !== null) window.clearInterval(musicTimer);
      musicTimer = null;
    },
    /** Flip the mute flag; returns the new state. */
    toggleMute() {
      muted = !muted;
      if (muted) this.stopMusic();
      return muted;
    },
    isMuted() { return muted; },
    jump() { tone(300, 720, 0.14, 'square', 0.10); },
    corn() { tone(880, 1320, 0.10, 'sine', 0.16); tone(1320, 1760, 0.10, 'sine', 0.10, 0.05); },
    pie() { tone(660, 660, 0.09, 'triangle', 0.16); tone(880, 880, 0.09, 'triangle', 0.16, 0.09); tone(1100, 1100, 0.14, 'triangle', 0.16, 0.18); },
    hit() { noise(0.16, 0.30); tone(220, 70, 0.22, 'sawtooth', 0.16); },
    gobble() {
      for (let i = 0; i < 4; i += 1) tone(700 + (i % 2) * 160, 420, 0.06, 'square', 0.10, i * 0.07);
    },
    spotted() { tone(1180, 1180, 0.08, 'square', 0.14); tone(1180, 1180, 0.10, 'square', 0.14, 0.11); },
    trip() { tone(500, 120, 0.25, 'triangle', 0.16); noise(0.10, 0.12, 0.05); },
    caught() {
      tone(392, 392, 0.18, 'triangle', 0.18); tone(370, 370, 0.18, 'triangle', 0.18, 0.18);
      tone(349, 349, 0.18, 'triangle', 0.18, 0.36); tone(311, 240, 0.45, 'triangle', 0.20, 0.54);
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((n, i) => tone(n, n, 0.16, 'triangle', 0.16, i * 0.12));
    },
  };
}
