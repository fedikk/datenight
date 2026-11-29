import { QUESTIONS, CATEGORIES, POINTS } from "../data/questions.js";
import { buildBoard, awardPoints, isBoardComplete, bothReady } from "./quiz-logic.js";
import {
  getQuizState, initQuizState, listenQuizState, claimTile, updateQuiz, setRevealReady
} from "./firebase.js";
import { showScreen, $, el, other, playerLabel } from "./ui.js";

let unsub = null;
let roomCode = null;
let state = null;
let lastQuestionId = null;

const questionById = id => QUESTIONS.find(q => q.id === id);
const me = () => window.APP.playerId;

export async function startQuiz(code) {
  stopQuiz();
  roomCode = code;
  showScreen("quiz");
  const existing = await getQuizState(roomCode);
  if (me() === "p1" && (!existing || isBoardComplete(existing))) {
    await initQuizState(roomCode, buildBoard(QUESTIONS));
  }
  unsub = listenQuizState(roomCode, s => { state = s; render(); });
}

export function stopQuiz() {
  if (unsub) unsub();
  unsub = null;
  $("quiz-modal").classList.add("hidden");
}

function render() {
  if (!state?.tiles) return;
  const tiles = Object.values(state.tiles);
  const myTurn = state.currentTurn === me();

  $("score-p1").textContent = `${playerLabel("p1")}: ${state.scores?.p1 || 0}`;
  $("score-p2").textContent = `${playerLabel("p2")}: ${state.scores?.p2 || 0}`;
  $("quiz-turn").textContent = myTurn ? "Your turn to pick 🐼" : `${window.APP.partnerName}'s turn 💕`;

  const complete = tiles.every(t => t.answered) && !state.activeQuestion;
  $("quiz-board").classList.toggle("hidden", complete);
  $("quiz-final").classList.toggle("hidden", !complete);
  if (complete) return renderFinal();

  const board = $("quiz-board");
  board.replaceChildren();
  for (const c of CATEGORIES) board.append(el("div", { className: "quiz-category-header", textContent: c.label }));
  POINTS.forEach(points => {
    CATEGORIES.forEach(c => {
      const index = tiles.findIndex(t => t.category === c.key && t.points === points);
      const tile = tiles[index];
      const btn = el("button", {
        className: "quiz-tile" + (tile.answered ? " answered" : ""),
        textContent: tile.answered ? "🐼" : points,
        disabled: tile.answered || !myTurn || !!state.activeQuestion
      });
      btn.dataset.cat = c.label;
      btn.addEventListener("click", () => onTileClick(index, tile));
      board.append(btn);
    });
  });

  renderModal();
}

async function onTileClick(index, tile) {
  if (!(await claimTile(roomCode, index))) return;
  const q = questionById(tile.questionId);
  await updateQuiz(roomCode, {
    activeQuestion: { id: q.id, pickedBy: me(), answerShown: false },
    revealReady: null
  });
}

function finishQuestion(patch = {}) {
  const picker = state.activeQuestion.pickedBy;
  return updateQuiz(roomCode, { activeQuestion: null, revealReady: null, currentTurn: other(picker), ...patch });
}

function renderModal() {
  const active = state.activeQuestion;
  $("quiz-modal").classList.toggle("hidden", !active);
  if (!active) { lastQuestionId = null; return; }

  const q = questionById(active.id);
  const isPicker = active.pickedBy === me();
  const isNew = lastQuestionId !== active.id;
  lastQuestionId = active.id;

  const cat = CATEGORIES.find(c => c.key === q.category);
  $("quiz-category-label").textContent = `${cat.label} · ${q.points} pts · picked by ${playerLabel(active.pickedBy)}`;
  $("quiz-question-text").textContent = q.text;

  const aboutUs = q.type === "aboutus";
  $("quiz-standard-section").classList.toggle("hidden", aboutUs);
  $("quiz-aboutus-section").classList.toggle("hidden", !aboutUs);

  if (!aboutUs) {
    $("quiz-answer-text").textContent = q.answer;
    $("quiz-answer-text").classList.toggle("hidden", !active.answerShown);
    $("btn-show-answer").classList.toggle("hidden", !isPicker || active.answerShown);
    $("btn-correct").classList.toggle("hidden", !isPicker || !active.answerShown);
    $("btn-wrong").classList.toggle("hidden", !isPicker || !active.answerShown);
    $("quiz-judge-wait").textContent = isPicker
      ? (active.answerShown ? "Did you get it right? Be honest 😇" : "Say your answer out loud, then reveal!")
      : `${playerLabel(active.pickedBy)} is answering… 🤔`;
    return;
  }

  if (isNew) {
    $("my-answer").value = "";
  }
  const ready = state.revealReady || {};
  const iAmReady = !!ready[me()]?.ready;
  const revealed = bothReady(ready);
  $("my-answer").disabled = iAmReady;
  $("btn-reveal-ready").classList.toggle("hidden", iAmReady);
  $("aboutus-wait").textContent = revealed ? "" : iAmReady ? `Waiting for ${window.APP.partnerName}… 🐼` : "";
  $("aboutus-reveal").classList.toggle("hidden", !revealed);
  $("btn-aboutus-done").classList.toggle("hidden", !revealed);
  if (revealed) {
    for (const p of ["p1", "p2"]) {
      $(`reveal-name-${p}`).textContent = playerLabel(p);
      $(`reveal-${p}`).textContent = ready[p].answer || "🤐 (no answer)";
    }
  }
}

function renderFinal() {
  const s = state.scores || { p1: 0, p2: 0 };
  const winner = s.p1 === s.p2 ? null : s.p1 > s.p2 ? "p1" : "p2";
  const box = $("quiz-final");
  const again = el("button", { className: "btn-primary", textContent: "Play again 🔁" });
  again.addEventListener("click", () => initQuizState(roomCode, buildBoard(QUESTIONS)));
  box.replaceChildren(
    el("h2", { textContent: "Board cleared! 🎉" }),
    el("p", { className: "final-score", textContent: `${playerLabel("p1")} ${s.p1} — ${s.p2} ${playerLabel("p2")}` }),
    el("p", { textContent: winner ? `${playerLabel(winner)} wins! 👑🐼` : "It's a tie! Perfect match 💕" }),
    again
  );
}

$("btn-show-answer").addEventListener("click", () => updateQuiz(roomCode, { "activeQuestion/answerShown": true }));
$("btn-correct").addEventListener("click", () => {
  const q = questionById(state.activeQuestion.id);
  finishQuestion({ scores: awardPoints(state.scores || { p1: 0, p2: 0 }, me(), q.points) });
});
$("btn-wrong").addEventListener("click", () => finishQuestion());
$("btn-reveal-ready").addEventListener("click", () =>
  setRevealReady(roomCode, me(), $("my-answer").value.trim()));
$("btn-aboutus-done").addEventListener("click", () => finishQuestion());
