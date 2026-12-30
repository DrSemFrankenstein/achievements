import { BPM, getSound } from "./presets.js";

const STEPS = 16;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD = 0.12;

export class BeatEngine {
  /** @type {AudioContext | null} */
  #ctx = null;
  #master = null;
  #compressor = null;
  #timer = null;
  #nextNoteTime = 0;
  #step = 0;
  #playing = false;
  /** @type {(slotIndex: number) => void | null} */
  #onHit = null;
  /** @type {({ id: string } | null)[]} */
  #slots = Array(7).fill(null);

  async unlock() {
    if (!this.#ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.#ctx = new Ctx();
      this.#master = this.#ctx.createGain();
      this.#compressor = this.#ctx.createDynamicsCompressor();
      this.#compressor.threshold.value = -18;
      this.#compressor.ratio.value = 3;
      this.#master.connect(this.#compressor);
      this.#compressor.connect(this.#ctx.destination);
      this.#master.gain.value = 0.85;
    }
    if (this.#ctx.state === "suspended") {
      await this.#ctx.resume();
    }
    return this.#ctx;
  }

  setVolume(v) {
    if (this.#master) {
      this.#master.gain.setTargetAtTime(v, this.#ctx.currentTime, 0.02);
    }
  }

  /** @param {(i: number) => void} fn */
  onBeatHit(fn) {
    this.#onHit = fn;
  }

  setSlot(index, soundId) {
    if (index < 0 || index >= 7) return;
    this.#slots[index] = soundId ? { id: soundId } : null;
  }

  getSlot(index) {
    return this.#slots[index]?.id ?? null;
  }

  clear() {
    this.#slots.fill(null);
  }

  start() {
    if (!this.#ctx || this.#playing) return;
    this.#playing = true;
    this.#step = 0;
    this.#nextNoteTime = this.#ctx.currentTime + 0.05;
    this.#timer = window.setInterval(() => this.#schedule(), LOOKAHEAD_MS);
  }

  stop() {
    this.#playing = false;
    if (this.#timer) {
      clearInterval(this.#timer);
      this.#timer = null;
    }
  }

  get isPlaying() {
    return this.#playing;
  }

  #schedule() {
    if (!this.#ctx || !this.#playing) return;
    const secPer16 = 60 / BPM / 4;
    while (this.#nextNoteTime < this.#ctx.currentTime + SCHEDULE_AHEAD) {
      this.#playStep(this.#step, this.#nextNoteTime);
      this.#nextNoteTime += secPer16;
      this.#step = (this.#step + 1) % STEPS;
    }
  }

  #playStep(step, time) {
    this.#slots.forEach((slot, index) => {
      if (!slot) return;
      const sound = getSound(slot.id);
      if (!sound || !sound.pattern[step]) return;
      sound.play(this.#ctx, time, this.#master);
      const delayMs = Math.max(0, (time - this.#ctx.currentTime) * 1000);
      window.setTimeout(() => this.#onHit?.(index), delayMs);
    });
  }
}