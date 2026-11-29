import { freshLadders, applyRoll, LAST, COLS, LADDERS, SNAKES, LOVE, LOVE_PROMPTS } from "./ladders-logic.js";
import { el, fitBox } from "./ui.js";

const NS = "http://www.w3.org/2000/svg";
const CELL = 100;
// 6x8 on tall screens, 8x6 on wide ones; squares stretch sideways (cw) so the board fills the space.
let geo = { cols: COLS, rows: LAST / COLS, cw: CELL };
const boardW = () => geo.cols * geo.cw;
const boardH = () => geo.rows * CELL + 60;
const TILE_COLORS = ["#EBCACB", "#D3E2CF", "#CFDFE8", "#F0E3BC", "#DDD2E6", "#E9D4CB"];
const SNAKE_COLORS = ["#7E9E7B", "#9A86B4", "#C98B6B", "#6E9FB3", "#B8475F"];
const DICE = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
const STEP_MS = 230, SLIDE_MS = 750, ROLL_MS = 650;
const OFFSET = { p1: [-15, -6], p2: [15, 6] };

const s = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
};

function center(n) {
  if (n === 0) return { x: 70, y: boardH() - 30 };
  const row = Math.floor((n - 1) / geo.cols);
  const idx = (n - 1) % geo.cols;
  const col = row % 2 === 0 ? idx : geo.cols - 1 - idx;
  return { x: col * geo.cw + geo.cw / 2, y: boardH() - 60 - row * CELL - CELL / 2 };
}

function ladder(a, b) {
  const p = center(a), q = center(b);
  const len = Math.hypot(q.x - p.x, q.y - p.y);
  const nx = -(q.y - p.y) / len * 13, ny = (q.x - p.x) / len * 13;
  const g = s("g", { class: "sl-ladder" });
  const rail = (sx) => s("line", { x1: p.x + nx * sx, y1: p.y + ny * sx, x2: q.x + nx * sx, y2: q.y + ny * sx });
  g.append(rail(1), rail(-1));
  const rungs = Math.max(2, Math.floor(len / 26));
  for (let i = 1; i < rungs; i++) {
    const t = i / rungs;
    const x = p.x + (q.x - p.x) * t, y = p.y + (q.y - p.y) * t;
    g.append(s("line", { x1: x + nx, y1: y + ny, x2: x - nx, y2: y - ny }));
  }
  return g;
}

function snake(head, tail, i) {
  const p = center(Number(head)), q = center(tail);
  const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy);
  const nx = -dy / len * 45, ny = dx / len * 45;
  const d = `M${p.x} ${p.y} C${p.x + dx * 0.33 + nx} ${p.y + dy * 0.33 + ny} ${p.x + dx * 0.66 - nx} ${p.y + dy * 0.66 - ny} ${q.x} ${q.y}`;
  const color = SNAKE_COLORS[i % SNAKE_COLORS.length];
  const g = s("g", { class: "sl-snake" });
  g.append(s("path", { d, stroke: color, "stroke-width": 17, fill: "none", "stroke-linecap": "round" }));
  g.append(s("path", { d, stroke: "rgba(255,255,255,0.55)", "stroke-width": 5, fill: "none", "stroke-linecap": "round", "stroke-dasharray": "2 14" }));
  g.append(s("circle", { cx: p.x, cy: p.y, r: 16, fill: color }));
  g.append(s("circle", { cx: p.x - 6, cy: p.y - 4, r: 4, fill: "#fff" }), s("circle", { cx: p.x + 6, cy: p.y - 4, r: 4, fill: "#fff" }));
  g.append(s("circle", { cx: p.x - 6, cy: p.y - 3, r: 2, fill: "#2D2D2D" }), s("circle", { cx: p.x + 6, cy: p.y - 3, r: 2, fill: "#2D2D2D" }));
  g.append(s("path", { d: `M${p.x - 6} ${p.y + 6} Q${p.x} ${p.y + 11} ${p.x + 6} ${p.y + 6}`, stroke: "#2D2D2D", "stroke-width": 2, fill: "none", "stroke-linecap": "round" }));
  return g;
}

