# DateNight Gaming Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a two-player real-time couple gaming hub (Couple Quiz, Draw & Guess, Mini Arcade) in vanilla JS with Firebase, hosted on GitHub Pages, with a pink/panda theme.

**Architecture:** Single `index.html` with six screen `<div>` sections shown/hidden by JS. Pure game-logic functions live in their own modules (testable in Node.js). Firebase-aware UI modules import those pure functions and bind them to Firebase state. All files are ES modules loaded via `<script type="module">`.

**Tech Stack:** HTML5, CSS3, Vanilla JS (ES Modules), Firebase 10 Realtime DB (CDN), GitHub Pages

**Spec:** `docs/superpowers/specs/2026-11-29-datenight-design.md`

## Global Constraints

- No build tools or bundlers — all files deploy directly on GitHub Pages from repo root
- Firebase loaded from CDN: `https://www.gstatic.com/firebasejs/10.14.1/firebase-*.js`
- All JS uses ES module syntax (`export` / `import`)
- Pure logic functions must not import Firebase or reference `window`/`document` — they must be runnable in Node.js for testing
- Room codes are 4-digit strings `"0000"`–`"9999"`
- Player IDs are `"p1"` and `"p2"` throughout all state and Firebase paths
- CSS custom properties: `--pink-dark: #E91E8C`, `--pink-mid: #FF85B3`, `--pink-light: #FFD6E8`, `--pink-pale: #FFF0F7`, `--panda-black: #2D2D2D`
- Font: Nunito from Google Fonts (weights 400, 600, 800)
- Global state lives on `window.APP = { roomCode, playerId, playerName, partnerName }`
- `package.json` with `"type": "module"` required for Node ESM test runner

## Review Focus

1. **Quiz tile race condition** — both players click the same tile simultaneously; only one should win. `claimTile` uses a Firebase transaction; test that the second claim on an already-answered tile is rejected. *(Task 4, Step 1 assertions)*
2. **Draw & Guess word leakage** — word is never written to Firebase; guesser's guess is written instead, and drawer's client validates it locally. Test that `validateGuess` returns true only on case-insensitive exact match. *(Task 5, Step 1 assertions)*
3. **About Us answer reveal timing** — answers must not be visible to either player until both press Ready; UI hides partner's answer until `revealReady.p1 && revealReady.p2`; test `bothReady` helper. *(Task 4, Step 1 assertions)*
4. **Connect 4 diagonal win detection** — four directions (horizontal, vertical, down-right, down-left) each need coverage; test all four. *(Task 6, Step 1 assertions)*
5. **Disconnection during game** — partner's `online` flag goes false; `watchPresence` callback fires and injects the banner; test that `watchPresence` calls the callback when the value changes to false. *(Task 7, Step 4)*

---

## File Map

| File | Responsibility |
|------|----------------|
| `index.html` | All six screen sections; loads all JS modules |
| `css/style.css` | Full pink/panda theme, layout, animations, responsive |
| `package.json` | `{"type":"module"}` for Node ESM tests |
| `SETUP.md` | Firebase project creation + GitHub Pages deploy guide |
| `js/config.js` | Firebase app config (placeholder credentials) |
| `js/firebase.js` | Firebase init; room CRUD; game-state read/write helpers |
| `js/app.js` | Screen router; lobby create/join; hub navigation; disconnection banner |
| `js/quiz.js` | Quiz board render + Firebase sync; imports pure logic |
| `js/draw.js` | Canvas draw; drawer-validates-guess loop; Firebase path sync; timer |
| `js/arcade.js` | Arcade hub + all three sub-games; imports pure logic |
| `data/questions.js` | 90 quiz questions as exported `QUESTIONS` array |
| `data/words.js` | 120 draw & guess words as exported `WORDS` array |
| `data/cards.js` | `generateMemoryCards()` pure function — 8 panda emoji pairs shuffled |
| `tests/quiz.test.js` | Node tests for pure quiz logic |
| `tests/arcade.test.js` | Node tests for arcade and draw pure logic |

---

### Task 1: Project Scaffold, Theme CSS, and HTML Skeleton

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `package.json`
- Create: `SETUP.md`

**Interfaces:**
- Produces: CSS custom properties; screen IDs `#screen-home`, `#screen-waiting`, `#screen-hub`, `#screen-quiz`, `#screen-draw`, `#screen-arcade`; reusable classes `.btn-primary`, `.card`, `.input-field`, `.screen`, `.screen.active`

- [ ] **Step 1: Create `package.json`**

```json
{ "type": "module" }
```

- [ ] **Step 2: Create `index.html` with six hidden screen sections**

`<div class="screen" id="screen-{name}">` for each of: `home`, `waiting`, `hub`, `quiz`, `draw`, `arcade`. All `display:none` by default via CSS; `#screen-home` gets class `active` in HTML. Each contains a placeholder `<h1>` with the screen name. Load `<script type="module" src="js/app.js">` at end of `<body>`. Include Google Fonts link for Nunito (weights 400,600,800) in `<head>`.

- [ ] **Step 3: Create `css/style.css` with the full theme**

Define on `:root`:
```css
--pink-dark: #E91E8C;
--pink-mid: #FF85B3;
--pink-light: #FFD6E8;
--pink-pale: #FFF0F7;
--panda-black: #2D2D2D;
```

`body`: `font-family: 'Nunito', sans-serif; background: var(--pink-pale); color: var(--panda-black); margin: 0;`. Background paw-print pattern via `radial-gradient` repeating at 40px, `--pink-light` dots on `--pink-pale`.

`.screen { display: none; }` `.screen.active { display: flex; flex-direction: column; align-items: center; padding: 24px 16px; min-height: 100vh; }`.

`.btn-primary`: `background: var(--pink-dark); color: #fff; font-family: Nunito; font-weight: 800; font-size: 1rem; border: none; border-radius: 12px; padding: 12px 28px; cursor: pointer; transition: filter 0.15s;`. Hover: `filter: brightness(1.1)`.

