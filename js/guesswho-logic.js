import { CHARACTERS } from "../data/characters.js";

const other = p => (p === "p1" ? "p2" : "p1");

export function freshGuessWho(starter = "p1") {
  const a = Math.floor(Math.random() * CHARACTERS.length);
  let b = Math.floor(Math.random() * (CHARACTERS.length - 1));
  if (b >= a) b++;
  return {
    secrets: { p1: CHARACTERS[a].id, p2: CHARACTERS[b].id },
    down: {}, log: [], pending: null, turn: starter, starter, winner: "", lastGuess: null
  };
}

export function ask(s, player, text) {
  const q = text.trim();
  if (s.winner || s.turn !== player || s.pending || !q) return null;
  return { ...s, pending: { by: player, text: q } };
}

export function answer(s, player, yes) {
  if (s.winner || !s.pending || s.pending.by === player) return null;
  return {
    ...s,
    log: [...Object.values(s.log || {}), { by: s.pending.by, text: s.pending.text, yes }],
    pending: null,
    turn: player
  };
}

export function toggleDown(s, player, id) {
  const mine = { ...(s.down?.[player] || {}) };
  if (mine[id]) delete mine[id]; else mine[id] = true;
  return { ...s, down: { ...(s.down || {}), [player]: mine } };
}

export function guess(s, player, id) {
  if (s.winner || s.turn !== player || s.pending) return null;
  const correct = s.secrets[other(player)] === id;
  return { ...s, winner: correct ? player : other(player), lastGuess: { by: player, id, correct } };
}
