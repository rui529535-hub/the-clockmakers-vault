# The Clockmaker's Vault

[![make.fun escape room game](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/rui529535-hub/the-clockmakers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/rui529535-hub/the-clockmakers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room in a single frame, built for the
[make.fun best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

You are locked in a clockmaker's vault room at night. Three locks stand
between you and the street: a desk drawer, a three-digit keypad safe, and a
bolted vault door with a great iron wheel. Every clue is hidden in plain
sight — count what the painting counts, read the note in the drawer, and
notice what time the grandfather clock stopped at.

## Play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit
http://localhost:8080). The game is fully offline: plain static files, canvas
art drawn in code, WebAudio-synthesized sound, no network requests.

- **Mouse**: click objects to explore; click inventory items to select them;
  click the safe's keypad to enter digits.
- **Keyboard**: arrow keys / Tab move focus, Enter interacts, 1–4 select an
  inventory item, 0–9 type the safe code when it is focused, T turns the
  vault wheel, H asks for a progressive hint, R restarts.

## Layout

- `game/index.html` + `game/src/` — the game (`state.js` puzzle logic,
  `render.js` canvas art, `audio.js` synthesized sound, `main.js` input).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game.
