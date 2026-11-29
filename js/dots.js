import { freshDots, applyLine, DOTS_N } from "./dots-logic.js";
import { el, fitBox } from "./ui.js";

function render(s, ctx) {
  const { me, TOKEN } = ctx;
  const lines = s.lines || {};
  const boxes = s.boxes || {};
  const myTurn = !s.winner && s.turn === me;

  ctx.setStatus(s.winner ? ctx.statusText(s.winner, s.turn)
    : myTurn ? `Your turn ${TOKEN[me]}: close a box to play again!` : `${ctx.partner}'s turn…`);
  ctx.setAgain(!!s.winner, "Play again 🔁");

  const grid = el("div", { className: "dots-board" });
  grid.style.gridTemplateColumns = grid.style.gridTemplateRows = `repeat(${DOTS_N}, var(--dot) 1fr) var(--dot)`;

  for (let gr = 0; gr <= DOTS_N * 2; gr++) {
    for (let gc = 0; gc <= DOTS_N * 2; gc++) {
      const r = Math.floor(gr / 2), c = Math.floor(gc / 2);
      if (gr % 2 === 0 && gc % 2 === 0) { grid.append(el("span", { className: "dot" })); continue; }
      if (gr % 2 === 1 && gc % 2 === 1) {
        const owner = boxes[`${r}-${c}`];
        grid.append(el("span", { className: "dots-box" + (owner ? ` ${owner}` : ""), textContent: owner ? TOKEN[owner] : "" }));
        continue;
      }
      const key = gr % 2 === 0 ? `h${r}-${c}` : `v${r}-${c}`;
      const owner = lines[key];
      const btn = el("button", {
        className: `dots-line ${key[0]}` + (owner ? ` drawn ${owner}` : ""),
        disabled: !!owner || !myTurn,
        ariaLabel: key
      });
      btn.addEventListener("click", () => ctx.move(cur => applyLine(cur, me, key)));
      grid.append(btn);
    }
  }
  ctx.board.replaceChildren(fitBox(grid));
}

export default { fresh: freshDots, render, boxScores: true };
