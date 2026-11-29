import { freshQuoridor, validMoves, wallValid, applyMove, applyWall, QSIZE } from "./quoridor-logic.js";
import { el, fitBox } from "./ui.js";

// Board geometry in % of the square board: 9 cells + 8 gaps.
const GAP = 2.2;
const CELL = (100 - GAP * (QSIZE - 1)) / QSIZE;
const pos = i => i * (CELL + GAP);

let mode = "move"; // "move" | "h" | "v"
let ghost = null;

function place(node, { left, top, width, height }) {
  Object.assign(node.style, { left: left + "%", top: top + "%", width: width + "%", height: height + "%" });
  return node;
}

function wallBox({ r, c, o }) {
  return o === "h"
    ? { left: pos(c), top: pos(r) + CELL, width: CELL * 2 + GAP, height: GAP }
    : { left: pos(c) + CELL, top: pos(r), width: GAP, height: CELL * 2 + GAP };
}

function render(s, ctx) {
  const { me, TOKEN } = ctx;
  const walls = Object.values(s.walls || {});
  const myTurn = !s.winner && s.turn === me;
  if (!myTurn) ghost = null;

  ctx.setStatus(s.winner ? ctx.statusText(s.winner, s.turn)
    : myTurn ? `Your turn ${TOKEN[me]}: ${me === "p1" ? "reach the top" : "reach the bottom"} 🏁`
    : `${ctx.partner} is thinking… 🤔`);
  ctx.setAgain(!!s.winner);

  const moves = myTurn && mode === "move" ? validMoves(s, me) : [];
  const board = el("div", { className: "q-board" + (me === "p2" ? " flipped" : "") });

  for (let r = 0; r < QSIZE; r++) {
    for (let c = 0; c < QSIZE; c++) {
      const canMove = moves.some(m => m.r === r && m.c === c);
      const goal = r === 0 ? " goal-p1" : r === QSIZE - 1 ? " goal-p2" : "";
      const cell = place(el("button", {
        className: "q-cell" + goal + (canMove ? " can-move" : ""),
        disabled: !myTurn || (mode === "move" && !canMove)
      }), { left: pos(c), top: pos(r), width: CELL, height: CELL });
      cell.addEventListener("click", () => onCell(s, ctx, r, c, canMove));
      board.append(cell);
    }
  }

  for (const w of walls) board.append(place(el("div", { className: "q-wall" }), wallBox(w)));
  if (ghost) {
    const ok = wallValid(s, ghost);
    board.append(place(el("div", { className: "q-wall ghost" + (ok ? "" : " bad") }), wallBox(ghost)));
  }

  for (const p of ["p1", "p2"]) {
    const { r, c } = s.pawns[p];
    board.append(place(el("div", { className: `q-pawn ${p}`, textContent: TOKEN[p] }),
      { left: pos(c), top: pos(r), width: CELL, height: CELL }));
  }

  const left = s.wallsLeft || {};
  const modes = el("div", { className: "q-modes" }, [
    modeButton("move", "Move 🐾", ctx, myTurn),
    modeButton("h", "Wall ━", ctx, myTurn && left[me] > 0),
    modeButton("v", "Wall ┃", ctx, myTurn && left[me] > 0)
  ]);
  const info = el("p", {
    className: "muted",
    textContent: `🧱 Walls left: you ${left[me] ?? 0} · ${ctx.partner} ${left[me === "p1" ? "p2" : "p1"] ?? 0}`
  });

  const panel = [modes, info];
  if (ghost) {
    const ok = wallValid(s, ghost);
    const confirm = el("button", { className: "btn-primary", textContent: "Place wall ✅", disabled: !ok });
    confirm.addEventListener("click", () => {
      const w = ghost;
      ghost = null;
      mode = "move";
      ctx.move(cur => applyWall(cur, me, w));
    });
    const cancel = el("button", { className: "btn-secondary", textContent: "Cancel" });
    cancel.addEventListener("click", () => { ghost = null; ctx.rerender(); });
    panel.push(el("div", { className: "modal-actions" }, [confirm, cancel]));
    if (!ok) panel.push(el("p", { className: "muted", textContent: "Can't go there: walls can't overlap or trap anyone 🙅" }));
  } else if (myTurn && mode !== "move") {
    panel.push(el("p", { className: "muted", textContent: "Tap a square: the wall goes along its edge" }));
  }
  ctx.board.replaceChildren(el("div", { className: "q-wrap" }, [el("div", { className: "side-panel" }, panel), fitBox(board)]));
}

function modeButton(value, label, ctx, enabled) {
  const b = el("button", {
    className: "btn-secondary q-mode" + (mode === value ? " active" : ""),
    textContent: label,
    disabled: !enabled
  });
  b.addEventListener("click", () => { mode = value; ghost = null; ctx.rerender(); });
  return b;
}

function onCell(s, ctx, r, c, canMove) {
  if (mode === "move") {
    if (canMove) ctx.move(cur => applyMove(cur, ctx.me, { r, c }));
    return;
  }
  // Wall goes below/right of the tapped square as seen on screen; p2's board is rotated 180°.
  const clamp = v => Math.max(0, Math.min(v, QSIZE - 2));
  ghost = ctx.me === "p2" ? { r: clamp(r - 1), c: clamp(c - 1), o: mode } : { r: clamp(r), c: clamp(c), o: mode };
  ctx.rerender();
}

export default {
  fresh: starter => { mode = "move"; ghost = null; return freshQuoridor(starter); },
  render
};
