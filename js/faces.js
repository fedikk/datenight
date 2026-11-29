import { SKIN, HAIR_COLORS, SHIRTS } from "../data/characters.js";

const NS = "http://www.w3.org/2000/svg";
const INK = "#2D2D2D";

function s(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function darker(hex, amount = 0.15) {
  const n = parseInt(hex.slice(1), 16);
  const ch = shift => Math.round(((n >> shift) & 255) * (1 - amount));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

const HAT_COLORS = ["#E91E8C", "#1E88E5", "#43A047", "#8E24AA", "#FB8C00"];

// A cartoon bust in a 100x100 box, built from the character's traits.
export function faceSVG(ch) {
  const skin = SKIN[ch.skin];
  const hair = HAIR_COLORS[ch.hairColor];
  const shirt = SHIRTS[ch.shirt];
  const svg = s("svg", { viewBox: "0 0 100 100", class: "face", "aria-hidden": "true" });
  const add = (tag, attrs) => svg.append(s(tag, attrs));

  // long hair falls behind the shoulders
  if (ch.hairStyle === "long") add("path", { d: "M24 44 Q22 82 30 92 L70 92 Q78 82 76 44 Z", fill: hair });
  if (ch.hairStyle === "ponytail") add("path", { d: "M64 26 Q92 28 86 66 Q82 74 78 66 Q82 46 66 38 Z", fill: hair });

  add("path", { d: "M14 100 Q16 78 36 74 L64 74 Q84 78 86 100 Z", fill: shirt });
  add("path", { d: "M42 74 L50 84 L58 74 Z", fill: darker(shirt, 0.25) });
  add("rect", { x: 43, y: 62, width: 14, height: 14, rx: 5, fill: darker(skin, 0.12) });

  add("circle", { cx: 28, cy: 48, r: 5, fill: skin });
  add("circle", { cx: 72, cy: 48, r: 5, fill: skin });
  if (ch.earrings) {
    add("circle", { cx: 28, cy: 56, r: 2.6, fill: "#FFC93C", stroke: "#D4A017", "stroke-width": 0.8 });
    add("circle", { cx: 72, cy: 56, r: 2.6, fill: "#FFC93C", stroke: "#D4A017", "stroke-width": 0.8 });
  }
  add("ellipse", { cx: 50, cy: 46, rx: 22, ry: 25, fill: skin });

  if (ch.hairStyle === "bun") add("circle", { cx: 50, cy: 14, r: 9, fill: hair });
  if (ch.hairStyle === "curly") {
    for (const [cx, cy, r] of [[30, 34, 8], [36, 24, 9], [46, 19, 9], [56, 19, 9], [65, 24, 9], [71, 34, 8], [27, 44, 6], [73, 44, 6]]) {
      add("circle", { cx, cy, r, fill: hair });
    }
  } else if (ch.hairStyle === "spiky") {
    add("path", { d: "M27 46 L25 28 L33 31 L34 17 L42 26 L48 12 L54 25 L62 15 L64 28 L73 22 L71 34 L73 46 Q70 32 58 30 Q48 34 36 30 Q30 34 27 46 Z", fill: hair });
  } else if (ch.hairStyle === "bald") {
    add("path", { d: "M27 46 Q27 36 31 32 L31 46 Z", fill: hair });
    add("path", { d: "M73 46 Q73 36 69 32 L69 46 Z", fill: hair });
  } else {
    add("path", { d: "M27 46 Q24 20 50 19 Q76 20 73 46 Q70 32 58 30 Q48 34 36 30 Q30 34 27 46 Z", fill: hair });
  }

  if (ch.hat) {
    const color = HAT_COLORS[parseInt(ch.id.slice(1), 10) % HAT_COLORS.length];
    add("path", { d: "M26 32 Q28 12 50 12 Q72 12 74 32 Z", fill: color });
    add("rect", { x: 22, y: 29, width: 56, height: 6, rx: 3, fill: darker(color, 0.25) });
    add("circle", { cx: 50, cy: 12, r: 3.5, fill: "#fff" });
  }

  add("path", { d: "M37 38 Q41 35 45 38", stroke: hair === HAIR_COLORS.blonde ? "#B8902A" : darker(hair, 0.1), "stroke-width": 2, fill: "none", "stroke-linecap": "round" });
  add("path", { d: "M55 38 Q59 35 63 38", stroke: hair === HAIR_COLORS.blonde ? "#B8902A" : darker(hair, 0.1), "stroke-width": 2, fill: "none", "stroke-linecap": "round" });
  add("circle", { cx: 41, cy: 45, r: 2.6, fill: INK });
  add("circle", { cx: 59, cy: 45, r: 2.6, fill: INK });
  add("circle", { cx: 42, cy: 44, r: 0.9, fill: "#fff" });
  add("circle", { cx: 60, cy: 44, r: 0.9, fill: "#fff" });

  if (ch.glasses) {
    add("circle", { cx: 41, cy: 45, r: 6.5, fill: "rgba(255,255,255,0.25)", stroke: INK, "stroke-width": 1.8 });
    add("circle", { cx: 59, cy: 45, r: 6.5, fill: "rgba(255,255,255,0.25)", stroke: INK, "stroke-width": 1.8 });
    add("path", { d: "M47.5 45 L52.5 45", stroke: INK, "stroke-width": 1.8 });
  }

  add("path", { d: "M50 48 Q48 54 51 55", stroke: darker(skin, 0.3), "stroke-width": 1.6, fill: "none", "stroke-linecap": "round" });
  add("ellipse", { cx: 35, cy: 54, rx: 3.5, ry: 2, fill: "#FF9EC7", opacity: 0.55 });
  add("ellipse", { cx: 65, cy: 54, rx: 3.5, ry: 2, fill: "#FF9EC7", opacity: 0.55 });
  if (ch.freckles) {
    for (const [cx, cy] of [[31, 51], [35.5, 52], [33, 55.5], [69, 51], [64.5, 52], [67, 55.5]]) {
      add("circle", { cx, cy, r: 1.5, fill: darker(skin, 0.5) });
    }
  }

  if (ch.facialHair === "beard") {
    add("path", { d: "M29 50 Q30 72 50 74 Q70 72 71 50 Q66 62 58 62 L42 62 Q34 62 29 50 Z", fill: hair });
  }
  if (ch.facialHair !== "none") {
    add("path", { d: "M42 59 Q46 55 50 58 Q54 55 58 59 Q54 61 50 60 Q46 61 42 59 Z", fill: hair });
  }
  add("path", { d: "M44 63 Q50 67 56 63", stroke: INK, "stroke-width": 1.8, fill: "none", "stroke-linecap": "round" });

  return svg;
}
