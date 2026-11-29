import {
  checkWinTTT, isBoardFullTTT, seriesWinner, checkWinC4, dropPieceC4, isBoardFullC4, findPairs, C4_COLS
} from "./arcade-logic.js";
import { generateMemoryCards } from "../data/cards.js";
import {
  listenArcadeActive, setArcadeActive, getArcade, setArcade, listenArcade, arcadeMove, addWin
} from "./firebase.js";
import { showScreen, $, el, other, playerLabel, fitBox } from "./ui.js";
import { icon } from "./icons.js";
import { GAMES } from "../data/games.js";
import { onBecomesTrue, celebrate } from "./fx.js";
import { mascotMoment } from "./couple.js";
import { winnerOf } from "./records-logic.js";
import { nameKey } from "./story-logic.js";
const winWatch = onBecomesTrue(() => {
  const w = winnerOf(state);
  if (w && w !== window.APP.playerId) mascotMoment("pout"); else celebrate();
});
import quoridor from "./quoridor.js";
import dots from "./dots.js";
import battleship from "./battleship.js";
import guesswho from "./guesswho.js";
import ladders from "./ladders.js";

const TOKEN = { p1: "🐼", p2: "💕" };
const EXTRA = { quoridor, dots, battleship, guesswho, ladders };
const MISMATCH_MS = 1200;

let roomCode = null;
let unsubActive = null;
let unsubGame = null;
let active = null;
let state = null;

const me = () => window.APP.playerId;
const zero = () => ({ p1: 0, p2: 0 });

const FRESH = {
  ttt: (prev) => {
    const done = prev && seriesWinner(prev.scores || {});
    const starter = prev ? other(prev.starter || "p2") : "p1";
    return { board: Array(9).fill(""), turn: starter, starter, winner: "", scores: !prev || done ? zero() : prev.scores };
  },
  memory: () => ({ cards: generateMemoryCards(), flipped: [], turn: "p1", scores: zero(), done: false }),
  c4: (prev) => {
    const starter = prev ? other(prev.starter || "p2") : "p1";
    return { board: Array(42).fill(""), turn: starter, starter, winner: "", scores: prev?.scores || zero() };
  },
  ...Object.fromEntries(Object.entries(EXTRA).map(([key, game]) => [key, prev => ({
    ...game.fresh(prev ? other(prev.starter || "p2") : "p1"),
    scores: game.boxScores ? zero() : (prev?.scores || zero())
  })]))
};

// A finished game adds one win to the winner's tally (Dots & Boxes scores boxes instead).
function withWin(cur, next) {
  if (!next.winner || next.winner === "draw" || cur.winner) return next;
  return { ...next, scores: { ...(cur.scores || zero()), [next.winner]: (cur.scores?.[next.winner] || 0) + 1 } };
}

function gameContext() {
  const game = EXTRA[active];
  return {
    me: me(),
    partner: window.APP.partnerName,
    TOKEN,
    board: $("arcade-board"),
    statusText,
    playerLabel,
    setStatus: text => { $("arcade-status").textContent = text; },
    setAgain: (show, label = "Rematch 🔁") => {
      $("btn-arcade-again").textContent = label;
      $("btn-arcade-again").classList.toggle("hidden", !show);
    },
    move: fn => recordedMove(active, cur => {
      const next = fn(cur);
      if (!next) return undefined;
      return game.boxScores ? next : withWin(cur, next);
    }),
    rerender: () => render()
  };
}

export function startArcade(code) {
  stopArcade();
  roomCode = code;
  showScreen("arcade");
  unsubActive = listenArcadeActive(roomCode, game => {
    if (game === active) return;
    if (unsubGame) unsubGame();
    unsubGame = null;
    active = game;
    state = null;
    $("arcade-picker").classList.toggle("hidden", !!game);
    $("screen-arcade").classList.toggle("fit-screen", game === "guesswho");
    $("arcade-game").classList.toggle("hidden", !game);
    if (game) unsubGame = listenArcade(roomCode, game, s => { state = s; render(); });
  });
}

