const SWARAS = { sa:261.63, re:293.66, ga:329.63, ma:349.23, pa:392.00, dha:440.00, ni:493.88 };
let context = null;
let active = new Set();
const getContext = () => {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  context ||= new AC();
  if (context.state === 'suspended') context.resume();
  return context;
};
export function playTone(frequency=392, duration=.32, volume=.09, type='sine') {
  const ctx = getContext(); if (!ctx) return Promise.resolve(false);
  const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
  gain.gain.setValueAtTime(.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime+.025); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime+duration);
  oscillator.connect(gain).connect(ctx.destination); active.add(oscillator); oscillator.start(); oscillator.stop(ctx.currentTime+duration+.03);
  return new Promise(resolve => oscillator.onended = () => { active.delete(oscillator); resolve(true); });
}
export const playSwara = (name, duration=.42) => playTone(SWARAS[name] || SWARAS.sa, duration, .08, 'sine');
export const playSuccess = async () => { await playTone(392,.16,.06); await playTone(523.25,.28,.07); };
export const playSoftPing = () => playTone(392,.22,.055);
export const stopAllAudio = () => { for (const node of active) try { node.stop(); } catch {} active.clear(); };
export const getSwaras = () => ({...SWARAS});
export async function playSequence(notes, gap=180, onNote=()=>{}) { for (const note of notes) { onNote(note); await playSwara(note,.32); await new Promise(r=>setTimeout(r,gap)); } return true; }

/**
 * Offline Web Audio synthesizer for Sound Recognition nature & heritage cues.
 */
export async function playSoundscape(soundId = 'rain') {
  const ctx = getContext();
  if (!ctx) return false;
  const now = ctx.currentTime;

  if (soundId === 'rain') {
    try {
      const bufferSize = Math.floor(ctx.sampleRate * 1.1);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.92 * b0 + 0.08 * white;
        data[i] = b0 * 0.45;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(850, now);
      filter.Q.setValueAtTime(0.8, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.08);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 1.1);
    } catch (_) {}
    await playTone(523.25, 0.12, 0.04, 'sine');
    await new Promise(r => setTimeout(r, 140));
    await playTone(659.25, 0.12, 0.035, 'sine');
    return true;
  }

  if (soundId === 'cuckoo') {
    for (let k = 0; k < 2; k++) {
      await playTone(587.33, 0.16, 0.085, 'sine');
      await new Promise(r => setTimeout(r, 60));
      await playTone(739.99, 0.28, 0.095, 'sine');
      if (k === 0) await new Promise(r => setTimeout(r, 220));
    }
    return true;
  }

  if (soundId === 'dhol') {
    const beats = [
      { freq: 112, end: 54, dur: 0.19, vol: 0.16, gap: 150 },
      { freq: 185, end: 95, dur: 0.13, vol: 0.11, gap: 110 },
      { freq: 118, end: 52, dur: 0.24, vol: 0.17, gap: 80 }
    ];
    for (const b of beats) {
      const c = getContext();
      if (c) {
        const t = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(b.freq, t);
        osc.frequency.exponentialRampToValueAtTime(b.end, t + b.dur);
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(b.vol, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + b.dur);
        osc.connect(g).connect(c.destination);
        osc.start(t);
        osc.stop(t + b.dur + 0.02);
      }
      await new Promise(r => setTimeout(r, b.gap));
    }
    return true;
  }

  if (soundId === 'bell') {
    playTone(523.25, 0.85, 0.09, 'triangle');
    playTone(1046.5, 0.65, 0.045, 'sine');
    await new Promise(r => setTimeout(r, 340));
    playTone(659.25, 0.75, 0.07, 'triangle');
    return true;
  }

  // Default flute motif
  await playSequence(['sa', 're', 'ga', 'pa'], 110);
  return true;
}

/**
 * Offline Web Audio folk melodies for Music Memory.
 */
