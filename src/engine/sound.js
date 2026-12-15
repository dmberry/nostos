// NostOS — a postAI Odyssey.
// Copyright (C) 2026 David M. Berry
//
// This program is free software: you can redistribute it and/or modify it under
// the terms of the GNU General Public License as published by the Free Software
// Foundation, either version 3 of the License, or (at your option) any later
// version. This program is distributed WITHOUT ANY WARRANTY; see the GNU
// General Public License for details: <https://www.gnu.org/licenses/>.

// Fully synthesised WebAudio sound engine. Every effect is generated in
// code from oscillators and filtered noise buffers shaped by gain
// envelopes; nothing is fetched or decoded. The AudioContext is created
// lazily on unlock() (call it from the first user gesture), so the module
// is safe to import anywhere, including node. Every public method is a
// guarded no-op until unlocked, and try/catch wrapped so a misbehaving
// audio stack can never crash the game.
//
// One deliberate exception to "nothing is fetched": the background music
// also offers real audio files (assets/audio/*) as alternatives to the
// synthesised piano bed, cycled together with the synth mode via the same
// M-key toggle — see "ambient music" below.

import { CHOIR_NOTES, CHOIR_DURATION } from './choir-notes.js';
import { CHORALE_NOTES, CHORALE_DURATION } from './chorale-notes.js';

// The background music is just the synth bed, or off — the M key toggles
// between those two. Found-tape music no longer lives here: tapes are played
// on the walkman (see playTape/stopTape and player.js), so "only synth unless
// the player starts a tape" falls out naturally.
const MUSIC_MODES = ['synth', 'off'];

const MASTER_GAIN = 0.3;
const PLAY_DEBOUNCE_MS = 70;   // per-name minimum interval for play()
const STEP_DEBOUNCE_MS = 120;  // minimum interval between footsteps
const WIND_GAIN = 0.02;        // level of the constant wind bed
const CRICKET_GAIN = 0.015;    // level of the night cricket layer
const AMBIENCE_FADE = 2;       // seconds to crossfade ambience layers
const DRONE_GAIN = 0.035;      // ceiling of the robot-proximity drone
const VARIATION = 0.06;        // random pitch spread so repeats don't grate
const ENV_FLOOR = 0.0001;      // exponential ramps can never reach zero

function now() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

// Settings persisted across sessions — volume and music choice, with room to
// grow (the Settings tab in the help modal is built to take more controls
// later without restructuring this). Read/written as one small JSON blob.
const SETTINGS_KEY = 'postai-settings';
function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || 'null');
    return s && typeof s === 'object' ? s : {};
  } catch (e) { return {}; }
}
function saveSettings(patch) {
  try {
    const s = loadSettings();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...s, ...patch }));
  } catch (e) { /* storage unavailable */ }
}

class Sound {
  constructor() {
    // Nothing here may touch AudioContext: construction must be safe in
    // environments without audio (node, tests, headless). Reading
    // localStorage is fine though, so settings are known before unlock().
    const saved = loadSettings();
    this.ctx = null;
    this.master = null;
    this.out = null;
    this._hushed = false;
    // THREE LEVELS, not one. Everything used to hang off a single master, so
    // turning the music down turned the game down with it and there was no way
    // to have a quiet bed under loud footsteps (David, 2026-08-13). `master` is
    // still the output stage; SOUND and MUSIC are buses under it, and the two
    // sliders in Settings drive those.
    this._volume = typeof saved.volume === 'number' ? Math.max(0, Math.min(1, saved.volume)) : 1;
    this._fxVolume = typeof saved.fxVolume === 'number' ? Math.max(0, Math.min(1, saved.fxVolume)) : 1;
    this._musicVolume = typeof saved.musicVolume === 'number' ? Math.max(0, Math.min(1, saved.musicVolume)) : 0.7;
    this.fx = null;                  // everything that is not music
    this.musicBus = null;            // the synth bed and the walkman together
    this._last = new Map();          // debounce timestamps by key
    this._ambience = { night: false, dusk: false, wind: 1, robotNear: false };
    this._droneGain = null;
    this._noise = null;              // shared white-noise buffer
    this._brown = null;              // shared brown-noise buffer (wind)
    this._windGain = null;
    this._cricketGain = null;
    this._cricketSinging = false;    // crickets sing in bouts, not continuously
    this._cricketTimer = null;
    this._musicGain = null;          // synth-piano fade bus: mode and combat tension both ramp this
    // One of MUSIC_MODES; cycled by the M key or set directly from the
    // Settings tab. Defaults to the sparse synth-piano bed — the found
    // tapes are now the player's to start via the walkman, so they're no
    // longer forced on at boot. A saved session choice still wins.
    this._musicMode = MUSIC_MODES.includes(saved.musicMode) ? saved.musicMode : 'synth';
    this._musicTense = false;        // true while fighting or being hunted
    // The walkman tape player: one <audio> through its own gain, a playlist,
    // and a flag. While a tape plays it overrides the synth bed.
    this._tapeEl = null;
    this._tapeGain = null;
    this._tapeList = [];
    this._tapeIdx = 0;
    this._tapePlaying = false;
  }

  // ---- lifecycle -------------------------------------------------------

