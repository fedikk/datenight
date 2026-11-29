import { QUESTIONS, CATEGORIES, POINTS } from "../data/questions.js";
import {
  buildBoard, isBoardComplete, bothReady, whoMatch, addTeamPoints, syncPercent, fillName, MAX_TEAM_POINTS
} from "./quiz-logic.js";
import {
  getQuizState, initQuizState, listenQuizState, claimTile, updateQuiz, setRevealReady, setBestSync
} from "./firebase.js";
import { showScreen, $, el, other, playerLabel } from "./ui.js";
import { onBecomesTrue } from "./fx.js";
import { mascotMoment } from "./couple.js";
const finishWatch = onBecomesTrue();
let lastTeam = null;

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
  const outdated = existing && existing.scores?.team === undefined;
  if (me() === "p1" && (!existing || outdated || isBoardComplete(existing))) {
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

  $("quiz-team-score").textContent = `💕 In sync: ${state.scores?.team || 0} pts`;
  $("quiz-turn").textContent = myTurn ? "Your turn to pick 🐼" : `${window.APP.partnerName}'s turn 💕`;

  const complete = tiles.every(t => t.answered) && !state.activeQuestion;
  finishWatch(complete, "quiz");
  const team = state.scores?.team || 0;
  if (lastTeam !== null && team > lastTeam) mascotMoment("hug");
  lastTeam = team;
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
        textContent: tile.answered ? "♥" : points,
        disabled: tile.answered || !myTurn || !!state.activeQuestion
      });
      btn.dataset.cat = c.short;
      btn.addEventListener("click", () => onTileClick(index, tile));
      board.append(btn);
    });
  });

  renderModal();
}

async function onTileClick(index, tile) {
  if (!(await claimTile(roomCode, index))) return;
  await updateQuiz(roomCode, { activeQuestion: { id: tile.questionId, pickedBy: me() }, revealReady: null });
}

function finishQuestion(matched) {
  if (!state?.activeQuestion) return;
  const q = questionById(state.activeQuestion.id);
  return updateQuiz(roomCode, {
    activeQuestion: null,
    revealReady: null,
    currentTurn: other(state.activeQuestion.pickedBy),
    scores: matched ? addTeamPoints(state.scores, q.points) : (state.scores || { team: 0 })
  });
}

function answerLabel(q, answer) {
  if (q.type === "who") return answer ? playerLabel(answer) : "🤐";
  return answer || "🤐 (no answer)";
}

function renderModal() {
  const active = state.activeQuestion;
  $("quiz-modal").classList.toggle("hidden", !active);
  if (!active) { lastQuestionId = null; return; }

  const q = questionById(active.id);
  const picker = playerLabel(active.pickedBy);
  if (lastQuestionId !== active.id) $("my-answer").value = "";
  lastQuestionId = active.id;

  const cat = CATEGORIES.find(c => c.key === q.category);
  $("quiz-category-label").textContent = `${cat.label} · ${q.points} pts · picked by ${picker}`;
  $("quiz-question-text").textContent = fillName(q.text, picker);

  const ready = state.revealReady || {};
  const iAmReady = !!ready[me()]?.ready;
  const revealed = bothReady(ready);
  const isWho = q.type === "who";

  $("quiz-hint").textContent = revealed ? ""
    : isWho ? "Secretly tap a name. Same pick = points for both of you 💕"
    : q.category === "knowme"
      ? (active.pickedBy === me() ? "Answer truthfully, then see if your partner knows you 😏" : `Guess what ${picker} will say 🤔`)
      : "Write your answer secretly. If you both say the same thing, you score together 💕";

  $("quiz-text-input").classList.toggle("hidden", isWho || iAmReady);
  $("quiz-who-input").classList.toggle("hidden", !isWho || iAmReady);
  $("who-p1").textContent = playerLabel("p1");
  $("who-p2").textContent = playerLabel("p2");
  $("quiz-wait").textContent = iAmReady && !revealed ? `Locked in! Waiting for ${window.APP.partnerName}… 🐼` : "";

  $("quiz-reveal").classList.toggle("hidden", !revealed);
  if (revealed) {
    for (const p of ["p1", "p2"]) {
      $(`reveal-name-${p}`).textContent = playerLabel(p);
      $(`reveal-${p}`).textContent = answerLabel(q, ready[p].answer);
    }
  }

  const autoMatch = isWho && revealed && whoMatch(ready);
  $("quiz-verdict").classList.toggle("hidden", !(isWho && revealed));
  $("quiz-verdict").textContent = autoMatch ? `Match! +${q.points} pts 💕` : "You disagree! 😂";
  $("btn-quiz-next").classList.toggle("hidden", !(isWho && revealed));
  $("quiz-judge").classList.toggle("hidden", !(revealed && !isWho));
}

function renderFinal() {
  const team = state.scores?.team || 0;
  const pct = syncPercent(team);
  setBestSync(pct);
  const verdict = pct >= 80 ? "Certified soulmates 💞🐼"
    : pct >= 50 ? "Pretty in sync, cuties 🐼💕"
    : pct >= 25 ? "Still learning each other, and that's the fun part 😄"
    : "Opposites attract 😂💕";
  const again = el("button", { className: "btn-primary", textContent: "Play again 🔁" });
  again.addEventListener("click", () => initQuizState(roomCode, buildBoard(QUESTIONS)));
  $("quiz-final").replaceChildren(
    el("h2", { textContent: "Board cleared! 🎉" }),
    el("p", { className: "final-score", textContent: `${pct}% in sync` }),
    el("p", { className: "muted", textContent: `${team} / ${MAX_TEAM_POINTS} pts together` }),
    el("p", { textContent: verdict }),
    again
  );
}

$("btn-reveal-ready").addEventListener("click", () =>
  setRevealReady(roomCode, me(), $("my-answer").value.trim()));
$("who-p1").addEventListener("click", () => setRevealReady(roomCode, me(), "p1"));
$("who-p2").addEventListener("click", () => setRevealReady(roomCode, me(), "p2"));
$("btn-match").addEventListener("click", () => finishQuestion(true));
$("btn-nomatch").addEventListener("click", () => finishQuestion(false));
$("btn-quiz-next").addEventListener("click", () => finishQuestion(whoMatch(state?.revealReady)));
