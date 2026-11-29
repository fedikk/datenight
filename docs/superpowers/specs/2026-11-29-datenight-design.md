# DateNight — Couple's Gaming Hub Design Doc

**Date:** 2026-11-29  
**Author:** Fedi  
**Status:** Draft — pending builder review

---

## Intent & Why

A private two-player real-time gaming website for a couple to play together online from separate locations. It should feel personal, cute, and funny — not like a generic game site. Panda mascot + pink color scheme throughout. Three game modes to give variety and keep sessions going for an hour or more.

---

## Goals

1. Two players connect instantly via a 4-digit room code — no accounts, no sign-up
2. Three fully playable game modes: Couple Quiz, Draw & Guess, Mini Arcade
3. Real-time sync via Firebase (no server required)
4. Hosted free on GitHub Pages
5. Panda + pink aesthetic that feels personal to the couple

---

## Non-Goals

- Not for more than 2 players
- No persistent accounts, stats, or history
- No mobile app (web only; responsive layout is nice-to-have)
- No paid hosting or backend services

---

## Anti-Goals

- Feeling like a generic game site — the whole thing should feel personal and cute
- Complex rules that require explanation before playing
- Any latency that breaks the fun (especially for Draw & Guess)

---

## Constraints

- **GitHub Pages = static hosting only** — no server-side code
- **Firebase Spark (free) plan:** 1 GB storage, 10 GB/month bandwidth, 100 simultaneous connections — more than enough for two players
- **No build tools** — vanilla JS + CDN-loaded libraries only, so the repo deploys to GitHub Pages with zero configuration

---

## Approaches Considered

| | Option A (chosen) | Option B | Option C |
|---|---|---|---|
| **Stack** | Firebase + Vanilla JS | Firebase + React (CDN) | PeerJS WebRTC |
| **Build step** | None | None | None |
| **Real-time** | Firebase Realtime DB | Firebase Realtime DB | Peer-to-peer |
| **Complexity** | Low | Medium | High |
| **Risk** | Low | Low | Firewall/NAT failures |

**Chosen: Option A** — Firebase + Vanilla JS. No build step, works directly on GitHub Pages, Firebase free tier covers everything, and vanilla JS keeps the project easy to maintain and extend with new games later.

---

## Architecture

Single `index.html` with JS-driven screen routing (show/hide sections). No page reloads between screens.

### Screens / Flow

```
Home Screen
  → Enter name + Create Room  →  Waiting Screen (show room code)
  → Enter name + Room Code    →  Waiting Screen (joined, waiting for P1)
                                      ↓ (both connected)
                               Game Hub (pick a mode)
                               ├── Couple Quiz
                               ├── Draw & Guess
                               └── Mini Arcade
                                      ├── Tic-tac-toe
                                      ├── Memory Cards
                                      └── Connect 4
```

---

## Game 1 — Couple Quiz (Jeopardy-style)

### Board

6 categories × 5 point values = 30 tiles per game.

| 💕 Love | 🎬 Movies | 🍕 Food | 😂 Silly | 🐼 About Us | 🎲 Random |
|--------|----------|--------|---------|------------|---------|
| 100 | 100 | 100 | 100 | 100 | 100 |
| 200 | 200 | 200 | 200 | 200 | 200 |
| 300 | 300 | 300 | 300 | 300 | 300 |
| 400 | 400 | 400 | 400 | 400 | 400 |
| 500 | 500 | 500 | 500 | 500 | 500 |

### Question Bank

Pre-made: **90 English questions** (3 per slot, randomly picked each game so the board is fresh on replays). Categories:

- **Love & Romance** — couple trivia, relationship questions, sweet facts
- **Movies & Shows** — couple/romance movies, general pop culture
- **Food & Travel** — food trivia, travel facts
- **Silly & Dares** — funny questions, light dares (e.g. "do your best panda impression")
- **About Us** — generic "about each other" questions both players answer privately then reveal (e.g. "What is your partner's comfort food?")
- **Random** — general knowledge, mix

### Gameplay

1. Players take turns picking a tile (turn tracked in Firebase)
2. Question appears on both screens simultaneously
3. For "About Us" questions: both type an answer privately, then reveal at the same time
4. For all other questions: the picker answers aloud (honor system) and decides who gets the points
5. Picker presses "Correct ✅" or "Wrong ❌" to award points
6. Tile grays out and is removed from the board
7. Game ends when all 30 tiles are answered — highest score wins

### Firebase state (quiz)
```
quiz/
  board: { answered: ["cat-100-0", "love-200-1", ...] }
  activeQuestion: { id, text, answer, category, points, type } | null
  currentTurn: "p1" | "p2"
  scores: { p1: 0, p2: 0 }
```

---

## Game 2 — Draw & Guess

### Round Structure

- 6 rounds total (3 each)
- Players alternate: round 1 P1 draws, round 2 P2 draws, etc.
- 60-second timer per round

### Word Bank

Pre-made: **120+ English words**, mix of:
- Easy (apple, house, dog)
- Medium (volcano, rocket, surfboard)
- Couple-themed (honeymoon, proposal, panda, valentines, teddy bear)

### Gameplay

1. Drawer gets a random word (only shown on their screen)
2. Drawer draws on HTML Canvas — strokes sync to Firebase in real-time as path events
3. Guesser types guesses in a text box — compared to the word (case-insensitive, trimmed)
4. Correct guess: both players get points (guesser gets more), round ends, canvas clears
5. Time runs out: no points, next round
6. Final scores shown after all 6 rounds