`.card`: `background: #fff; border: 2px solid var(--pink-mid); border-radius: 16px; padding: 20px; box-shadow: 0 4px 16px rgba(233,30,140,0.1);`.

`.input-field`: `background: var(--pink-pale); border: 2px solid var(--pink-mid); border-radius: 8px; padding: 10px 16px; font-family: Nunito; font-size: 1rem; outline: none; width: 100%; box-sizing: border-box;`. Focus: `border-color: var(--pink-dark)`.

- [ ] **Step 4: Create `SETUP.md`**

Step-by-step guide: (1) go to console.firebase.google.com → create project → disable Analytics; (2) Realtime Database → Create database → Start in test mode → choose region; (3) Project Settings → Your apps → Web → copy config object; (4) paste into `js/config.js` replacing each `"REPLACE_..."` value; (5) GitHub: new repo → push code → Settings → Pages → Branch: main / root → Save. Include exact UI path for each Firebase console step.

- [ ] **Step 5: Verify visually**

Serve with `npx serve .` or VS Code Live Server. Home screen visible, pink background with paw pattern, Nunito loaded, no 404s in DevTools network tab.

- [ ] **Step 6: Commit**

```bash
git init
git add index.html css/style.css package.json SETUP.md
git commit -m "feat: project scaffold with pink/panda theme"
```

---

### Task 2: Firebase Config, Room System, and Lobby Screens

**Files:**
- Create: `js/config.js`
- Create: `js/firebase.js`
- Create: `js/app.js`
- Modify: `index.html` — replace home and waiting placeholders with real markup

**Interfaces:**
- Produces:
  - `createRoom(playerName: string): Promise<{roomCode: string, playerId: "p1"}>` — `firebase.js`
  - `joinRoom(roomCode: string, playerName: string): Promise<{playerId: "p2"}>` — `firebase.js`
  - `listenPlayers(roomCode: string, cb: (players: object) => void): void` — `firebase.js`
  - `watchPresence(roomCode: string, localId: string, cb: (online: boolean) => void): void` — `firebase.js`
  - `showScreen(id: string): void` — `app.js`
  - `window.APP: { roomCode, playerId, playerName, partnerName }` — set after lobby

- [ ] **Step 1: Create `js/config.js`**

```js
export const firebaseConfig = {
  apiKey: "REPLACE_WITH_YOUR_API_KEY",
  authDomain: "REPLACE.firebaseapp.com",
  databaseURL: "https://REPLACE-default-rtdb.firebaseio.com",
  projectId: "REPLACE",
  storageBucket: "REPLACE.appspot.com",
  messagingSenderId: "REPLACE",
  appId: "REPLACE"
};
```

- [ ] **Step 2: Create `js/firebase.js`**

Import Firebase app and database from CDN URLs. Initialize with `firebaseConfig`. Export `db`.

Export `createRoom(playerName)`: generate random 4-digit string; read `rooms/{code}`; if it exists, regenerate. Write `rooms/{code} = { created: Date.now(), players: { p1: { name: playerName, score: 0, online: true } } }`. Set `onDisconnect` on `rooms/{code}/players/p1/online` to `false`. Return `{ roomCode: code, playerId: "p1" }`.

Export `joinRoom(roomCode, playerName)`: read `rooms/{roomCode}`; throw `"Room not found"` if null; throw `"Room is full"` if `players.p2` exists. Write `players/p2 = { name: playerName, score: 0, online: true }`. Set `onDisconnect`. Return `{ playerId: "p2" }`.

Export `listenPlayers(roomCode, cb)`: `onValue` listener on `rooms/{roomCode}/players`; calls `cb(snapshot.val())`.

Export `watchPresence(roomCode, localId, cb)`: derives partner ID (`localId === "p1" ? "p2" : "p1"`); `onValue` on `rooms/{roomCode}/players/{partnerId}/online`; calls `cb(val)`.

Export `cleanStaleRooms()`: reads `rooms/`; removes any where `created < Date.now() - 86400000`.

- [ ] **Step 3: Replace home screen markup in `index.html`**

`#screen-home`: panda SVG placeholder div `#panda-mascot` (filled in Task 7), `<h1>DateNight 🐼</h1>`, `.input-field` for player name `#input-name`, `.btn-primary` "Create Room 💕" `#btn-create`, separator "— or —", `.input-field` for room code `#input-code`, `.btn-primary` "Join Room 🎮" `#btn-join`.

`#screen-waiting`: large `<div id="room-code-display">` (font-size 3rem, `--pink-dark`), "Share this code with your partner 💕", "Waiting for them to join… 🐼" with CSS spin animation on a panda emoji.

- [ ] **Step 4: Create `js/app.js`**

Export `showScreen(id)`: removes class `active` from all `.screen` divs; adds `active` to `#screen-${id}`.

On `DOMContentLoaded`: call `cleanStaleRooms()`. Wire `#btn-create` click: read name from `#input-name`; call `createRoom(name)`; store result + name in `window.APP`; `showScreen("waiting")`; display room code in `#room-code-display`; call `listenPlayers` → when `players.p1?.online && players.p2?.online`, store partner name in `window.APP.partnerName`, `showScreen("hub")`.

Wire `#btn-join` click: read name and code; call `joinRoom(code, name)`; store in `window.APP`; `listenPlayers` once to get p1 name → store as `partnerName`; `showScreen("hub")`.

Show errors (room not found, room full) in a `<p id="error-msg">` below the join button.

- [ ] **Step 5: Verify lobby flow**

Open two browser tabs. Tab 1: enter name → Create Room → 4-digit code appears. Tab 2: enter name + code → Join. Both tabs advance to `#screen-hub` (placeholder). Confirm `window.APP` populated in DevTools on both tabs.

- [ ] **Step 6: Commit**

