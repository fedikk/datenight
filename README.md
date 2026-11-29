# DateNight 🐼💕

A tiny private game hub for two. One of you creates a room, the other joins with a 4-digit code, and you play together in real time from anywhere.

## Our story

- **💞 Love counter** since 19.12.2019, live to the second, with a countdown to the next anniversary, a big celebration every 19 December, and little ones on every 19th and every 100 days.
- **🐼🐼 The panda couple** (bow & cap) wave when you both arrive, hug on quiz matches, dance on wins, pout on losses and nap when the hub is idle.
- **💌 Love notes** that wait until your partner next opens the site, and **live reactions** (💋 ❤️ 😂 🐼…) that fly across both screens.
- **🌙 Date Night theme**: starry sky after 8pm (or whenever you tap 🌙).
- **🎮 Game night menu** with all-time rivalry records 👑, "Continue" badges and a synced **🎲 Surprise us!** spin.

## Games

- **🎯 Couple Quiz**: a Jeopardy-style board of 90 couple questions in 6 categories (Our Story, Who's More Likely, Know Me, Dreams & Future, Deep Talk, Just for Fun). Take turns picking tiles. You both answer secretly, then reveal together. If your answers match, the tile's points go to your shared team score, and the end screen shows how in sync you are.
- **🎨 Draw & Guess**: 6 rounds, 60 seconds each. One draws, the other guesses. Guessing earns 200 pts (+50 if within the first 20 s) and the artist gets 100.
- **🕹️ Mini Arcade**: Tic-tac-toe (best of 3, 🐼 vs 💕), Memory Cards, Connect 4, plus:
  - **🧱 Quoridor**: move your pawn or drop one of your 10 walls. First to reach the far side wins. Walls can never fully trap anyone.
  - **✏️ Dots & Boxes**: 5×5 boxes. Close a box and you play again.
  - **🚢 Battleship**: shuffle your fleet (4, 3, 3, 2) on an 8×8 sea, then take turns firing.
  - **🐍 Snakes & Ladders**: a 48-square winding board. Roll the dice, climb ladders, dodge snakes, and do the challenge when you land on a 💕 love square. Exact roll to finish.
  - **🕵️ Guess Who?**: 42 hand-drawn cartoon people (7 hair styles, 6 hair colours, glasses, caps, beards, earrings, freckles). Ask yes/no questions in the game, cross out cards, and make your guess. A wrong guess loses!

## Setup

See **[SETUP.md](SETUP.md)**. You'll create a free Firebase project, paste its config into `js/config.js`, and turn on GitHub Pages.

## Tech

Plain HTML/CSS/JS (ES modules, no build step) + Firebase Realtime Database. Game rules live in `js/*-logic.js` and are covered by tests in `tests/` (`npm test`).
