import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getDatabase, ref, get, set, update, remove, push, onValue, onChildAdded,
  onDisconnect, runTransaction
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { firebaseConfig } from "./config.js";

export const isConfigured = !Object.values(firebaseConfig).some(v => String(v).includes("REPLACE"));

const app = isConfigured ? initializeApp(firebaseConfig) : null;
export const db = app ? getDatabase(app) : null;

const roomRef = (roomCode, path = "") => ref(db, `rooms/${roomCode}${path ? "/" + path : ""}`);
const partnerOf = id => (id === "p1" ? "p2" : "p1");

// Phone clocks drift; timers compare against the server's clock instead.
let serverOffset = 0;
if (db) onValue(ref(db, ".info/serverTimeOffset"), snap => { serverOffset = snap.val() || 0; });
export const serverNow = () => Date.now() + serverOffset;

// ---------- Rooms ----------

let stopPresence = null;

// The server fires onDisconnect once per dropped connection, so it is re-armed on every reconnect.
function goOnline(roomCode, playerId) {
  const onlineRef = roomRef(roomCode, `players/${playerId}/online`);
  if (stopPresence) stopPresence();
  return new Promise(resolve => {
    stopPresence = onValue(ref(db, ".info/connected"), async snap => {
      if (snap.val() !== true) return;
      await onDisconnect(onlineRef).set(false);
      await set(onlineRef, true);
      resolve();
    });
  });
}

export async function createRoom(playerName) {
  let code;
  do {
    code = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  } while ((await get(roomRef(code))).exists());

  await set(roomRef(code), {
    created: serverNow(),
    players: { p1: { name: playerName, score: 0, online: true } }
  });
  await goOnline(code, "p1");
  return { roomCode: code, playerId: "p1" };
}

export async function joinRoom(roomCode, playerName) {
  const snap = await get(roomRef(roomCode));
  if (!snap.exists()) throw new Error("Room not found");
  const players = snap.val().players || {};
  const wanted = playerName.trim().toLowerCase();
  const comeback = ["p1", "p2"].find(id =>
    players[id] && !players[id].online && players[id].name.trim().toLowerCase() === wanted);
  if (comeback) {
    await goOnline(roomCode, comeback);
    return { playerId: comeback };
  }
  if (players.p2) throw new Error("Room is full");
  await set(roomRef(roomCode, "players/p2"), { name: playerName, score: 0, online: true });
  await goOnline(roomCode, "p2");
  return { playerId: "p2" };
}

// Re-attach after a page reload; returns false if the room is gone.
export async function rejoinRoom(roomCode, playerId) {
  const snap = await get(roomRef(roomCode, `players/${playerId}`));
  if (!snap.exists()) return false;
  await goOnline(roomCode, playerId);
  return true;
}

export function listenPlayers(roomCode, cb) {
  return onValue(roomRef(roomCode, "players"), snap => cb(snap.val() || {}));
}

export function watchPresence(roomCode, localId, cb) {
  return onValue(roomRef(roomCode, `players/${partnerOf(localId)}/online`), snap => cb(snap.val() === true));
}

export async function cleanStaleRooms() {
  const snap = await get(ref(db, "rooms"));
  const cutoff = serverNow() - 86400000;
  const tasks = [];
  snap.forEach(child => {
    if ((child.val().created || 0) < cutoff) tasks.push(remove(child.ref));
  });
  await Promise.all(tasks);
}

// ---------- Shared ----------

export function setCurrentGame(roomCode, game) {
  return set(roomRef(roomCode, "currentGame"), game);
}

export function listenCurrentGame(roomCode, cb) {
  return onValue(roomRef(roomCode, "currentGame"), snap => cb(snap.val()));
}

// ---------- Quiz ----------

export async function getQuizState(roomCode) {
  return (await get(roomRef(roomCode, "quiz"))).val();
}

export function initQuizState(roomCode, board) {
  return set(roomRef(roomCode, "quiz"), {
    tiles: board.tiles, scores: board.scores, currentTurn: "p1", activeQuestion: null, revealReady: null
  });
}

export function listenQuizState(roomCode, cb) {
  return onValue(roomRef(roomCode, "quiz"), snap => cb(snap.val()));
}

// Atomically flips one tile to answered; false if the other player got there first.
export async function claimTile(roomCode, tileIndex) {
  const result = await runTransaction(roomRef(roomCode, `quiz/tiles/${tileIndex}/answered`),
    answered => (answered ? undefined : true));
  return result.committed;
}

export function updateQuiz(roomCode, patch) {
  return update(roomRef(roomCode, "quiz"), patch);
}

export function setRevealReady(roomCode, playerId, answer) {
  return set(roomRef(roomCode, `quiz/revealReady/${playerId}`), { ready: true, answer });
}