```bash
git add js/config.js js/firebase.js js/app.js index.html
git commit -m "feat: Firebase room system and lobby screens"
```

---

### Task 3: Quiz Question Bank and Board UI

**Files:**
- Create: `data/questions.js`
- Modify: `index.html` — quiz screen markup
- Modify: `css/style.css` — quiz board and modal styles
- Modify: `js/quiz.js` (stub only — full logic in Task 4)

**Interfaces:**
- Produces: `QUESTIONS` array from `data/questions.js` — shape `{ id: string, category: "love"|"movies"|"food"|"silly"|"aboutus"|"random", points: 100|200|300|400|500, text: string, answer: string, type: "standard"|"aboutus" }`
- Produces: quiz board renders correctly with 6 category headers + 30 tiles

- [ ] **Step 1: Create `data/questions.js`**

Export `QUESTIONS` array of exactly 90 objects. Each `id` is `"{category}-{points}-{index}"` e.g. `"love-100-0"`. Distribute 3 questions per (category × point-value) slot. Categories:

**love** (15, type `standard`): relationship and romance trivia, e.g.:
- 100: "What flower is most associated with Valentine's Day? Answer: Rose"
- 200: "In which city is the famous 'Love Lock Bridge' located? Answer: Paris"
- 300: "What does 'XOXO' stand for? Answer: Hugs and Kisses"
- 400: "What is the longest recorded marriage in history (approximate years)? Answer: 86 years"
- 500: "What 1942 romantic film features the song 'As Time Goes By'? Answer: Casablanca"
*(write 3 questions per point value = 15 total)*

**movies** (15, type `standard`): romance/couple pop-culture trivia

**food** (15, type `standard`): food and travel trivia

**silly** (15, type `standard`, include at least 5 light dares): e.g. "Do your best panda impression for 10 seconds! Answer: (performance 🐼)"

**aboutus** (15, type `aboutus`): open-ended partner knowledge questions, e.g.:
- 100: "What is your partner's favourite comfort food?"
- 200: "What would your partner order at a coffee shop?"
- 300: "What is your partner's dream holiday destination?"
- 400: "What is your partner's most-used emoji?"
- 500: "What silly habit of yours does your partner find secretly cute?"
*(3 per point value = 15 total)*

**random** (15, type `standard`): general knowledge mix

- [ ] **Step 2: Add quiz screen markup to `index.html`**

`#screen-quiz`:
- Score bar: `<div id="quiz-scores">` with `<span id="score-p1">` and `<span id="score-p2">`
- `<div id="quiz-board">` (grid rendered by JS)
- Modal `<div id="quiz-modal" class="quiz-modal hidden">` containing: `<p id="quiz-category-label">`, `<p id="quiz-points-label">`, `<p id="quiz-question-text">`, `<p id="quiz-answer-text" class="hidden">`, "Show Answer" button `#btn-show-answer`, "✅ Correct" button `#btn-correct`, "❌ Wrong" button `#btn-wrong`, About Us section `#quiz-aboutus-section` (hidden by default) with two `<textarea>` inputs (`#my-answer`), "Ready to Reveal 🐼" button `#btn-reveal-ready`, two answer reveal divs `#reveal-p1` and `#reveal-p2`
- "🏠 Back to Hub" button `#btn-quiz-back`

- [ ] **Step 3: Add quiz styles to `css/style.css`**

`#quiz-board`: `display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; width: 100%; max-width: 900px`.

`.quiz-category-header`: `background: var(--pink-dark); color: #fff; font-weight: 800; border-radius: 8px; padding: 10px 4px; text-align: center; font-size: 0.85rem`.

`.quiz-tile`: `background: var(--pink-light); border: 2px solid var(--pink-mid); border-radius: 10px; aspect-ratio: 1; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.1rem; color: var(--pink-dark); transition: transform 0.1s, background 0.1s`. Hover: `background: var(--pink-mid); transform: scale(1.05)`. `.quiz-tile.answered`: `background: #e0e0e0; color: #aaa; cursor: default; transform: none`.

`.quiz-modal`: `position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center`. `.quiz-modal.hidden { display: none }`. Inner `.quiz-modal-content.card`: `max-width: 480px; width: 90%; animation: slideUp 0.25s ease`.

`@keyframes slideUp { from { transform: translateY(40px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }`.

- [ ] **Step 4: Create `js/quiz.js` stub**

Export placeholder `startQuiz(roomCode)` that calls `import('./quiz.js')` self-referentially — actually just log "quiz starting" to console and render category headers + 30 blank tiles into `#quiz-board` to verify layout.

- [ ] **Step 5: Verify board renders**

Import `startQuiz` in `app.js` temporarily and call it. Open in browser → 6 category headers + 30 tiles in a 6-column grid. Tiles show point values. No Firebase calls yet.

- [ ] **Step 6: Commit**

```bash
git add data/questions.js js/quiz.js index.html css/style.css
git commit -m "feat: quiz question bank (90 questions) and board layout"
```

---

### Task 4: Quiz Game Logic + Firebase Sync

**Files:**
- Create: `tests/quiz.test.js`
- Modify: `js/quiz.js` — full game logic
- Modify: `js/firebase.js` — quiz Firebase helpers

**Interfaces:**
- Consumes: `QUESTIONS` from `data/questions.js`; `window.APP`; `db` from `js/firebase.js`
- Produces (pure, exported from `js/quiz.js`): `buildBoard`, `pickTile`, `awardPoints`, `isBoardComplete`, `bothReady`, `validateAboutUs`
- Produces: quiz fully playable end-to-end with real-time sync between two tabs

- [ ] **Step 1: Write failing tests in `tests/quiz.test.js`**

