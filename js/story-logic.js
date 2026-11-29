export const STORY_START = new Date(2019, 11, 19);

const DAY_MS = 86400000;
const dayNumber = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS;

export function togetherSince(now = new Date()) {
  return {
    days: dayNumber(now) - dayNumber(STORY_START),
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds()
  };
}

export function nextAnniversary(now = new Date()) {
  const m = STORY_START.getMonth(), d = STORY_START.getDate();
  let year = now.getFullYear();
  if (dayNumber(now) > dayNumber(new Date(year, m, d))) year++;
  const daysLeft = dayNumber(new Date(year, m, d)) - dayNumber(now);
  return { years: year - STORY_START.getFullYear(), daysLeft, isToday: daysLeft === 0 };
}

// Months together on the 19th of a month (0 on other days and on the anniversary itself).
export function monthiversary(now = new Date()) {
  if (now.getDate() !== STORY_START.getDate() || now.getMonth() === STORY_START.getMonth()) return 0;
  return (now.getFullYear() - STORY_START.getFullYear()) * 12 + (now.getMonth() - STORY_START.getMonth());
}

export function milestone(days) {
  return days > 0 && days % 100 === 0 ? days : 0;
}

export function nameKey(name) {
  return name.trim().toLowerCase().replace(/[.#$[\]/]/g, "");
}
