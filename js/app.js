import {
  isConfigured, createRoom, joinRoom, rejoinRoom, listenPlayers, cleanStaleRooms,
  listenCurrentGame, setCurrentGame, watchPresence
} from "./firebase.js";
import { showScreen, $, el } from "./ui.js";
import { initFloaters, initPeekPanda } from "./fx.js";
import { initTheme, themeButton } from "./theme.js";
import { pandaCouple } from "./couple.js";
import { startQuiz, stopQuiz } from "./quiz.js";
import { startDraw, stopDraw } from "./draw.js";
import { startArcade, stopArcade } from "./arcade.js";
import { startHub } from "./hub.js";
import { initSocial } from "./social.js";

window.APP = { roomCode: null, playerId: null, playerName: null, partnerName: null };

const SESSION_KEY = "datenight-session";

function showError(msg) { $("error-msg").textContent = msg; }

function saveSession() {
  const { roomCode, playerId, playerName } = window.APP;
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ roomCode, playerId, playerName })); } catch {}
}

function enterRoom(roomCode, playerId, playerName) {
  Object.assign(window.APP, { roomCode, playerId, playerName });
  saveSession();
  let inHub = false;
  listenPlayers(roomCode, players => {
    const partner = players[playerId === "p1" ? "p2" : "p1"];
    if (partner) window.APP.partnerName = partner.name;
    if (!inHub && partner) {
      inHub = true;
      document.dispatchEvent(new CustomEvent("room-ready"));
    }
  });
}

async function onCreate() {
  const name = $("input-name").value.trim();
  if (!name) return showError("Type your name first 🐼");
  showError("");
  $("btn-create").disabled = true;
  try {
    const { roomCode, playerId } = await createRoom(name);
    $("room-code-display").textContent = roomCode;
    showScreen("waiting");
    enterRoom(roomCode, playerId, name);
  } catch (e) {
    showError("Couldn't create a room: " + e.message);
  } finally {
    $("btn-create").disabled = false;
  }
}

async function onJoin() {
  const name = $("input-name").value.trim();
  const code = $("input-code").value.trim();
  if (!name) return showError("Type your name first 🐼");
  if (!/^\d{4}$/.test(code)) return showError("The room code is 4 digits");
  showError("");
  $("btn-join").disabled = true;
  try {
    const { playerId } = await joinRoom(code, name);
    enterRoom(code, playerId, name);
  } catch (e) {
    showError(e.message === "Room not found" ? "No room with that code 😢"
      : e.message === "Room is full" ? "That room already has two players. Coming back? Use the exact same name."
      : "Couldn't join: " + e.message);
  } finally {
    $("btn-join").disabled = false;
  }
}

async function tryResume() {
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch {}
  if (!saved?.roomCode) return false;
  if (!(await rejoinRoom(saved.roomCode, saved.playerId))) {
    sessionStorage.removeItem(SESSION_KEY);
    return false;
  }
  $("room-code-display").textContent = saved.roomCode;
  showScreen("waiting");
  enterRoom(saved.roomCode, saved.playerId, saved.playerName);
  return true;
}

const GAMES = {
  quiz: { start: startQuiz, stop: stopQuiz },
  draw: { start: startDraw, stop: stopDraw },
  arcade: { start: startArcade, stop: stopArcade }
};
let route = undefined;

function goTo(game) {
  if (game === route) return;
  if (route && GAMES[route]) GAMES[route].stop();
  route = game;
  if (game && GAMES[game]) GAMES[game].start(window.APP.roomCode);
  else showScreen("hub");
}

function setBanner(partnerOnline) {
  const existing = $("disconnect-banner");
  if (partnerOnline) return existing?.remove();
  if (existing) return;
  document.body.prepend(el("div", {
    id: "disconnect-banner",
    textContent: `Waiting for ${window.APP.partnerName || "your partner"} to come back… 🐼`
  }));
}

document.addEventListener("room-ready", () => {
  const { roomCode, playerId, playerName, partnerName } = window.APP;
  $("hub-greeting").textContent = `${playerName} 💕 ${partnerName}`;
  $("hub-room-code").textContent = roomCode;
  listenCurrentGame(roomCode, goTo);
  watchPresence(roomCode, playerId, setBanner);
  startHub(roomCode);
  initSocial(roomCode);
});

document.querySelectorAll(".back-btn").forEach(btn =>
  btn.addEventListener("click", () => setCurrentGame(window.APP.roomCode, null)));
$("btn-signout").addEventListener("click", () => {
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
  location.reload();
});

async function init() {
  if (!isConfigured) {
    showError("Firebase isn't set up yet — paste your config into js/config.js (see SETUP.md).");
    $("btn-create").disabled = $("btn-join").disabled = true;
    return;
  }
  $("btn-create").addEventListener("click", onCreate);
  $("btn-join").addEventListener("click", onJoin);
  $("input-code").addEventListener("keydown", e => { if (e.key === "Enter") onJoin(); });
  cleanStaleRooms().catch(() => {});
  await tryResume();
}

initTheme();
$("panda-mascot").replaceChildren(pandaCouple("home-couple"));
initFloaters();
document.getElementById("screen-home").append(themeButton());
document.getElementById("hub-actions").append(themeButton());
initPeekPanda();
init();