```js
import assert from 'assert'
import { buildBoard, pickTile, awardPoints, isBoardComplete, bothReady } from '../js/quiz.js'
import { QUESTIONS } from '../data/questions.js'

// buildBoard returns exactly 30 tiles
const board = buildBoard(QUESTIONS)
assert.equal(board.tiles.length, 30, 'board has 30 tiles')
assert.equal(board.tiles.filter(t => t.category === 'love').length, 5, 'love has 5 tiles')
assert.equal(board.tiles.filter(t => t.category === 'aboutus').length, 5, 'aboutus has 5 tiles')
assert.deepEqual(board.scores, { p1: 0, p2: 0 }, 'scores start at 0')

// pickTile returns the tile and marks it answered
const { tile, newBoard } = pickTile(board, board.tiles[0].id)
assert.equal(newBoard.tiles[0].answered, true, 'tile is now answered')
assert.equal(tile.points, board.tiles[0].points, 'tile has correct points')

// pickTile on already-answered tile throws
assert.throws(() => pickTile(newBoard, board.tiles[0].id), /already answered/, 'throws on answered tile')

// awardPoints adds to correct player
const scored = awardPoints({ p1: 100, p2: 0 }, 'p1', 300)
assert.deepEqual(scored, { p1: 400, p2: 0 }, 'p1 score updated')
const scored2 = awardPoints({ p1: 100, p2: 0 }, 'p2', 200)
assert.deepEqual(scored2, { p1: 100, p2: 200 }, 'p2 score updated')

// isBoardComplete
assert.equal(isBoardComplete(board), false, 'board not complete')
const fullBoard = { tiles: board.tiles.map(t => ({ ...t, answered: true })) }
assert.equal(isBoardComplete(fullBoard), true, 'full board is complete')

// bothReady — returns true only when both p1 and p2 are ready
assert.equal(bothReady({ p1: true, p2: false }), false, 'not both ready')
assert.equal(bothReady({ p1: true, p2: true }), true, 'both ready')
assert.equal(bothReady(null), false, 'null = not ready')

console.log('All quiz tests passed ✅')
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
node tests/quiz.test.js
```
Expected: `SyntaxError` or import error (functions not yet exported)

- [ ] **Step 3: Export pure functions from `js/quiz.js`**

Export:
- `buildBoard(questions)` — for each of the 30 (category × points) slots, randomly pick one question from the matching subset; return `{ tiles: Tile[], scores: { p1: 0, p2: 0 } }` where `Tile = { id, category, points, questionId, answered: false }`
- `pickTile(board, tileId)` — find tile; if `answered` throw `Error("already answered")`; return `{ tile, newBoard: {...board, tiles: [...with tile.answered=true]} }`
- `awardPoints(scores, playerId, points)` — return new scores object with `playerId` incremented
- `isBoardComplete(board)` — `board.tiles.every(t => t.answered)`
- `bothReady(readyObj)` — `readyObj?.p1 === true && readyObj?.p2 === true`

- [ ] **Step 4: Run tests to verify they pass**

```bash
node tests/quiz.test.js
```
Expected: `All quiz tests passed ✅`

- [ ] **Step 5: Add quiz Firebase helpers to `js/firebase.js`**

Export:
- `initQuizState(roomCode, board)` — writes `rooms/{roomCode}/quiz = { tiles: board.tiles, scores: {p1:0,p2:0}, currentTurn: "p1", activeQuestion: null, revealReady: null }`
- `listenQuizState(roomCode, cb)` — `onValue` on `rooms/{roomCode}/quiz`; calls `cb(snapshot.val())`
- `claimTile(roomCode, tileId, playerId)` — `runTransaction` on `rooms/{roomCode}/quiz/tiles`; inside transaction: find tile by id; if already answered return abort; set `answered:true, claimedBy: playerId`; return whether claim succeeded
- `setActiveQuestion(roomCode, q)` — `set` on `rooms/{roomCode}/quiz/activeQuestion`; `q` is `{ id, text, answer, category, points, type }` or `null`
- `updateQuizScores(roomCode, scores)` — `set` on `rooms/{roomCode}/quiz/scores`
- `setNextTurn(roomCode, nextId)` — `set` on `rooms/{roomCode}/quiz/currentTurn`
- `setRevealReady(roomCode, playerId, myAnswer)` — `set` on `rooms/{roomCode}/quiz/revealReady/{playerId}` to `{ ready: true, answer: myAnswer }`
- `clearRevealReady(roomCode)` — `set` on `rooms/{roomCode}/quiz/revealReady` to `null`

- [ ] **Step 6: Wire full quiz flow in `js/quiz.js`**

Replace stub `startQuiz(roomCode)` with full implementation:

1. If `window.APP.playerId === "p1"`: call `initQuizState(roomCode, buildBoard(QUESTIONS))`
2. `listenQuizState(roomCode, state => renderBoard(state))` — re-renders tiles and scores on every state update
3. `renderBoard(state)`: draw 6 category headers + 30 tiles; mark answered tiles; show score bar; it is local player's turn when `state.currentTurn === window.APP.playerId`
4. Tile click (only if it's local player's turn and tile is not answered): call `claimTile` → if claim succeeds, find the question from `QUESTIONS` by id, call `setActiveQuestion`
5. `listenQuizState` also handles `activeQuestion`:
   - If `activeQuestion` is non-null: show `#quiz-modal`; populate question text; hide answer
   - Standard question: show `#btn-show-answer` → reveals answer text; then show `#btn-correct` and `#btn-wrong`
   - Correct ✅ (only the tile-picker can press): `awardPoints` → `updateQuizScores` → `setActiveQuestion(null)` → `setNextTurn(nextPlayer)` → hide modal
   - Wrong ❌: `setActiveQuestion(null)` → `setNextTurn(nextPlayer)` → hide modal
   - About Us question: show `#quiz-aboutus-section`; hide standard buttons; "Ready 🐼" → `setRevealReady(roomCode, playerId, myAnswer)`
