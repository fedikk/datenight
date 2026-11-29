import { CHARACTERS, ANIMALS, ACCESSORIES, COLORS, SNACKS, look } from "../data/characters.js";
import { freshGuessWho, ask, answer, guess, toggleDown } from "./guesswho-logic.js";
import { el } from "./ui.js";

const other = p => (p === "p1" ? "p2" : "p1");
const byId = id => CHARACTERS.find(c => c.id === id);

let guessing = false;
let ui = null; // built once per visit so the question box keeps its text and focus across updates

function card(ch, { small = false, down = false, picking = false } = {}) {
  const node = el("button", {
    className: "gw-card" + (small ? " small" : "") + (down ? " down" : "") + (picking ? " picking" : ""),
    title: ch.name
  }, [
    el("span", { className: "gw-acc", textContent: look(ACCESSORIES, ch.accessory).emoji }),
    el("span", { className: "gw-face", textContent: look(ANIMALS, ch.animal).emoji }),
    el("span", { className: "gw-snack", textContent: look(SNACKS, ch.snack).emoji }),
    el("span", { className: "gw-name", textContent: ch.name })
  ]);
  node.style.background = look(COLORS, ch.color).hex;
  return node;
}

function build(ctx) {
  const input = el("input", { className: "input-field", maxLength: 80, placeholder: "Does your character wear a hat?" });
  const askBtn = el("button", { className: "btn-primary", type: "submit", textContent: "Ask ❓" });
  const form = el("form", { className: "gw-ask" }, [input, askBtn]);
  const guessBtn = el("button", { className: "btn-secondary", type: "button" });
  const yes = el("button", { className: "btn-primary", textContent: "Yes 👍" });
  const no = el("button", { className: "btn-secondary", textContent: "No 👎" });
  const incoming = el("div", { className: "gw-incoming card" }, [
    el("p", { className: "gw-q" }), el("div", { className: "modal-actions" }, [yes, no])
  ]);
  const root = el("div", { className: "gw-wrap" }, [
    el("div", { className: "gw-top" }, [
      el("div", { className: "gw-secret" }, [el("p", { className: "muted", textContent: "Your secret character" }), el("div", { className: "gw-secret-card" })]),
      el("div", { className: "gw-panel" }, [form, guessBtn, incoming, el("p", { className: "gw-wait muted" }), el("ul", { className: "gw-log" })])
    ]),
    el("p", { className: "gw-hint muted" }),
    el("div", { className: "gw-grid" })
  ]);
  root.dataset.game = "guesswho";

  form.addEventListener("submit", e => {
    e.preventDefault();
    const text = input.value;
    ui.ctx.move(cur => ask(cur, ui.ctx.me, text)).then(r => { if (r.committed) input.value = ""; });
  });
  guessBtn.addEventListener("click", () => { guessing = !guessing; ui.ctx.rerender(); });
  yes.addEventListener("click", () => ui.ctx.move(cur => answer(cur, ui.ctx.me, true)));
  no.addEventListener("click", () => ui.ctx.move(cur => answer(cur, ui.ctx.me, false)));

  return { root, form, input, guessBtn, incoming, ctx };
}

function render(s, ctx) {
  const { me } = ctx;
  if (!ui || !ctx.board.contains(ui.root)) {
    ui = build(ctx);
    ctx.board.replaceChildren(ui.root);
  }
  ui.ctx = ctx;
  const q = sel => ui.root.querySelector(sel);

  const myTurn = !s.winner && s.turn === me;
  const pending = s.pending;
  if (!myTurn || pending) guessing = false;

  ctx.setAgain(!!s.winner, "New round 🔁");
  if (s.winner) {
    const g = s.lastGuess;
    const who = g ? (g.by === me ? "You" : ctx.partner) : "";
    ctx.setStatus(`${who} guessed ${byId(g?.id)?.name || "?"}: ${g?.correct ? "correct! 🎉" : "wrong! 😱"} ${ctx.statusText(s.winner, s.turn)}`);
  } else {
    ctx.setStatus(myTurn ? (pending ? `Waiting for ${ctx.partner}'s answer…` : "Your turn: ask a yes/no question or guess 🎯")
      : pending?.by === other(me) ? `${ctx.partner} asked you something 👇` : `${ctx.partner}'s turn…`);
  }

  q(".gw-secret-card").replaceChildren(card(byId(s.secrets[me]), { small: true }));

  ui.form.classList.toggle("hidden", !myTurn || !!pending || guessing);
  ui.guessBtn.classList.toggle("hidden", !myTurn || !!pending);
  ui.guessBtn.textContent = guessing ? "Cancel guess ✖" : "Make a guess 🎯";

  const mustAnswer = !s.winner && pending && pending.by !== me;
  ui.incoming.classList.toggle("hidden", !mustAnswer);
  if (mustAnswer) q(".gw-q").textContent = `“${pending.text}”`;
  q(".gw-wait").textContent = pending && pending.by === me ? `You asked: “${pending.text}”. Waiting… 🐼` : "";

  const log = Object.values(s.log || {}).slice(-4).reverse();
  q(".gw-log").replaceChildren(...log.map(l =>
    el("li", { textContent: `${l.by === me ? "You" : ctx.partner}: ${l.text} → ${l.yes ? "Yes 👍" : "No 👎"}` })));

  q(".gw-hint").textContent = s.winner ? `${ctx.partner}'s character was ${byId(s.secrets[other(me)]).name}`
    : guessing ? "Tap the character you think it is. A wrong guess loses! 😬"
    : "Tap cards to cross them out";

  const downs = s.down?.[me] || {};
  const grid = q(".gw-grid");
  grid.replaceChildren(...CHARACTERS.map(ch => {
    const node = card(ch, { down: !!downs[ch.id], picking: guessing });
    if (s.winner && ch.id === s.secrets[other(me)]) node.classList.add("answer");
    node.disabled = !!s.winner;
    node.addEventListener("click", () => {
      if (guessing) {
        if (!confirm(`Final answer: ${ch.name}?`)) return;
        guessing = false;
        ctx.move(cur => guess(cur, me, ch.id));
      } else {
        ctx.move(cur => toggleDown(cur, me, ch.id));
      }
    });
    return node;
  }));
}

export default { fresh: starter => { guessing = false; return freshGuessWho(starter); }, render };
