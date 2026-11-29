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