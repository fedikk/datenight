import { GAMES } from "../data/games.js";
import { togetherSince, nextAnniversary, monthiversary, milestone, nameKey } from "./story-logic.js";
import { winnerOf } from "./records-logic.js";
import {
  listenRecords, listenArcadeAll, setSpin, listenSpin, setCurrentGame, serverNow, listenLastNote
} from "./firebase.js";
import { openArcadeGame } from "./arcade.js";
import { $, el } from "./ui.js";
import { icon } from "./icons.js";
import { celebrate } from "./fx.js";
import { pandaCouple, setMood } from "./couple.js";
import { openComposer } from "./social.js";

const SLEEP_AFTER_MS = 90000;
const SPIN_MAX_AGE_MS = 8000;
const TILE_RATIO = 0.8; // polaroid width / height
const TILE_GAP = 18;

let roomCode = null;
let records = {};
let arcade = {};
let lastSpinAt = 0;
let spinning = false;

const me = () => window.APP.playerId;
const pad = n => String(n).padStart(2, "0");

export function startHub(code) {
  if (roomCode) return;
  roomCode = code;
  const names = `${window.APP.playerName} & ${window.APP.partnerName}`;
  $("hub-greeting").textContent = names;
  renderGames();
  new ResizeObserver(() => requestAnimationFrame(() => fitGrid($("game-menu")))).observe($("game-menu"));
  updateStory();
  setInterval(updateStory, 1000);
  listenRecords(r => { records = r; renderGames(); });
  listenArcadeAll(roomCode, a => { arcade = a; renderGames(); });
  listenSpin(roomCode, onSpin);
  listenLastNote(nameKey(window.APP.playerName), renderSticky);
  $("sticky-note").addEventListener("click", openComposer);
  celebrateToday();
  initCouple();
}

// ---------- The journal page ----------

function updateStory() {
  const t = togetherSince();
  $("lc-days").textContent = t.days.toLocaleString("en");
  $("lc-hours").textContent = pad(t.hours);
  $("lc-minutes").textContent = pad(t.minutes);
  $("lc-seconds").textContent = pad(t.seconds);
  const a = nextAnniversary();
  $("story-next").textContent = `${a.years} years together · 19 December`;
  $("story-countdown").textContent = a.isToday ? "it's today!" : a.daysLeft === 1 ? "tomorrow!" : `${a.daysLeft} days to go`;
}

function renderSticky(note) {
  const partner = window.APP.partnerName;
  const sticky = $("sticky-note");
  sticky.replaceChildren(note
    ? el("span", { className: "sticky-body" }, [
        el("span", { className: "sticky-text", textContent: note.text }),
        el("span", { className: "sticky-from", textContent: `— ${note.from}` })
      ])
    : el("span", { className: "sticky-body" }, [
        el("span", { className: "sticky-text", textContent: `Leave a little note for ${partner}…` }),
        el("span", { className: "sticky-from", textContent: "tap to write" })
      ]));
  sticky.setAttribute("aria-label", note ? `Note from ${note.from}. Tap to write back.` : `Write a note for ${partner}`);
}

function celebrateToday() {
  const now = new Date();
  const a = nextAnniversary(now);
  const months = monthiversary(now);
  const days = milestone(togetherSince(now).days);
  const names = `${window.APP.playerName} & ${window.APP.partnerName}`;
  const banner = a.isToday ? `Happy ${a.years}-year anniversary, ${names}`
    : months ? `Happy ${months} months, ${names}`
    : days ? `${days.toLocaleString("en")} days together today`
    : "";
  $("story-banner").classList.toggle("hidden", !banner);
  $("story-banner").textContent = banner;
  if (!banner) return;

  const key = `datenight-celebrated-${now.toDateString()}`;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch {}
  celebrate();
  if (a.isToday) {
    setTimeout(celebrate, 1200);
    showAnniversary(a.years, names);
  }
}

function showAnniversary(years, names) {
  const close = el("button", { className: "btn-primary", textContent: "Forever" });
  const overlay = el("div", { className: "anniv-overlay" }, [
    el("div", { className: "anniv-card paper" }, [
      el("span", { className: "hand muted-hand", textContent: "today it's" }),
      el("div", { className: "anniv-years", textContent: years }),
      el("span", { className: "hand rose anniv-sub", textContent: "years of us" }),
      el("p", { className: "anniv-names", textContent: names }),
      el("p", { className: "muted", textContent: "19.12.2019 → forever" }),
      close
    ])
  ]);
  close.addEventListener("click", () => overlay.remove());
  document.body.append(overlay);
}

// ---------- Games: featured polaroid + grid ----------

function recordLine(game) {
  const mine = window.APP.playerName, theirs = window.APP.partnerName;
  const r = records[game.id] || {};
  if (game.id === "quiz") return r.best ? `best sync ${r.best}%` : "not played yet";
  const a = r[nameKey(mine)] || 0, b = r[nameKey(theirs)] || 0;
  return a || b ? `${mine} ${a} · ${theirs} ${b}` : "not played yet";
}

function inProgress(game) {
  if (game.screen !== "arcade") return false;
  const s = arcade[game.id];
  return !!s && !winnerOf(s) && s.winner !== "draw" && !s.done;
}

function featured() {
  const live = GAMES.find(inProgress);
  if (live) return { game: live, live: true };
  return { game: GAMES[togetherSince().days % GAMES.length], live: false };
}

function photo(game, size) {
  return el("span", { className: `photo tint-${game.tint}` }, [icon(game.id === "pick" ? "dice" : game.id, `ico ${size}`)]);
}

