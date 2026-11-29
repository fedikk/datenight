export function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(`screen-${id}`).classList.add("active");
  window.scrollTo(0, 0);
}

export const $ = id => document.getElementById(id);

export const other = id => (id === "p1" ? "p2" : "p1");

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  for (const c of [].concat(children)) node.append(c);
  return node;
}

export function playerLabel(id) {
  const me = window.APP.playerId === id;
  return me ? window.APP.playerName : window.APP.partnerName;
}

// A flexible box that a board scales into (see .fit-box in the CSS).
export const fitBox = (child, extra = "") => el("div", { className: `fit-box ${extra}`.trim() }, [child]);
