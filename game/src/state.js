// The Clockmaker's Vault — pure puzzle state machine (no DOM, no randomness).
// Three locks chain together: the desk drawer, the keypad safe, the vault door.
// Every clue needed is visible in the room: the painting counts the safe code,
// the drawer note gives the order, and the stopped clock confirms it.

export const SAFE_CODE = '482'; // gears(4) · moons(8) · stars(2), as painted

export const ITEMS = {
  brassKey: { name: 'Brass Key', glyph: 'key' },
  screwdriver: { name: 'Screwdriver', glyph: 'driver' },
  crank: { name: 'Iron Crank', glyph: 'crank' },
  oilCan: { name: 'Oil Can', glyph: 'oil' },
};

export function newGame() {
  return {
    stage: 'locked', // locked -> escaped
    inventory: [],
    selected: null,
    rugLifted: false,
    drawerOpen: false,
    clockOpened: false,
    safeOpen: false,
    keypad: '',
    keypadFocus: false,
    oiled: false,
    crankFitted: false,
    turns: 0,
    bolts: 3,
    moves: 0,
    hintsUsed: 0,
    message: 'The vault door is bolted shut. Three locks stand between you and the night air.',
    lastEvent: 'start',
  };
}

function say(state, message, event) {
  state.message = message;
  state.lastEvent = event;
  return state;
}

function take(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  state.selected = item;
}

function has(state, item) {
  return state.inventory.includes(item);
}

// Each hotspot interaction returns the mutated state; main.js renders from it.
export function interact(state, spot) {
  if (state.stage === 'escaped') return say(state, 'You are out. Press R to play again.', 'idle');
  state.moves += 1;
  state.keypadFocus = spot === 'safe' && !state.safeOpen;

  switch (spot) {
    case 'rug': {
      if (!state.rugLifted) {
        state.rugLifted = true;
        take(state, 'brassKey');
        return say(state, 'Under the rug: a brass key, still warm from the floorboards. Taken.', 'pickup');
      }
      return say(state, 'Only dust and a pale rectangle where the rug kept the sun off.', 'idle');
    }
    case 'desk': {
      if (state.drawerOpen) return say(state, 'The drawer holds watch straps, a loupe, and the note: "gears, moons, stars."', 'idle');
      if (state.selected === 'brassKey' || has(state, 'brassKey')) {
        state.drawerOpen = true;
        take(state, 'screwdriver');
        return say(state, 'The brass key turns. Inside: a screwdriver and a note — "gears, moons, stars."', 'unlock');
      }
      return say(state, 'The desk drawer is locked. The keyhole is brass, and small.', 'locked');
    }
    case 'clock': {
      if (state.clockOpened) return say(state, 'The clock ticks again, smug. It stopped at 4:82 — no clock shows that. A code, perhaps.', 'idle');
      if (has(state, 'screwdriver')) {
        state.clockOpened = true;
        take(state, 'crank');
        return say(state, 'Four screws out. Behind the pendulum hangs an iron crank. Taken. The hands rest at 4:82.', 'pickup');
      }
      return say(state, 'A grandfather clock, stopped at 4:82. Its back panel is screwed shut.', 'idle');
    }
    case 'painting': {
      return say(state, 'The painting: four brass gears, eight pale moons, two bright stars. Someone counted carefully.', 'clue');
    }
    case 'safe': {
      if (state.safeOpen) return say(state, 'The safe gapes, empty but for a smell of machine oil.', 'idle');
      return say(state, 'A keypad safe. Three digits. Click the pad or type 0-9, Enter to try.', 'keypad');
    }
    case 'vaultWheel': {
      if (!state.crankFitted) {
        if (has(state, 'crank') && !state.oiled) {
          return say(state, 'The crank fits the hub, but the wheel is seized solid. It needs oil first.', 'locked');
        }
        if (has(state, 'crank') && state.oiled) {
          state.crankFitted = true;
          return say(state, 'The crank seats into the hub with a satisfying clunk. Turn it — click the wheel or press T.', 'unlock');
        }
        return say(state, 'A great iron wheel with an empty crank hub. Three bolts hold the door.', 'locked');
      }
      if (!state.oiled) return say(state, 'It will not budge. Dry iron on dry iron.', 'locked');
      state.turns += 1;
      state.bolts = Math.max(0, 3 - state.turns);
      if (state.turns >= 3) {
        return say(state, 'The last bolt slides home into the wall. The vault door is free — click it to leave.', 'unlock');
      }
      return say(state, `The wheel turns. Bolt ${state.turns} of 3 retracts with a deep clang.`, 'turn');
    }
    case 'oilSpot': {
      if (state.oiled) return say(state, 'The hub glistens. The wheel should turn now.', 'idle');
      if (has(state, 'oilCan')) {
        state.oiled = true;
        return say(state, 'Oil threads into the hub and the spokes. Somewhere, iron sighs.', 'unlock');
      }
      return say(state, 'The hub is rusted dry. A drop of oil would change everything.', 'locked');
    }
    case 'door': {
      if (state.bolts === 0) {
        state.stage = 'escaped';
        return say(state, 'Cold night air, wet cobblestones, freedom. You escaped the Clockmaker\'s Vault!', 'win');
      }
      return say(state, `The vault door will not move: ${state.bolts} bolt${state.bolts === 1 ? '' : 's'} still hold it.`, 'locked');
    }
    case 'lamp': {
      return say(state, 'The lamp burns low and steady. Its light makes the painting\'s moons glow.', 'idle');
    }
    case 'shelf': {
      return say(state, 'Jars of escapement wheels, sorted by tooth count. Nothing loose, nothing useful.', 'idle');
    }
    default:
      return say(state, 'Nothing there but shadow.', 'idle');
  }
}