### Canvas Sync Strategy

Draw events are written to Firebase as a list of path segments (not pixels):
```
draw/paths/{strokeId}: { color, width, points: [{x, y}, ...], done: true }
```
Guesser's client listens and re-draws each stroke on their own canvas. This is lightweight (no image data, just coordinates).

### Firebase state (draw)
```
draw/
  round: 1
  drawer: "p1" | "p2"
  word: ""                   (only visible to drawer client-side — stored encrypted or just trusted)
  paths: { strokeId: {...} }
  timerEnd: timestamp
  guessResult: null | "correct"
  scores: { p1: 0, p2: 0 }
```

---

## Game 3 — Mini Arcade (3 sub-games)

Players pick which sub-game to play. All are turn-based (low latency tolerance, Firebase is fine).

### Tic-Tac-Toe
- Classic 3×3 grid
- P1 = 🐼 panda, P2 = 💕 heart (instead of X/O)
- Best of 3 rounds

### Memory Cards
- 4×4 grid = 8 pairs = 16 cards
- Panda-themed card backs; fronts reveal emoji pairs
- **Co-op mode**: players take turns flipping 2 cards; matched pairs stay revealed and scorer gets +1; unmatched flip back
- Most pairs found wins

### Connect 4
- Classic 7×6 grid
- P1 = 🐼, P2 = 💕
- Drop pieces by clicking a column

### Firebase state (arcade)
```
arcade/
  activeGame: "tictactoe" | "memory" | "connect4"
  tictactoe: { board: [9], currentTurn: "p1", scores: {p1,p2}, round: 1 }
  memory: { cards: [16 items with pairId+revealed], flipped: [i,j], matched: [], currentTurn: "p1", scores: {p1,p2} }
  connect4: { board: [42], currentTurn: "p1", scores: {p1,p2} }
```

---

## Design & Theme

### Colors
```css
--pink-dark:    #E91E8C;   /* buttons, headings */
--pink-mid:     #FF85B3;   /* accents, borders */
--pink-light:   #FFD6E8;   /* backgrounds, cards */
--pink-pale:    #FFF0F7;   /* page background */
--panda-black:  #2D2D2D;   /* text */
--white:        #FFFFFF;
```

### Typography
- **Nunito** (Google Fonts) — rounded, friendly, easy to read
- Headings: bold Nunito, pink-dark
- Body: regular Nunito, panda-black

### Panda Mascot
- SVG panda character — appears on home screen, waiting screen, and as card backs in memory game
- Animated idle bounce on lobby screen
- Used as a favicon (panda emoji 🐼)

### Backgrounds
- Subtle repeating paw print or bamboo pattern in pink-pale on main backgrounds
- Cards: white with pink border, slight drop shadow
- Tiles (quiz board): pink-light fill, pink-mid border, darken on hover, gray when answered

---

## File Structure

```
datenight/
  index.html              (single page, all screens via show/hide)
  style.css               (full theme)
  js/
    firebase-config.js    (Firebase app init — API key goes here)
    app.js                (screen routing, room creation/join logic)
    quiz.js               (Jeopardy board, question display, scoring)
    draw.js               (canvas drawing, Firebase path sync, timer)
    arcade.js             (tic-tac-toe, memory, connect4 logic)
  data/
    questions.js          (90 quiz questions, exported as JS array)
    words.js              (120 draw & guess words)
  assets/
    panda.svg             (mascot SVG)
  docs/
    superpowers/specs/
      2026-11-29-datenight-design.md
```

---

## Calls Made by Designer

- **Framework:** Vanilla JS (not React) — keeps zero build-step requirement for GitHub Pages
- **Real-time:** Firebase Realtime DB (not Firestore) — simpler API for game state
- **Canvas sync:** Path events (not pixels) — keeps Firebase writes tiny
- **Word visibility:** Word shown only to drawer client-side from a local JS array; not stored in Firebase in plaintext — guesser cannot cheat by reading Firebase console
- **Question selection:** Random pick from bank per game session — same 30 tiles but fresh questions on replay
- **No timer for quiz** — quiz questions have no time pressure; Draw & Guess has 60s timer
- **Pong excluded** — too latency-sensitive for Firebase; Connect 4 added instead
- **Panda SVG:** Created as inline SVG, cute cartoon style — no external asset file needed
- **Disconnection:** Show "Waiting for partner… 🐼" banner, pause game state, auto-resume on reconnect
- **Draw & Guess points:** Guesser = 200 pts, Drawer = 100 pts; +50 bonus if guessed in first 20 seconds
- **Room cleanup:** Rooms store a `created` timestamp; client removes rooms older than 24h on lobby load
- **Firebase Security Rules:** Open read/write — room code is the access control, acceptable for a private two-person project
- **Firebase setup:** App ships with a placeholder `firebase-config.js` + a one-page setup guide; user pastes in their own credentials
- **Quiz scoring:** Picker gets points on ✅ Correct; nobody gets points on ❌ Wrong
- **About Us questions:** Both players type their answer privately (stored locally, never sent to Firebase). Both press "Reveal 🐼". Answers appear simultaneously on both screens. **No points** — just for fun, laughs, and discussion. Firebase only receives a "ready" signal per player to trigger the reveal.
