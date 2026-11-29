import {
  isConfigured, createRoom, joinRoom, rejoinRoom, listenPlayers, cleanStaleRooms
} from "./firebase.js";
import { showScreen, $ } from "./ui.js";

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
      : e.message === "Room is full" ? "That room already has two players"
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

document.addEventListener("room-ready", () => showScreen("hub"));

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

init();