function buildBoard(TOKEN) {
  const svg = s("svg", { viewBox: `0 0 ${boardW()} ${boardH()}`, class: "sl-board" });
  svg.style.width = `min(100cqw, ${(boardW() / boardH() * 100).toFixed(2)}cqh)`;
  const road = [0, ...Array.from({ length: LAST }, (_, i) => i + 1)].map(center).map(p => `${p.x},${p.y}`).join(" ");
  svg.append(s("polyline", { points: road, class: "sl-road" }));

  const start = center(0);
  svg.append(s("rect", { x: start.x - 55, y: start.y - 22, width: 110, height: 44, rx: 22, class: "sl-start" }));
  svg.append(s("text", { x: start.x + 50, y: start.y + 7, class: "sl-start-label" }, "← Start"));

  const labels = s("g", { class: "sl-labels" });
  for (let n = 1; n <= LAST; n++) {
    const { x, y } = center(n);
    const g = s("g", { class: "sl-tile" + (n === LAST ? " finish" : "") });
    g.append(s("rect", { x: x - geo.cw / 2 + 7, y: y - 43, width: geo.cw - 14, height: 86, rx: 22, fill: n === LAST ? "#B8475F" : TILE_COLORS[n % TILE_COLORS.length] }));
    svg.append(g);
    labels.append(s("text", { x: x - geo.cw / 2 + 28, y: y - 14, class: "sl-num" }, n === LAST ? "🏁" : String(n)));
    if (n === LAST) labels.append(s("text", { x, y: y + 32, class: "sl-small" }, "Finish"));
    if (LOVE.includes(n)) labels.append(s("text", { x: x + geo.cw / 2 - 28, y: y - 14, class: "sl-love" }, "💕"));
  }
  for (const [a, b] of Object.entries(LADDERS)) svg.append(ladder(Number(a), b));
  Object.entries(SNAKES).forEach(([a, b], i) => svg.append(snake(a, b, i)));
  svg.append(labels);

  const tokens = {};
  for (const p of ["p1", "p2"]) {
    const g = s("g", { class: `sl-token ${p}` });
    g.append(s("circle", { r: 25, class: "sl-token-bg" }), s("text", { y: 10, class: "sl-token-face" }, TOKEN[p]));
    svg.append(g);
    tokens[p] = g;
  }
  return { svg, tokens };
}

let ui = null;
let shownMoves = null;
let animating = false;
let timers = [];

function put(token, p, n, ms) {
  const { x, y } = center(n);
  token.style.transition = ms ? `transform ${ms}ms ease-in-out` : "none";
  token.style.transform = `translate(${x + OFFSET[p][0]}px, ${y + OFFSET[p][1]}px)`;
}

function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

function build(ctx) {
  const { svg, tokens } = buildBoard(ctx.TOKEN);
  const dice = el("div", { className: "sl-dice", textContent: "🎲" });
  const roll = el("button", { className: "btn-primary sl-roll", textContent: "Roll 🎲" });
  const msg = el("p", { className: "sl-msg" });
  const love = el("div", { className: "sl-lovecard card hidden" });
  const box = fitBox(svg);
  const root = el("div", { className: "sl-wrap" }, [
    el("div", { className: "side-panel" }, [el("div", { className: "sl-controls" }, [dice, roll]), msg, love]),
    box
  ]);
  new ResizeObserver(() => requestAnimationFrame(() => reshape(box))).observe(box);
  roll.addEventListener("click", () => {
    if (animating) return;
    roll.disabled = true;
    ui.ctx.move(cur => applyRoll(cur, ui.ctx.me, 1 + Math.floor(Math.random() * 6)))
      .then(r => { if (!r.committed) roll.disabled = false; });
  });
  return { root, svg, tokens, dice, roll, msg, love };
}

function pickShape(box) {
  const w = box.clientWidth, h = box.clientHeight;
  if (!w || !h) return geo;
  const cols = w > h * 1.1 ? 8 : 6;
  const rows = LAST / cols;
  const cw = (w / h) * (rows * CELL + 60) / cols;
  return { cols, rows, cw: Math.round(Math.max(80, Math.min(320, cw))) };
}

