import { SYNTH_TRACKS } from '../constants';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

export function playDtmf(key: string, volume = 0.2): void {
  const freqs = DTMF_FREQS[key];
  if (!freqs) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.25), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  gain.connect(ctx.destination);

  freqs.forEach((f) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.15);
  });
}

export function playStartupChime(volume = 0.35): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [329.63, 440.0, 523.25, 659.25];
  const now = ctx.currentTime;

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.085);
    gain.gain.setValueAtTime(0.0001, now + i * 0.085);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.02, volume * 0.16), now + i * 0.085 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.085);
    osc.stop(now + i * 0.085 + 0.75);
  });
}

class SynthPlayer {
  private timer: number | null = null;
  private step = 0;
  private trackIndex = 0;
  private volume = 0.5;
  private playing = false;

  start(trackIndex: number, volume = 0.5) {
    this.stop();
    this.trackIndex = trackIndex % SYNTH_TRACKS.length;
    this.volume = volume;
    this.playing = true;
    this.playStep();
    this.timer = window.setInterval(() => {
      if (this.playing) this.playStep();
    }, 620);
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private playStep() {
    const ctx = getAudioContext();
    if (!ctx) return;
    const track = SYNTH_TRACKS[this.trackIndex] || SYNTH_TRACKS[0];
    const pattern = [0, 2, 1, 3, 2, 0, 3, 1];
    const noteIdx = pattern[this.step % pattern.length];
    const octaveShift = this.step % 16 >= 8 ? 1.5 : 1;
    const freq = track.baseFreqs[noteIdx] * (this.step % 4 === 0 ? 0.5 : 1) * octaveShift;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const pad = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    pad.type = 'triangle';
    pad.frequency.setValueAtTime(freq * 1.002, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, now);

    const peak = Math.max(0.001, this.volume * 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    osc.connect(filter);
    pad.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    pad.start(now);
    osc.stop(now + 1.0);
    pad.stop(now + 1.0);

    this.step += 1;
  }
}

export const synthPlayer = new SynthPlayer();