// ---------- Draw & Guess ----------
// The secret word is never written while a round is running; the drawer's client checks guesses.

export async function getDrawState(roomCode) {
  return (await get(roomRef(roomCode, "draw"))).val();
}

export async function initDrawState(roomCode, roundMs) {
  await remove(roomRef(roomCode, "drawPaths"));
  await set(roomRef(roomCode, "draw"), {
    gameId: serverNow(), round: 1, drawer: "p1", timerEnd: serverNow() + roundMs,
    result: null, revealedWord: null, finished: false, scores: { p1: 0, p2: 0 }
  });
}

export function listenDrawState(roomCode, cb) {
  return onValue(roomRef(roomCode, "draw"), snap => cb(snap.val()));
}

export function updateDraw(roomCode, patch) {
  return update(roomRef(roomCode, "draw"), patch);
}

export function newStroke(roomCode, stroke) {
  const r = push(roomRef(roomCode, "drawPaths"));
  set(r, stroke);
  return r.key;
}

export function updateStrokePoints(roomCode, key, points) {
  return set(roomRef(roomCode, `drawPaths/${key}/points`), points);
}

export function listenStrokes(roomCode, cb) {
  return onValue(roomRef(roomCode, "drawPaths"), snap => cb(snap.val() || {}));
}

export function clearStrokes(roomCode) {
  return remove(roomRef(roomCode, "drawPaths"));
}

export function submitGuess(roomCode, playerId, text) {
  return push(roomRef(roomCode, "draw/guesses"), { by: playerId, text });
}

// ---------- Arcade ----------

export function listenArcadeActive(roomCode, cb) {
  return onValue(roomRef(roomCode, "arcade/active"), snap => cb(snap.val()));
}

export function setArcadeActive(roomCode, game) {
  return set(roomRef(roomCode, "arcade/active"), game);
}

export async function getArcade(roomCode, game) {
  return (await get(roomRef(roomCode, `arcade/${game}`))).val();
}

export function setArcade(roomCode, game, state) {
  return set(roomRef(roomCode, `arcade/${game}`), state);
}

export function listenArcade(roomCode, game, cb) {
  return onValue(roomRef(roomCode, `arcade/${game}`), snap => cb(snap.val()));
}

// fn(current) returns the next state, or undefined to reject the move.
export function arcadeMove(roomCode, game, fn) {
  return runTransaction(roomRef(roomCode, `arcade/${game}`), current => (current ? fn(current) : undefined));
}

// ---------- Couple (permanent, outlives rooms) ----------

const coupleRef = path => ref(db, `couple/${path}`);

export function addWin(game, playerKey) {
  return runTransaction(coupleRef(`record/${game}/${playerKey}`), n => (n || 0) + 1);
}

export function setBestSync(pct) {
  return runTransaction(coupleRef("record/quiz/best"), best => (pct > (best || 0) ? pct : undefined));
}

export function listenRecords(cb) {
  return onValue(coupleRef("record"), snap => cb(snap.val() || {}));
}

export function listenArcadeAll(roomCode, cb) {
  return onValue(roomRef(roomCode, "arcade"), snap => cb(snap.val() || {}));
}

export function setSpin(roomCode, spin) {
  return set(roomRef(roomCode, "spin"), spin);
}

export function listenSpin(roomCode, cb) {
  return onValue(roomRef(roomCode, "spin"), snap => cb(snap.val()));
}

// ---------- Reactions & love notes ----------

export function sendReaction(roomCode, playerId, emoji) {
  return set(roomRef(roomCode, `reactions/${playerId}`), { emoji, at: serverNow(), n: Math.random() });
}

export function listenReactions(roomCode, cb) {
  return onValue(roomRef(roomCode, "reactions"), snap => cb(snap.val() || {}));
}

export function sendNote(toKey, note) {
  const stamped = { ...note, at: serverNow() };
  set(coupleRef(`lastnote/${toKey}`), stamped);
  return set(coupleRef(`notes/${toKey}`), stamped);
}

export function listenNote(myKey, cb) {
  return onValue(coupleRef(`notes/${myKey}`), snap => cb(snap.val()));
}

export function clearNote(myKey) {
  return remove(coupleRef(`notes/${myKey}`));
}

// True for exactly one caller: used so only one phone records a finished game.
export async function claimOnce(roomCode, path) {
  const result = await runTransaction(roomRef(roomCode, path), done => (done ? undefined : true));
  return result.committed;
}

// The latest note someone received, kept for the sticky note on the hub (the pop-up copy is cleared once read).
export function listenLastNote(myKey, cb) {
  return onValue(coupleRef(`lastnote/${myKey}`), snap => cb(snap.val()));
}