function reshape(box) {
  if (!ui) return;
  const next = pickShape(box);
  if (next.cols === geo.cols && Math.abs(next.cw - geo.cw) < 3) return;
  geo = next;
  const { svg, tokens } = buildBoard(ui.ctx.TOKEN);
  box.replaceChildren(svg);
  Object.assign(ui, { svg, tokens });
  timers.forEach(clearTimeout);
  timers = [];
  if (ui.state) settle(ui.state, ui.ctx);
}

function describe(last, ctx) {
  if (!last) return "";
  const who = last.by === ctx.me ? "You" : ctx.playerLabel(last.by);
  const bounced = last.path?.length && last.path[last.path.length - 1] < last.path[last.path.length - 2] && !last.via;
  if (last.via === "ladder") return `${who} rolled ${last.roll} and climbed a ladder 🪜 to ${last.to}!`;
  if (last.via === "snake") return `${who} rolled ${last.roll}… a snake 🐍 sent ${last.by === ctx.me ? "you" : "them"} back to ${last.to}!`;
  if (bounced) return `${who} rolled ${last.roll}, too far, bounced back to ${last.to} 🙃`;
  return `${who} rolled ${last.roll} → ${last.to}`;
}

function settle(st, ctx) {
  animating = false;
  for (const p of ["p1", "p2"]) put(ui.tokens[p], p, st.pos?.[p] || 0, 0);
  ui.dice.textContent = st.last ? DICE[st.last.roll - 1] : "🎲";
  ui.msg.textContent = describe(st.last, ctx);
  const showLove = st.last && st.last.love !== undefined && st.last.love !== null && !st.winner;
  ui.love.classList.toggle("hidden", !showLove);
  if (showLove) ui.love.textContent = `💕 Love square! ${st.last.by === ctx.me ? "You" : ctx.playerLabel(st.last.by)}: ${LOVE_PROMPTS[st.last.love]}`;
  controls(st, ctx);
}

function controls(st, ctx) {
  const myTurn = !st.winner && st.turn === ctx.me;
  ui.roll.disabled = !myTurn || animating;
  ctx.setStatus(st.winner ? ctx.statusText(st.winner, st.turn)
    : animating ? "Rolling… 🎲"
    : myTurn ? "Your turn: roll the dice! 🎲" : `${ctx.partner}'s turn…`);
  ctx.setAgain(!!st.winner, "Play again 🔁");
}

function animate(st, ctx) {
  const last = st.last;
  animating = true;
  timers.forEach(clearTimeout);
  timers = [];
  ui.love.classList.add("hidden");
  ui.msg.textContent = "";
  controls(st, ctx);
  const token = ui.tokens[last.by];
  put(token, last.by, last.from, 0);
  let t = 0;
  for (; t < ROLL_MS; t += 80) later(t, () => { ui.dice.textContent = DICE[Math.floor(Math.random() * 6)]; ui.dice.classList.add("rolling"); });
  later(ROLL_MS, () => { ui.dice.classList.remove("rolling"); ui.dice.textContent = DICE[last.roll - 1]; });
  t = ROLL_MS + 120;
  for (const sq of last.path || []) { later(t, () => put(token, last.by, sq, STEP_MS - 30)); t += STEP_MS; }
  if (last.via) { t += 150; later(t, () => put(token, last.by, last.to, SLIDE_MS)); t += SLIDE_MS; }
  later(t + 50, () => settle(st, ctx));
}

function render(st, ctx) {
  if (!ui || !ctx.board.contains(ui.root)) {
    ui = build(ctx);
    ctx.board.replaceChildren(ui.root);
    shownMoves = null;
    animating = false;
  }
  ui.ctx = ctx;
  ui.state = st;
  const moves = st.moves || 0;
  if (shownMoves === null || moves < shownMoves || !st.last) {
    shownMoves = moves;
    timers.forEach(clearTimeout);
    settle(st, ctx);
  } else if (moves > shownMoves) {
    shownMoves = moves;
    animate(st, ctx);
  } else if (!animating) {
    controls(st, ctx);
  }
}

export default { fresh: starter => freshLadders(starter), render };
