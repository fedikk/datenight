export const LAST = 48;
export const COLS = 6;
export const LADDERS = { 3: 15, 8: 22, 18: 29, 27: 38, 32: 44 };
export const SNAKES = { 17: 5, 25: 11, 35: 24, 42: 30, 47: 33 };
export const LOVE = [6, 13, 20, 36, 40];

export const LOVE_PROMPTS = [
  "Send your partner a compliment 💌",
  "Tell them your favourite thing about today ☀️",
  "Blow your partner a kiss 😘",
  "Name a song that reminds you of them 🎵",
  "Do your cutest panda face 🐼",
  "Tell them one thing you're proud of them for ✨",
  "Plan a mini date idea for this week 🍰",
  "Say 'I love you' in a silly voice 🤪",
  "Share a favourite memory together 📸",
  "Give them a nickname for the rest of the game 🏷️"
];

const other = p => (p === "p1" ? "p2" : "p1");

export function freshLadders(starter = "p1") {
  return { pos: { p1: 0, p2: 0 }, turn: starter, starter, winner: "", last: null, moves: 0 };
}

// Overshooting the finish bounces back by the extra pips.
export function move(from, roll) {
  const path = [];
  let at = from;
  let dir = 1;
  for (let i = 0; i < roll; i++) {
    if (at === LAST) dir = -1;
    at += dir;
    path.push(at);
  }
  const landing = at;
  const via = LADDERS[landing] ? "ladder" : SNAKES[landing] ? "snake" : null;
  return { path, landing, final: LADDERS[landing] || SNAKES[landing] || landing, via };
}

export function applyRoll(s, player, roll, rand = Math.random) {
  if (s.winner || s.turn !== player || !Number.isInteger(roll) || roll < 1 || roll > 6) return null;
  const from = s.pos?.[player] || 0;
  const { path, final, via } = move(from, roll);
  const love = LOVE.includes(final) ? Math.floor(rand() * LOVE_PROMPTS.length) : null;
  return {
    ...s,
    pos: { ...s.pos, [player]: final },
    turn: other(player),
    winner: final === LAST ? player : "",
    moves: (s.moves || 0) + 1,
    last: { by: player, roll, from, path, to: final, via, love }
  };
}
