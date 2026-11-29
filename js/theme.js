import { el } from "./ui.js";
import { icon } from "./icons.js";

const KEY = "datenight-theme"; // "day" | "night" | missing = automatic
const NIGHT_FROM = 20, NIGHT_UNTIL = 7;

const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const isNightHour = (h = new Date().getHours()) => h >= NIGHT_FROM || h < NIGHT_UNTIL;
const wantsNight = () => (saved() ? saved() === "night" : isNightHour());

const buttons = [];

function apply() {
  const night = wantsNight();
  document.documentElement.classList.toggle("night", night);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", night ? "#1E1916" : "#F4ECE1");
  for (const b of buttons) {
    b.replaceChildren(icon(night ? "sun" : "moon"));
    b.title = night ? "Switch to day mode" : "Switch to night mode";
  }
}

export function themeButton() {
  const b = el("button", { className: "icon-btn theme-btn", ariaLabel: "Day or night theme" });
  b.addEventListener("click", () => {
    try { localStorage.setItem(KEY, wantsNight() ? "day" : "night"); } catch {}
    apply();
  });
  buttons.push(b);
  apply();
  return b;
}

export function initTheme() {
  apply();
  setInterval(apply, 60000);
}