6. `listenQuizState` handles `revealReady`: when `bothReady(state.revealReady)` is true: show both answers in `#reveal-p1` and `#reveal-p2`; show a "Done 🐼" button that calls `setActiveQuestion(null)`, `clearRevealReady`, `setNextTurn(nextPlayer)`, hides modal
7. After each state update: if `isBoardComplete(state)`: show final score screen in place of board

- [ ] **Step 7: Verify quiz end-to-end**

Two tabs in same room → both click Quiz on hub. P1 clicks a standard tile → question appears on both screens → P1 clicks Show Answer → P1 clicks Correct → score updates on both → P2's turn. P1 clicks About Us tile → both type answers → both click Ready → both answers reveal. All 30 tiles → final score screen shows.

- [ ] **Step 8: Commit**

```bash
git add tests/quiz.test.js js/quiz.js js/firebase.js
git commit -m "feat: quiz game logic, Firebase sync, and About Us reveal"
```

---

### Task 5: Draw & Guess — Canvas, Sync, and Timer

**Files:**
- Create: `data/words.js`
- Create: `js/draw.js`
- Modify: `index.html` — draw screen markup
- Modify: `css/style.css` — draw screen styles
- Modify: `js/firebase.js` — draw Firebase helpers

**Interfaces:**
- Consumes: `window.APP`; `db`
- Produces (pure): `validateGuess(guess: string, word: string): boolean` exported from `js/draw.js`
- Produces: fully playable Draw & Guess with real-time canvas sync and drawer-validates-guess flow

- [ ] **Step 1: Write failing test in `tests/arcade.test.js`** (create file now, more tests added in Task 6)

```js
import assert from 'assert'
import { validateGuess } from '../js/draw.js'

// case-insensitive match
assert.equal(validateGuess('panda', 'Panda'), true)
assert.equal(validateGuess('PANDA', 'panda'), true)
// trimmed whitespace
assert.equal(validateGuess('  panda  ', 'panda'), true)
// wrong guess
assert.equal(validateGuess('bear', 'panda'), false)
// empty guess
assert.equal(validateGuess('', 'panda'), false)

console.log('validateGuess tests passed ✅')
```

- [ ] **Step 2: Run test to verify it fails**

```bash
node tests/arcade.test.js
```
Expected: import error

- [ ] **Step 3: Create `data/words.js`**

Export `WORDS` array of exactly 120 strings. Groups:
- Easy (20): `apple, house, dog, sun, tree, boat, star, fish, moon, cake, bird, ball, hat, book, chair, car, door, key, ring, shoe`
- Medium (60): `volcano, surfboard, lighthouse, telescope, umbrella, bicycle, butterfly, dinosaur, penguin, rainbow, submarine, treasure chest, campfire, snowflake, jellyfish, kangaroo, dragonfly, igloo, waterfall, cactus, escalator, accordion, binoculars, cinnamon, trampoline, helicopter, magnifying glass, parachute, sombrero, typewriter, harmonica, porcupine, hammock, pretzel, avalanche, bonsai, gondola, labyrinth, macaroon, origami, quicksand, stalagmite, tambourine, ukulele, vendetta, xylophone, yodeling, zeppelin, flamingo, croissant`
- Couple/Panda themed (40): `honeymoon, proposal, valentines, teddy bear, panda, bamboo, heart, bouquet, candlelight dinner, first date, love letter, cuddle, holding hands, movie night, picnic, stargazing, wedding ring, chocolate box, surprise, serenade, slow dance, anniversary, long distance, long hug, good morning text, jealousy, butterflies, forever, soulmate, matching outfits, couple selfie, pillow fight, inside joke, pet names, forehead kiss, good night call, home cooking, rainy day, cozy blanket, panda bear`

- [ ] **Step 4: Export `validateGuess` from `js/draw.js`**

```js
export function validateGuess(guess, word) { ... }
```
Returns `true` if `guess.trim().toLowerCase() === word.trim().toLowerCase()` and `guess.trim().length > 0`.

- [ ] **Step 5: Run test to verify it passes**

```bash
node tests/arcade.test.js
```
Expected: `validateGuess tests passed ✅`

- [ ] **Step 6: Add draw screen markup to `index.html`**

`#screen-draw`:
- Top bar: `<span id="draw-round">Round 1 of 6</span>`, `<span id="draw-timer">1:00</span>` (red when < 15s), score display `<span id="draw-score-p1">` and `<span id="draw-score-p2">`
- Role label: `<p id="draw-role">` — "You are drawing 🎨" or "You are guessing 🤔"
- Word display: `<p id="draw-word">` (drawer sees word; guesser sees `???`)
- `<canvas id="draw-canvas" width="600" height="400">`
- Drawer tools: `<div id="draw-tools">` with 6 color circles (`data-color="#2D2D2D"` etc.) and brush size `<input type="range" id="brush-size" min="2" max="20" value="6">`; "Clear 🗑️" button `#btn-clear-canvas`
- Guesser input: `<div id="guess-area">` with `<input id="guess-input" placeholder="Type your guess…">` and "Guess 🐼" button `#btn-guess`
- Result banner: `<div id="draw-result" class="hidden">` for "Correct! 🎉" or "Time's up! ⏰"
- "🏠 Back to Hub" button `#btn-draw-back`

- [ ] **Step 7: Add draw styles to `css/style.css`**

`#draw-canvas`: `border: 2px solid var(--pink-mid); border-radius: 12px; background: #fff; cursor: crosshair; max-width: 100%`.

Color swatch `.color-swatch`: 32px circle, `border: 3px solid transparent`. `.color-swatch.active`: `border-color: var(--pink-dark)`.

`#draw-timer.urgent`: `color: #d32f2f; font-weight: 800`.

`#draw-result`: `position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); background: var(--pink-dark); color: #fff; font-size: 2rem; font-weight: 800; padding: 24px 48px; border-radius: 20px; animation: fadeInOut 2.5s forwards`.

`@keyframes fadeInOut { 0%{opacity:0;transform:translate(-50%,-55%)} 20%{opacity:1;transform:translate(-50%,-50%)} 80%{opacity:1} 100%{opacity:0} }`.