  // Create (or resume) the context. Call from the first user gesture;
  // browsers refuse to start audio without one. Safe to call repeatedly.
  unlock() {
    try {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = (typeof AudioContext !== 'undefined' && AudioContext)
        || (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext))
        || null;
      if (!AC) return;
      const ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      this.ctx = ctx;

      this.master = ctx.createGain();
      this.master.gain.value = MASTER_GAIN * this._volume;
      // One more gain after the master, which only hush() moves, so going quiet
      // for something else never touches the volume that was set.
      this.out = ctx.createGain();
      this.out.gain.value = this._hushed ? 0 : 1;
      this.master.connect(this.out);
      this.out.connect(ctx.destination);

      // The two buses. Effects and ambience on one, the music bed and the
      // walkman on the other, so either can be turned down without touching
      // what the game itself sounds like.
      this.fx = ctx.createGain();
      this.fx.gain.value = this._fxVolume;
      this.fx.connect(this.master);
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = this._musicVolume;
      this.musicBus.connect(this.master);

      this._noise = this._makeNoise(1, false);
      this._brown = this._makeNoise(2, true);
      this._buildWind();
      this._buildCrickets();
      this._buildDrone();
      this._applyAmbience(0.1); // snap quickly to whatever was requested
      this._scheduleCrickets(); // begin the intermittent-bout timer if it's dusk
      this._startMusic();
    } catch (e) {
      this.ctx = null; // audio is optional; never let it take the game down
    }
  }

  // Master volume, 0..1. Persisted across sessions (Settings tab). 0 is
  // effectively mute — no separate mute flag, one continuous control.
  setVolume(v) {
    this._volume = Math.max(0, Math.min(1, v));
    saveSettings({ volume: this._volume });
    try {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(MASTER_GAIN * this._volume, t + 0.05);
    } catch (e) { /* ignore */ }
  }

  get volume() {
    return this._volume;
  }

  // Everything the game is making, faded out and held there, or let back in.
  // For when something that is not the game is playing. Not saved.
  hush(on) {
    if (!!on === this._hushed) return;
    this._hushed = !!on;
    try {
      if (!this.ctx || !this.out) return;
      const t = this.ctx.currentTime;
      this.out.gain.cancelScheduledValues(t);
      this.out.gain.setValueAtTime(this.out.gain.value, t);
      this.out.gain.linearRampToValueAtTime(on ? 0 : 1, t + (on ? 0.8 : 2));
    } catch (e) { /* ignore */ }
  }

  // The two that the Settings sliders drive. Both persisted, both independent
  // of `setVolume`, which is still the output stage over the top of them.
  _rampBus(node, target) {
    try {
      if (!this.ctx || !node) return;
      const t = this.ctx.currentTime;
      node.gain.cancelScheduledValues(t);
      node.gain.setValueAtTime(node.gain.value, t);
      node.gain.linearRampToValueAtTime(target, t + 0.05);
    } catch (e) { /* ignore */ }
  }

  setFxVolume(v) {
    this._fxVolume = Math.max(0, Math.min(1, v));
    saveSettings({ fxVolume: this._fxVolume });
    this._rampBus(this.fx, this._fxVolume);
  }

  setMusicVolume(v) {
    this._musicVolume = Math.max(0, Math.min(1, v));
    saveSettings({ musicVolume: this._musicVolume });
    this._rampBus(this.musicBus, this._musicVolume);
  }

  get fxVolume() { return this._fxVolume; }

  get musicVolume() { return this._musicVolume; }

  // ---- one-shot effects ------------------------------------------------

  play(name, opts = {}) {
    try {
      if (!this.ctx) return;
      if (this._debounced('fx:' + name, PLAY_DEBOUNCE_MS)) return;
      // Optional per-call shaping (currently used by 'clang': different hulls
      // ring at different pitches). Recipes that don't read it are unchanged.
      const pf = opts.pitch || 1;
      // Small random pitch and timing jitter keeps repeats from grating.
      const t = this.ctx.currentTime + Math.random() * 0.01;
      const v = 1 + (Math.random() * 2 - 1) * VARIATION;
      switch (name) {
        case 'chop': // knife into wood: filtered noise thunk + brief high tick
          this._noiseBurst({ when: t, dur: 0.09, gain: 0.5, attack: 0.002, freq: 700 * v, end: 250 });
          this._tone({ when: t + 0.004, dur: 0.03, type: 'square', freq: 2400 * v, gain: 0.1, attack: 0.002 });
          break;
        case 'treefall': // descending creak, then a soft crash of noise
          this._tone({ when: t, dur: 0.55, type: 'sawtooth', freq: 260 * v, end: 70, gain: 0.18, attack: 0.05, filterFreq: 800 });
          this._noiseBurst({ when: t + 0.4, dur: 0.55, gain: 0.4, attack: 0.03, freq: 900 * v, end: 300 });
          break;
        case 'daisy': { // a T-1 shut down: Dacre's "Daisy Bell" (1892), two lines, running down
          // [midi, beats]. Each note a little slower and a little flatter than
          // the one before, so the second line drags and sags.
          const TUNE = [[72, 3], [69, 3], [65, 3], [60, 3], [62, 1], [64, 1], [65, 1], [62, 2], [65, 1], [60, 6],
            [67, 3], [72, 3], [69, 3], [65, 3], [62, 1], [64, 1], [65, 1], [67, 2], [69, 1], [67, 6]];
          let at = t, beat = 0.2, sag = 1;
          for (const [m, b] of TUNE) {
            const f = 440 * Math.pow(2, (m - 69) / 12) * sag;
            const dur = b * beat;
            this._tone({ when: at, dur: dur * 0.92, type: 'square', freq: f, end: f * (sag < 0.9 ? 0.97 : 1), gain: 0.05, attack: 0.01, filterFreq: 1800 });
            at += dur;
            beat *= 1.045;
            sag *= 0.988;
          }
          break;
        }
        case 'pickup': // short bright blip
          this._tone({ when: t, dur: 0.09, type: 'triangle', freq: 880 * v, end: 1420 * v, gain: 0.22, attack: 0.002 });
          break;
        case 'sms': { // the Nokia 3310 SMS tone — Morse for "SMS": ··· −− ···
          const F = 1380 * v;
          const beep = (at, dur) => this._tone({ when: t + at, dur, type: 'square', freq: F, gain: 0.14, attack: 0.003 });
          [0.00, 0.11, 0.22].forEach((a) => beep(a, 0.05));   // S = · · ·
          [0.40, 0.59].forEach((a) => beep(a, 0.13));         // M = − −
          [0.85, 0.96, 1.07].forEach((a) => beep(a, 0.05));   // S = · · ·
          break;
        }
        // The laptop's keyboard: a dry mechanical CLICK, not a chime. The obelisk
        // and HERMES answer every command with a musical verdict (keydrop /
        // termerr / hermesok) because they are THEIR machines talking back at you.
        // Your own laptop should not editorialise — it just takes the keystroke.
        // A tiny noise tick for the contact plus a low thock for the keycap
        // bottoming out; no pitch, so nothing reads as approval or refusal.
        case 'keyclick': {
          this._noiseBurst({ when: t, dur: 0.018, gain: 0.16, attack: 0.001, freq: 2600 * v, end: 1100 });
          this._tone({ when: t, dur: 0.03, type: 'triangle', freq: 180 * v, end: 120, gain: 0.05, attack: 0.001 });
          break;
        }
        // Per-keystroke tick while typing at the laptop. Much quieter than the
        // click above and slightly random in pitch, so a fast line sounds like a
        // keyboard rather than a metronome.
        case 'keytype': {
          const j = 0.9 + Math.random() * 0.25;
          this._noiseBurst({ when: t, dur: 0.012, gain: 0.055, attack: 0.001, freq: 3000 * v * j, end: 1400 });
          break;
        }
        // The same click, fractionally duller — the shell's answer landing. Used
        // where a chime would otherwise fire, so a failed command still feels
        // different without a machine tutting at you.
        case 'keyclick_soft': {
          this._noiseBurst({ when: t, dur: 0.022, gain: 0.10, attack: 0.001, freq: 1500 * v, end: 700 });
          this._tone({ when: t, dur: 0.035, type: 'triangle', freq: 140 * v, end: 100, gain: 0.045, attack: 0.001 });
          break;
        }
        case 'blip': { // a soft rally touch for Calypso's pong — gentle, warm, a
          // sine not a square, so a long rally soothes rather than rattles.
          this._tone({ when: t, dur: 0.09, type: 'sine', freq: 620 * v, gain: 0.06, attack: 0.004 });
          break;
        }
        case 'coin': { // the arcade coin: two rising square blips, unmistakable
          const B = (at, f, dur) => this._tone({ when: t + at, dur, type: 'square', freq: f * v, gain: 0.16, attack: 0.002 });
          B(0.00, 988, 0.06);    // B5
          B(0.07, 1319, 0.16);   // E6
          break;
        }
        case 'narrowsTune': { // attract-screen chiptune: a square-wave motif in D
          // minor, jaunty over the top and grim underneath, which is the whole
          // joke of putting Scylla in a cabinet. Two bars, then it stops — an
          // attract loop that actually looped would wear out fast.
          const N = { d4: 293.66, f4: 349.23, g4: 392.00, a4: 440.00, c5: 523.25, d5: 587.33, e5: 659.25, f5: 698.46 };
          const lead = [
            [0.00, N.d4, 0.11], [0.13, N.f4, 0.11], [0.26, N.a4, 0.11], [0.39, N.d5, 0.20],
            [0.62, N.c5, 0.11], [0.75, N.a4, 0.11], [0.88, N.f4, 0.20],
            [1.13, N.d4, 0.11], [1.26, N.a4, 0.11], [1.39, N.d5, 0.11], [1.52, N.f5, 0.20],
            [1.75, N.e5, 0.11], [1.88, N.d5, 0.30],
          ];
          for (const [at, f, dur] of lead) {
            this._tone({ when: t + at, dur, type: 'square', freq: f, gain: 0.085, attack: 0.004 });
          }
          // A plodding bass under it, one note to the bar — the thing in the rock.
          for (const [at, f] of [[0.00, 73.42], [0.62, 87.31], [1.13, 73.42], [1.75, 98.00]]) {
            this._tone({ when: t + at, dur: 0.5, type: 'triangle', freq: f, gain: 0.13, attack: 0.01 });
          }
          break;
        }
        case 'narrowsWin': { // through clean: a short rising fanfare
          const B = (at, f, dur) => this._tone({ when: t + at, dur, type: 'square', freq: f, gain: 0.13, attack: 0.003 });
          B(0.00, 587.33, 0.08); B(0.09, 698.46, 0.08); B(0.18, 880.00, 0.08); B(0.27, 1174.66, 0.26);
          break;
        }
        case 'eat': // two soft low pops
          this._tone({ when: t, dur: 0.06, freq: 170 * v, end: 120, gain: 0.28, attack: 0.003 });
          this._tone({ when: t + 0.11, dur: 0.06, freq: 160 * v, end: 115, gain: 0.28, attack: 0.003 });
          break;
        case 'jump': // quick upward whoosh
          this._noiseBurst({ when: t, dur: 0.18, gain: 0.16, attack: 0.02, filter: 'bandpass', freq: 350 * v, end: 1400 * v, q: 1.2 });
          break;
        case 'hurt': // dull thud + low tone drop
          this._noiseBurst({ when: t, dur: 0.1, gain: 0.5, attack: 0.002, freq: 280 });
          this._tone({ when: t, dur: 0.22, freq: 170 * v, end: 65, gain: 0.25, attack: 0.005 });
          break;
        case 'die': // longer descending minor dyad
          this._tone({ when: t, dur: 1.0, type: 'triangle', freq: 320 * v, end: 110, gain: 0.22, attack: 0.02 });
          this._tone({ when: t, dur: 1.0, type: 'triangle', freq: 384 * v, end: 132, gain: 0.12, attack: 0.02 });
          break;
        case 'bark': // two short mid-frequency yaps through a bandpass
          this._tone({ when: t, dur: 0.07, type: 'square', freq: 750 * v, end: 480, gain: 0.2, attack: 0.004, filter: 'bandpass', filterFreq: 900 });
          this._tone({ when: t + 0.13, dur: 0.07, type: 'square', freq: 720 * v, end: 470, gain: 0.2, attack: 0.004, filter: 'bandpass', filterFreq: 900 });
          break;
        case 'boar': // low grunt: brief sawtooth growl with pitch drop
          this._tone({ when: t, dur: 0.28, type: 'sawtooth', freq: 150 * v, end: 75, gain: 0.35, attack: 0.01, filterFreq: 420 });
          this._noiseBurst({ when: t, dur: 0.12, gain: 0.15, attack: 0.01, freq: 300 });
          break;
        case 'charge': // rumbling noise swell, ~0.5s
          this._noiseBurst({ when: t, dur: 0.55, gain: 0.3, attack: 0.3, freq: 350 * v, end: 550 });
          break;
        case 'hiss': // high filtered noise, snake-like
          this._noiseBurst({ when: t, dur: 0.4, gain: 0.15, attack: 0.05, filter: 'highpass', freq: 4200 * v });
          break;
        case 'shriek': // harsh descending caw: detuned saws + noise, unpleasant on purpose
          this._tone({ when: t, dur: 0.35, type: 'sawtooth', freq: 1900 * v, end: 550, gain: 0.16, attack: 0.01 });
          this._tone({ when: t, dur: 0.35, type: 'sawtooth', freq: 1960 * v, end: 570, gain: 0.16, attack: 0.01 });
          this._noiseBurst({ when: t, dur: 0.3, gain: 0.15, attack: 0.01, filter: 'bandpass', freq: 2600, q: 1 });
          break;
        case 'caw': // gentler, distant version of the shriek
          this._tone({ when: t, dur: 0.22, type: 'sawtooth', freq: 1150 * v, end: 520, gain: 0.06, attack: 0.02, filterFreq: 1400 });
          break;
        case 'splash': // soft water noise burst
          this._noiseBurst({ when: t, dur: 0.25, gain: 0.22, attack: 0.005, filter: 'bandpass', freq: 1300 * v, end: 700, q: 0.8 });
          break;
        case 'swing': // air whoosh for a missed swing
          this._noiseBurst({ when: t, dur: 0.15, gain: 0.12, attack: 0.03, filter: 'bandpass', freq: 420 * v, end: 1900 * v, q: 1.5 });
          break;
        case 'shot': // gunshot: sharp crack + low report tail
          this._noiseBurst({ when: t, dur: 0.06, gain: 0.6, attack: 0.001, filter: 'highpass', freq: 900 });
          this._noiseBurst({ when: t + 0.02, dur: 0.3, gain: 0.3, attack: 0.005, freq: 500 * v, end: 120 });
          break;
        case 'zap': // electric discharge: buzzy square drop + crackle
          this._tone({ when: t, dur: 0.25, type: 'square', freq: 1600 * v, end: 180, gain: 0.2, attack: 0.002, filter: 'bandpass', filterFreq: 1500 });
          this._noiseBurst({ when: t, dur: 0.18, gain: 0.2, attack: 0.002, filter: 'highpass', freq: 3000 });
          break;
        case 'clang': // blade on machine hull: a quiet metal ring, two detuned partials.
          // pitch (opts.pitch) sizes the hull: a T1 rings tinny, a W4 deep —
          // and big low plates ring a touch longer, little ones shorter.
          this._tone({ when: t, dur: 0.16 / Math.sqrt(pf), type: 'triangle', freq: 1180 * v * pf, end: 1120 * v * pf, gain: 0.1, attack: 0.001 });
          this._tone({ when: t, dur: 0.22 / Math.sqrt(pf), type: 'triangle', freq: 1780 * v * pf, end: 1690 * v * pf, gain: 0.06, attack: 0.001 });
          this._noiseBurst({ when: t, dur: 0.03, gain: 0.1, attack: 0.001, filter: 'highpass', freq: 2500 * pf });
          break;
        case 'laser': // a robot bolt: quick descending pew — quiet, but you learn it fast
          this._tone({ when: t, dur: 0.12, type: 'square', freq: 1900 * v, end: 650, gain: 0.09, attack: 0.002, filter: 'bandpass', filterFreq: 1600 });
          this._tone({ when: t, dur: 0.1, type: 'sine', freq: 950 * v, end: 380, gain: 0.07, attack: 0.002 });
          break;
        case 'keydrop': // terminal good-news chime: soft ascending major arpeggio + a faint high shimmer
          this._tone({ when: t, dur: 0.1, type: 'sine', freq: 659 * v, gain: 0.15, attack: 0.005 });
          this._tone({ when: t + 0.09, dur: 0.1, type: 'sine', freq: 880 * v, gain: 0.15, attack: 0.005 });
          this._tone({ when: t + 0.18, dur: 0.24, type: 'sine', freq: 1319 * v, gain: 0.13, attack: 0.005 });
          this._tone({ when: t + 0.2, dur: 0.12, type: 'triangle', freq: 2637 * v, gain: 0.04, attack: 0.002 });
          break;
        case 'termerr': // the chime's opposite: a short descending sour pair — wrong, but politely
          this._tone({ when: t, dur: 0.1, type: 'sine', freq: 622 * v, gain: 0.14, attack: 0.005 });
          this._tone({ when: t + 0.1, dur: 0.2, type: 'sine', freq: 466 * v, end: 440 * v, gain: 0.13, attack: 0.005 });
          break;
        case 'hermesok': // HERMES success: same rising shape, warmer voice — triangle, lower register
          this._tone({ when: t, dur: 0.11, type: 'triangle', freq: 523 * v, gain: 0.16, attack: 0.008 });
          this._tone({ when: t + 0.1, dur: 0.11, type: 'triangle', freq: 659 * v, gain: 0.16, attack: 0.008 });
          this._tone({ when: t + 0.2, dur: 0.26, type: 'triangle', freq: 1047 * v, gain: 0.13, attack: 0.008 });
          break;
        case 'hermeserr': // HERMES failure: warm low descend, more sigh than buzzer
          this._tone({ when: t, dur: 0.12, type: 'triangle', freq: 440 * v, gain: 0.15, attack: 0.008 });
          this._tone({ when: t + 0.12, dur: 0.24, type: 'triangle', freq: 330 * v, end: 311 * v, gain: 0.13, attack: 0.008 });
          break;
        default:
          break; // unknown names are ignored silently
      }
    } catch (e) { /* audio must never crash the game */ }
  }

  // Very short, quiet footstep tick, differing by surface.
  step(surface) {
    try {
      if (!this.ctx) return;
      if (this._debounced('step', STEP_DEBOUNCE_MS)) return;
      const t = this.ctx.currentTime;
      const v = 1 + (Math.random() * 2 - 1) * VARIATION;
      switch (surface) {
        case 'road': // harder tap
          this._noiseBurst({ when: t, dur: 0.03, gain: 0.09, attack: 0.001, freq: 1400 * v });
          break;
        case 'boards': // woody knock
          this._tone({ when: t, dur: 0.06, type: 'triangle', freq: 175 * v, end: 120, gain: 0.07, attack: 0.002 });
          this._noiseBurst({ when: t, dur: 0.04, gain: 0.04, attack: 0.001, freq: 900 * v });
          break;
        case 'bridge': // hollow knock, lower and longer than boards
          this._tone({ when: t, dur: 0.09, type: 'triangle', freq: 110 * v, end: 85, gain: 0.08, attack: 0.002 });
          this._noiseBurst({ when: t, dur: 0.05, gain: 0.04, attack: 0.001, freq: 500 * v });
          break;
        case 'stream':
        case 'water': // wet splash tick
          this._noiseBurst({ when: t, dur: 0.07, gain: 0.07, attack: 0.002, filter: 'bandpass', freq: 1600 * v, end: 900, q: 0.8 });
          break;
        case 'sand':
        case 'dirt': // dry scuff
          this._noiseBurst({ when: t, dur: 0.08, gain: 0.06, attack: 0.005, filter: 'bandpass', freq: 850 * v, q: 0.7 });
          break;
        case 'grass':
        default: // soft thud
          this._noiseBurst({ when: t, dur: 0.05, gain: 0.07, attack: 0.003, freq: 320 * v });
          break;
      }
    } catch (e) { /* ignore */ }
  }

  // ---- ambience ---------------------------------------------------------

  // Continuous, very quiet bed: wind always, crickets at night. The loops
  // are built once at unlock and only their gains are ramped, so toggling
  // costs nothing and idle CPU stays low.
  setAmbience({ night, dusk, wind, robotNear } = {}) {
    try {
      if (night !== undefined) this._ambience.night = !!night;
      if (dusk !== undefined) this._ambience.dusk = !!dusk;
      if (wind !== undefined) this._ambience.wind = Math.max(0, wind);
      if (robotNear !== undefined) this._ambience.robotNear = !!robotNear;
      if (!this.ctx) return;
      this._applyAmbience(AMBIENCE_FADE);
      if (dusk !== undefined) this._scheduleCrickets(); // (re)start or stop the bout timer
    } catch (e) { /* ignore */ }
  }

  // A quiet mechanical drone that swells as a machine closes in, 0..1.
  // Built lazily so callers never need to know whether unlock() has run.
  setDrone(intensity) {
    try {
      if (!this.ctx) return;
      if (!this._droneGain) this._buildDrone();
      const t = this.ctx.currentTime;
      const target = Math.max(0, Math.min(1, intensity)) * DRONE_GAIN;
      this._droneGain.gain.cancelScheduledValues(t);
      this._droneGain.gain.setValueAtTime(this._droneGain.gain.value, t);
      this._droneGain.gain.linearRampToValueAtTime(target, t + 0.35);
    } catch (e) { /* ignore */ }
  }

  _applyAmbience(fade) {
    const t = this.ctx.currentTime;
    const ramp = (param, target) => {
      param.cancelScheduledValues(t);
      param.setValueAtTime(param.value, t);
      param.linearRampToValueAtTime(target, t + fade);
    };
    ramp(this._windGain.gain, WIND_GAIN * this._ambience.wind);
    this._applyCricketGain(fade);
  }

  // The cricket layer's actual gain: audible only at dusk, with no machine
  // near, AND during an "on" bout (see _scheduleCrickets) — so they come and
  // go in spells rather than droning the whole evening.
  _applyCricketGain(fade = AMBIENCE_FADE) {
    if (!this.ctx || !this._cricketGain) return;
    const t = this.ctx.currentTime;
    const on = this._ambience.dusk && !this._ambience.robotNear && this._cricketSinging;
    const g = this._cricketGain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(on ? CRICKET_GAIN : 0, t + fade);
  }

  // Gate the crickets into intermittent bouts: while it's dusk, flip between
  // short singing spells and longer silences on a self-rescheduling timer, so
  // the layer is quiet more often than not instead of on the whole time. Stops
  // (and silences) outside dusk. robotNear is handled by _applyCricketGain, so
  // the timer keeps its rhythm even while a machine passes.
  _scheduleCrickets() {
    if (this._cricketTimer) { clearTimeout(this._cricketTimer); this._cricketTimer = null; }
    if (!this.ctx || !this._ambience.dusk) {
      this._cricketSinging = false;
      this._applyCricketGain();
      return;
    }
    const tick = () => {
      this._cricketSinging = !this._cricketSinging;
      this._applyCricketGain();
      const secs = this._cricketSinging ? 5 + Math.random() * 8 : 12 + Math.random() * 20;
      this._cricketTimer = setTimeout(tick, secs * 1000);
    };
    // Ease in with a short initial silence so dusk doesn't slam the crickets on.
    this._cricketSinging = false;
    this._applyCricketGain();
    this._cricketTimer = setTimeout(tick, (3 + Math.random() * 6) * 1000);
  }

  // Quiet mechanical drone: two barely-detuned low sawtooths through a
  // lowpass, so proximity reads as an uneasy beat frequency rather than a
  // pure tone. Built once; setDrone() only ramps its gain.
  _buildDrone() {
    if (this._droneGain) return;
    const ctx = this.ctx;
    this._droneGain = ctx.createGain();
    this._droneGain.gain.value = 0;
    this._droneGain.connect(this.fx || this.master);
    const a = ctx.createOscillator();
    a.type = 'sawtooth';
    a.frequency.value = 58;
    const b = ctx.createOscillator();
    b.type = 'sawtooth';
    b.frequency.value = 58.9;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;
    a.connect(lp);
    b.connect(lp);
    lp.connect(this._droneGain);
    a.start();
    b.start();
  }

  // Wind bed: looped brown noise through a lowpass whose cutoff wanders
  // slowly, which reads as gusting without any per-frame work.
  _buildWind() {
    const ctx = this.ctx;
    this._windGain = ctx.createGain();
    this._windGain.gain.value = 0;
    this._windGain.connect(this.fx || this.master);

    const src = ctx.createBufferSource();
    src.buffer = this._brown;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    lp.Q.value = 0.5;
    const gust = ctx.createOscillator();
    gust.type = 'sine';
    gust.frequency.value = 0.13;
    const gustDepth = ctx.createGain();
    gustDepth.gain.value = 140;
    gust.connect(gustDepth);
    gustDepth.connect(lp.frequency);
    src.connect(lp);
    lp.connect(this._windGain);
    src.start();
    gust.start();
  }

  // Cricket layer: a high triangle carrier gated twice over — a fast
  // trill and a slower chirp/pause cycle — then a highpass. Both gates are
  // square LFOs biased to swing the gain between 0 and 1.
  _buildCrickets() {
    const ctx = this.ctx;
    this._cricketGain = ctx.createGain();
    this._cricketGain.gain.value = 0;
    this._cricketGain.connect(this.fx || this.master);

    const carrier = ctx.createOscillator();
    carrier.type = 'triangle';
    carrier.frequency.value = 4300;

    const trill = ctx.createGain();
    trill.gain.value = 0.5;
    const trillLfo = ctx.createOscillator();
    trillLfo.type = 'square';
    trillLfo.frequency.value = 24;
    const trillDepth = ctx.createGain();
    trillDepth.gain.value = 0.5;
    trillLfo.connect(trillDepth);
    trillDepth.connect(trill.gain);

    const chirp = ctx.createGain();
    chirp.gain.value = 0.5;
    const chirpLfo = ctx.createOscillator();
    chirpLfo.type = 'square';
    chirpLfo.frequency.value = 0.7;
    const chirpDepth = ctx.createGain();
    chirpDepth.gain.value = 0.5;
    chirpLfo.connect(chirpDepth);
    chirpDepth.connect(chirp.gain);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3200;

    carrier.connect(trill);
    trill.connect(chirp);
    chirp.connect(hp);
    hp.connect(this._cricketGain);
    carrier.start();
    trillLfo.start();
    chirpLfo.start();
  }

  // ---- ambient music ------------------------------------------------------

  // A haunting, sparse solo-piano bed: single notes from a low minor scale,
  // played softly at long random intervals — this is ambience, not a tune.
  // Routed through its own gain bus so both the music mode and combat/hunted
  // tension can fade it independently of everything else. Scheduling itself
  // (via setTimeout) keeps running even while muted/tense; only the bus gain
  // and an early-out in _playPianoNote actually silence it, so there's
  // nothing to restart when it should resume.
  _startMusic() {
    if (this._musicGain) return; // already running (e.g. unlock() called twice)
    this._musicGain = this.ctx.createGain();
    this._musicGain.gain.value = 0;
    this._musicGain.connect(this.musicBus || this.master);
    this._scheduleNote();
    this._applyMusicGain(0.1);
  }

  // Low, spare, minor-leaning scale (F below middle C and around), with the
  // odd note dropped an octave for a hollow, uneasy low end.
  _pianoScale() {
    return [87.31, 98.00, 103.83, 116.54, 130.81, 146.83, 155.56, 174.61];
  }

  _scheduleNote() {
    const gap = 4 + Math.random() * 7; // very sparse: one note every 4-11s
    setTimeout(() => {
      try { this._playPianoNote(); } catch (e) { /* audio must never crash the game */ }
      this._scheduleNote();
    }, gap * 1000);
  }

  _playPianoNote() {
    if (!this.ctx || this._musicMode !== 'synth' || this._tapePlaying) return; // a tape overrides the bed
    const scale = this._pianoScale();
    const freq = scale[Math.floor(Math.random() * scale.length)] * (Math.random() < 0.25 ? 0.5 : 1);
    const t = this.ctx.currentTime + 0.05;
    const dur = 3.5 + Math.random() * 3;
    // A soft pluck: fundamental (triangle) plus a quiet octave and a faint
    // fifth-ish overtone, all decaying at slightly different rates.
    this._tone({ when: t, dur, type: 'triangle', freq, gain: 0.05, attack: 0.015, filterFreq: 1200, bus: this._musicGain });
    this._tone({ when: t, dur: dur * 0.55, type: 'sine', freq: freq * 2, gain: 0.018, attack: 0.01, bus: this._musicGain });
    this._tone({ when: t, dur: dur * 0.35, type: 'sine', freq: freq * 1.5, gain: 0.01, attack: 0.01, bus: this._musicGain });
  }

  // ---- walkman tape playback --------------------------------------------
  // A cassette side is a list of track URLs. Played on one <audio> routed
  // through its own gain into the master bus; a single-track side loops the
  // element, a multi-track side advances on `ended` and loops at the end.
  // While a tape plays it overrides the synth bed (see _applyMusicGain).
  _ensureTapeEl() {
    if (this._tapeEl || typeof Audio === 'undefined' || !this.ctx) return;
    try {
      const el = new Audio();
      el.preload = 'auto';
      el.addEventListener('ended', () => {
        if (!this._tapePlaying || this._tapeList.length <= 1) return;
        this._tapeIdx = (this._tapeIdx + 1) % this._tapeList.length;
        this._tapeWind(true);
        el.src = encodeURI(this._tapeList[this._tapeIdx]);
        el.play().catch(() => {});
      });
      // The track is a file of several megabytes, and nothing sounds until
      // enough of it has arrived. The deck winds while it does (_tapeWind), and
      // once a track is playing the next one is fetched behind it.
      el.addEventListener('playing', () => { this._tapeWind(false); this._tapePrefetch(); });
      el.addEventListener('error', () => this._tapeWind(false));
      const src = this.ctx.createMediaElementSource(el);
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      src.connect(gain);
      gain.connect(this.musicBus || this.master);   // the walkman IS music
      this._tapeEl = el;
      this._tapeGain = gain;
    } catch (e) { /* audio must never crash the game */ }
  }

  playTape(urls) {
    this.unlock();
    if (!Array.isArray(urls) || !urls.length) return;
    this._ensureTapeEl();
    if (!this._tapeEl) return;
    this._tapeList = urls.slice();
    this._tapeIdx = 0;
    this._tapePlaying = true;
    this._tapeEl.loop = urls.length === 1; // single track loops itself; a multi-track side loops via `ended`
    this._tapeWind(true);
    try {
      this._tapeEl.src = encodeURI(urls[0]);
      this._tapeEl.currentTime = 0;
      this._tapeEl.play().catch(() => {});
    } catch (e) { /* ignore */ }
    this._applyMusicGain(0.8);
  }

  // Skip within the side that is loaded: +1 forward, -1 back, wrapping at the
  // ends. Returns false when there is nothing to skip to (one track, or none
  // playing), so the caller can flip the tape instead.
  skipTape(dir) {
    if (!this._tapePlaying || !this._tapeEl || this._tapeList.length <= 1) return false;
    const n = this._tapeList.length;
    this._tapeIdx = (this._tapeIdx + (dir < 0 ? -1 : 1) + n) % n;
    this._tapeWind(true);
    try {
      this._tapeEl.src = encodeURI(this._tapeList[this._tapeIdx]);
      this._tapeEl.currentTime = 0;
      this._tapeEl.play().catch(() => {});
    } catch (e) { /* ignore */ }
    return true;
  }

  /** The track now loaded on the deck, as its file path, or null. */
  tapeTrack() {
    return this._tapePlaying && this._tapeList.length ? this._tapeList[this._tapeIdx] || null : null;
  }

  // THE DECK WINDS. A tape that has been asked for a new track makes the sound
  // a cassette makes going there: filtered noise with a flutter in it, until
  // the element reports it is playing (or eight seconds, if it never does).
  _tapeWind(on) {
    if (!this.ctx) return;
    clearTimeout(this._windTimer);
    if (!on) {
      if (this._wind) {
        const w = this._wind; this._wind = null;
        const t = this.ctx.currentTime;
        w.gain.gain.cancelScheduledValues(t);
        w.gain.gain.setTargetAtTime(0, t, 0.05);
        setTimeout(() => { try { w.src.stop(); w.lfo.stop(); } catch (e) { /* already stopped */ } }, 400);
      }
      return;
    }
    if (this._wind) { this._windTimer = setTimeout(() => this._tapeWind(false), 8000); return; }
    try {
      const ctx = this.ctx;
      if (!this._windBuf) {
        const n = ctx.sampleRate;
        this._windBuf = ctx.createBuffer(1, n, ctx.sampleRate);
        const d = this._windBuf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = this._windBuf; src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(0.06, ctx.currentTime, 0.03);
      const lfo = ctx.createOscillator();                 // the capstan's flutter
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 11; lfoGain.gain.value = 600;
      lfo.connect(lfoGain); lfoGain.connect(bp.frequency);
      src.connect(bp); bp.connect(gain); gain.connect(this.fx || this.master);
      src.start(); lfo.start();
      this._wind = { src, lfo, gain };
      this._windTimer = setTimeout(() => this._tapeWind(false), 8000);
    } catch (e) { /* the winding is a nicety; never let it stop the tape */ }
  }

  // Fetch the next track on the side ahead of time, so a skip forward or the
  // end of this track finds it already in the browser's cache.
  _tapePrefetch() {
    if (typeof Audio === 'undefined' || this._tapeList.length <= 1) return;
    const next = this._tapeList[(this._tapeIdx + 1) % this._tapeList.length];
    if (this._prefetched === next) return;
    this._prefetched = next;
    try {
      if (!this._prefetchEl) { this._prefetchEl = new Audio(); this._prefetchEl.preload = 'auto'; this._prefetchEl.muted = true; }
      this._prefetchEl.src = encodeURI(next);
      this._prefetchEl.load();
    } catch (e) { /* only ever a head start */ }
  }

  stopTape() {
    this._tapeWind(false);
    this._tapePlaying = false;
    if (this._tapeEl) { try { this._tapeEl.pause(); } catch (e) { /* ignore */ } }
    this._applyMusicGain(0.8); // the synth bed fades back up if it's the current mode
  }

  // The M key toggles the background music (synth <-> off). Tapes are the
  // walkman's job, so they're not in this cycle. Returns the new mode.
  toggleMusic() {
    return this.setMusicMode(MUSIC_MODES[(MUSIC_MODES.indexOf(this._musicMode) + 1) % MUSIC_MODES.length]);
  }

  // Set the background mode directly (Settings tab). Persisted, so the choice
  // survives a reload. Ignores anything that isn't a real mode.
  setMusicMode(mode) {
    if (!MUSIC_MODES.includes(mode)) return this._musicMode;
    this._musicMode = mode;
    saveSettings({ musicMode: mode });
    this._applyMusicGain();
    return this._musicMode;
  }

  get musicOn() {
    return this._musicMode !== 'off';
  }

  get musicMode() {
    return this._musicMode;
  }

  // Called every frame from the game loop: true while fighting or being
  // actively hunted. Used to duck the music to silence during a fight;
  // dropped that (music now plays straight through combat instead of
  // cutting out every time something attacks) but kept the tracking in
  // case a subtler effect — a slight dip rather than a full mute — is
  // wanted later.
  setMusicTension(active) {
    this._musicTense = !!active;
  }

  _applyMusicGain(fade = 2.5) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const ramp = (param, target) => {
      param.cancelScheduledValues(t);
      param.setValueAtTime(param.value, t);
      param.linearRampToValueAtTime(target, t + fade);
    };
    // The tape overrides the synth: while a tape plays, the tape bus is up and
    // the synth bed is down regardless of mode; otherwise the synth follows
    // the mode.
    if (this._tapeGain) ramp(this._tapeGain.gain, this._tapePlaying ? 1 : 0);
    if (this._musicGain) ramp(this._musicGain.gain, (this._musicMode === 'synth' && !this._tapePlaying) ? 1 : 0);
  }

  // ---- synthesis helpers -------------------------------------------------

  // The robot choir (AI-ML `sing`): schedules the opening of Dowland's
  // "Flow My Tears" as soft synth voices. Records the start time (both audio
  // and wall clock) so the robots' red lights can be flashed in time — see
  // choirElapsed() and the flash sync in main.js. Returns the piece length.
  playChoir() {
    // The wall clock drives the robots' light-flash, so set it up front —
    // the visual choir must run even if audio is muted or hasn't unlocked.
    this._choirWall = now() + 200; // wall-clock ms when the first note sounds
    try {
      this.unlock();
      if (!this.ctx) return CHOIR_DURATION;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.2;
      this._choirStart = t0;
      // A dedicated bus so the choir sits above the ambient bed. Kept on the
      // instance so setChoirVolume can fade it with the player's distance from
      // the singers — walk away and the singing quietens.
      const bus = ctx.createGain();
      bus.gain.value = 0.85;
      // On the EFFECTS bus, not the music one, even though it is literally
      // singing. The music slider is about the bed you have playing underneath;
      // the choir is a thing the robots do in front of you because you told
      // them to, and somebody who has turned the music down still wants to hear
      // it happen.
      bus.connect(this.fx || this.master);
      this._choirBus = bus;
      this._choirLevel = 0.85;
      for (const [t, d, m] of CHOIR_NOTES) {
        const when = t0 + t;
        const freq = 440 * Math.pow(2, (m - 69) / 12);
        const dur = Math.max(0.28, d);
        // A soft vocal-ish voice: a triangle body low-passed for warmth, plus a
        // quiet sine octave, slow attack/release, gentle detune for a choral
        // shimmer so the many overlapping notes read as voices, not an organ.
        this._tone({ when, dur, type: 'triangle', freq: freq * (1 + (m % 3 - 1) * 0.002), gain: 0.07, attack: 0.06, filter: 'lowpass', filterFreq: 1500, bus });
        this._tone({ when, dur, type: 'sine', freq: freq * 2, gain: 0.018, attack: 0.09, bus });
      }
      return CHOIR_DURATION;
    } catch (e) { return CHOIR_DURATION; }
  }

  // BWV 639 on a thin organ: a sine and a quiet octave per note, on the music
  // bus so the music slider governs it. It starts silent: the caller sets the
  // level from how near the player is to a tower (setChoraleVolume). Returns
  // its length in seconds.
  playChorale() {
    try {
      this.unlock();
      if (!this.ctx) return CHORALE_DURATION;
      const ctx = this.ctx;
      const t0 = ctx.currentTime + 0.3;
      const bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(this.musicBus || this.master);
      this._choraleBus = bus;
      this._choraleLevel = 0;
      for (const [t, d, m] of CHORALE_NOTES) {
        const freq = 440 * Math.pow(2, (m - 69) / 12);
        const dur = Math.max(0.2, d);
        this._tone({ when: t0 + t, dur, type: 'sine', freq, gain: 0.05, attack: 0.04, bus });
        this._tone({ when: t0 + t, dur, type: 'sine', freq: freq * 2, gain: 0.012, attack: 0.05, bus });
      }
      return CHORALE_DURATION;
    } catch (e) { return CHORALE_DURATION; }
  }
  setChoraleVolume(level) {
    try {
      if (!this.ctx || !this._choraleBus) return;
      const target = 0.6 * Math.max(0, Math.min(1, level));
      if (Math.abs(target - (this._choraleLevel ?? target)) < 0.01) return;
      this._choraleLevel = target;
      this._choraleBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.4);
    } catch (e) { /* audio is optional */ }
  }
  musicOff() { return this._musicMode === 'off'; }
  stopChorale() {
    if (!this._choraleBus || !this.ctx) return;
    const g = this._choraleBus.gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.setTargetAtTime(0, this.ctx.currentTime, 0.6);
    this._choraleBus = null;
  }

  // Seconds since the choir began (for flash sync), or -1 if it isn't singing.
  choirElapsed() {
    if (!this._choirWall) return -1;
    const e = (now() - this._choirWall) / 1000;
    return (e >= 0 && e <= CHOIR_DURATION + 0.5) ? e : -1;
  }

  // Fade the choir toward `level` (0..1) — main calls this each frame with a
  // distance falloff so the singing gets quieter as you walk away from it.
  setChoirVolume(level) {
    try {
      if (!this.ctx || !this._choirBus) return;
      const target = 0.85 * Math.max(0, Math.min(1, level));
      // Only ramp when it's actually moved, so we don't spam the param.
      if (Math.abs(target - (this._choirLevel ?? target)) < 0.01) return;
      this._choirLevel = target;
      this._choirBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    } catch (e) { /* audio is optional */ }
  }

  // Shared output stage: gain envelope into the given bus (master by
  // default). Linear attack to the peak, then an exponential decay to
  // (near) silence at when + dur.
  _out(when, dur, peak, attack = 0.005, bus = this.fx || this.master) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(peak, when + Math.min(attack, dur * 0.9));
    g.gain.exponentialRampToValueAtTime(ENV_FLOOR, when + dur);
    g.connect(bus);
    return g;
  }

  // A single oscillator gesture, optionally pitch-swept and filtered.
  _tone({ when, dur, type = 'sine', freq, end, gain, attack = 0.005, filter, filterFreq, bus }) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, when);
    if (end) o.frequency.exponentialRampToValueAtTime(Math.max(1, end), when + dur);
    let node = o;
    if (filterFreq) {
      const f = this.ctx.createBiquadFilter();
      f.type = filter || 'lowpass';
      f.frequency.value = filterFreq;
      o.connect(f);
      node = f;
    }
    node.connect(this._out(when, dur, gain, attack, bus));
    o.start(when);
    o.stop(when + dur + 0.05);
  }

  // A burst of the shared noise buffer through a filter, optionally with
  // a cutoff sweep. A random loop offset varies the grain each time.
  _noiseBurst({ when, dur, gain, attack = 0.005, filter = 'lowpass', freq, end, q }) {
    const src = this.ctx.createBufferSource();
    src.buffer = this._noise;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(freq, when);
    if (end) f.frequency.exponentialRampToValueAtTime(Math.max(1, end), when + dur);
    if (q) f.Q.value = q;
    src.connect(f);
    f.connect(this._out(when, dur, gain, attack));
    src.start(when, Math.random() * 0.9);
    src.stop(when + dur + 0.05);
  }

  // Noise buffers are generated once at unlock. Brown noise (integrated
  // white) gives the wind its low rumble; plain white serves the one-shots.
  _makeNoise(seconds, brown) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        b = (b + 0.02 * w) / 1.02;
        data[i] = b * 3.5;
      } else {
        data[i] = w;
      }
    }
    return buf;
  }

  // True (and records the attempt) if the key fired less than ms ago.
  _debounced(key, ms) {
    const t = now();
    const last = this._last.get(key);
    if (last !== undefined && t - last < ms) return true;
    this._last.set(key, t);
    return false;
  }
}

export const sfx = new Sound();
