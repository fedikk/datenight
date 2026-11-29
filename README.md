# DateNight 🐼💕

A tiny private game hub for two. One of you creates a room, the other joins with a 4-digit code, and you play together in real time from anywhere.

## Games

- **🎯 Couple Quiz**: a Jeopardy-style board with 6 categories (Love, Movies, Food & Travel, Silly & Dares, About Us, Random). Take turns picking tiles. The picker answers out loud and marks ✅ or ❌. **About Us** tiles: you both answer secretly, then reveal together.
- **🎨 Draw & Guess**: 6 rounds, 60 seconds each. One draws, the other guesses. Guessing earns 200 pts (+50 if within the first 20 s) and the artist gets 100.
- **🕹️ Mini Arcade**: Tic-tac-toe (best of 3, 🐼 vs 💕), Memory Cards and Connect 4.

## Setup

See **[SETUP.md](SETUP.md)**. You'll create a free Firebase project, paste its config into `js/config.js`, and turn on GitHub Pages.

## Tech

Plain HTML/CSS/JS (ES modules, no build step) + Firebase Realtime Database. Game rules live in `js/*-logic.js` and are covered by tests in `tests/` (`npm test`).
