import { BeatEngine } from "./audio-engine.js";
import { CATEGORIES, CREW_COLORS, SOUNDS, getSound } from "./presets.js";

const CREW_SIZE = 7;
const PULL_REMOVE_PX = 72;

const engine = new BeatEngine();
const crewEl = document.getElementById("crew");
const paletteEl = document.getElementById("palette");
const tabsEl = document.getElementById("palette-tabs");
const splash = document.getElementById("splash");
const btnStart = document.getElementById("btn-start");
const btnPlay = document.getElementById("btn-play");
const btnRandom = document.getElementById("btn-random");
const btnClear = document.getElementById("btn-clear");
const volumeEl = document.getElementById("volume");
const statusHint = document.getElementById("status-hint");
const recIndicator = document.getElementById("rec-indicator");

/** @type {({ slot: HTMLElement, char: HTMLElement, pullY: number } | null)[]} */
const slotState = [];
let activeCategory = CATEGORIES[0].id;
/** @type {HTMLElement | null} */
let dragGhost = null;
let dragSoundId = null;

function buildCrew() {
  for (let i = 0; i < CREW_SIZE; i++) {
    const colors = CREW_COLORS[i];
    const li = document.createElement("li");
    li.className = "crew-slot";
    li.dataset.index = String(i);

    const char = document.createElement("div");
    char.className = "character";
    char.style.setProperty("--char-light", colors.light);
    char.style.setProperty("--char-dark", colors.dark);
    char.style.setProperty("--char-glow", colors.glow);
    char.innerHTML = `
      <div class="character-body"></div>
      <div class="character-face">
        <div class="eyes">
          <span class="eye"></span>
          <span class="eye"></span>
        </div>
        <span class="mouth"></span>
      </div>
      <span class="character-accessory" aria-hidden="true"></span>
      <span class="character-icon-badge" aria-hidden="true"></span>
    `;

    const hint = document.createElement("div");
    hint.className = "drop-zone-hint";

    li.append(char, hint);
    crewEl.append(li);

    setupCharacterDrag(char, li, i);
    setupDropTarget(li, i);

    slotState[i] = { slot: li, char, pullY: 0 };
  }
}

function setupDropTarget(li, index) {
  li.addEventListener("dragover", (e) => {
    e.preventDefault();
    li.classList.add("is-over");
  });
  li.addEventListener("dragleave", () => li.classList.remove("is-over"));
  li.addEventListener("drop", (e) => {
    e.preventDefault();
    li.classList.remove("is-over");
    const id = e.dataTransfer?.getData("text/sound-id") || dragSoundId;
    if (id) assignSound(index, id);
  });
}

function assignSound(index, soundId) {
  const sound = getSound(soundId);
  if (!sound) return;
  engine.setSlot(index, soundId);
  const st = slotState[index];
  if (!st) return;
  st.char.classList.add("is-active");
  st.char.querySelector(".character-icon-badge").textContent = sound.emoji;
  st.char.querySelector(".character-accessory").textContent = categoryEmoji(sound.category);
  statusHint.textContent = `${sound.label} → слот ${index + 1}`;
}

function categoryEmoji(cat) {
  const map = { beats: "", bass: "🎧", melody: "🎼", fx: "✦", voice: "♪" };
  return map[cat] ?? "";
}

function removeSound(index) {
  engine.setSlot(index, null);
  const st = slotState[index];
  if (!st) return;
  st.char.classList.remove("is-active", "beat-hit");
  st.char.style.transform = "";
  st.char.querySelector(".character-icon-badge").textContent = "";
  st.char.querySelector(".character-accessory").textContent = "";
  st.pullY = 0;
}

function setupCharacterDrag(char, li, index) {
  let startY = 0;
  let dragging = false;

  const onDown = (e) => {
    if (!engine.getSlot(index)) return;
    dragging = true;
    startY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    char.classList.add("is-dragging");
    char.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e) => {
    if (!dragging) return;
    const y = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    const dy = Math.max(0, y - startY);
    slotState[index].pullY = dy;
    char.style.transform = `translateY(${dy}px) scale(${1 - dy / 400})`;
    if (dy > PULL_REMOVE_PX) {
      char.style.filter = "brightness(0.6)";
    } else {
      char.style.filter = "";
    }
  };

  const onUp = (e) => {
    if (!dragging) return;
    dragging = false;
    char.classList.remove("is-dragging");
    char.releasePointerCapture?.(e.pointerId);
    if (slotState[index].pullY > PULL_REMOVE_PX) {
      removeSound(index);
      statusHint.textContent = `Слот ${index + 1} очищен`;
    }
    char.style.transform = "";
    char.style.filter = "";
    slotState[index].pullY = 0;
  };

  char.addEventListener("pointerdown", onDown);
  char.addEventListener("pointermove", onMove);
  char.addEventListener("pointerup", onUp);
  char.addEventListener("pointercancel", onUp);
}

