// Input and game loop: mouse clicks, keyboard focus, keypad entry, hints.
import { newGame, interact, pressKeypad, nextHint, presetState } from './state.js';
import { draw, HOTSPOTS, KEYPAD, W, H } from './render.js';
import { playEvent } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? presetState(shot) : newGame();
let focusIndex = 0;
let showFocus = false;

function act(fn) {
  const before = state.lastEvent;
  fn();
  if (state.lastEvent !== before || true) playEvent(state.lastEvent);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function hit(x, y) {
  // Smallest regions first so the hub and wheel win over the door.
  const spots = [...HOTSPOTS].sort((a, b) => a.w * a.h - b.w * b.h);
  return spots.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
}

canvas.addEventListener('click', (event) => {
  const { x, y } = canvasPoint(event);
  // keypad buttons
  if (!state.safeOpen && x >= 560 && x <= 750 && y >= 400 && y <= 620) {
    const button = KEYPAD.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (button) {
      act(() => pressKeypad(state, button.label));
      return;
    }
  }
  // inventory slots select an item
  if (y >= 746 && y <= 792 && x >= 884) {
    const i = Math.floor((x - 884) / 92);
    if (state.inventory[i]) {
      state.selected = state.inventory[i];
      playEvent('idle');
      return;
    }
  }
  const spot = hit(x, y);
  if (spot) {
    showFocus = false;
    focusIndex = HOTSPOTS.indexOf(spot);
    act(() => interact(state, spot.id));
  }
});

const FOCUS_ORDER = ['rug', 'desk', 'clock', 'painting', 'safe', 'oilSpot', 'vaultWheel', 'door', 'lamp', 'shelf'];

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'r' || key === 'R') {
    state = newGame();
    playEvent('idle');
    return;
  }
  if (key === 'h' || key === 'H') {
    act(() => nextHint(state));
    return;
  }
  if (key === 't' || key === 'T') {
    act(() => interact(state, 'vaultWheel'));
    return;
  }
  if (/^[1-4]$/.test(key) && state.inventory[Number(key) - 1]) {
    state.selected = state.inventory[Number(key) - 1];
    playEvent('idle');
    return;
  }
  if (/^[0-9]$/.test(key) && !state.safeOpen && state.keypadFocus) {
    act(() => pressKeypad(state, key));
    return;
  }
  if (key === 'Enter' && state.keypadFocus && !state.safeOpen) {
    act(() => pressKeypad(state, 'E'));
    return;
  }
  if (key === 'Backspace' && state.keypadFocus) {
    act(() => pressKeypad(state, 'C'));
    return;
  }
  if (key.startsWith('Arrow') || key === 'Tab') {
    event.preventDefault();
    showFocus = true;
    const dir = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
    const current = FOCUS_ORDER.indexOf(HOTSPOTS[focusIndex].id);
    const next = FOCUS_ORDER[(current + dir + FOCUS_ORDER.length) % FOCUS_ORDER.length];
    focusIndex = HOTSPOTS.findIndex((h) => h.id === next);
    return;
  }
  if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    showFocus = true;
    act(() => interact(state, HOTSPOTS[focusIndex].id));
  }
});

function frame(t) {
  draw(ctx, state, showFocus ? HOTSPOTS[focusIndex].id : null, shot ? 1200 : t);
  if (!shot) requestAnimationFrame(frame);
}

if (shot) {
  draw(ctx, state, null, 1200);
} else {
  requestAnimationFrame(frame);
}