- [ ] **Step 8: Add Firebase draw helpers to `js/firebase.js`**

Export:
- `initDrawState(roomCode)` — writes `rooms/{roomCode}/draw = { round: 1, drawer: "p1", timerEnd: Date.now() + 60000, guessResult: null, currentGuess: null, scores: { p1: 0, p2: 0 } }`; removes `draw/paths`
- `listenDrawState(roomCode, cb)` — `onValue` on `rooms/{roomCode}/draw`
- `pushStroke(roomCode, stroke)` — `push()` to `rooms/{roomCode}/draw/paths`; stroke shape: `{ color, width, points: [{x,y}] }`
- `listenStrokes(roomCode, cb)` — `onChildAdded` on `rooms/{roomCode}/draw/paths`; calls `cb(stroke)` for each
- `clearStrokes(roomCode)` — `remove()` on `rooms/{roomCode}/draw/paths`
- `submitGuess(roomCode, guess)` — `set` on `rooms/{roomCode}/draw/currentGuess` to `guess`
- `setGuessResult(roomCode, result)` — `set` on `rooms/{roomCode}/draw/guessResult` to `"correct"` or `null`
- `advanceRound(roomCode, currentRound, scores)` — sets `draw/round = currentRound + 1`, swaps `draw/drawer`, resets `timerEnd = Date.now() + 60000`, `guessResult: null`, `currentGuess: null`; calls `clearStrokes`

- [ ] **Step 9: Implement full draw flow in `js/draw.js`**

`startDraw(roomCode)`:

1. If `playerId === "p1"`: call `initDrawState(roomCode)`
2. `listenDrawState(roomCode, state => updateDrawUI(state))`:
   - Set role label; show/hide drawer tools and guess input accordingly
   - If local player is drawer this round AND round just started (detect via local flag): pick `word = WORDS[Math.floor(Math.random() * WORDS.length)]`, store in module-level `let currentWord`; show it in `#draw-word`; drawer client listens to `draw/currentGuess` and validates: if `validateGuess(currentGuess, currentWord)` → call `setGuessResult(roomCode, "correct")`
   - Timer: `setInterval` checking `Date.now() < state.timerEnd`; update `#draw-timer`; add class `urgent` when < 15s; on expiry → call `advanceRound`
   - On `state.guessResult === "correct"`: compute bonus (guesser +200, drawer +100; +50 if `Date.now() < state.timerEnd`); update scores; show `#draw-result` "Correct! 🎉"; after 2000ms call `advanceRound(roomCode, state.round, newScores)`
   - On `state.round > 6`: show final score
3. Canvas drawing (drawer only): `mousedown` starts stroke; `mousemove` appends points; `mouseup` calls `pushStroke`; also handle `touchstart`/`touchmove`/`touchend`
4. `listenStrokes`: re-draw each stroke on canvas via Canvas 2D `beginPath`/`moveTo`/`lineTo`/`stroke`
5. Clear button: local `clearStrokes(roomCode)` + clear own canvas via `ctx.clearRect`
6. Guess input (guesser only): on submit call `submitGuess(roomCode, guessText)`; clear input field

- [ ] **Step 10: Verify Draw & Guess end-to-end**

Two tabs → hub → both click Draw. P1 (drawer round 1) sees word, draws → strokes appear live on P2's canvas. P2 types correct answer → "Correct! 🎉" banner on both → round 2, roles swap → P2 now draws. 6 rounds → final scores. Verify word never appears in Firebase (DevTools → Realtime DB viewer).

- [ ] **Step 11: Commit**

```bash
git add data/words.js js/draw.js js/firebase.js index.html css/style.css tests/arcade.test.js
git commit -m "feat: draw and guess with real-time canvas sync"
```

---

### Task 6: Mini Arcade (Tic-tac-toe + Memory Cards + Connect 4)

**Files:**
- Create: `data/cards.js`
- Modify: `tests/arcade.test.js` — add arcade logic tests
- Modify: `js/arcade.js` (stub existed after Task 1; now full implementation)
- Modify: `index.html` — arcade screen markup
- Modify: `css/style.css` — arcade styles
- Modify: `js/firebase.js` — arcade Firebase helpers

**Interfaces:**
- Consumes: `window.APP`; `db`
- Produces (pure, exported from `js/arcade.js`): `checkWinTTT`, `checkWinC4`, `isBoardFullTTT`, `dropPieceC4`, `findPairs`
- Produces (pure, exported from `data/cards.js`): `generateMemoryCards`
- Produces: all three sub-games fully playable

- [ ] **Step 1: Append arcade logic tests to `tests/arcade.test.js`**

