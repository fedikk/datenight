// The panda couple: bow 🎀 on the left, cap 🧢 on the right. Moods are CSS classes on the wrapper.
const NS = "http://www.w3.org/2000/svg";
const INK = "#2D2D2D";

function s(tag, attrs = {}, children = []) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  for (const c of children) n.append(c);
  return n;
}

function panda(side) {
  const g = s("g", { class: `pc-panda pc-${side}` });
  const add = (tag, attrs) => g.append(s(tag, attrs));
  add("ellipse", { cx: 50, cy: 112, rx: 30, ry: 24, fill: "#fff", stroke: INK, "stroke-width": 3 });
  add("ellipse", { cx: 50, cy: 120, rx: 15, ry: 11, fill: "#FFE3F0" });
  g.append(s("g", { class: "pc-arm pc-arm-out" }, [s("ellipse", { cx: side === "left" ? 22 : 78, cy: 106, rx: 9, ry: 15, fill: INK })]));
  add("ellipse", { cx: side === "left" ? 76 : 24, cy: 108, rx: 9, ry: 14, fill: INK });
  const head = s("g", { class: "pc-head" });
  const h = (tag, attrs) => head.append(s(tag, attrs));
  h("circle", { cx: 27, cy: 30, r: 11, fill: INK });
  h("circle", { cx: 73, cy: 30, r: 11, fill: INK });
  h("circle", { cx: 50, cy: 58, r: 32, fill: "#fff", stroke: INK, "stroke-width": 3 });
  h("ellipse", { cx: 38, cy: 55, rx: 9, ry: 11, fill: INK, transform: "rotate(-25 38 55)" });
  h("ellipse", { cx: 62, cy: 55, rx: 9, ry: 11, fill: INK, transform: "rotate(25 62 55)" });
  head.append(s("g", { class: "pc-eyes-open" }, [
    s("circle", { cx: 39, cy: 54, r: 3.5, fill: "#fff" }), s("circle", { cx: 61, cy: 54, r: 3.5, fill: "#fff" })
  ]));
  head.append(s("g", { class: "pc-eyes-closed" }, [
    s("path", { d: "M34 55 Q39 59 44 55", stroke: "#fff", "stroke-width": 2.2, fill: "none", "stroke-linecap": "round" }),
    s("path", { d: "M56 55 Q61 59 66 55", stroke: "#fff", "stroke-width": 2.2, fill: "none", "stroke-linecap": "round" })
  ]));
  h("ellipse", { cx: 50, cy: 66, rx: 4.5, ry: 3.2, fill: INK });
  h("path", { class: "pc-smile", d: "M43 72 Q50 79 57 72", stroke: INK, "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" });
  h("path", { class: "pc-frown", d: "M44 77 Q50 71 56 77", stroke: INK, "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" });
  h("ellipse", { cx: 30, cy: 70, rx: 5, ry: 3, fill: "#FF9EC7", opacity: 0.7 });
  h("ellipse", { cx: 70, cy: 70, rx: 5, ry: 3, fill: "#FF9EC7", opacity: 0.7 });
  if (side === "left") {
    head.append(s("g", { transform: "translate(72 26) rotate(20)" }, [
      s("path", { d: "M0 0 L-12 -8 L-12 8 Z", fill: "#FF5FA2" }), s("path", { d: "M0 0 L12 -8 L12 8 Z", fill: "#FF5FA2" }),
      s("circle", { r: 4, fill: "#E91E8C" })
    ]));
  } else {
    h("path", { d: "M22 38 Q24 12 50 12 Q76 12 78 38 Z", fill: "#5C9DFF" });
    h("rect", { x: 46, y: 32, width: 42, height: 7, rx: 3.5, fill: "#3D7BE0" });
    h("circle", { cx: 50, cy: 12, r: 3.5, fill: "#fff" });
  }
  g.append(head);
  return g;
}

export function pandaCouple(className = "") {
  const wrap = document.createElement("div");
  wrap.className = `panda-couple ${className}`.trim();
  const svg = s("svg", { viewBox: "0 0 220 140", "aria-hidden": "true" });
  const left = panda("left");
  const right = panda("right");
  right.setAttribute("transform", "translate(110 0)");
  const heart = s("path", {
    class: "pc-heart", d: "M110 54 C104 44 92 48 96 58 C98 64 110 70 110 70 C110 70 122 64 124 58 C128 48 116 44 110 54 Z", fill: "#FF5FA2"
  });
  const zzz = s("text", { class: "pc-zzz", x: 186, y: 30 }, []);
  zzz.textContent = "z z Z";
  svg.append(left, right, heart, zzz);
  wrap.append(svg);
  return wrap;
}

export function setMood(wrap, mood, ms = 0) {
  if (!wrap) return;
  wrap.classList.remove("wave", "hug", "dance", "pout", "sleep");
  if (mood) wrap.classList.add(mood);
  clearTimeout(wrap._moodTimer);
  if (mood && ms) wrap._moodTimer = setTimeout(() => wrap.classList.remove(mood), ms);
}

// A short pop-up appearance of the couple at the bottom of the screen, e.g. dancing after a win.
export function mascotMoment(mood) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelector(".couple-moment")?.remove();
  const c = pandaCouple(`couple-moment ${mood}`);
  document.body.append(c);
  setTimeout(() => c.classList.add("leaving"), 2300);
  setTimeout(() => c.remove(), 2800);
}
