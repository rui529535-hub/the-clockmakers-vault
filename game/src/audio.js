// Synthesized sound effects with WebAudio — no audio files, nothing loaded.
let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0, slideTo = null) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.05, when = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 22222;
  for (let i = 0; i < len; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    data[i] = (seed / 2147483648 - 0.5) * 2 * (1 - i / len);
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export function playEvent(event) {
  switch (event) {
    case 'pickup':
      tone(880, 0.12, 'triangle', 0.07);
      tone(1318, 0.18, 'triangle', 0.06, 0.09);
      break;
    case 'unlock':
      noiseBurst(0.08, 0.08);
      tone(196, 0.25, 'square', 0.04, 0.05);
      tone(392, 0.3, 'triangle', 0.07, 0.12);
      break;
    case 'locked':
      tone(140, 0.16, 'square', 0.05, 0, 110);
      break;
    case 'keypad':
      tone(1046, 0.07, 'sine', 0.05);
      break;
    case 'turn':
      noiseBurst(0.35, 0.06);
      tone(98, 0.4, 'sawtooth', 0.035, 0, 73);
      tone(523, 0.2, 'triangle', 0.06, 0.3);
      break;
    case 'clue':
      tone(659, 0.2, 'sine', 0.05);
      tone(784, 0.25, 'sine', 0.05, 0.14);
      break;
    case 'hint':
      tone(587, 0.15, 'sine', 0.045);
      break;
    case 'win':
      [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.45, 'triangle', 0.07, i * 0.16));
      noiseBurst(0.6, 0.03, 0.2);
      break;
    default:
      tone(440, 0.06, 'sine', 0.03);
  }
}