```js
import { checkWinTTT, isBoardFullTTT, checkWinC4, dropPieceC4, findPairs } from '../js/arcade.js'

// --- Tic-tac-toe ---
// Row win
const tttRow = ['p1','p1','p1','','','','','','']
assert.equal(checkWinTTT(tttRow, 'p1'), true, 'ttt row win')
assert.equal(checkWinTTT(tttRow, 'p2'), false, 'ttt row win not p2')
// Column win
const tttCol = ['p2','','','p2','','','p2','','']
assert.equal(checkWinTTT(tttCol, 'p2'), true, 'ttt col win')
// Diagonal win
const tttDiag = ['p1','','','','p1','','','','p1']
assert.equal(checkWinTTT(tttDiag, 'p1'), true, 'ttt diag win')
// No win
const tttNone = ['p1','p2','p1','p1','p2','p1','p2','p1','p2']
assert.equal(checkWinTTT(tttNone, 'p1'), false, 'ttt no win')
assert.equal(isBoardFullTTT(tttNone), true, 'ttt board full')
assert.equal(isBoardFullTTT(tttRow), false, 'ttt board not full')

// --- Connect 4 ---
// Horizontal win
const c4 = Array(42).fill('')
c4[35] = c4[36] = c4[37] = c4[38] = 'p1'  // row 5, cols 0-3
assert.equal(checkWinC4(c4, 'p1'), true, 'c4 horizontal win')
// Vertical win
const c4v = Array(42).fill('')
c4v[0] = c4v[7] = c4v[14] = c4v[21] = 'p2'  // col 0, rows 0-3
assert.equal(checkWinC4(c4v, 'p2'), true, 'c4 vertical win')
// Diagonal win (down-right)
const c4d = Array(42).fill('')
c4d[0] = c4d[8] = c4d[16] = c4d[24] = 'p1'
assert.equal(checkWinC4(c4d, 'p1'), true, 'c4 diagonal down-right win')
// No win
assert.equal(checkWinC4(Array(42).fill(''), 'p1'), false, 'c4 empty no win')
// dropPieceC4 returns lowest empty row index in col
const c4drop = Array(42).fill('')
assert.equal(dropPieceC4(c4drop, 0), 35, 'drop into empty col lands at bottom')
c4drop[35] = 'p1'
assert.equal(dropPieceC4(c4drop, 0), 28, 'drop into col with one piece')
c4drop[0] = c4drop[7] = c4drop[14] = c4drop[21] = c4drop[28] = c4drop[35] = 'p1'
assert.equal(dropPieceC4(c4drop, 0), -1, 'full col returns -1')

// --- Memory findPairs ---
const cards = [
  {id:0,pairId:'🐼',flipped:true},{id:1,pairId:'🎋',flipped:true},
  {id:2,pairId:'🐼',flipped:true},{id:3,pairId:'🎋',flipped:false}
]
assert.deepEqual(findPairs(cards, [0,2]), [0,2], 'matching pair found')
assert.deepEqual(findPairs(cards, [0,1]), [], 'non-matching pair')

console.log('All arcade tests passed ✅')
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
node tests/arcade.test.js
```
Expected: import errors for arcade functions (validateGuess tests still pass)

- [ ] **Step 3: Create `data/cards.js`**

Export `generateMemoryCards()`: creates 8 pairs using emojis `['🐼','🐾','🎋','🌸','💕','🍜','🎮','🌙']`; duplicates each into 16 cards `{ id: index, pairId: emoji, matched: false }`; shuffles using Fisher-Yates. Returns the shuffled array.

- [ ] **Step 4: Export pure arcade functions from `js/arcade.js`**

Export:
- `checkWinTTT(board, player)` — checks all 8 win lines (rows 0-2, cols 0-2, diagonals `[0,4,8]` and `[2,4,6]`); returns `true` if all three cells in any line equal `player`
- `isBoardFullTTT(board)` — `board.every(c => c !== '')`
- `checkWinC4(board, player)` — iterates all cells; for each checks 4 directions (right, down, down-right, down-left) for 4 consecutive matches; returns `true` if any found. Board is 1D array of length 42, index = `row * 7 + col`.
- `dropPieceC4(board, col)` — iterates rows 5→0; returns `row * 7 + col` for first empty cell; returns `-1` if column full
- `findPairs(cards, flipped)` — `flipped` is array of 2 indices; returns `flipped` if `cards[flipped[0]].pairId === cards[flipped[1]].pairId`, else `[]`

- [ ] **Step 5: Run tests to verify they pass**

```bash
node tests/arcade.test.js
```
Expected: `validateGuess tests passed ✅` and `All arcade tests passed ✅`

- [ ] **Step 6: Add Firebase arcade helpers to `js/firebase.js`**

Export:
- `initTTT(roomCode)` — writes `arcade/ttt = { board: Array(9).fill(''), turn: 'p1', scores: {p1:0,p2:0}, round: 1, winner: null }`
- `initMemory(roomCode, cards)` — writes `arcade/memory = { cards, flipped: [], matched: [], turn: 'p1', scores: {p1:0,p2:0} }`
- `initC4(roomCode)` — writes `arcade/c4 = { board: Array(42).fill(''), turn: 'p1', scores: {p1:0,p2:0}, winner: null }`
- `listenArcade(roomCode, game, cb)` — `onValue` on `rooms/{roomCode}/arcade/{game}`
- `setArcadeState(roomCode, game, state)` — `set` on `rooms/{roomCode}/arcade/{game}`

- [ ] **Step 7: Add arcade screen markup to `index.html`**

`#screen-arcade`:
- Sub-game picker `#arcade-picker`: three `.card` buttons for Tic-tac-toe 🐼, Memory Cards 🃏, Connect 4 💕 with one-line description each
- Sub-game container `#arcade-game` (empty; populated by JS)
- "🏠 Back to Hub" button `#btn-arcade-back`

- [ ] **Step 8: Wire Tic-tac-toe in `js/arcade.js`**

`startTTT(roomCode)`: if `playerId === "p1"` call `initTTT`; `listenArcade(roomCode, "ttt", state => renderTTT(state))`.

`renderTTT(state)`: render 3×3 grid of `<button>` elements showing `""` / `"🐼"` (p1) / `"💕"` (p2); disable all if not local player's turn or game has winner. On cell click (empty cell, local turn): clone state; `state.board[i] = playerId`; `state.turn = nextPlayer`; if `checkWinTTT(newBoard, playerId)`: `state.winner = playerId`, increment score, show winner banner with "Rematch 🐼" button; else if `isBoardFullTTT(newBoard)`: `state.winner = "draw"`; call `setArcadeState`.

- [ ] **Step 9: Wire Memory Cards in `js/arcade.js`**

`startMemory(roomCode)`: if `playerId === "p1"` call `initMemory(roomCode, generateMemoryCards())`; `listenArcade(roomCode, "memory", state => renderMemory(state))`.