export function stopArcade() {
  if (unsubActive) unsubActive();
  if (unsubGame) unsubGame();
  unsubActive = unsubGame = null;
  active = state = null;
  $("screen-arcade").classList.remove("fit-screen");
}

// A move that ends a game adds one all-time win for that player (only the mover's phone writes it).
async function recordedMove(game, fn) {
  let prev = null;
  const result = await arcadeMove(roomCode, game, cur => { prev = cur; return fn(cur); });
  if (result.committed) {
    const winner = winnerOf(result.snapshot.val());
    if (winner && !winnerOf(prev)) addWin(game, nameKey(playerLabel(winner)));
  }
  return result;
}

export async function openArcadeGame(code, game) {
  if (!(await getArcade(code, game))) await setArcade(code, game, FRESH[game]());
  await setArcadeActive(code, game);
}

async function pickGame(game) {
  if (!(await getArcade(roomCode, game))) await setArcade(roomCode, game, FRESH[game]());
  await setArcadeActive(roomCode, game);
}

function render() {
  if (!state) return;
  winWatch(!!(state.winner || state.done), active);
  $("arcade-score-p1").textContent = `${TOKEN.p1} ${playerLabel("p1")}: ${state.scores?.p1 || 0}`;
  $("arcade-score-p2").textContent = `${TOKEN.p2} ${playerLabel("p2")}: ${state.scores?.p2 || 0}`;
  if (EXTRA[active]) EXTRA[active].render(state, gameContext());
  else ({ ttt: renderTTT, memory: renderMemory, c4: renderC4 })[active]();
}

function statusText(winner, turn) {
  if (winner === "draw") return "It's a draw! 🤝";
  if (winner) return winner === me() ? "You win! 🎉" : `${playerLabel(winner)} wins! 👑`;
  return turn === me() ? `Your turn ${TOKEN[me()]}` : `${window.APP.partnerName}'s turn…`;
}

// ---------- Tic-tac-toe ----------

function renderTTT() {
  const s = state;
  const series = s.winner && seriesWinner(s.scores || {});
  $("arcade-status").textContent = series
    ? `${playerLabel(series)} wins the best of 3! 🏆`
    : statusText(s.winner, s.turn);
  $("btn-arcade-again").textContent = series ? "New series 🔁" : "Next round 🔁";
  $("btn-arcade-again").classList.toggle("hidden", !s.winner);

  const board = el("div", { className: "ttt-board" });
  s.board.forEach((cell, i) => {
    const btn = el("button", {
      className: "ttt-cell", textContent: cell ? TOKEN[cell] : "",
      disabled: !!cell || !!s.winner || s.turn !== me()
    });
    btn.addEventListener("click", () => recordedMove("ttt", cur => {
      if (cur.winner || cur.turn !== me() || cur.board[i]) return undefined;
      const b = [...cur.board];
      b[i] = me();
      const won = checkWinTTT(b, me());
      return {
        ...cur, board: b, turn: other(me()),
        winner: won ? me() : isBoardFullTTT(b) ? "draw" : "",
        scores: won ? { ...cur.scores, [me()]: (cur.scores?.[me()] || 0) + 1 } : cur.scores
      };
    }));
    board.append(btn);
  });
  $("arcade-board").replaceChildren(fitBox(board));
}

// ---------- Memory ----------

function renderMemory() {
  const s = state;
  const flipped = s.flipped || [];
  const cards = Object.values(s.cards);
  const sp = s.scores || zero();
  let winner = "";
  if (s.done) winner = sp.p1 === sp.p2 ? "draw" : sp.p1 > sp.p2 ? "p1" : "p2";
  $("arcade-status").textContent = statusText(winner, s.turn);
  $("btn-arcade-again").textContent = "Play again 🔁";
  $("btn-arcade-again").classList.toggle("hidden", !s.done);

  const grid = el("div", { className: "memory-board" });
  cards.forEach((card, i) => {
    const up = card.matched || flipped.includes(i);
    const btn = el("button", {
      className: "memory-card" + (up ? " up" : "") + (card.matched ? " matched" : ""),
      textContent: up ? card.pairId : "",
      disabled: up || s.done || s.turn !== me() || flipped.length >= 2
    });
    btn.addEventListener("click", () => flipCard(i));
    grid.append(btn);
  });
  $("arcade-board").replaceChildren(fitBox(grid));
  if (flipped.length === 2) scheduleFlipBack(flipped);
  else flipBackFor = null;
}