export function pressKeypad(state, digit) {
  if (state.safeOpen || state.stage === 'escaped') return state;
  if (digit === 'C') {
    state.keypad = '';
    return say(state, 'Keypad cleared.', 'keypad');
  }
  if (digit === 'E') return submitCode(state);
  if (/^[0-9]$/.test(digit) && state.keypad.length < 3) {
    state.keypad += digit;
    state.lastEvent = 'keypad';
    if (state.keypad.length === 3) return submitCode(state);
  }
  return state;
}

export function submitCode(state) {
  if (state.keypad === SAFE_CODE) {
    state.safeOpen = true;
    state.keypadFocus = false;
    take(state, 'oilCan');
    return say(state, '4-8-2. The safe clicks open: an oil can, nearly full. Taken.', 'unlock');
  }
  const wrong = state.keypad;
  state.keypad = '';
  return say(state, `The safe buzzes: ${wrong || '---'} is wrong. Gears, moons, stars — count the painting.`, 'locked');
}

export function locksOpen(state) {
  return (state.drawerOpen ? 1 : 0) + (state.safeOpen ? 1 : 0) + (state.bolts === 0 ? 1 : 0);
}

const HINTS = [
  'Hint: clockmakers hide spare keys where feet rarely press. Try the rug.',
  'Hint: a brass key wants a brass keyhole. The desk drawer, perhaps.',
  'Hint: the screwdriver fits the clock\'s back panel screws.',
  'Hint: count the painting — gears, then moons, then stars. The clock agrees: 4:82.',
  'Hint: oil the vault hub before you fit the crank, then turn the wheel three times.',
];

export function nextHint(state) {
  const step = !state.rugLifted ? 0
    : !state.drawerOpen ? 1
    : !state.clockOpened ? 2
    : !state.safeOpen ? 3
    : 4;
  state.hintsUsed += 1;
  return say(state, HINTS[step], 'hint');
}

// Deterministic preset states for screenshots (?shot=...).
export function presetState(name) {
  const s = newGame();
  if (name === 'cover') {
    interact(s, 'rug');
    s.message = 'Three locks: a drawer, a keypad safe, a bolted vault door. The painting counts something.';
  } else if (name === 'keypad') {
    interact(s, 'rug'); interact(s, 'desk'); interact(s, 'clock'); interact(s, 'safe');
    pressKeypad(s, '4'); pressKeypad(s, '8');
    s.message = 'Gears, moons, stars: 4, 8, and one digit to go.';
  } else if (name === 'door') {
    interact(s, 'rug'); interact(s, 'desk'); interact(s, 'clock');
    pressKeypad(s, '4'); pressKeypad(s, '8'); pressKeypad(s, '2');
    interact(s, 'oilSpot'); interact(s, 'vaultWheel'); interact(s, 'vaultWheel'); interact(s, 'vaultWheel');
    s.message = 'Two bolts down. One more turn of the crank.';
  } else if (name === 'escaped') {
    interact(s, 'rug'); interact(s, 'desk'); interact(s, 'clock');
    pressKeypad(s, '4'); pressKeypad(s, '8'); pressKeypad(s, '2');
    interact(s, 'oilSpot'); interact(s, 'vaultWheel');
    interact(s, 'vaultWheel'); interact(s, 'vaultWheel'); interact(s, 'vaultWheel');
    interact(s, 'door');
  }
  return s;
}
