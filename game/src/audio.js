// Tiny sounds, synthesised with WebAudio — no audio files, nothing over the
// network. The game plays fine with sound off; every call is guarded.
import { EVENT_FAIL, EVENT_PICKUP, EVENT_TALK, EVENT_UNLOCK, EVENT_WIN } from './world.js';

export function createSounds() {
  let ctx = null;
  function audio() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ac = audio();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.06, ac.currentTime + when);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(ac.currentTime + when);
      osc.stop(ac.currentTime + when + dur + 0.02);
    } catch {
      // sound is decoration; never break the game
    }
  }

  return {
    blip() {
      tone(660, 0.07, 'triangle', 0.05);
    },
    react(events) {
      if (events & EVENT_WIN) {
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.07, i * 0.12));
      } else if (events & EVENT_PICKUP) {
        tone(880, 0.1, 'sine', 0.06);
        tone(1175, 0.14, 'sine', 0.06, 0.08);
      } else if (events & EVENT_UNLOCK) {
        tone(392, 0.12, 'triangle', 0.06);
        tone(523, 0.18, 'triangle', 0.06, 0.1);
      } else if (events & EVENT_TALK) {
        tone(494, 0.09, 'sine', 0.05);
        tone(587, 0.09, 'sine', 0.05, 0.07);
      } else if (events & EVENT_FAIL) {
        tone(220, 0.16, 'sawtooth', 0.03);
      }
    },
  };
}