// Both phones schedule it so the board can't freeze if the flipper's phone sleeps; the guard makes it run once.
let flipBackFor = null;
function scheduleFlipBack([a, b]) {
  const key = `${a},${b}`;
  if (flipBackFor === key) return;
  flipBackFor = key;
  setTimeout(() => arcadeMove(roomCode, "memory", cur => {
    const f = cur.flipped || [];
    return f.length === 2 && f[0] === a && f[1] === b ? { ...cur, flipped: [], turn: other(cur.turn) } : undefined;
  }), MISMATCH_MS);
}

function flipCard(i) {
  return recordedMove("memory", cur => {
    const flipped = cur.flipped || [];
    const cards = Object.values(cur.cards);
    if (cur.done || cur.turn !== me() || flipped.length >= 2 || flipped.includes(i) || cards[i].matched) return undefined;
    const next = [...flipped, i];
    if (next.length < 2) return { ...cur, flipped: next };
    if (!findPairs(cards, next).length) return { ...cur, flipped: next };
    const updated = cards.map((c, k) => (next.includes(k) ? { ...c, matched: true } : c));
    return {
      ...cur, cards: updated, flipped: [],
      scores: { ...cur.scores, [me()]: (cur.scores?.[me()] || 0) + 1 },
      done: updated.every(c => c.matched)
    };
  });
}

// ---------- Connect 4 ----------

function renderC4() {
  const s = state;
  $("arcade-status").textContent = statusText(s.winner, s.turn);
  $("btn-arcade-again").textContent = "Rematch 🔁";
  $("btn-arcade-again").classList.toggle("hidden", !s.winner);

  const myTurn = !s.winner && s.turn === me();
  const grid = el("div", { className: "c4-board" + (myTurn ? " my-turn" : "") });
  s.board.forEach((cell, i) => {
    const col = i % C4_COLS;
    const btn = el("button", {
      className: "c4-cell" + (s.last === i ? " last" : ""),
      textContent: cell ? TOKEN[cell] : "",
      disabled: !myTurn || dropPieceC4(s.board, col) === -1
    });
    btn.addEventListener("click", () => recordedMove("c4", cur => {
      if (cur.winner || cur.turn !== me()) return undefined;
      const idx = dropPieceC4(cur.board, col);
      if (idx === -1) return undefined;
      const b = [...cur.board];
      b[idx] = me();
      const won = checkWinC4(b, me());
      return {
        ...cur, board: b, last: idx, turn: other(me()),
        winner: won ? me() : isBoardFullC4(b) ? "draw" : "",
        scores: won ? { ...cur.scores, [me()]: (cur.scores?.[me()] || 0) + 1 } : cur.scores
      };
    }));
    grid.append(btn);
  });
  $("arcade-board").replaceChildren(fitBox(grid));
}

// ---------- Wiring ----------

// Picker polaroids get the same drawn icon and tint as the hub.
for (const card of document.querySelectorAll("#arcade-picker [data-arcade]")) {
  const game = GAMES.find(g => g.id === card.dataset.arcade);
  card.querySelector(".game-emoji").replaceWith(el("span", { className: `photo tint-${game.tint}` }, [icon(game.id, "ico ico-lg")]));
}

document.querySelectorAll("[data-arcade]").forEach(btn =>
  btn.addEventListener("click", () => pickGame(btn.dataset.arcade)));

$("btn-arcade-games").addEventListener("click", () => setArcadeActive(roomCode, null));

$("btn-arcade-again").addEventListener("click", () => {
  if (active) setArcade(roomCode, active, FRESH[active](state));
});
