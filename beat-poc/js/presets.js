export const BPM = 108;

export const CATEGORIES = [
  { id: "beats", label: "Биты" },
  { id: "bass", label: "Бас" },
  { id: "melody", label: "Мелодии" },
  { id: "fx", label: "FX" },
  { id: "voice", label: "Вокал" },
];

/** @typedef {{ id: string, category: string, label: string, emoji: string, pattern: number[], play: (ctx: AudioContext, t: number, out: GainNode) => void }} SoundPreset */

const rand = (n) => Math.random() * n;

function playKick(ctx, t, out) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(160, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.08);
  g.gain.setValueAtTime(0.95, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.25);
}

function playSnare(ctx, t, out) {
  const len = Math.floor(ctx.sampleRate * 0.18);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }
  const n = ctx.createBufferSource();
  n.buffer = buf;
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = "highpass";
  f.frequency.value = 900;
  g.gain.setValueAtTime(0.55, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  n.connect(f);
  f.connect(g);
  g.connect(out);
  n.start(t);
}

function playHat(ctx, t, out, open = false) {
  const len = Math.floor(ctx.sampleRate * (open ? 0.12 : 0.04));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  }
  const n = ctx.createBufferSource();
  n.buffer = buf;
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = open ? 6000 : 9000;
  f.Q.value = 0.9;
  g.gain.setValueAtTime(open ? 0.22 : 0.18, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.1 : 0.035));
  n.connect(f);
  f.connect(g);
  g.connect(out);
  n.start(t);
}

function playBass(ctx, t, out, freq) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  o.type = "triangle";
  o.frequency.setValueAtTime(freq, t);
  f.type = "lowpass";
  f.frequency.value = 520;
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.45, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.08, t + 0.28);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
  o.connect(f);
  f.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.5);
}

function playPluck(ctx, t, out, freq) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.24);
}

function playChop(ctx, t, out, kind) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = kind === "ooh" ? "sawtooth" : "triangle";
  const base = kind === "ooh" ? 220 : 310;
  o.frequency.setValueAtTime(base + rand(20), t);
  if (kind === "ooh") {
    o.frequency.exponentialRampToValueAtTime(base * 0.85, t + 0.12);
  }
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 900;
  f.Q.value = 2.5;
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.28, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  o.connect(f);
  f.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.22);
}

function playFx(ctx, t, out, type) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  if (type === "rise") {
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.35);
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
  } else {
    o.frequency.setValueAtTime(800, t);
    o.frequency.exponentialRampToValueAtTime(80, t + 0.25);
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
  }
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + 0.4);
}

const P = (id, category, label, emoji, pattern, play) => ({
  id,
  category,
  label,
  emoji,
  pattern,
  play,
});

/** @type {SoundPreset[]} */
export const SOUNDS = [
  P("kick4", "beats", "Four", "🥁", [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], (ctx, t, o) => playKick(ctx, t, o)),
  P("kick2", "beats", "Half", "🪘", [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (ctx, t, o) => playKick(ctx, t, o)),
  P("snr", "beats", "Clap", "👏", [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (ctx, t, o) => playSnare(ctx, t, o)),
  P("hat8", "beats", "Hats", "⚡", [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0], (ctx, t, o) => playHat(ctx, t, o)),
  P("hat16", "beats", "Shuffle", "✨", [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], (ctx, t, o) => playHat(ctx, t, o, true)),
  P("perc", "beats", "Perc", "🔔", [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0], (ctx, t, o) => playPluck(ctx, t, o, 520)),

  P("bass1", "bass", "Sub D", "🔊", [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], (ctx, t, o) => playBass(ctx, t, o, 73.4)),
  P("bass2", "bass", "Sub A", "📢", [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], (ctx, t, o) => playBass(ctx, t, o, 55)),
  P("bass3", "bass", "Walk", "🎸", [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0], (ctx, t, o) => playBass(ctx, t, o, 82.4)),
  P("bass4", "bass", "Pulse", "💥", [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1], (ctx, t, o) => playBass(ctx, t, o, 98)),

  P("mel1", "melody", "Arp C", "🎹", [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0], (ctx, t, o) => playPluck(ctx, t, o, 261.6)),
  P("mel2", "melody", "Arp E", "🎵", [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0], (ctx, t, o) => playPluck(ctx, t, o, 329.6)),
  P("mel3", "melody", "Arp G", "🎶", [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1], (ctx, t, o) => playPluck(ctx, t, o, 392)),
  P("mel4", "melody", "Lead", "⭐", [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], (ctx, t, o) => playPluck(ctx, t, o, 440)),

  P("fx1", "fx", "Rise", "🌊", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0], (ctx, t, o) => playFx(ctx, t, o, "rise")),
  P("fx2", "fx", "Drop", "💫", [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], (ctx, t, o) => playFx(ctx, t, o, "drop")),
  P("fx3", "fx", "Zap", "⚡", [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], (ctx, t, o) => playPluck(ctx, t, o, 880)),

  P("vox1", "voice", "Boom", "🗣️", [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0], (ctx, t, o) => playChop(ctx, t, o, "boom")),
  P("vox2", "voice", "Ooh", "🎤", [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0], (ctx, t, o) => playChop(ctx, t, o, "ooh")),
  P("vox3", "voice", "Hey", "📣", [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], (ctx, t, o) => playChop(ctx, t, o, "hey")),
  P("vox4", "voice", "Chant", "🎙️", [1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0], (ctx, t, o) => playChop(ctx, t, o, "hey")),
];

export const CREW_COLORS = [
  { light: "#ff9a7a", dark: "#e84a2f", glow: "rgba(255, 107, 74, 0.55)" },
  { light: "#c4a8ff", dark: "#6b4ad4", glow: "rgba(123, 92, 255, 0.55)" },
  { light: "#7af0d0", dark: "#22b894", glow: "rgba(62, 232, 181, 0.5)" },
  { light: "#ffd56a", dark: "#e6a820", glow: "rgba(255, 213, 106, 0.5)" },
  { light: "#ff8ec4", dark: "#d43a82", glow: "rgba(255, 142, 196, 0.5)" },
  { light: "#8ec8ff", dark: "#3a82d4", glow: "rgba(142, 200, 255, 0.5)" },
  { light: "#b8f07a", dark: "#6ab832", glow: "rgba(184, 240, 122, 0.45)" },
];

export function getSound(id) {
  return SOUNDS.find((s) => s.id === id);
}