function buildTabs() {
  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tab${cat.id === activeCategory ? " is-active" : ""}`;
    btn.textContent = cat.label;
    btn.dataset.category = cat.id;
    btn.addEventListener("click", () => {
      activeCategory = cat.id;
      tabsEl.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t.dataset.category === cat.id));
      renderPalette();
    });
    tabsEl.append(btn);
  });
}

function renderPalette() {
  paletteEl.innerHTML = "";
  SOUNDS.filter((s) => s.category === activeCategory).forEach((sound) => {
    const li = document.createElement("li");
    li.className = "sound-card";
    li.draggable = true;
    li.dataset.soundId = sound.id;
    li.innerHTML = `
      <div class="sound-card__face">${sound.emoji}</div>
      <p class="sound-card__label">${sound.label}</p>
    `;

    li.addEventListener("dragstart", (e) => {
      dragSoundId = sound.id;
      e.dataTransfer?.setData("text/sound-id", sound.id);
      e.dataTransfer.effectAllowed = "copy";
      li.classList.add("is-dragging");
    });
    li.addEventListener("dragend", () => {
      li.classList.remove("is-dragging");
      dragSoundId = null;
    });

    setupPointerDragSound(li, sound.id);
    paletteEl.append(li);
  });
}

function setupPointerDragSound(el, soundId) {
  let ghost = null;
  const onDown = (e) => {
    if (e.button !== 0) return;
    ghost = document.createElement("div");
    ghost.className = "drag-ghost";
    ghost.textContent = getSound(soundId)?.emoji ?? "🎵";
    document.body.append(ghost);
    dragSoundId = soundId;
    moveGhost(e);
    el.setPointerCapture(e.pointerId);
  };
  const moveGhost = (e) => {
    if (!ghost) return;
    const x = e.clientX;
    const y = e.clientY;
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;
    document.querySelectorAll(".crew-slot").forEach((slot) => {
      const r = slot.getBoundingClientRect();
      const over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      slot.classList.toggle("is-over", over);
    });
  };
  const onUp = (e) => {
    if (!ghost) return;
    const x = e.clientX;
    const y = e.clientY;
    document.querySelectorAll(".crew-slot").forEach((slot) => {
      slot.classList.remove("is-over");
      const r = slot.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        assignSound(Number(slot.dataset.index), soundId);
      }
    });
    ghost.remove();
    ghost = null;
    dragSoundId = null;
    el.releasePointerCapture(e.pointerId);
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", moveGhost);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
}

engine.onBeatHit((index) => {
  const st = slotState[index];
  if (!st?.char.classList.contains("is-active")) return;
  st.char.classList.remove("beat-hit");
  void st.char.offsetWidth;
  st.char.classList.add("beat-hit");
  window.setTimeout(() => st.char.classList.remove("beat-hit"), 120);
});

btnStart.addEventListener("click", async () => {
  await engine.unlock();
  splash.classList.add("is-hidden");
  statusHint.textContent = "Нажми Play или перетащи звук";
});

btnPlay.addEventListener("click", async () => {
  await engine.unlock();
  if (engine.isPlaying) {
    engine.stop();
    btnPlay.textContent = "Play";
    btnPlay.setAttribute("aria-pressed", "false");
    recIndicator.hidden = true;
    statusHint.textContent = "Пауза";
  } else {
    engine.start();
    btnPlay.textContent = "Pause";
    btnPlay.setAttribute("aria-pressed", "true");
    recIndicator.hidden = false;
    statusHint.textContent = "Играет — собери свой микс";
  }
});

btnClear.addEventListener("click", () => {
  engine.clear();
  for (let i = 0; i < CREW_SIZE; i++) removeSound(i);
  statusHint.textContent = "Все слоты пусты";
});

btnRandom.addEventListener("click", async () => {
  await engine.unlock();
  const pool = [...SOUNDS];
  for (let i = 0; i < CREW_SIZE; i++) {
    if (Math.random() > 0.35) {
      const pick = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (pick) assignSound(i, pick.id);
    } else {
      removeSound(i);
    }
  }
  if (!engine.isPlaying) btnPlay.click();
});

volumeEl.addEventListener("input", () => engine.setVolume(Number(volumeEl.value)));

buildCrew();
buildTabs();
renderPalette();