export async function playFolkMotif(motifId = 'bihu') {
  const motifs = {
    bihu: { notes: [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 261.63], dur: 0.17, gap: 60, type: 'triangle', vol: 0.085 },
    lullaby: { notes: [329.63, 293.66, 261.63, 293.66, 329.63, 349.23, 329.63, 293.66, 261.63], dur: 0.30, gap: 90, type: 'sine', vol: 0.075 },
    evening: { notes: [261.63, 329.63, 349.23, 392.00, 349.23, 329.63, 293.66, 261.63], dur: 0.26, gap: 80, type: 'triangle', vol: 0.08 },
    harvest: { notes: [392.00, 440.00, 523.25, 440.00, 392.00, 329.63, 293.66, 261.63], dur: 0.19, gap: 65, type: 'sine', vol: 0.085 }
  };
  const m = motifs[motifId] || motifs.bihu;
  for (const f of m.notes) {
    await playTone(f, m.dur, m.vol, m.type);
    await new Promise(r => setTimeout(r, m.gap));
  }
  return true;
}

export async function playCelebrationChord() {
  const notes = [261.63, 329.63, 392.00, 523.25];
  for (const n of notes) {
    playTone(n, 0.55, 0.07, 'triangle');
    await new Promise(r => setTimeout(r, 95));
  }
  return true;
}


/**
 * SmritiSetu — Audio Service & Synthesizer (audio-service.js)
 * -------------------------------------------------------------
 * 100% offline Web Audio API acoustic synthesizer for traditional
 * North Eastern instruments:
 *   - Assamese Bamboo Flute (sine + 5Hz gentle breath vibrato)
 *   - Brass Bell / Ghanta (metallic overtone with lingering chime decay)
 *   - Harmonium / Tanpura (warm triangle with rich harmonic body)
 *
 * Provides Indian classical swara mappings and traditional melodies
 * for Cognitive Games (Sequence Recall, Music Memory, Celebrations).
 */
(function (global) {
  "use strict";

  var audioCtx = null;
  var activeTimers = [];

  function getAudioContext() {
    if (!audioCtx && typeof window !== "undefined") {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) {
        audioCtx = new AudioCtor();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  // 4th octave Indian Classical swaras
  var SWARAS = {
    Sa: 261.63,  // C4
    Re: 293.66,  // D4
    Ga: 329.63,  // E4
    Ma: 349.23,  // F4
    Pa: 392.00,  // G4
    Dha: 440.00, // A4
    Ni: 493.88,  // B4
    Sa2: 523.25  // C5
  };

  function playNote(note, instrument, durationSec) {
    var ctx = getAudioContext();
    if (!ctx) return;

    var freq = typeof note === "number" ? note : (SWARAS[note] || 261.63);
    durationSec = durationSec || 1.1;
    var now = ctx.currentTime;

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();

    if (instrument === "flute") {
      osc.type = "sine";
      // Gentle breath vibrato (5Hz)
      var vibrato = ctx.createOscillator();
      var vibratoGain = ctx.createGain();
      vibrato.frequency.value = 5.0;
      vibratoGain.gain.value = 3.2;
      vibrato.connect(osc.frequency);
      vibrato.start(now);
      vibrato.stop(now + durationSec);

      // Soft envelope for sensitive ears
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.10);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    } else if (instrument === "harmonium") {
      osc.type = "triangle";
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.20, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    } else {
      // Bell / Ghanta
      osc.type = "triangle";
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.35, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    }

    osc.frequency.setValueAtTime(freq, now);
    osc.connect(gain);
    gain.connect(ctx.destination);

    try {
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
    } catch (e) {}
  }

  function stopAll() {
    activeTimers.forEach(function (t) { clearTimeout(t); });
    activeTimers = [];
  }

  function playMelody(notes, instrument, tempoMs, onStep, onEnd) {
    stopAll();
    instrument = instrument || "flute";
    tempoMs = tempoMs || 480;

    notes.forEach(function (note, index) {
      var t = setTimeout(function () {
        playNote(note, instrument, tempoMs / 750);
        if (onStep) onStep(note, index, notes.length);
        if (index === notes.length - 1) {
          var endTimer = setTimeout(function () {
            if (onEnd) onEnd();
          }, tempoMs);
          activeTimers.push(endTimer);
        }
      }, index * tempoMs);
      activeTimers.push(t);
    });
  }

  function playCelebration() {
    var chord = ["Sa", "Ga", "Pa", "Sa2"];
    chord.forEach(function (note, i) {
      setTimeout(function () {
        playNote(note, "bell", 1.8);
      }, i * 150);
    });
  }

  var SmritiSynth = {
    playNote: playNote,
    playMelody: playMelody,
    stopAll: stopAll,
    playCelebration: playCelebration,
    SWARAS: SWARAS
  };

  global.SmritiSynth = SmritiSynth;
})(typeof window !== "undefined" ? window : globalThis);