export const DOTS_N = 5;

// Lines: "h{r}-{c}" is the top edge of box (r, c) (r 0..N); "v{r}-{c}" is its left edge (c 0..N).
export function allLines(n = DOTS_N) {
  const keys = [];
  for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) keys.push(`h${r}-${c}`);
  for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) keys.push(`v${r}-${c}`);
  return keys;
}
const LINE_SET = new Set(allLines());

export function freshDots(starter = "p1") {
  return { lines: {}, boxes: {}, scores: { p1: 0, p2: 0 }, turn: starter, starter, winner: "" };
}

function boxesTouching(key) {
  const [r, c] = key.slice(1).split("-").map(Number);
  const cand = key[0] === "h" ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]];
  return cand.filter(([br, bc]) => br >= 0 && br < DOTS_N && bc >= 0 && bc < DOTS_N);
}

const boxClosed = (lines, r, c) =>
  lines[`h${r}-${c}`] && lines[`h${r + 1}-${c}`] && lines[`v${r}-${c}`] && lines[`v${r}-${c + 1}`];

export function applyLine(s, player, key) {
  const lines = s.lines || {};
  if (s.winner || s.turn !== player || !LINE_SET.has(key) || lines[key]) return null;
  const nextLines = { ...lines, [key]: player };
  const boxes = { ...(s.boxes || {}) };
  let closed = 0;
  for (const [r, c] of boxesTouching(key)) {
    if (boxClosed(nextLines, r, c)) { boxes[`${r}-${c}`] = player; closed++; }
  }
  const scores = { ...s.scores, [player]: (s.scores?.[player] || 0) + closed };
  const done = Object.keys(nextLines).length === LINE_SET.size;
  return {
    ...s,
    lines: nextLines,
    boxes,
    scores,
    turn: closed ? player : (player === "p1" ? "p2" : "p1"),
    winner: !done ? "" : scores.p1 === scores.p2 ? "draw" : scores.p1 > scores.p2 ? "p1" : "p2"
  };
}
