/**
 * Web Audio API synthesized audio effects for tactile feedback & civic siren.
 * Requires zero external audio files.
 */

class AudioService {
  private ctx: AudioContext | null = null;
  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private isSirenPlaying = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Pleasant subtle button click / switch chime
  playClickChime() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08); // A5

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (e) {
      // Audio might be blocked by browser policy prior to user interaction
    }
  }

  // Official success confirmation chime (Major chord)
  playSuccessChime() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.value = freq;

        const startTime = ctx.currentTime + idx * 0.06;
        gain.gain.setValueAtTime(0.1, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.28);
      });
    } catch (e) {
      // Audio suppressed
    }
  }

  // High-decibel civil defense emergency siren oscillator
  startEmergencySiren(): boolean {
    try {
      const ctx = this.getContext();
      if (!ctx) return false;

      if (this.isSirenPlaying) {
        this.stopEmergencySiren();
        return false;
      }

      this.sirenOsc = ctx.createOscillator();
      this.sirenGain = ctx.createGain();

      this.sirenOsc.type = 'sawtooth';
      this.sirenGain.gain.setValueAtTime(0.18, ctx.currentTime);

      // Pitch sweep up and down
      const startTime = ctx.currentTime;
      for (let i = 0; i < 30; i++) {
        const t = startTime + i * 1.5;
        this.sirenOsc.frequency.setValueAtTime(500, t);
        this.sirenOsc.frequency.linearRampToValueAtTime(950, t + 0.75);
        this.sirenOsc.frequency.linearRampToValueAtTime(500, t + 1.5);
      }

      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(ctx.destination);

      this.sirenOsc.start();
      this.isSirenPlaying = true;
      return true;
    } catch (e) {
      return false;
    }
  }

  stopEmergencySiren() {
    try {
      if (this.sirenOsc) {
        this.sirenOsc.stop();
        this.sirenOsc.disconnect();
        this.sirenOsc = null;
      }
      this.isSirenPlaying = false;
    } catch (e) {
      this.isSirenPlaying = false;
    }
  }

  isSirenActive(): boolean {
    return this.isSirenPlaying;
  }
}

export const audioService = new AudioService();
