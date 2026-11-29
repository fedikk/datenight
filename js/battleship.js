import { freshBattleship, randomFleet, setReady, shoot, BS_SIZE } from "./battleship-logic.js";
import { el, fitBox } from "./ui.js";

const other = p => (p === "p1" ? "p2" : "p1");
const shipsOf = fleet => Object.values(fleet || {}).map(ship => Object.values(ship.cells));

function sea(className, cellFor) {
  const grid = el("div", { className: `bs-grid ${className}` });
  for (let r = 0; r < BS_SIZE; r++) for (let c = 0; c < BS_SIZE; c++) grid.append(cellFor(`${r}-${c}`));
  return grid;
}

function render(s, ctx) {
  const { me } = ctx;
  const them = other(me);
  const myShips = shipsOf(s.fleets?.[me]);
  const theirShips = shipsOf(s.fleets?.[them]);
  const shotsOnMe = s.shotsAt?.[me] || {};
  const myShots = s.shotsAt?.[them] || {};
  const mine = new Set(myShips.flat());
  const sunkCells = new Set(theirShips.filter(cells => cells.every(k => myShots[k] === "hit")).flat());
  const theirs = new Set(theirShips.flat());

  ctx.setAgain(!!s.winner, "New battle 🔁");

  const myFleet = sea("mine", key => el("span", {
    className: "bs-cell" + (mine.has(key) ? " ship" : "") + (shotsOnMe[key] ? ` ${shotsOnMe[key]}` : ""),
    textContent: shotsOnMe[key] === "hit" ? "💥" : shotsOnMe[key] === "miss" ? "•" : ""
  }));

  if (s.phase === "setup") {
    const iAmReady = !!s.ready?.[me];
    ctx.setStatus(iAmReady ? `Ready! Waiting for ${ctx.partner}… ⚓` : "Place your fleet: shuffle until you like it 🎲");
    const shuffle = el("button", { className: "btn-secondary", textContent: "Shuffle 🎲", disabled: iAmReady });
    shuffle.addEventListener("click", () => ctx.move(cur =>
      cur.phase !== "setup" || cur.ready?.[me] ? undefined : { ...cur, fleets: { ...cur.fleets, [me]: randomFleet() } }));
    const ready = el("button", { className: "btn-primary", textContent: "Ready ✅", disabled: iAmReady });
    ready.addEventListener("click", () => ctx.move(cur => (cur.phase === "setup" ? setReady(cur, me) : undefined)));
    ctx.board.replaceChildren(el("div", { className: "bs-wrap" }, [
      el("p", { className: "bs-title", textContent: "Your fleet ⚓" }),
      fitBox(myFleet),
      el("div", { className: "modal-actions" }, [shuffle, ready])
    ]));
    return;
  }

  const myTurn = !s.winner && s.turn === me;
  const shipsLeft = theirShips.filter(cells => !cells.every(k => myShots[k] === "hit")).length;
  const last = s.last;
  const lastText = !last ? "" : `${last.by === me ? "You" : ctx.partner}: ${last.result === "hit" ? "Hit! 💥" : "Miss 🌊"}${last.sunk ? ` Sunk a ${last.sunk}-ship! 🚢` : ""}`;
  ctx.setStatus(s.winner ? ctx.statusText(s.winner, s.turn) : myTurn ? "Your turn: fire! 🎯" : `${ctx.partner} is aiming… 😬`);

  const enemy = sea("enemy" + (myTurn ? " my-turn" : ""), key => {
    const shot = myShots[key];
    const btn = el("button", {
      className: "bs-cell" + (shot ? ` ${shot}` : "") + (sunkCells.has(key) ? " sunk" : "")
        + (s.winner && !shot && theirs.has(key) ? " reveal" : ""),
      textContent: shot === "hit" ? (sunkCells.has(key) ? "🚢" : "💥") : shot === "miss" ? "•" : "",
      disabled: !myTurn || !!shot
    });
    btn.addEventListener("click", () => ctx.move(cur => shoot(cur, me, key)));
    return btn;
  });

  ctx.board.replaceChildren(el("div", { className: "bs-wrap" }, [
    el("p", { className: "bs-last", textContent: lastText }),
    el("div", { className: "bs-boards" }, [
      el("div", { className: "bs-col big" }, [
        el("p", { className: "bs-title", textContent: `${ctx.partner}'s sea · ${shipsLeft} ship${shipsLeft === 1 ? "" : "s"} left` }),
        fitBox(enemy)
      ]),
      el("div", { className: "bs-col" }, [el("p", { className: "bs-title", textContent: "Your fleet ⚓" }), fitBox(myFleet)])
    ])
  ]));
}

export default { fresh: freshBattleship, render };
