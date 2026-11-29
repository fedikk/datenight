import { sendReaction, listenReactions, sendNote, listenNote, clearNote, serverNow } from "./firebase.js";
import { nameKey } from "./story-logic.js";
import { $, el, playerLabel } from "./ui.js";
import { icon } from "./icons.js";

const EMOJIS = ["💋", "❤️", "😂", "😤", "🐼", "🔥", "🥺", "👏"];
const FRESH_MS = 6000;

let started = false;
const seen = {};

export function initSocial(roomCode) {
  if (started) return;
  started = true;
  document.body.classList.add("in-room");
  buildReactionBar(roomCode);
  listenReactions(roomCode, reactions => {
    for (const [pid, r] of Object.entries(reactions)) {
      if (!r || seen[pid] === r.n) continue;
      const first = !(pid in seen);
      seen[pid] = r.n;
      if (first && serverNow() - r.at > FRESH_MS) continue;
      flyReaction(r.emoji, pid === window.APP.playerId ? "" : playerLabel(pid));
    }
  });
  initNotes();
}

// ---------- Reactions ----------

function buildReactionBar(roomCode) {
  const toggle = el("button", { className: "react-toggle", ariaLabel: "Send a reaction" }, [icon("heart")]);
  const row = el("div", { className: "react-row" }, EMOJIS.map(emoji => {
    const b = el("button", { className: "react-btn", textContent: emoji });
    b.addEventListener("click", () => sendReaction(roomCode, window.APP.playerId, emoji));
    return b;
  }));
  const bar = el("div", { id: "react-bar", className: "react-bar" }, [row, toggle]);
  toggle.addEventListener("click", () => bar.classList.toggle("open"));
  document.body.append(bar);
}

function flyReaction(emoji, from) {
  const x = 10 + Math.random() * 80;
  const node = el("div", { className: "flying-reaction" }, [
    el("span", { className: "fr-emoji", textContent: emoji }),
    from ? el("span", { className: "fr-from", textContent: from }) : ""
  ]);
  node.style.setProperty("--x", `${x}vw`);
  node.style.setProperty("--sway", `${(Math.random() - 0.5) * 120}px`);
  document.body.append(node);
  setTimeout(() => node.remove(), 3200);
}

// ---------- Love notes (kept in the couple area, so they wait until the partner comes back) ----------

function initNotes() {
  const btn = el("button", { className: "icon-btn note-btn", ariaLabel: "Write a love note" }, [icon("mail")]);
  btn.addEventListener("click", openComposer);
  $("hub-actions").prepend(btn);
  listenNote(nameKey(window.APP.playerName), note => {
    document.querySelector(".note-popup")?.remove();
    if (note) showNote(note);
  });
}

export function openComposer() {
  const partner = window.APP.partnerName;
  const text = el("textarea", { className: "input-field", rows: 4, maxLength: 280, placeholder: `Something sweet for ${partner}…` });
  const send = el("button", { className: "btn-primary", textContent: "Send" });
  const cancel = el("button", { className: "btn-secondary", textContent: "Cancel" });
  const status = el("p", { className: "muted" });
  const modal = el("div", { className: "modal note-modal" }, [
    el("div", { className: "card modal-content" }, [
      el("p", { className: "modal-tag", textContent: `A note for ${partner}` }),
      el("p", { className: "muted", textContent: "It pops up when they open DateNight, even next week." }),
      text, status,
      el("div", { className: "modal-actions" }, [send, cancel])
    ])
  ]);
  cancel.addEventListener("click", () => modal.remove());
  send.addEventListener("click", async () => {
    const t = text.value.trim();
    if (!t) return;
    send.disabled = true;
    await sendNote(nameKey(partner), { from: window.APP.playerName, text: t });
    status.textContent = "Sent.";
    setTimeout(() => modal.remove(), 900);
  });
  document.body.append(modal);
  text.focus();
}

function showNote(note) {
  const ok = el("button", { className: "btn-primary", textContent: "Love it" });
  const popup = el("div", { className: "modal note-popup" }, [
    el("div", { className: "card modal-content note-card" }, [
      el("div", { className: "note-envelope" }, [icon("mail")]),
      el("p", { className: "modal-tag", textContent: `A note from ${note.from}` }),
      el("p", { className: "note-text", textContent: note.text }),
      ok
    ])
  ]);
  ok.addEventListener("click", () => { popup.remove(); clearNote(nameKey(window.APP.playerName)); });
  document.body.append(popup);
}