function renderGames() {
  const { game, live } = featured();
  $("featured-title").textContent = live ? "Continue where we left off" : "Tonight's pick";

  let kicker = game.time;
  if (live) {
    const turn = arcade[game.id]?.turn;
    kicker = turn === me() ? "Your turn" : turn ? `${window.APP.partnerName}'s turn` : "In progress";
  }
  const play = el("button", { className: "btn-primary", textContent: live ? "Continue" : "Play" });
  play.addEventListener("click", () => openGame(game.id));
  const polaroid = el("button", { className: "polaroid big", ariaLabel: `Play ${game.name}` }, [
    el("span", { className: "tape", ariaHidden: "true" }), photo(game, "ico-xl"),
    el("span", { className: "caption", textContent: game.name })
  ]);
  polaroid.dataset.game = game.id;
  polaroid.dataset.spin = "1";
  polaroid.addEventListener("click", () => openGame(game.id));
  $("featured").replaceChildren(polaroid, el("div", { className: "featured-text" }, [
    el("span", { className: "kicker", textContent: kicker }),
    el("span", { className: "featured-name", textContent: game.name }),
    el("span", { className: "hand rose featured-desc", textContent: game.desc }),
    el("div", { className: "featured-actions" }, [play, el("span", { className: "muted", textContent: recordLine(game) })])
  ]));

  const tiles = GAMES.filter(g => g.id !== game.id).map(gameTile);
  const pick = el("button", { className: "game-tile polaroid pick-tile", id: "btn-surprise", ariaLabel: "Pick a game for us" }, [
    photo({ id: "pick", tint: "blush" }, "ico-lg"),
    el("span", { className: "caption", textContent: "Pick for us" }),
    el("span", { className: "tile-record", textContent: "let fate decide" })
  ]);
  pick.addEventListener("click", surprise);
  $("game-menu").replaceChildren(...tiles, pick);

  const tally = { a: 0, b: 0 };
  for (const [id, r] of Object.entries(records)) {
    if (id === "quiz" || !r) continue;
    tally.a += r[nameKey(window.APP.playerName)] || 0;
    tally.b += r[nameKey(window.APP.partnerName)] || 0;
  }
  $("win-tally").textContent = tally.a || tally.b
    ? `who's winning: ${window.APP.playerName} ${tally.a} · ${window.APP.partnerName} ${tally.b}` : "";
}

function gameTile(game) {
  const node = el("button", { className: "game-tile polaroid" }, [
    photo(game, "ico-lg"),
    el("span", { className: "caption", textContent: game.name }),
    el("span", { className: "tile-record", textContent: recordLine(game) })
  ]);
  node.dataset.game = game.id;
  node.dataset.spin = "1";
  if (inProgress(game)) node.append(el("span", { className: "tile-badge", textContent: "in progress" }));
  node.addEventListener("click", () => openGame(game.id));
  return node;
}

// Polaroids: pick the column count that gives the biggest cards while all of them fit on screen.
function fitGrid(menu) {
  const W = menu.clientWidth, H = menu.clientHeight;
  if (!W || !H) return;
  const n = menu.children.length || GAMES.length;
  let best = { size: 0, cols: 5 };
  for (let cols = 2; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const size = Math.min((W - TILE_GAP * (cols - 1)) / cols, ((H - TILE_GAP * (rows - 1)) / rows) * TILE_RATIO, 210);
    if (size > best.size + 0.5 || (Math.abs(size - best.size) <= 0.5 && n % cols === 0)) best = { size, cols };
  }
  const px = Math.floor(best.size);
  menu.style.gridTemplateColumns = `repeat(${best.cols}, ${px}px)`;
  menu.style.setProperty("--w", `${px}px`);
}

export async function openGame(id) {
  const game = GAMES.find(g => g.id === id);
  if (game.screen === "arcade") await openArcadeGame(roomCode, id);
  await setCurrentGame(roomCode, game.screen);
}

// ---------- Pick for us ----------

function surprise() {
  if (spinning) return;
  const target = GAMES[Math.floor(Math.random() * GAMES.length)].id;
  setSpin(roomCode, { target, by: me(), at: serverNow() });
}

function onSpin(spin) {
  if (!spin || spin.at <= lastSpinAt) return;
  lastSpinAt = spin.at;
  if (serverNow() - spin.at > SPIN_MAX_AGE_MS) return;
  const tiles = [...document.querySelectorAll("#screen-hub [data-spin]")];
  const target = tiles.findIndex(t => t.dataset.game === spin.target);
  if (target < 0) return;
  spinning = true;
  const steps = tiles.length * 2 + target;
  let i = 0;
  const step = () => {
    tiles.forEach(t => t.classList.remove("spin-hl"));
    tiles[i % tiles.length].classList.add("spin-hl");
    if (i >= steps) {
      tiles[target].classList.add("spin-win");
      setTimeout(() => {
        tiles.forEach(t => t.classList.remove("spin-hl", "spin-win"));
        spinning = false;
        if (spin.by === me()) openGame(spin.target);
      }, 1100);
      return;
    }
    i++;
    setTimeout(step, 60 + Math.pow(i / steps, 3) * 260);
  };
  step();
}

// ---------- The panda couple at the foot of the page ----------

function initCouple() {
  const couple = pandaCouple("hub-couple");
  $("story-couple").append(couple);
  setMood(couple, "wave", 3500);
  let idle = null;
  const wake = () => {
    if (couple.classList.contains("sleep")) setMood(couple, "wave", 2000);
    clearTimeout(idle);
    idle = setTimeout(() => setMood(couple, "sleep"), SLEEP_AFTER_MS);
  };
  for (const ev of ["pointerdown", "keydown", "scroll"]) window.addEventListener(ev, wake, { passive: true });
  wake();
  couple.addEventListener("click", () => setMood(couple, "hug", 2200));
}