`renderMemory(state)`: render 4×4 grid of cards; matched cards stay face-up; non-matched show panda back (🐼 on `--pink-mid`); flipped cards show emoji. On card click (not matched, not already flipped, local turn, `state.flipped.length < 2`): add index to `state.flipped`; if `state.flipped.length === 2`: call `findPairs(cards, flipped)`; if match: mark both as `matched: true`, increment current player's score, keep turn; if no match: after 1200ms, clear `state.flipped`, swap turn. If all matched: show winner.

- [ ] **Step 10: Wire Connect 4 in `js/arcade.js`**

`startC4(roomCode)`: if `playerId === "p1"` call `initC4`; `listenArcade(roomCode, "c4", state => renderC4(state))`.

`renderC4(state)`: render 7×6 grid as `<div>` cells showing `""` / `"🐼"` / `"💕"`; render 7 column-drop buttons across the top (disabled if not local turn or column full). On column click: `dropPieceC4(board, col)` → if `-1` do nothing; clone state; set cell to `playerId`; `state.turn = nextPlayer`; if `checkWinC4(newBoard, playerId)`: `state.winner = playerId`, increment score; call `setArcadeState`.

- [ ] **Step 11: Verify all three arcade games**

Two tabs → hub → Arcade. Play each sub-game to completion. Verify: turns alternate, win detection fires on both screens, scores persist across rematches, memory card flips sync in real-time.

- [ ] **Step 12: Commit**

```bash
git add data/cards.js tests/arcade.test.js js/arcade.js js/firebase.js index.html css/style.css
git commit -m "feat: mini arcade — tic-tac-toe, memory cards, connect 4"
```

---

### Task 7: Game Hub, Panda Mascot, Polish, and GitHub Pages

**Files:**
- Modify: `index.html` — hub screen markup, panda SVG inline
- Modify: `css/style.css` — animations, responsive layout, disconnection banner
- Modify: `js/app.js` — hub navigation, game routing, disconnection banner

**Interfaces:**
- Consumes: `startQuiz` from `js/quiz.js`, `startDraw` from `js/draw.js`, `startArcade` from `js/arcade.js`, `watchPresence` from `js/firebase.js`
- Produces: fully shippable product on GitHub Pages

- [ ] **Step 1: Create inline panda SVG in `index.html`**

Inside `#screen-home` at the top, add `<div id="panda-mascot" class="panda-bounce">` containing an inline SVG (120×120 viewBox). SVG elements: white circle (head), two black circles (ears), two black ellipses (eye patches), two white dot-eyes with pupils, small black nose oval, curved smile path. Keep to ~12 elements.

Add to `css/style.css`:
```css
@keyframes pandaBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}
.panda-bounce { animation: pandaBounce 1.4s ease-in-out infinite; display: inline-block; }
```

- [ ] **Step 2: Build hub screen markup in `index.html`**

`#screen-hub`:
- `<h2 id="hub-greeting">` — populated by JS with partner names
- Three `.card` game-mode cards in a flex row (wrapping on small screens): each has an emoji (🎯 / 🎨 / 🕹️), game name, one-line description, `.btn-primary` "Play" button with `data-game="quiz|draw|arcade"`
- "Sign out 🚪" button `#btn-signout` that reloads the page

- [ ] **Step 3: Wire hub navigation in `js/app.js`**

Import `startQuiz`, `startDraw`, `startArcade` dynamically (or statically) from their modules. On `DOMContentLoaded`: after lobby resolves, set `#hub-greeting` to `"${playerName} 💕 ${partnerName}"`. Hub "Play" button click: read `data-game`; call appropriate `start*` function with `window.APP.roomCode`; that function calls `showScreen("quiz"|"draw"|"arcade")`.

Add "🏠 Back to Hub" logic: each game screen's back button calls `showScreen("hub")` — wire these in `app.js` after importing `startQuiz/Draw/Arcade`, or handle them directly in each game module.

- [ ] **Step 4: Add disconnection handling**

In `js/app.js` after both players are connected, call `watchPresence(roomCode, playerId, (online) => { ... })`.

When `online === false`: insert `<div id="disconnect-banner">Waiting for your partner… 🐼</div>` before `document.body.firstChild` if not already present. Style in `css/style.css`: `position: fixed; top: 0; left: 0; right: 0; background: var(--pink-dark); color: #fff; text-align: center; padding: 12px; font-weight: 800; z-index: 999`.

When `online === true` again: remove `#disconnect-banner` if present.

- [ ] **Step 5: Add final polish to `css/style.css`**

Responsive at `max-width: 640px`: quiz grid becomes 3 columns; canvas `max-width: 100%; height: auto`; hub cards stack vertically.

Correct guess shimmer: `@keyframes shimmer { 0%,100%{background-position:0%} 50%{background-position:100%} }` on `#draw-result` using gradient background.

Quiz modal slide-in already in Task 3; verify it works.

Smooth tile answered transition: `.quiz-tile { transition: background 0.3s, color 0.3s, transform 0.1s }`.

- [ ] **Step 6: Full end-to-end verification**

Two browser tabs simulate a full session:
1. Lobby → both connect → hub greeting shows both names
2. Quiz → 5 tiles including one About Us → back to hub
3. Draw → 2 rounds → back to hub
4. Arcade → tic-tac-toe one game → memory one game → connect 4 one game
5. Close one tab → disconnect banner appears on the other
6. Reopen the tab → banner disappears

- [ ] **Step 7: Push to GitHub and verify GitHub Pages**

```bash
git add index.html css/style.css js/app.js
git commit -m "feat: game hub, panda mascot, polish, and disconnect handling"
git remote add origin https://github.com/{username}/{repo}.git
git push -u origin main
```

Enable GitHub Pages in repo Settings → Pages → Branch: main / root. Visit `https://{username}.github.io/{repo}/` → confirm lobby loads, Nunito font works, Firebase (after adding real credentials to `js/config.js`) connects.

- [ ] **Step 8: Final commit**

```bash
git add .
git commit -m "feat: DateNight Gaming Hub — complete"
```
