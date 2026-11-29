import { WORDS } from "../data/words.js";
import { validateGuess, roundScores, TOTAL_ROUNDS, ROUND_MS } from "./draw-logic.js";
import {
  getDrawState, initDrawState, listenDrawState, updateDraw, newStroke, updateStrokePoints,
  listenStrokes, clearStrokes, submitGuess, serverNow, claimOnce, addWin
} from "./firebase.js";
import { showScreen, $, el, other, playerLabel } from "./ui.js";
import { onBecomesTrue } from "./fx.js";
import { nameKey } from "./story-logic.js";
const correctWatch = onBecomesTrue();
const finishWatch = onBecomesTrue();

const COLORS = ["#2D2D2D", "#E91E8C", "#E53935", "#FB8C00", "#FDD835", "#43A047", "#1E88E5", "#8E24AA", "#FFFFFF"];
const RESULT_PAUSE_MS = 2500;

const canvas = $("draw-canvas");
const ctx = canvas.getContext("2d");

let roomCode = null;
let unsubs = [];
let state = null;
let strokes = {};
let tick = null;
let advanceTimer = null;
let advanceRound = null;

// drawer-only, never leaves this browser while the round runs
let currentWord = null;
let wordRound = null;
const seenGuesses = new Set();

let color = COLORS[0];
let current = null;
let flushTimer = null;

const me = () => window.APP.playerId;
const iDraw = () => state?.drawer === me();

// Kept in this tab only, so a reload mid-round doesn't swap the word under the drawing.
const WORD_KEY = "datenight-word";
function savedWord(roundKey) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(WORD_KEY));
    return saved?.roundKey === roundKey ? saved.word : null;
  } catch { return null; }
}
function saveWord(roundKey, word) {
  try { sessionStorage.setItem(WORD_KEY, JSON.stringify({ roundKey, word })); } catch {}
}

export async function startDraw(code) {
  stopDraw();
  roomCode = code;
  showScreen("draw");
  const existing = await getDrawState(roomCode);
  if (me() === "p1" && (!existing || existing.finished)) await initDrawState(roomCode, ROUND_MS);
  unsubs.push(listenDrawState(roomCode, onState));
  unsubs.push(listenStrokes(roomCode, s => { strokes = s; redraw(); }));
  tick = setInterval(onTick, 250);
}

export function stopDraw() {
  unsubs.forEach(u => u());
  unsubs = [];
  clearInterval(tick);
  clearTimeout(advanceTimer);
  advanceTimer = advanceRound = null;
  state = null;
}

function onState(s) {
  state = s;
  if (!s) return;

  const roundKey = `${roomCode}:${s.gameId}:${s.round}`;
  if (iDraw() && !s.result && wordRound !== roundKey) {
    currentWord = savedWord(roundKey) || WORDS[Math.floor(Math.random() * WORDS.length)];
    saveWord(roundKey, currentWord);
    wordRound = roundKey;
    seenGuesses.clear();
  }

  if (iDraw() && !s.result && currentWord) {
    for (const [key, g] of Object.entries(s.guesses || {})) {
      if (seenGuesses.has(key)) continue;
      seenGuesses.add(key);
      if (validateGuess(g.text, currentWord)) {
        updateDraw(roomCode, {
          result: "correct",
          revealedWord: currentWord,
          scores: roundScores(s.scores || { p1: 0, p2: 0 }, me(), s.timerEnd - serverNow())
        });
        break;
      }
    }
  }

  if (iDraw() && s.result && !s.finished) scheduleAdvance(s.round);
  render();
}

function scheduleAdvance(round) {
  if (advanceRound === round) return;
  advanceRound = round;
  clearTimeout(advanceTimer);
  advanceTimer = setTimeout(async () => {
    if (state?.round !== round) return;
    if (round >= TOTAL_ROUNDS) {
      await updateDraw(roomCode, { finished: true });
      return;
    }
    await clearStrokes(roomCode);
    await updateDraw(roomCode, {
      round: round + 1, drawer: other(me()), timerEnd: serverNow() + ROUND_MS,
      result: null, revealedWord: null, guesses: null
    });
  }, RESULT_PAUSE_MS);
}

function onTick() {
  if (!state || state.finished) return;
  const remaining = Math.max(0, state.timerEnd - serverNow());
  const secs = Math.ceil(remaining / 1000);
  $("draw-timer").textContent = state.result ? "⏸" : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;
  $("draw-timer").classList.toggle("urgent", !state.result && secs <= 15);
  if (iDraw() && !state.result && remaining === 0) {
    updateDraw(roomCode, { result: "timeout", revealedWord: currentWord });
  }
}

