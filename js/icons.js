// One line-icon set for the whole site (24×24, drawn with the current text colour).
export const ICONS = {
  quiz: "M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3-3h-3",
  draw: "M4 20l4-1 11-11-3-3L5 16l-1 4z M14 6l3 3",
  guesswho: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3 3-5 6-5 M15.5 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M17.6 17.6L21 21",
  quoridor: "M4 4h16v16H4z M4 10h16 M10 4v16 M14 15h5",
  battleship: "M3 15h18l-2 4H5l-2-4z M6 15v-5h12v5 M10 10V6h4v4 M12 6V3",
  dots: "M5 5h7v7H5z M19 5h.01 M19 12h.01 M5 19h.01 M12 19h.01 M19 19h.01",
  c4: "M3 4h18v16H3z M8 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M16 9m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M8 15m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M16 15m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  ttt: "M9 3v18 M15 3v18 M3 9h18 M3 15h18",
  ladders: "M5 21V3 M10 21V3 M5 7h5 M5 12h5 M5 17h5 M15 4c4 0 6 3 4 6s-4 4-2 7 4 3 4 3",
  memory: "M4 7h10v13H4z M9 4h11v13h-3",
  dice: "M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M9 9h.01 M15 15h.01 M12 12h.01 M15 9h.01 M9 15h.01",
  mail: "M4 6h16v12H4z M4 7l8 6 8-6",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4",
  heart: "M12 20s-7-4.3-8.7-8.8C2.1 7.9 4 4.8 7.2 4.8c1.9 0 3.3 1 4.8 2.8 1.5-1.8 2.9-2.8 4.8-2.8 3.2 0 5.1 3.1 3.9 6.4C19 15.7 12 20 12 20z",
  play: "M8 5l11 7-11 7z"
};

const NS = "http://www.w3.org/2000/svg";

export function icon(name, className = "ico") {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", className);
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", ICONS[name]);
  svg.append(path);
  return svg;
}
