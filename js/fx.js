import { el } from "./ui.js";
import { mascotMoment } from "./couple.js";

const FLOATERS = ["🐼", "💕", "🎋", "🌸", "🐼", "💗", "🐼", "✨"];
const CONFETTI = ["🐼", "💕", "💖", "🎉", "🌸", "✨", "🐾"];
const PEEK_LINES = ["Boop! 🐼", "You two are cute 💕", "Snack break? 🎋", "Go go go! ✨", "I'm rooting for both of you 🐾", "Hehe 🙈"];

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (min, max) => min + Math.random() * (max - min);

export function initFloaters() {
  const layer = document.getElementById("bg-floaters");
  if (!layer || calm()) return;
  const count = window.innerWidth < 640 ? 9 : 14;
  for (let i = 0; i < count; i++) {
    const f = el("span", { className: "floater", textContent: FLOATERS[i % FLOATERS.length] });
    f.style.setProperty("--x", `${rand(0, 100)}vw`);
    f.style.setProperty("--size", `${rand(1, 2.2)}rem`);
    f.style.setProperty("--dur", `${rand(16, 30)}s`);
    f.style.setProperty("--delay", `${-rand(0, 30)}s`);
    f.style.setProperty("--sway", `${rand(-40, 40)}px`);
    layer.append(f);
  }
}

export function celebrate() {
  mascotMoment("dance");
  if (calm()) return;
  const layer = el("div", { className: "confetti" });
  for (let i = 0; i < 36; i++) {
    const p = el("span", { textContent: CONFETTI[i % CONFETTI.length] });
    p.style.setProperty("--x", `${rand(0, 100)}vw`);
    p.style.setProperty("--drift", `${rand(-80, 80)}px`);
    p.style.setProperty("--spin", `${rand(-540, 540)}deg`);
    p.style.setProperty("--dur", `${rand(1.8, 3.2)}s`);
    p.style.setProperty("--delay", `${rand(0, 0.6)}s`);
    p.style.setProperty("--size", `${rand(1.1, 2)}rem`);
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 4200);
}

export function initPeekPanda() {
  const panda = document.getElementById("peek-panda");
  if (!panda) return;
  const bubble = panda.querySelector(".peek-bubble");
  let timer = null;
  panda.addEventListener("click", () => {
    bubble.textContent = PEEK_LINES[Math.floor(Math.random() * PEEK_LINES.length)];
    panda.classList.remove("giggle");
    void panda.offsetWidth; // restart the animation
    panda.classList.add("giggle", "talking");
    clearTimeout(timer);
    timer = setTimeout(() => panda.classList.remove("talking"), 2200);
  });
}

// Fires once when a value flips from "nothing" to "something" (e.g. a winner appears), not on first load.
export function onBecomesTrue(onFire = celebrate) {
  let last;
  return (value, key = "") => {
    const id = `${key}:${value ? 1 : 0}`;
    const fire = last !== undefined && last.startsWith(`${key}:`) && last.endsWith(":0") && value;
    last = id;
    if (fire) onFire();
  };
}
