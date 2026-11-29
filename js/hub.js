import { GAMES, SECTIONS } from "../data/games.js";
import { togetherSince, nextAnniversary, monthiversary, milestone, nameKey } from "./story-logic.js";
import { winnerOf } from "./records-logic.js";
import { listenRecords, listenArcadeAll, setSpin, listenSpin, setCurrentGame, serverNow } from "./firebase.js";
import { openArcadeGame } from "./arcade.js";
import { $, el } from "./ui.js";
import { celebrate } from "./fx.js";
import { pandaCouple, setMood } from "./couple.js";

const SLEEP_AFTER_MS = 90000;

const SPIN_MAX_AGE_MS = 8000;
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
  renderMenu();
  updateStory();
  setInterval(updateStory, 1000);
  listenRecords(r => { records = r; renderMenu(); });
  listenArcadeAll(roomCode, a => { arcade = a; renderMenu(); });
  listenSpin(roomCode, onSpin);
  $("btn-surprise").addEventListener("click", () => {
    if (spinning) return;
    const target = GAMES[Math.floor(Math.random() * GAMES.length)].id;
    setSpin(roomCode, { target, by: me(), at: serverNow() });
  });
  celebrateToday();
  initCouple();
}

// ---------- Our story ----------

function updateStory() {
  const t = togetherSince();
  $("lc-days").textContent = t.days.toLocaleString("en");
  $("lc-hours").textContent = pad(t.hours);
  $("lc-minutes").textContent = pad(t.minutes);
  $("lc-seconds").textContent = pad(t.seconds);
  const a = nextAnniversary();
  $("story-next").textContent = a.isToday
    ? `🎂 Happy ${a.years} years together! 💞`
    : `🎂 ${a.years} years together ${a.daysLeft === 1 ? "tomorrow!" : `in ${a.daysLeft} days`}`;
}

function celebrateToday() {
  const now = new Date();
  const a = nextAnniversary(now);
  const months = monthiversary(now);
  const days = milestone(togetherSince(now).days);
  const names = `${window.APP.playerName} & ${window.APP.partnerName}`;
  const banner = a.isToday ? `💞 Happy ${a.years}-year anniversary, ${names}! 19.12.2019 → forever 💞`
    : months ? `💕 Happy ${months} months together, ${names}!`
    : days ? `🎉 ${days.toLocaleString("en")} days together today!`
    : "";
  $("story-banner").classList.toggle("hidden", !banner);
  $("story-banner").textContent = banner;
  if (!banner) return;

  const key = `datenight-celebrated-${now.toDateString()}`;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch {}
  celebrate();
  if (a.isToday) {
    setTimeout(celebrate, 1200);
    setTimeout(celebrate, 2400);
    showAnniversary(a.years, names);
  }
}

function showAnniversary(years, names) {
  const close = el("button", { className: "btn-primary", textContent: "Forever 💞" });
  const overlay = el("div", { className: "anniv-overlay" }, [
    el("div", { className: "anniv-card card" }, [
      el("div", { className: "anniv-years", textContent: years }),
      el("h2", { textContent: `years of us, ${names}` }),
      el("p", { textContent: "19.12.2019 → forever 🐼💕🐼" }),
      close
    ])
  ]);
  close.addEventListener("click", () => overlay.remove());
  document.body.append(overlay);
}

// ---------- Game night menu ----------

function recordLine(game) {
  const mine = window.APP.playerName, theirs = window.APP.partnerName;
  if (!mine || !theirs) return "";
  const r = records[game.id] || {};
  if (game.id === "quiz") return r.best ? `💞 Best sync: ${r.best}%` : "";
  const a = r[nameKey(mine)] || 0, b = r[nameKey(theirs)] || 0;
  if (!a && !b) return "";
  return `${a > b ? "👑 " : ""}${mine} ${a} – ${b} ${theirs}${b > a ? " 👑" : ""}`;
}

function inProgress(game) {
  if (game.screen !== "arcade") return false;
  const s = arcade[game.id];
  return !!s && !s.winner && !s.done && !winnerOf(s);
}

function renderMenu() {
  const menu = $("game-menu");
  menu.replaceChildren(...SECTIONS.map(section => el("section", { className: "menu-section" }, [
    el("h3", { className: "menu-title", textContent: section.label }),
    el("div", { className: "menu-grid" }, GAMES.filter(g => g.section === section.key).map(tile))
  ])));
}

function tile(game) {
  const record = recordLine(game);
  const node = el("button", { className: "game-tile" }, [
    el("span", { className: "tile-cover" }, [el("span", { className: "tile-emoji", textContent: game.emoji })]),
    el("span", { className: "tile-body" }, [
      el("strong", { className: "tile-name", textContent: game.name }),
      el("span", { className: "tile-desc", textContent: game.desc }),
      el("span", { className: "tile-tags" }, [el("span", { className: "tag", textContent: `⏱ ${game.time}` })]),
      el("span", { className: "tile-record" + (record ? "" : " empty"), textContent: record || "No games yet" })
    ])
  ]);
  node.dataset.game = game.id;
  node.style.setProperty("--c1", game.cover[0]);
  node.style.setProperty("--c2", game.cover[1]);
  if (inProgress(game)) node.append(el("span", { className: "tile-badge", textContent: "▶ Continue" }));
  node.addEventListener("click", () => openGame(game.id));
  return node;
}

export async function openGame(id) {
  const game = GAMES.find(g => g.id === id);
  if (game.screen === "arcade") await openArcadeGame(roomCode, id);
  await setCurrentGame(roomCode, game.screen);
}

// ---------- Surprise us! ----------

function onSpin(spin) {
  if (!spin || spin.at <= lastSpinAt) return;
  lastSpinAt = spin.at;
  if (serverNow() - spin.at > SPIN_MAX_AGE_MS) return;
  const tiles = [...document.querySelectorAll("#game-menu .game-tile")];
  const target = tiles.findIndex(t => t.dataset.game === spin.target);
  if (target < 0) return;
  spinning = true;
  $("btn-surprise").disabled = true;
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
        $("btn-surprise").disabled = false;
        if (spin.by === me()) openGame(spin.target);
      }, 1100);
      return;
    }
    i++;
    setTimeout(step, 60 + Math.pow(i / steps, 3) * 260);
  };
  step();
}

// ---------- The panda couple on the story card ----------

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