function render() {
  const s = state;
  correctWatch(s.result === "correct", "draw");
  finishWatch(!!s.finished, "draw");
  $("draw-score-p1").textContent = `${playerLabel("p1")}: ${s.scores?.p1 || 0}`;
  $("draw-score-p2").textContent = `${playerLabel("p2")}: ${s.scores?.p2 || 0}`;
  $("draw-round").textContent = `Round ${Math.min(s.round, TOTAL_ROUNDS)} of ${TOTAL_ROUNDS}`;

  $("draw-play").classList.toggle("hidden", !!s.finished);
  $("draw-final").classList.toggle("hidden", !s.finished);
  if (s.finished) {
    $("draw-result").classList.add("hidden");
    return renderFinal();
  }

  const drawing = iDraw();
  $("draw-role").textContent = drawing
    ? "You are drawing 🎨"
    : `${window.APP.partnerName} is drawing, you guess 🤔`;
  $("draw-word").textContent = drawing
    ? (currentWord || "")
    : (s.result ? "" : "Guess the word!");
  canvas.classList.toggle("can-draw", drawing && !s.result);
  $("draw-tools").classList.toggle("hidden", !drawing || !!s.result);
  $("guess-area").classList.toggle("hidden", drawing || !!s.result);

  const feed = $("guess-feed");
  feed.replaceChildren(...Object.values(s.guesses || {}).slice(-3).reverse().map(g =>
    el("li", { textContent: `${playerLabel(g.by)}: ${g.text}` })));

  const banner = $("draw-result");
  banner.classList.toggle("hidden", !s.result);
  if (s.result) {
    banner.textContent = s.result === "correct"
      ? `Correct! 🎉 It was "${s.revealedWord}"`
      : `Time's up! ⏰ It was "${s.revealedWord || "?"}"`;
  }
}

function renderFinal() {
  const s = state.scores || { p1: 0, p2: 0 };
  const winner = s.p1 === s.p2 ? null : s.p1 > s.p2 ? "p1" : "p2";
  if (winner) claimOnce(roomCode, "draw/recorded").then(first => { if (first) addWin("draw", nameKey(playerLabel(winner))); });
  const again = el("button", { className: "btn-primary", textContent: "Play again 🔁" });
  again.addEventListener("click", () => initDrawState(roomCode, ROUND_MS));
  $("draw-final").replaceChildren(
    el("h2", { textContent: "Masterpieces complete! 🖼️" }),
    el("p", { className: "final-score", textContent: `${playerLabel("p1")} ${s.p1} — ${s.p2} ${playerLabel("p2")}` }),
    el("p", { textContent: winner ? `${playerLabel(winner)} is the Picasso panda! 🐼🎨` : "A tie, true art partners 💕" }),
    again
  );
}

// ---------- Canvas ----------

function drawStroke(stroke) {
  const pts = stroke.points || [];
  if (!pts.length) return;
  ctx.strokeStyle = ctx.fillStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.lineCap = ctx.lineJoin = "round";
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, stroke.width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.stroke();
}

function redraw() {
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const [key, stroke] of Object.entries(strokes)) {
    if (current && key === current.key) continue;
    drawStroke(stroke);
  }
  if (current) drawStroke(current);
}

function pointFrom(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: Math.round((e.clientX - r.left) * canvas.width / r.width),
    y: Math.round((e.clientY - r.top) * canvas.height / r.height)
  };
}

function flush() {
  flushTimer = null;
  if (current) updateStrokePoints(roomCode, current.key, current.points);
}

canvas.addEventListener("pointerdown", e => {
  if (!iDraw() || state?.result) return;
  canvas.setPointerCapture(e.pointerId);
  const stroke = { color, width: Number($("brush-size").value), points: [pointFrom(e)] };
  current = { ...stroke, key: newStroke(roomCode, stroke) };
  redraw();
});

canvas.addEventListener("pointermove", e => {
  if (!current) return;
  current.points.push(pointFrom(e));
  redraw();
  if (!flushTimer) flushTimer = setTimeout(flush, 60);
});

function endStroke() {
  if (!current) return;
  clearTimeout(flushTimer);
  flush();
  current = null;
}
canvas.addEventListener("pointerup", endStroke);
canvas.addEventListener("pointercancel", endStroke);

COLORS.forEach((c, i) => {
  const sw = el("button", {
    className: "color-swatch" + (i === 0 ? " active" : ""),
    title: c === "#FFFFFF" ? "Eraser" : c
  });
  sw.style.background = c;
  sw.addEventListener("click", () => {
    color = c;
    document.querySelectorAll(".color-swatch").forEach(x => x.classList.remove("active"));
    sw.classList.add("active");
  });
  $("color-swatches").append(sw);
});

$("btn-clear-canvas").addEventListener("click", () => clearStrokes(roomCode));

$("guess-area").addEventListener("submit", e => {
  e.preventDefault();
  const text = $("guess-input").value.trim();
  if (!text || !state || state.result) return;
  submitGuess(roomCode, me(), text);
  $("guess-input").value = "";
});

redraw();
